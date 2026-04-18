import requests
from bs4 import BeautifulSoup
import re
import logging
import time
import random
import datetime
import hashlib
import os
from typing import List, Dict, Any, Optional
from urllib.parse import urljoin
from dotenv import load_dotenv

# Configure Logging
logging.basicConfig(level=logging.INFO)
log = logging.getLogger("shadowecho_scraper")
load_dotenv()

# --- THREAT INTELLIGENCE PATTERNS (V7 Aligned) ---
THREAT_CATEGORIES = {
    "credential_leak": ["password", "credential", "login", "combolist", "combo", "email:pass", "leak", "breach", "exposed", "dump", "hacked"],
    "financial_fraud": ["carding", "credit card", "bank", "cvv", "fullz", "paypal", "iban", "fraud", "scam", "billing"],
    "malware_op": ["rat", "malware", "ransomware", "botnet", "stealer", "infostealer", "payload", "infect", "backdoor", "c2"],
    "governance_leak": ["classified", "internal", "government", "aadhaar", "passport", "confidential", "sensitive", "restricted", "passport", "ssn"],
    "exploit_sale": ["exploit", "zero-day", "0day", "poc", "vulnerability", "cve-", "rce", "sqli", "xss", "bypass"],
    "network_access": ["rdp", "vps", "ssh", "admin access", "webshell", "root access", "api key", "token", "auth", "secret", "access", "entry"]
}

IOC_PATTERNS = {
    "ipv4": r"\b(?:\d{1,3}\.){3}\d{1,3}\b",
    "email": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
    "onion_url": r'http://[a-z2-7]{16,56}\.onion(?:/[^\s<>"]*)?',
}

class ThreatNLP:
    """ShadowMesh V7 Intelligence Engine (Aligned)."""
    def analyze(self, title: str, body: str) -> Dict[str, Any]:
        full_text = f"{title}\n{body}".lower()
        threat_score = 10
        detected_category = "general_threat"
        for cat, keywords in THREAT_CATEGORIES.items():
            hits = sum(1 for kw in keywords if kw in full_text)
            if hits > 0:
                score = hits * 15
                if score > threat_score:
                    threat_score = score
                    detected_category = cat
        iocs = []
        for ioc_type, pattern in IOC_PATTERNS.items():
            matches = list(set(re.findall(pattern, body)))[:5]
            for match in matches:
                iocs.append({"type": ioc_type, "value": match})
            threat_score += len(matches) * 5
        return {"threat_category": detected_category, "risk_score": min(100, threat_score), "iocs": iocs}

class OnionScraper:
    """ShadowMesh 5.0.3 Aligned - Surgical Dark Web Discovery with High-Reliability Fallbacks."""
    # Production Node Addresses
    AHMIA_ONION    = "http://juhanurmihxlp77nkq76vuj3cy2y4w3h6yofum6th73howbqwkh7id.onion/search/?q="
    AHMIA_MIRROR   = "https://ahmia.fi/search/?q=" # Reliable fallback mirror
    TORCH_V3       = "http://xmh57jrknzkhv6yhzmvp4z3d2yydn4y67yqz2z4y66p5d5d6t7n62dyd.onion/search/?q=" 
    HAYSTAK_V3     = "http://haystak5njsmn2hqkewecpaxetahtwhsbsa64jom2k22z5afxhnpxfid.onion/?q="

    def scrape(self, tor: Any, query: str) -> List[Dict]:
        discovered = []
        log.info(f"DISPATCHED Multi-Node Discovery Mission for: {query}")
        
        # Step 4: Add delay (VERY IMPORTANT)
        time.sleep(3) 

        # High-Reliability Strategy: Mirror Fallback if Tor is offline/unreliable
        if not tor.verify_tor():
            log.warning("🚩 Tor Offline — Engaging Surface Fallback (Clearnet Mirror)...")
            engines = [("Ahmia (Mirror)", self.AHMIA_MIRROR + query.replace(" ", "+"))]
        else:
            engines = [
                ("Ahmia (Onion)", self.AHMIA_ONION + query.replace(" ", "+")),
                ("Torch", self.TORCH_V3 + query.replace(" ", "+")),
                ("Haystak", self.HAYSTAK_V3 + query.replace(" ", "+"))
            ]
        
        for name, url in engines:
            try:
                log.info(f"📡 Probing Node: {name}...")
                r = tor.get(url, timeout=45) 
                
                # Ahmia High-Reliability Fallback Logic
                if name == "Ahmia (Onion)" and (not r or r.status_code != 200):
                    log.warning("⚠️ Ahmia Onion timed out. Engaging clearnet mirror fallback...")
                    r = tor.get(self.AHMIA_MIRROR + query.replace(" ", "+"), timeout=20)
                    name = "Ahmia (Mirror)"

                if r and r.status_code == 200:
                    results = self._parse_engine(r.text)
                    discovered.extend(results)
                    log.info(f"✅ Node {name} yielded {len(results)} intelligence segments")
                
                # Polite delay between nodes
                time.sleep(2)
                
                if len(discovered) >= 20: break
            except Exception as e:
                log.warning(f"Node {name} silent: {e}")
                continue
                
        return discovered[:30]

    def _parse_engine(self, html: str) -> List[Dict]:
        soup = BeautifulSoup(html, "html.parser")
        results = []
        for res in soup.select("li, .result, .listing, h4, h5, a[href*='.onion']"):
            link_el = res if res.name == "a" else res.select_one("a")
            if not link_el: continue
            
            purl = link_el.get("href", "")
            if ".onion" not in purl: continue
            
            title = link_el.get_text(strip=True) or "Intelligence Source"
            snippet = res.get_text(strip=True)[:500] if res.name != "a" else "Live node captured."
            
            results.append({"title": title, "content": snippet, "post_url": purl, "source_type": "onion"})
            if len(results) >= 15: break
        return results

class RedditScraper:
    """ShadowMesh 5.0.2 Aligned Reddit Intelligence."""
    NAME = "reddit"
    def scrape(self, query: str) -> List[Dict]:
        results = []
        # Step 2: Use requests.Session or clean headers
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        log.info(f"DISPATCHED Reddit Mission for: {query}")
        subs = ["netsec", "cybersecurity", "darknet", "LeaksDBD", "infosec"]
        for sub in subs:
            try:
                url = f"https://www.reddit.com/r/{sub}/search.json?q={query}&restrict_sr=1&sort=new&limit=25"
                r = requests.get(url, headers=headers, timeout=15)
                if r.status_code == 200:
                    children = r.json().get("data", {}).get("children", [])
                    for item in children:
                        d = item.get("data", {})
                        if not d.get("title"): continue
                        results.append({
                            "title": d.get("title", ""), 
                            "content": d.get("selftext", "")[:1000] or d.get("title", ""), 
                            "post_url": f"https://reddit.com{d.get('permalink', '')}", 
                            "source_type": self.NAME
                        })
                time.sleep(1) # Rate limit protection
            except Exception as e:
                log.debug(f"Reddit Sub {sub} failed: {e}")
            if len(results) >= 25: break
        return results

# PastebinScraper REMOVED per User Request

class OnionScraperMain:
    """The Main Aligned Orchestrator (V5.0.4 Production)."""
    NLP = ThreatNLP()
    def scrape_all(self, tor: Any, query: str) -> List[Dict]:
        all_raw = []
        # Discovery Missions
        all_raw.extend(OnionScraper().scrape(tor, query))
        all_raw.extend(RedditScraper().scrape(query))
        
        final_threats = []
        for item in all_raw:
            try:
                analysis = self.NLP.analyze(item["title"], item["content"])
                final_threats.append({
                    "record_id": hashlib.sha256(f"{item['title']}{item['post_url']}".encode()).hexdigest()[:12],
                    "title": item["title"], 
                    "content": item["content"], 
                    "source_type": item["source_type"],
                    "post_url": item["post_url"], 
                    "threat_category": analysis["threat_category"], 
                    "risk_score": analysis["risk_score"],
                    "iocs": analysis["iocs"], 
                    "timestamp": datetime.datetime.now().isoformat()
                })
            except Exception as e:
                log.error(f"Intelligence Processing Failure: {e}")
                
        log.info(f"MISSION COMPLETE: Captured {len(final_threats)} intelligence nodes.")
        return final_threats