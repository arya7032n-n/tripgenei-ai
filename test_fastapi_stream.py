from fastapi import FastAPI
from fastapi.responses import StreamingResponse
import uvicorn
import time

app = FastAPI()

def fake_stream():
    yield "A"
    raise RuntimeError("Planner Agent failed to process request after 2 retries. Last error: Connection error.")
    yield "B"

def fake_stream_raise_immediately():
    raise RuntimeError("Planner Agent failed to process request after 2 retries. Last error: Connection error.")
    yield "B"

@app.get("/stream1")
def stream1():
    return StreamingResponse(fake_stream())

@app.get("/stream2")
def stream2():
    try:
        return StreamingResponse(fake_stream_raise_immediately())
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, port=8001)
