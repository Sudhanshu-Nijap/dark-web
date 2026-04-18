from celery import Celery
import os
import logging
import datetime
import requests
from dotenv import load_dotenv

# Configure Logging (ASCII-only for Windows)
logging.basicConfig(level=logging.INFO)
log = logging.getLogger("shadowecho_worker")

# Load environment variables explicitly from the backend directory
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env')
load_dotenv(dotenv_path=env_path)

from app.services.scrapper_v7 import OnionScraperMain
from app.core.tor import TorSessionManager

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
celery_app = Celery("shadowecho_tasks", broker=REDIS_URL, backend=REDIS_URL)

# 🛠️ Celery 6.0 Readiness & Stability Fix
celery_app.conf.broker_connection_retry_on_startup = True

@celery_app.task(name="run_scrape_task")
def run_scrape_task(query: str, organization: str, max_pages: int = 5):
    """Background task with Full Alignment (ShadowMesh 7.5.1)."""
    log.info(f"STARTING mission for: {query} (Org: {organization})")
    
    try:
        # 1. Initialize Tor (ShadowMesh 5.0.3 Auto-Detection)
        tor = TorSessionManager()
        if not tor.verify_tor():
            log.warning("⚠️ Tor not detected — proceeding with surface intelligence fallback")
        else:
            log.info("✅ High-Tunnel Tor connection active")

        # 2. Multi-Source Hyper-Powered Intelligence (ShadowMesh 7.5.1)
        scraper = OnionScraperMain()
        raw_results = scraper.scrape_all(tor, query)
        log.info(f"PACKAGING {len(raw_results)} intelligence segments")

        # 3. Full Schema Alignment (Mapping Scraper -> Gateway/DB)
        aligned_results = []
        for res in raw_results:
            # Clean Evidence: Ensure .onion.sh bridge doesn't leak into raw evidence link
            purl = res["post_url"]
            if res["source_type"] == "onion" and ".onion.sh" in purl:
                purl = purl.replace(".onion.sh", ".onion").replace("https://", "http://")
            
            aligned = {
                "organization": organization,
                "source_type": res.get("source_type", "onion"),
                "title": res.get("title", "Discovery Segment"),
                "content": res.get("content", "No content extracted"), # Aligned with V7.5
                "post_url": purl,
                "threat_category": res.get("threat_category", "general"), # Aligned with V7.5
                "severity": res.get("severity", "MEDIUM"),
                "risk_score": res.get("risk_score", 0), # Aligned with V7.5
                "iocs": res.get("iocs", []),
                "created_at": res.get("timestamp", datetime.datetime.now().isoformat())
            }
            aligned_results.append(aligned)

        # 4. Push Results to Gateway
        GATEWAY_STORE_URL = os.getenv("GATEWAY_INTERNAL_URL", "http://localhost:5000/api/threats/internal/store")
        GATEWAY_PUSH_URL = os.getenv("GATEWAY_PUSH_URL", "http://localhost:5000/api/push-threat")
        
        for result in aligned_results:
            try:
                # Store in MongoDB (via Gateway)
                requests.post(GATEWAY_STORE_URL, json=result, timeout=10)
                # Push to Socket.io Dashboard (via Gateway)
                requests.post(GATEWAY_PUSH_URL, json=result, timeout=10)
            except Exception as e:
                log.error(f"FAILURE on data flow: {e}")

        log.info(f"MISSION COMPLETE: Processed {len(aligned_results)} aligned threats.")
        return {"status": "completed", "results_count": len(aligned_results)}

    except Exception as e:
        log.error(f"CRASH: Worker task failed: {e}")
        return {"status": "failed", "error": str(e)}
