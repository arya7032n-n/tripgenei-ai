from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import trip, pdf

app = FastAPI(title="TripGenei AI MVP", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(trip.router)
app.include_router(pdf.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to TripGenei AI API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/health/ai")
def ai_health_check():
    from app.services.ai_service import AIService
    try:
        client = AIService.get_client()
        # Verify the model is available (a simple list models call works for OpenAI API)
        models = client.models.list()
        return {
            "status": "ok",
            "provider": "OmniRoute / OpenAI Endpoint",
            "configured_model": AIService.get_model_name(),
            "available_models_count": len(list(models))
        }
    except Exception as e:
        return {
            "status": "error",
            "message": "AI Provider is unreachable. Verify OmniRoute is running on port 20128 and OPENAI_BASE_URL is correct.",
            "details": str(e)
        }
