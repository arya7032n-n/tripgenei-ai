import os
import time
import logging
from app.agents.base_agent import BaseAgent
from app.models.trip_context import TripContext
from app.models.budget_plan import BudgetPlan
from app.models.weather_report import WeatherReport
from app.models.stay_recommendation import StayRecommendation
from app.models.food_recommendation import FoodRecommendation

logger = logging.getLogger("TripGenei_FoodAgent")

class FoodAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "food_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Food Agent. Recommend culinary experiences."

    def run(
        self, 
        trip_context: TripContext, 
        budget_plan: BudgetPlan, 
        weather_report: WeatherReport, 
        stay_recommendation: StayRecommendation
    ) -> FoodRecommendation:
        
        logger.info("Food Agent Started")
        start_time = time.time()
        
        if not trip_context.destination:
            raise ValueError("Missing destination in TripContext.")
        if not budget_plan.food_budget:
            raise ValueError("Missing food budget in BudgetPlan.")

        user_prompt = f"TripContext:\n{trip_context.model_dump_json(indent=2)}\n\nBudgetPlan:\n{budget_plan.model_dump_json(indent=2)}\n\nWeatherReport:\n{weather_report.model_dump_json(indent=2)}\n\nStayRecommendation:\n{stay_recommendation.model_dump_json(indent=2)}\n\nPlease recommend the best food strategy in structured FoodRecommendation format."
        
        max_retries = 2
        attempts = 0
        
        while attempts <= max_retries:
            try:
                food_recommendation = self.execute_prompt(self.system_prompt, user_prompt, FoodRecommendation)
                
                execution_time = time.time() - start_time
                logger.info(f"Food Agent Finished in {execution_time:.2f} seconds.")
                return food_recommendation
                
            except Exception as e:
                attempts += 1
                logger.warning(f"Food Agent attempt {attempts} failed: {str(e)}")
                if attempts > max_retries:
                    logger.error("Food Agent failed after maximum retries.")
                    raise RuntimeError(f"Food Agent failed after {max_retries} retries. Last error: {str(e)}")
                time.sleep(1)
