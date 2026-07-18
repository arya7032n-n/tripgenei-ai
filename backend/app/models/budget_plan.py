from pydantic import BaseModel, Field
from typing import List

class BudgetPlan(BaseModel):
    total_budget: int = Field(..., description="The total budget available for the trip")
    currency: str = Field(..., description="The currency of the budget")
    accommodation_budget: int = Field(..., description="Amount allocated for accommodation")
    food_budget: int = Field(..., description="Amount allocated for food and dining")
    transport_budget: int = Field(..., description="Amount allocated for local transportation and travel")
    activities_budget: int = Field(..., description="Amount allocated for sightseeing and activities")
    shopping_budget: int = Field(..., description="Amount allocated for shopping")
    emergency_budget: int = Field(..., description="Amount reserved for emergencies")
    daily_budget: int = Field(..., description="The estimated daily spending budget (excluding accommodation if pre-paid)")
    budget_tips: List[str] = Field(..., description="A list of 3-5 practical tips for saving money or managing this specific budget")
