import json
import os
import sys

# Add the current directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.agents.planner_agent import PlannerAgent

raw_request = json.dumps({
    "destination": "Goa",
    "budget": 30000,
    "currency": "INR",
    "travelers": "Family",
    "style": "Relaxed",
    "days": 5,
    "interests": ["Beach", "Nature"],
    "food": "Mixed"
})

agent = PlannerAgent()
try:
    result = agent.run(raw_request)
    print("SUCCESS")
    print(result.model_dump_json(indent=2))
except Exception as e:
    print(f"FAILED: {e}")
