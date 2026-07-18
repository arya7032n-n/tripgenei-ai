import logging
import json
import time
from typing import Dict, Any, Generator
from app.agents.planner_agent import PlannerAgent
from app.agents.budget_agent import BudgetAgent
from app.agents.weather_agent import WeatherAgent
from app.agents.stay_agent import StayAgent
from app.agents.food_agent import FoodAgent
from app.agents.attractions_agent import AttractionsAgent
from app.agents.trip_strategist_agent import TripStrategistAgent

logger = logging.getLogger("TripGenei_Orchestrator")

class Orchestrator:
    def __init__(self):
        self.planner = PlannerAgent()
        self.budget = BudgetAgent()
        self.weather = WeatherAgent()
        self.stay = StayAgent()
        self.food = FoodAgent()
        self.attractions = AttractionsAgent()
        self.strategist = TripStrategistAgent()

    def process_trip_request_stream(self, raw_request: str) -> Generator[str, None, None]:
        def create_event(event_type: str, agent_name: str, status: str, progress: int, message: str, execution_time: float, data: Dict[str, Any] = None):
            from datetime import datetime
            event_payload = {
                "event_type": event_type,
                "agent_name": agent_name,
                "status": status,
                "progress": progress,
                "message": message,
                "execution_time": execution_time,
                "timestamp": datetime.now().strftime("%H:%M:%S")
            }
            if data:
                event_payload["data"] = data
            return f"data: {json.dumps(event_payload)}\n\n"

        try:
            logger.info("Orchestrator: Starting streaming trip workflow.")
            
            # Planner
            start_t = time.time()
            yield create_event("progress", "Planner Agent", "running", 0, "Extracting travel preferences...", 0)
            trip_context = self.planner.run(raw_request)
            exec_t = round(time.time() - start_t, 2)
            yield create_event("progress", "Planner Agent", "completed", 14, "Trip context generated.", exec_t)
            
            # Budget
            start_t = time.time()
            yield create_event("progress", "Budget Agent", "running", 14, "Allocating travel budget...", 0)
            budget_plan = self.budget.run(trip_context)
            exec_t = round(time.time() - start_t, 2)
            yield create_event("progress", "Budget Agent", "completed", 28, "Budget allocation generated.", exec_t)
            
            # Weather
            start_t = time.time()
            yield create_event("progress", "Weather Agent", "running", 28, "Analyzing micro-climates...", 0)
            weather_report = self.weather.run(trip_context, budget_plan)
            exec_t = round(time.time() - start_t, 2)
            yield create_event("progress", "Weather Agent", "completed", 42, "Weather intelligence gathered.", exec_t)
            
            # Stay
            start_t = time.time()
            yield create_event("progress", "Stay Agent", "running", 42, "Hunting down accommodations...", 0)
            stay_recommendation = self.stay.run(trip_context, budget_plan, weather_report)
            exec_t = round(time.time() - start_t, 2)
            yield create_event("progress", "Stay Agent", "completed", 57, "Accommodation strategy generated.", exec_t)
            
            # Food
            start_t = time.time()
            yield create_event("progress", "Food Agent", "running", 57, "Curating culinary gems...", 0)
            food_recommendation = self.food.run(trip_context, budget_plan, weather_report, stay_recommendation)
            exec_t = round(time.time() - start_t, 2)
            yield create_event("progress", "Food Agent", "completed", 71, "Culinary plan generated.", exec_t)
            
            travel_analysis = {
                "trip_context": trip_context.model_dump(),
                "budget_plan": budget_plan.model_dump(),
                "weather_report": weather_report.model_dump(),
                "stay_recommendation": stay_recommendation.model_dump(),
                "food_recommendation": food_recommendation.model_dump()
            }
            
            # Attractions
            start_t = time.time()
            yield create_event("progress", "Attractions Agent", "running", 71, "Scanning for local experiences...", 0)
            attractions_recommendation = self.attractions.run(travel_analysis)
            exec_t = round(time.time() - start_t, 2)
            travel_analysis["attractions_recommendation"] = attractions_recommendation.model_dump()
            yield create_event("progress", "Attractions Agent", "completed", 85, "Activity plan generated.", exec_t)
            
            # Strategist
            start_t = time.time()
            yield create_event("progress", "Trip Strategist Agent", "running", 85, "Synthesizing final travel plan...", 0)
            final_travel_plan = self.strategist.run(travel_analysis)
            exec_t = round(time.time() - start_t, 2)
            
            # Final Event
            yield create_event("completed", "Trip Strategist Agent", "completed", 100, "Final itinerary finalized.", exec_t, final_travel_plan.model_dump())
            
        except Exception as e:
            logger.error(f"Workflow failed: {str(e)}")
            error_event = {
                "event_type": "error",
                "message": str(e)
            }
            yield f"data: {json.dumps(error_event)}\n\n"
