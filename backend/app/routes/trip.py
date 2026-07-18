import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
from app.services.orchestrator import Orchestrator

router = APIRouter(prefix="/trip", tags=["trip"])
orchestrator = Orchestrator()

class TripCreateRequest(BaseModel):
    destination: str
    days: int
    dates: Optional[str] = None
    budget: int
    currency: str
    travelers: str
    style: str
    accommodation: str
    food: str
    interests: List[str]
    notes: Optional[str] = None

@router.post("/create")
def create_trip(request: TripCreateRequest):
    try:
        raw_request = request.model_dump_json()
        return StreamingResponse(
            orchestrator.process_trip_request_stream(raw_request),
            media_type="text/event-stream"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{trip_id}")
def get_trip(trip_id: str) -> Dict[str, Any]:
    return {"status": "success", "trip_id": trip_id, "data": {}}

@router.post("/save")
def save_trip(data: Dict[str, Any]) -> Dict[str, Any]:
    return {"status": "success", "message": "Trip saved"}
