import os
import time
import logging
import json
from typing import Dict, Any
from app.agents.base_agent import BaseAgent
from app.models.attractions_recommendation import AttractionsRecommendation

logger = logging.getLogger("TripGenei_AttractionsAgent")

class AttractionsAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "attractions_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Attractions Agent. Recommend experiences."

    def run(self, travel_analysis: Dict[str, Any]) -> AttractionsRecommendation:
        logger.info("Attractions Agent Started")
        start_time = time.time()
        
        # Verify inputs
        trip_context = travel_analysis.get("trip_context", {})
        if not trip_context.get("destination"):
            raise ValueError("Missing destination in travel analysis.")
        if not trip_context.get("travel_interests"):
            raise ValueError("Missing travel interests in travel analysis.")

        user_prompt = f"Here is the complete Travel Analysis:\n{json.dumps(travel_analysis, indent=2)}\n\nPlease recommend the best attractions and experiences in structured AttractionsRecommendation format."
        
        max_retries = 2
        attempts = 0
        
        while attempts <= max_retries:
            try:
                attractions_recommendation = self.execute_prompt(self.system_prompt, user_prompt, AttractionsRecommendation)
                
                execution_time = time.time() - start_time
                logger.info(f"Attractions Agent Finished in {execution_time:.2f} seconds.")
                return attractions_recommendation
                
            except Exception as e:
                attempts += 1
                logger.warning(f"Attractions Agent attempt {attempts} failed: {str(e)}")
                if attempts > max_retries:
                    logger.error("Attractions Agent failed after maximum retries.")
                    raise RuntimeError(f"Attractions Agent failed after {max_retries} retries. Last error: {str(e)}")
                time.sleep(1)
