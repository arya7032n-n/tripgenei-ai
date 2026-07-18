import os
import time
import logging
from app.agents.base_agent import BaseAgent
from app.models.trip_context import TripContext
from app.models.budget_plan import BudgetPlan
from app.models.weather_report import WeatherReport
from app.models.stay_recommendation import StayRecommendation

logger = logging.getLogger("TripGenei_StayAgent")

class StayAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "stay_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Stay Agent. Recommend accommodation strategy."

    def run(self, trip_context: TripContext, budget_plan: BudgetPlan, weather_report: WeatherReport) -> StayRecommendation:
        logger.info("Stay Agent Started")
        start_time = time.time()
        
        if not trip_context.destination:
            raise ValueError("Missing destination in TripContext.")
        if not budget_plan.accommodation_budget:
            raise ValueError("Missing accommodation budget in BudgetPlan.")

        user_prompt = f"TripContext:\n{trip_context.model_dump_json(indent=2)}\n\nBudgetPlan:\n{budget_plan.model_dump_json(indent=2)}\n\nWeatherReport:\n{weather_report.model_dump_json(indent=2)}\n\nPlease recommend the best accommodation strategy in structured StayRecommendation format."
        
        max_retries = 2
        attempts = 0
        
        while attempts <= max_retries:
            try:
                # LLM execution automatically parses and validates JSON via Pydantic
                stay_recommendation = self.execute_prompt(self.system_prompt, user_prompt, StayRecommendation)
                
                execution_time = time.time() - start_time
                logger.info(f"Stay Agent Finished in {execution_time:.2f} seconds.")
                return stay_recommendation
                
            except Exception as e:
                attempts += 1
                logger.warning(f"Stay Agent attempt {attempts} failed: {str(e)}")
                if attempts > max_retries:
                    logger.error("Stay Agent failed after maximum retries.")
                    raise RuntimeError(f"Stay Agent failed after {max_retries} retries. Last error: {str(e)}")
                time.sleep(1)
