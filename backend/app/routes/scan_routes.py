from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
import logging
import datetime
import os
import requests

# Internal Services (Modular Alignment)
from app.services.nlp_service import extract_keywords
from app.services.monitoring_service import search_reddit, search_onion
from app.services.scoring import calculate_score
from app.services.alert_service import dispatch_alert

router = APIRouter()
log = logging.getLogger("shadowecho_scan")

class ScanRequest(BaseModel):
    query: str
    organization: str = "Internal"

@router.post("/scan")
def scan_endpoint(request: ScanRequest, background_tasks: BackgroundTasks):
    """
    ShadowEcho V8 Scan Pipeline (Asynchronous Background Mission).
    Orchestrates all OSINT & Dark Web sources without blocking.
    """
    log.info(f"V8 MISSION DISPATCHED: {request.query}")
    
    # ── Step 1: NLP Extraction (Instant) ──────────────────────────
    parsed = extract_keywords(request.query)
    target = parsed.get("organization", request.organization)

    # ── Heavy OSINT Task (Deferred to Background) ──────────────────
    def run_full_scan(target_org, raw_query):
        # ── Step 2-3: Parallel OSINT Discovery ───────────
        def safe_call(fn, *args):
            try: return fn(*args)
            except Exception as e:
                log.error(f"PILLAR FAILURE: {fn.__name__} - {e}")
                return [] if "search" in fn.__name__ or "check" in fn.__name__ else {}

        results = {
            "reddit":    [], # search_reddit is redundant as search_onion (v7) handles it
            "onion":     safe_call(search_onion, target_org)
        }
        
        # ── Step 4-5: Process & Push Individual Results ────
        GATEWAY_STORE_URL = os.getenv("GATEWAY_INTERNAL_URL", "http://localhost:5000/api/threats/internal/store")
        GATEWAY_PUSH_URL = os.getenv("GATEWAY_PUSH_URL", "http://localhost:5000/api/push-threat")

        # 🧠 ShadowMesh V8: Extraction of Individual Nodes
        for threat in results['onion']:
            # Align with Dashboard Search Filtering
            threat['search_query'] = raw_query
            threat['organization'] = target_org
            
            try:
                requests.post(GATEWAY_STORE_URL, json=threat, timeout=5)
                requests.post(GATEWAY_PUSH_URL, json=threat, timeout=5)
            except Exception as e:
                log.error(f"THREAT DISPATCH FAILED: {e}")

        # ── Step 7-8: Final Mission Summary ─────────────
        summary_result = {
            "organization": target_org,
            "search_query": raw_query,
            "source_type": "v8_scan",
            "title": f"V8 Intelligence Summary: {target_org}",
            "content": f"Multi-source intelligence extraction completed for {target_org}. Found {len(results['onion'])} nodes.",
            "risk_score": 0,
            "threat_category": "Vulnerability Intelligence",
            "post_url": "v8_internal_report",
            "results_summary": {
                "hits": len(results['onion'])
            },
            "created_at": datetime.datetime.now().isoformat()
        }

        try:
            requests.post(GATEWAY_STORE_URL, json=summary_result, timeout=5)
            requests.post(GATEWAY_PUSH_URL, json=summary_result, timeout=5)
        except Exception as e:
            log.error(f"SCAN SUMMARY STORAGE FAILED: {e}")

        # ── Step 9: Alert Dispatch (Temporarily Disabled by User Request) ──
        # dispatch_alert(risk_score, target_org, raw_query)

    # Dispatch to worker thread
    background_tasks.add_task(run_full_scan, target, request.query)

    return {
        "status": "mission_dispatched",
        "organization": target,
        "message": "ShadowMesh Intelligence Pipeline started in background.",
        "timestamp": datetime.datetime.now().isoformat()
    }
