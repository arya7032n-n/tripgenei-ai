from pydantic import BaseModel, Field
from typing import List, Optional

class WeatherReport(BaseModel):
    destination: str = Field(..., description="The destination city or region being analyzed")
    expected_temperature: str = Field(..., description="The expected temperature range (e.g., '25°C - 32°C')")
    weather_condition: str = Field(..., description="The expected general weather condition (e.g., 'Sunny', 'Rainy', 'Cloudy')")
    humidity: str = Field(..., description="Estimated humidity level (e.g., 'High', 'Moderate', '60%')")
    rain_probability: str = Field(..., description="Estimated probability of rain (e.g., 'Low', '20%')")
    uv_index: str = Field(..., description="Estimated UV index (e.g., 'High', '8')")
    best_time_to_visit: str = Field(..., description="Is this the best time to visit? Briefly explain why or why not.")
    clothing_recommendations: List[str] = Field(..., description="List of 3-5 clothing recommendations based on the weather")
    packing_items: List[str] = Field(..., description="List of 3-5 specific non-clothing packing items (e.g., 'Umbrella', 'Sunscreen')")
    weather_warnings: Optional[str] = Field(None, description="Any weather warnings or risks (e.g., 'Monsoon season', 'Heatwave')")
    season_summary: str = Field(..., description="A short summary distinguishing between estimated seasonal guidance and precise forecasts")
    travel_advice: str = Field(..., description="Practical weather-related travel advice for the activities planned")
