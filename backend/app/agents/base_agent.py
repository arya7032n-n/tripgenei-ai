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

    def execute_prompt(self, system_prompt: str, user_prompt: str, response_model: Type[T]) -> T:
        schema = response_model.model_json_schema()
        schema_fields = []
        for name, props in schema.get("properties", {}).items():
            req = " (REQUIRED)" if name in schema.get("required", []) else ""
            schema_fields.append(f'"{name}": <{props.get("type", "string")}>{req}')
        simplified_schema = "{\n  " + ",\n  ".join(schema_fields) + "\n}"
        
        full_system_prompt = f"{system_prompt}\n\nCRITICAL INSTRUCTION: You MUST return a single JSON object containing EXACTLY these keys and correct data types:\n{simplified_schema}\n\nDo NOT wrap the JSON in markdown code blocks. Return ONLY the raw JSON object."
        
        messages = [
            {"role": "system", "content": full_system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        max_retries = 3
        for attempt in range(max_retries + 1):
            try:
                logger.info(f"Agent {self.__class__.__name__} executing prompt (Attempt {attempt+1}/{max_retries+1}) on model {self.model}.")
                
                start_time = time.time()
                
                response = self.client.chat.completions.create(
                    model=self.model,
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
                
                # Parse strictly into the pydantic model
                parsed_data = response_model.model_validate_json(raw_response)
                logger.info(f"Agent {self.__class__.__name__} finished successfully.")
                return parsed_data
            except Exception as e:
                import traceback
                with open("error.log", "a", encoding="utf-8") as f:
                    f.write(f"Exception on attempt {attempt+1}:\n")
                    traceback.print_exc(file=f)
                error_msg = str(e)
                logger.warning(f"Validation or API failed in {self.__class__.__name__} on attempt {attempt+1}: {error_msg}")
                
                # Handle 429 Rate Limit, Timeouts, Auth Errors
                if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "timeout" in error_msg.lower() or "401" in error_msg or "400" in error_msg:
                    sleep_time = 10 * (2 ** attempt) # Exponential backoff: 10s, 20s, 40s
                    if attempt < max_retries:
                        logger.warning(f"API Error hit! Sleeping for {sleep_time} seconds before retrying...")
                        time.sleep(sleep_time)
                        continue
                    else:
                        raise RuntimeError(f"{self.__class__.__name__} failed due to API Error. Original error: {error_msg}")

                raw_response = locals().get('raw_response', '{}')
                if attempt == max_retries:
                    logger.error(f"Error in {self.__class__.__name__} after max retries. Using robust fallback.")
                    try:
                        import json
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
