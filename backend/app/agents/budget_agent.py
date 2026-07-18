import os
import time
import logging
from app.agents.base_agent import BaseAgent
from app.models.trip_context import TripContext
from app.models.budget_plan import BudgetPlan

logger = logging.getLogger("TripGenei_BudgetAgent")

class BudgetAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "budget_prompt.txt")
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                self.system_prompt = f.read()
        except FileNotFoundError:
            self.system_prompt = "You are the Budget Agent. Allocate budget into BudgetPlan format."

    def run(self, trip_context: TripContext) -> BudgetPlan:
        logger.info("Budget Agent Started")
        start_time = time.time()
        
        # Check for missing budget
        if not trip_context.budget or trip_context.budget <= 0:
            raise ValueError("Missing or invalid budget in TripContext.")

        user_prompt = f"Here is the TripContext:\n{trip_context.model_dump_json(indent=2)}\n\nPlease calculate the budget distribution and return the structured BudgetPlan format."
        
        max_retries = 2
        attempts = 0
        
        while attempts <= max_retries:
            try:
                # execute_prompt handles LLM call and Pydantic validation
                budget_plan = self.execute_prompt(self.system_prompt, user_prompt, BudgetPlan)
                
                # Enforce total budget rule (as a sanity check)
                calculated_total = (
                    budget_plan.accommodation_budget +
                    budget_plan.food_budget +
                    budget_plan.transport_budget +
                    budget_plan.activities_budget +
                    budget_plan.shopping_budget +
                    budget_plan.emergency_budget
                )
                
                if calculated_total != budget_plan.total_budget:
                    logger.warning(f"Calculated total {calculated_total} does not match given total {budget_plan.total_budget}. Adjusting.")
                    # Let the LLM retry if it failed the math, or we could manually adjust. We'll throw an error to trigger a retry.
                    raise ValueError(f"Sum of allocations ({calculated_total}) does not equal total_budget ({budget_plan.total_budget}).")

                execution_time = time.time() - start_time
                logger.info(f"Budget Agent Finished in {execution_time:.2f} seconds.")
                return budget_plan
                
            except Exception as e:
                attempts += 1
                logger.warning(f"Budget Agent attempt {attempts} failed: {str(e)}")
                if attempts > max_retries:
                    logger.error("Budget Agent failed after maximum retries.")
                    raise RuntimeError(f"Budget Agent failed to process request after {max_retries} retries. Last error: {str(e)}")
                time.sleep(1) # Backoff before retry
