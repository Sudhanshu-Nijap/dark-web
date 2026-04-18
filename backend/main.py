from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from app.routes.scan_routes import router as scan_router
from app.tasks.worker import run_scrape_task

app = FastAPI(title="ShadowEcho Intelligence Engine", version="8.0.0")

# ── Step 5: CORS Configuration ───────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scan_router, prefix="/api/v8", tags=["Intelligence"])

class ScrapeRequest(BaseModel):
    query: str
    organization: str
    deep_scrape: bool = False
    max_pages: int = 5

class ScrapeResponse(BaseModel):
    task_id: str
    status: str

@app.get("/")
def health_check():
    return {"status": "online", "engine": "ShadowEcho Intelligence Engine"}

@app.post("/scrape", response_model=ScrapeResponse)
async def trigger_scrape(request: ScrapeRequest):
    # 🕵️ Dispatch to Celery worker
    task = run_scrape_task.delay(
        query=request.query,
        organization=request.organization,
        max_pages=request.max_pages
    )
    
    return {"task_id": task.id, "status": "queued"}
