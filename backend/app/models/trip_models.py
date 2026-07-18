from pydantic import BaseModel
from typing import List, Optional

class TripContext(BaseModel):
    destination: str
    dates: str
    budget: str
    travel_style: str
    travelers: str
    interests: List[str]
    food_preferences: List[str]
    accommodation_preferences: str

class BudgetPlan(BaseModel):
    hotel_budget: str
    food_budget: str
    transport_budget: str
    activities_budget: str
    emergency_budget: str

class StayRecommendation(BaseModel):
    accommodation_type: str
    hotel_suggestions: List[str]
    price_range: str
    reasoning: str

class WeatherReport(BaseModel):
    weather_summary: str
    travel_advice: str
    packing_notes: List[str]
    best_travel_time: str

class FoodRecommendation(BaseModel):
    local_foods: List[str]
    restaurants: List[str]
    budget_restaurants: List[str]
    vegetarian_options: List[str]
    must_try_foods: List[str]

class AttractionsRecommendation(BaseModel):
    nature: List[str]
    historical: List[str]
    shopping: List[str]
    adventure: List[str]
    family_attractions: List[str]
    hidden_gems: List[str]

class FinalTravelPlan(BaseModel):
    final_recommendation: str
    why_selected: str
    day_wise_itinerary: List[str]
    travel_tips: List[str]
    packing_summary: List[str]
    overall_budget_summary: str
