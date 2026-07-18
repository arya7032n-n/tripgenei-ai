import os
import time
import logging
from app.agents.base_agent import BaseAgent
from app.models.trip_context import TripContext
from app.models.budget_plan import BudgetPlan
from app.models.weather_report import WeatherReport

logger = logging.getLogger("TripGenei_WeatherAgent")

class WeatherAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "weather_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Weather Agent. Estimate weather intelligence."

    def run(self, trip_context: TripContext, budget_plan: BudgetPlan) -> WeatherReport:
        logger.info("Weather Agent Started")
        start_time = time.time()
        
        if not trip_context.destination:
            raise ValueError("Missing destination in TripContext.")

        user_prompt = f"Here is the TripContext:\n{trip_context.model_dump_json(indent=2)}\n\nHere is the BudgetPlan:\n{budget_plan.model_dump_json(indent=2)}\n\nPlease analyze the weather and return the structured WeatherReport format."
        
        max_retries = 2
        attempts = 0
        
        while attempts <= max_retries:
            try:
                # LLM execution automatically parses and validates JSON via Pydantic
                weather_report = self.execute_prompt(self.system_prompt, user_prompt, WeatherReport)
                
                execution_time = time.time() - start_time
                logger.info(f"Weather Agent Finished in {execution_time:.2f} seconds.")
                return weather_report
                
            except Exception as e:
                attempts += 1
                logger.warning(f"Weather Agent attempt {attempts} failed: {str(e)}")
                if attempts > max_retries:
                    logger.error("Weather Agent failed after maximum retries.")
                    raise RuntimeError(f"Weather Agent failed after {max_retries} retries. Last error: {str(e)}")
                time.sleep(1)
