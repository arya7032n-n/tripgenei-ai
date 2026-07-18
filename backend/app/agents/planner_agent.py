import os
import json
import logging
import time
from typing import Dict, Any
from app.agents.base_agent import BaseAgent
from app.models.trip_context import TripContext

logger = logging.getLogger("TripGenei_PlannerAgent")

class PlannerAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "planner_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Planner Agent. Extract intent into TripContext."

    def run(self, raw_request: str) -> TripContext:
        logger.info("Planner Agent Started")
        start_time = time.time()
        
        user_prompt = f"Here is the raw user travel request:\n{raw_request}\n\nPlease parse this into the structured TripContext format."
        
        try:
            # execute_prompt from BaseAgent parses into the pydantic model automatically and handles retries
            trip_context = self.execute_prompt(self.system_prompt, user_prompt, TripContext)
            
            execution_time = time.time() - start_time
            logger.info(f"Planner Agent Finished in {execution_time:.2f} seconds.")
            return trip_context
            
        except Exception as e:
            logger.error("Planner Agent failed.")
            raise RuntimeError(f"Planner Agent failed to process request. Last error: {str(e)}")
