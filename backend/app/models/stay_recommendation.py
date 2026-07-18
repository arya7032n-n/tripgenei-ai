from pydantic import BaseModel, Field
from typing import List

class StayRecommendation(BaseModel):
    destination: str = Field(..., description="The destination city or region")
    recommended_area: str = Field(..., description="The best neighborhood or area to stay in")
    accommodation_type: str = Field(..., description="Recommended type of accommodation (e.g., Resort, Villa, Hotel, Hostel)")
    estimated_price_per_night: str = Field(..., description="Estimated price range per night in the specified currency")
    recommended_budget: int = Field(..., description="The total recommended accommodation budget for the entire stay")
    reasoning: str = Field(..., description="Detailed explanation of why this area and type fit the traveler's profile")
    alternative_area: str = Field(..., description="An alternative neighborhood to consider")
    travel_tips: List[str] = Field(..., description="Practical tips for staying in this area")
    booking_advice: str = Field(..., description="Advice on when and how to book this type of accommodation")
