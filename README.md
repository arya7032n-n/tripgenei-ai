# TripGenei AI - Plan Smart. Travel Better.

TripGenei AI is the world's first travel operating system powered by specialized AI agents. This MVP showcases a clean, modular Multi-Agent Architecture built with Python/FastAPI on the backend and React/TypeScript/Tailwind on the frontend.

## Architecture Highlights
- **Frontend**: React + Vite, fully strictly typed using TypeScript. Styled utilizing Tailwind CSS with pixel-perfect implementation of the Stitch AI prototype. Data flows cleanly through Axios and custom hooks (`useTrip`).
- **Backend**: FastAPI + Python. A highly scalable AI orchestrator managing 7 distinct agents (`Planner`, `Budget`, `Stay`, `Weather`, `Food`, `Attractions`, `Decision`) communicating via structured Pydantic Models.
- **AI Integration**: Designed to be model-agnostic via an OpenAI-compatible interface configured for OmniRouter endpoints.

## Local Setup

### 1. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install fastapi uvicorn pydantic openai
uvicorn app.main:app --reload
```
Ensure you create a `.env` file containing `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `MODEL_NAME`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Production Readiness
This project adheres to Clean Architecture. The AI orchestration is handled independently from the API layer, and the React frontend enforces strict boundaries between layout logic and data mutations.
