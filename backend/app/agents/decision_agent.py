import json
from app.agents.base_agent import BaseAgent
from app.models.trip_models import TripContext, BudgetPlan, StayRecommendation, WeatherReport, FoodRecommendation, AttractionsRecommendation, FinalTravelPlan

class DecisionAgent(BaseAgent):
    def execute(self, 
                trip_context: TripContext, 
                budget_plan: BudgetPlan, 
                stay_rec: StayRecommendation, 
                weather_report: WeatherReport, 
                food_rec: FoodRecommendation, 
                attractions_rec: AttractionsRecommendation) -> FinalTravelPlan:
        
        system_prompt = (
            "You are the Decision Agent for TripGenei AI. You must analyze outputs from all previous agents "
            "and resolve any conflicts to generate one final recommendation. Return a JSON matching the FinalTravelPlan structure."
        )
        
        combined_context = {
            "trip_context": trip_context.model_dump(),
            "budget_plan": budget_plan.model_dump(),
            "stay_rec": stay_rec.model_dump(),
            "weather_report": weather_report.model_dump(),
            "food_rec": food_rec.model_dump(),
            "attractions_rec": attractions_rec.model_dump()
        }
        
        return self.execute_prompt(system_prompt, json.dumps(combined_context), FinalTravelPlan)
