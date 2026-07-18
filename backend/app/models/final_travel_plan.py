from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class FinalTravelPlan(BaseModel):
    trip_summary: str = Field(..., description="High-level overview of the entire trip")
    executive_summary: str = Field(..., description="A professional summary of the travel plan")
    budget_summary: str = Field(..., description="Overview of the budget distribution")
    overall_budget_summary: str = Field(..., description="Frontend compat: same as budget_summary")
    stay_summary: str = Field(..., description="Overview of the accommodation strategy")
    weather_summary: str = Field(..., description="Overview of the expected weather")
    food_summary: str = Field(..., description="Overview of the culinary strategy")
    attractions_summary: str = Field(..., description="Overview of the planned activities")
    packing_checklist: Dict[str, List[str]] = Field(..., description="Categorized packing list (Documents, Clothing, etc.)")
    packing_summary: List[str] = Field(..., description="Frontend compat: Flat list of top 5-10 packing items")
    travel_tips: List[str] = Field(..., description="List of local etiquette, safety, and money-saving tips")
    daily_itinerary: List[Dict[str, Any]] = Field(..., description="Detailed day-wise plan with Morning, Afternoon, Evening")
    day_wise_itinerary: List[str] = Field(..., description="Frontend compat: A simple list of strings, one for each day summarizing the plan")
    final_recommendation: str = Field(..., description="The ultimate verdict/recommendation from the AI")
    reasoning: str = Field(..., description="Detailed explanation of the final strategy")
    why_selected: str = Field(..., description="Frontend compat: same as reasoning")
    overall_trip_score: int = Field(..., description="A score out of 10 for how well the trip matches the user's request")
    estimated_total_cost: int = Field(..., description="The final estimated cost of the trip")
