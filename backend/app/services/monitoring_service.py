import requests
import logging
import os
from typing import Any

log = logging.getLogger("shadowecho_monitoring")



# ── REDDIT DISCUSSIONS (Step 3.3) ─────────────────────────────────────────────
def search_reddit(query: str) -> list[dict]:
    """ShadowEcho Reddit OSINT (Step 3.3)."""
    log.info(f"OSINT Monitoring: Reddit discussion scan for '{query}'")
    
    headers = {"User-Agent": "ShadowEcho-V8 (CS Research)"}
    url = f"https://www.reddit.com/search.json?q={query}&sort=new&limit=10"
    
    try:
        res = requests.get(url, headers=headers, timeout=15)
        if res.status_code == 200:
            data = res.json()
            return [{"title": child['data']['title'], "post_url": child['data']['url'], "source": "reddit"} for child in data['data']['children']]
        return []
    except Exception as e:
        log.error(f"REDDIT FAIL: {e}")
        return []

# ── DARK WEB (V7 Discovery Logic) ──────────────────────────────────────────────
def search_onion(query: str) -> list[dict]:
    """Production V8 Discovery Logic for Dark Web Monitoring."""
    # Step 1: Switch to the authorized scraper engine
    from app.services.scraper import OnionScraperMain
    from app.core.tor import TorSessionManager
    
    try:
        # Step 2: Use the unified Tor session manager with Production Fixes
        tor = TorSessionManager()
        scraper = OnionScraperMain()
        
        # Step 3: Trigger multi-node discovery mission
        log.info(f"🕵️ ShadowEcho Engagement: Initiating Deep-Scan for '{query}'")
        results = scraper.scrape_all(tor, query)
        
        return results
    except Exception as e:
        log.warning(f"⚠️ DISCOVERY PIPELINE OFFLINE: {e}")
        return []
