import json
import logging
import time
from pydantic import BaseModel
from typing import TypeVar, Type, Any
from app.services.ai_service import AIService

logger = logging.getLogger("TripGenei_BaseAgent")
T = TypeVar("T", bound=BaseModel)

class BaseAgent:
    def __init__(self):
        self.client = AIService.get_client()
        self.model = AIService.get_model_name()
        self.temperature = AIService.get_temperature()
        self.max_tokens = AIService.get_max_tokens()

    @staticmethod
    def _normalize_fields(data: dict, response_model: Type[T]) -> dict:
        """Coerce common LLM type mismatches (e.g. str or list[dict] for list[str]) before validation."""
        from typing import get_origin, get_args
        for field_name, field_info in response_model.model_fields.items():
            if field_name not in data:
                continue
            val = data[field_name]
            origin = get_origin(field_info.annotation)
            if origin is list or field_info.annotation is list:
                args = get_args(field_info.annotation)
                item_is_str = (not args) or (args[0] is str)
                if isinstance(val, str):
                    data[field_name] = [val] if val.strip() else []
                elif isinstance(val, list) and item_is_str:
                    data[field_name] = [
                        ", ".join(f"{k}: {v}" for k, v in item.items()) if isinstance(item, dict) else str(item)
                        for item in val
                    ]
        return data

    def execute_prompt(self, system_prompt: str, user_prompt: str, response_model: Type[T]) -> T:
        schema = response_model.model_json_schema()
        schema_fields = []
        for name, props in schema.get("properties", {}).items():
            req = " (REQUIRED)" if name in schema.get("required", []) else ""
            field_type = props.get("type", "string")
            if field_type == "array":
                item_type = props.get("items", {}).get("type", "string")
                field_type = f"array of {item_type}s"
            schema_fields.append(f'"{name}": <{field_type}>{req}')
        simplified_schema = "{\n  " + ",\n  ".join(schema_fields) + "\n}"
        
        full_system_prompt = f"{system_prompt}\n\nCRITICAL INSTRUCTION: You MUST return a single JSON object containing EXACTLY these keys and correct data types:\n{simplified_schema}\n\nDo NOT wrap the JSON in markdown code blocks. Return ONLY the raw JSON object."
        
        messages = [
            {"role": "system", "content": full_system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        models_to_try = [self.model] + [m for m in AIService.get_fallback_models() if m != self.model]
        max_retries = max(3, len(models_to_try) - 1)
        for attempt in range(max_retries + 1):
            current_model = models_to_try[min(attempt, len(models_to_try) - 1)]
            try:
                logger.info(f"Agent {self.__class__.__name__} executing prompt (Attempt {attempt+1}/{max_retries+1}) on model {current_model}.")
                
                start_time = time.time()
                
                response = self.client.chat.completions.create(
                    model=current_model,
                    messages=messages,
                    temperature=self.temperature,
                    max_tokens=self.max_tokens
                )
                
                latency = time.time() - start_time
                usage = response.usage
                
                if usage:
                    logger.info(f"[{self.__class__.__name__}] Latency: {latency:.2f}s | Tokens: {usage.prompt_tokens} prompt, {usage.completion_tokens} completion, {usage.total_tokens} total")
                else:
                    logger.info(f"[{self.__class__.__name__}] Latency: {latency:.2f}s | Token usage not reported by provider.")
                
                raw_response = response.choices[0].message.content or "{}"
                
                # Pre-process raw_response if it has markdown blocks
                if raw_response.startswith("```json"):
                    raw_response = raw_response.split("```json")[1].split("```")[0].strip()
                elif raw_response.startswith("```"):
                    raw_response = raw_response.split("```")[1].split("```")[0].strip()
                
                # Parse and normalize into the pydantic model
                raw_dict = json.loads(raw_response)
                if isinstance(raw_dict, dict):
                    raw_dict = self._normalize_fields(raw_dict, response_model)
                parsed_data = response_model.model_validate(raw_dict)
                logger.info(f"Agent {self.__class__.__name__} finished successfully.")
                return parsed_data
            except Exception as e:
                import traceback
                with open("error.log", "a", encoding="utf-8") as f:
                    f.write(f"Exception on attempt {attempt+1}:\n")
                    traceback.print_exc(file=f)
                error_msg = str(e)
                logger.warning(f"Validation or API failed in {self.__class__.__name__} on attempt {attempt+1}: {error_msg}")
                
                # Handle 429 Rate Limit, Timeouts, Auth Errors, 404 Model Unavailable, Empty/Invalid JSON
                if isinstance(e, json.JSONDecodeError) or "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "timeout" in error_msg.lower() or "401" in error_msg or "400" in error_msg or "404" in error_msg:
                    if attempt < max_retries:
                        # If we have another fallback model to try, switch immediately; otherwise backoff
                        if attempt + 1 < len(models_to_try):
                            logger.warning(f"API Error on {current_model}! Switching to fallback model {models_to_try[attempt + 1]}...")
                        else:
                            sleep_time = 2 * (2 ** (attempt - len(models_to_try) + 1))
                            logger.warning(f"API Error hit! Sleeping for {sleep_time} seconds before retrying...")
                            time.sleep(sleep_time)
                        continue
                    else:
                        raise RuntimeError(f"{self.__class__.__name__} failed due to API Error. Original error: {error_msg}")

                raw_response = locals().get('raw_response', '{}')
                if attempt == max_retries:
                    logger.error(f"Error in {self.__class__.__name__} after max retries. Using robust fallback.")
                    try:
                        partial_data = json.loads(raw_response)
                        for field_name, field_info in response_model.model_fields.items():
                            if field_name not in partial_data:
                                if field_info.annotation == str: partial_data[field_name] = "Unknown"
                                elif field_info.annotation == int: partial_data[field_name] = 0
                                elif field_info.annotation == float: partial_data[field_name] = 0.0
                                elif field_info.annotation == list: partial_data[field_name] = []
                                elif field_info.annotation == dict: partial_data[field_name] = {}
                            else:
                                if field_info.annotation == str and not isinstance(partial_data[field_name], str):
                                    partial_data[field_name] = str(partial_data[field_name])
                                elif field_info.annotation == int:
                                    try: partial_data[field_name] = int(partial_data[field_name])
                                    except: partial_data[field_name] = 0
                                elif field_info.annotation == list and not isinstance(partial_data[field_name], list):
                                    partial_data[field_name] = [str(partial_data[field_name])]

                        return response_model.model_validate(partial_data)
                    except Exception as fallback_e:
                        raise RuntimeError(f"{self.__class__.__name__} failed completely. Original error: {error_msg}")
                
                messages.append({"role": "assistant", "content": raw_response})
                messages.append({"role": "user", "content": f"Your previous response failed validation:\n{error_msg}\n\nYou MUST fix the JSON. Ensure every required key from the schema is present and the types match perfectly."})
