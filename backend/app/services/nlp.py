import re
import ipaddress
import logging
from typing import List, Dict, Any

# Configure Logging
log = logging.getLogger("shadowecho_nlp")

THREAT_CATEGORIES = {
    "credential_leak": ["combolist", "combo", "passwords", "leak", "dump", "credentials", "stealer", "logs"],
    "malware": ["malware", "ransomware", "trojan", "rat", "botnet", "exploit", "c2", "cobalt strike"],
    "data_breach": ["database dump", "db dump", "sensitive data", "pii", "ssn", "aadhaar", "passport"],
    "financial_fraud": ["carding", "cvv", "fullz", "bank account", "crypto", "fraud"],
    "access_sale": ["rdp", "vpn", "ssh access", "shell access", "admin panel", "root access"]
}

SEVERITY_WEIGHTS = {
    "malware": 95,
    "exploit_sale": 92,
    "access_sale": 90,
    "data_breach": 85,
    "credential_leak": 75,
    "financial_fraud": 70,
    "unknown": 20
}

IOC_PATTERNS = {
    "ipv4": re.compile(r'\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b'),
    "email": re.compile(r'\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b'),
    "onion_url": re.compile(r'http://[a-z2-7]{16,56}\.onion', re.I),
    "btc_address": re.compile(r'\b(?:bc1|[13])[a-zA-HJ-NP-Z0-9]{25,39}\b'),
    "eth_address": re.compile(r'\b0x[a-fA-F0-9]{40}\b'),
    "aadhaar": re.compile(r'\b[2-9]\d{3}\s?\d{4}\s?\d{4}\b'),
}

class ThreatNLP:
    """Intelligence engine for classifying threats and extracting IOCs."""

    def analyze(self, title: str, body: str) -> Dict[str, Any]:
        """Runs the full NLP pipeline on a threat record."""
        text = f"{title}\n{body}".lower()
        
        # 1. Classification
        classification = self._classify(title.lower(), body.lower())
        
        # 2. IOC Extraction
        iocs = self._extract_iocs(text)
        
        # 3. Risk Scoring
        risk_score = self._compute_risk(classification["category"], classification["confidence"], iocs)
        
        return {
            "threat_category": classification["category"],
            "confidence": classification["confidence"],
            "matched_keywords": classification["matched_keywords"],
            "risk_score": risk_score,
            "iocs": iocs,
            "contains_pii": "aadhaar" in iocs
        }

    def _classify(self, title: str, body: str) -> Dict[str, Any]:
        scores = {}
        for cat, keywords in THREAT_CATEGORIES.items():
            hits = [kw for kw in keywords if kw in title or kw in body]
            # Title matches are weighted 3x
            hits_title = [kw for kw in keywords if kw in title]
            score = len(hits) + (len(hits_title) * 2)
            if score > 0:
                scores[cat] = {"score": score, "hits": list(set(hits))}

        if not scores:
            return {"category": "unknown", "confidence": 0.1, "matched_keywords": []}

        best_cat = max(scores, key=lambda x: scores[x]["score"])
        confidence = min(0.95, 0.4 + (scores[best_cat]["score"] * 0.1))
        
        return {
            "category": best_cat,
            "confidence": round(confidence, 2),
            "matched_keywords": scores[best_cat]["hits"]
        }

    def _extract_iocs(self, text: str) -> Dict[str, List[str]]:
        results = {}
        for name, pattern in IOC_PATTERNS.items():
            found = pattern.findall(text)
            # Filter IPs
            if name == "ipv4":
                found = [ip for ip in found if self._is_public_ip(ip)]
            if found:
                results[name] = list(set(found))[:20] # Cap per type
        return results

    def _is_public_ip(self, ip: str) -> bool:
        try:
            addr = ipaddress.ip_address(ip)
            return not (addr.is_private or addr.is_loopback)
        except:
            return False

    def _compute_risk(self, category: str, confidence: float, iocs: Dict) -> int:
        base = SEVERITY_WEIGHTS.get(category, 20)
        score = base * confidence
        
        # IOC Bonus
        ioc_count = sum(len(v) for v in iocs.values())
        score += min(15, ioc_count * 2)
        
        # PII Bonus
        if "aadhaar" in iocs: score += 10
        
        return min(100, int(score))
