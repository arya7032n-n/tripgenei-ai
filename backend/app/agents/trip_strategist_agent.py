import os
import time
import logging
import json
from typing import Dict, Any
from app.agents.base_agent import BaseAgent
from app.models.final_travel_plan import FinalTravelPlan

logger = logging.getLogger("TripGenei_TripStrategistAgent")

class TripStrategistAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "trip_strategist_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Trip Strategist Agent. Synthesize the final plan."

    def run(self, travel_analysis: Dict[str, Any]) -> FinalTravelPlan:
        logger.info("Trip Strategist Agent Started")
        start_time = time.time()
        
        # Verify inputs
        trip_context = travel_analysis.get("trip_context", {})
        if not trip_context:
            raise ValueError("Missing trip context in travel analysis.")

        user_prompt = f"Here is the complete Travel Analysis from all preceding agents:\n{json.dumps(travel_analysis, indent=2)}\n\nPlease synthesize this into the FinalTravelPlan JSON."
        
        max_retries = 2
        attempts = 0
        
        while attempts <= max_retries:
            try:
                final_plan = self.execute_prompt(self.system_prompt, user_prompt, FinalTravelPlan)
                
                execution_time = time.time() - start_time
                logger.info(f"Trip Strategist Agent Finished in {execution_time:.2f} seconds.")
                return final_plan
                
            except Exception as e:
                attempts += 1
                logger.warning(f"Trip Strategist Agent attempt {attempts} failed: {str(e)}")
                if attempts > max_retries:
                    logger.error("Trip Strategist Agent failed after maximum retries.")
                    raise RuntimeError(f"Trip Strategist Agent failed after {max_retries} retries. Last error: {str(e)}")
                time.sleep(1)
