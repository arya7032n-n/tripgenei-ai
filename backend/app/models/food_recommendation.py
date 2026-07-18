from pydantic import BaseModel, Field
from typing import List, Optional

class FoodRecommendation(BaseModel):
    destination: str = Field(..., description="The destination city or region")
    must_try_dishes: List[str] = Field(..., description="List of iconic or must-try local dishes")
    breakfast_recommendations: List[str] = Field(..., description="Suggestions for breakfast (e.g., specific dishes or types of places)")
    lunch_recommendations: List[str] = Field(..., description="Suggestions for lunch")
    dinner_recommendations: List[str] = Field(..., description="Suggestions for dinner")
    street_food: List[str] = Field(..., description="Recommendations for street food or casual local eats")
    desserts: List[str] = Field(..., description="Local desserts to try")
    beverages: List[str] = Field(..., description="Local drinks or beverages to try")
    vegetarian_options: List[str] = Field(..., description="Specific vegetarian or vegan options and local dishes")
    budget_friendly_options: List[str] = Field(..., description="Ideas for cheap, budget-friendly meals")
    premium_dining_options: Optional[List[str]] = Field(None, description="Ideas for fine dining or premium experiences if budget allows")
    food_safety_tips: List[str] = Field(..., description="Important food safety and water tips for the destination")
    estimated_daily_food_budget: int = Field(..., description="The estimated daily budget required for food in the specified currency")
    reasoning: str = Field(..., description="Brief explanation of how this culinary plan matches the user's profile and budget")
