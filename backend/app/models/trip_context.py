from pydantic import BaseModel, Field
from typing import List, Optional

class TripContext(BaseModel):
    destination: str = Field(..., description="The destination city or region")
    country: Optional[str] = Field(None, description="The country of the destination, if inferable")
    travel_dates: Optional[str] = Field(None, description="The specific travel dates if provided")
    days: int = Field(..., description="Number of days for the trip")
    budget: int = Field(..., description="Total budget amount")
    currency: str = Field(..., description="Currency of the budget")
    travelers: str = Field(..., description="Description of who is traveling (e.g., Solo, Family)")
    travel_style: str = Field(..., description="Pace and style of travel (e.g., Relaxed, Fast-Paced)")
    food_preferences: str = Field(..., description="Preferred food styles")
    travel_interests: List[str] = Field(..., description="List of core interests (e.g., Beach, History)")
    accommodation_preference: str = Field(..., description="Preferred type of accommodation")
    special_notes: Optional[str] = Field(None, description="Any additional user notes or requests")
    trip_summary: str = Field(..., description="A short 2-3 sentence summary of the trip intent")
