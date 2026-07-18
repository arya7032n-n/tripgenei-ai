from pydantic import BaseModel, Field
from typing import List, Optional

class AttractionsRecommendation(BaseModel):
    destination: str = Field(..., description="The destination city or region")
    must_visit: List[str] = Field(..., description="List of essential must-visit attractions")
    hidden_gems: List[str] = Field(..., description="Lesser-known but highly recommended places")
    nature: Optional[List[str]] = Field(None, description="Parks, beaches, trails, and nature spots")
    historical: Optional[List[str]] = Field(None, description="Historical sites, monuments, and cultural landmarks")
    adventure: Optional[List[str]] = Field(None, description="Adventure activities or active experiences")
    shopping: Optional[List[str]] = Field(None, description="Markets, boutiques, or shopping districts")
    family_friendly: Optional[List[str]] = Field(None, description="Attractions specifically great for families/kids")
    nightlife: Optional[List[str]] = Field(None, description="Nightlife spots, evening entertainment, or sunset views")
    relaxation: Optional[List[str]] = Field(None, description="Spas, quiet spots, or relaxation areas")
    estimated_activity_budget: int = Field(..., description="Total estimated cost for the recommended activities")
    recommended_visit_order: List[str] = Field(..., description="Suggested logical grouping or order of visits based on location")
    travel_tips: List[str] = Field(..., description="Tips for visiting these attractions (e.g., booking in advance, dress codes)")
    reasoning: str = Field(..., description="Explanation of why these specific attractions fit the traveler's interests, budget, and weather")
