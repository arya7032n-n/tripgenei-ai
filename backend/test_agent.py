import asyncio
from app.agents.planner_agent import PlannerAgent
from dotenv import load_dotenv

load_dotenv()

agent = PlannerAgent()
raw_request = '{"destination":"London","days":7,"budget":3000,"currency":"USD","travelers":"1","style":"Relaxed","accommodation":"Hotels","food":"Local","interests":["Nature"]}'
print("Testing PlannerAgent...")
try:
    result = agent.run(raw_request)
    print("Success:")
    print(result.model_dump_json(indent=2))
except Exception as e:
    print("Failed:")
    print(e)
