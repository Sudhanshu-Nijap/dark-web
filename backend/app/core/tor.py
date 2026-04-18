import requests
import stem.control
import time
import logging
from typing import Optional
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# Configure Logging
logging.basicConfig(level=logging.INFO)
log = logging.getLogger("shadowecho_tor")

from dotenv import load_dotenv
import os
load_dotenv()

class TorSessionManager:
    """Manages Tor SOCKS5 sessions with production stability fixes."""
    
    # Core Production Pipeline Ports
    # 9050: Standalone Service (Production)
    # 9150: Tor Browser Bundle (User environment)
    TOR_PORTS = [9050, 9150]
    
    def __init__(self):
        self.session: Optional[requests.Session] = None
        self.request_count = 0
        self.circuit_count = 0
        self.tor_available = False
        self._initialize_tor()

    def _initialize_tor(self):
        """Builds a robust Tor session with production-grade settings."""
        
        for port in self.TOR_PORTS:
            proxy = f"socks5h://127.0.0.1:{port}"
            log.info(f"🔍 Probing Tor on port {port}...")
            
            s = requests.Session()
            s.proxies = {"http": proxy, "https": proxy}
            s.headers.update({
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; rv:115.0) Gecko/20100101 Firefox/115.0",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            })
            
            retry = Retry(total=5, backoff_factor=1, status_forcelist=[500, 502, 503, 504])
            s.mount("https://", HTTPAdapter(max_retries=retry))
            s.mount("http://", HTTPAdapter(max_retries=retry))
            
            self.session = s
            if self.check_tor():
                self.tor_available = True
                log.info(f"✅ ShadowEcho Production Tor Pipeline: ONLINE (Port {port})")
                return
                
        log.warning("⚠️ Tor service not detected on 9050/9150. Using surface-fallback mode.")
        self.session = requests.Session()
        self.tor_available = False

    def check_tor(self) -> bool:
        """Step 3: Robust Tor Health Check via external verification (httpbin)."""
        if not self.session: return False
        try:
            # We use httpbin to verify our IP is actually routed through Tor/Proxy
            r = self.session.get("http://httpbin.org/ip", timeout=15)
            if r.status_code == 200:
                log.info(f"✅ Tor Connectivity Confirmed. Exit Node IP: {r.json().get('origin')}")
                return True
            return False
        except Exception as e:
            log.error(f"❌ Tor Health Check Failed: {str(e)}")
            return False

    def verify_tor(self) -> bool:
        return self.tor_available

    def renew_circuit(self):
        """Send NEWNYM signal to Tor control port (9051) to get a new circuit."""
        try:
            # Control port for 9050 is usually 9051
            with stem.control.Controller.from_port(port=9051) as ctrl:
                ctrl.authenticate() 
                ctrl.signal(stem.Signal.NEWNYM)
                self.circuit_count += 1
                log.info(f"🔄 Tor circuit renewed (#{self.circuit_count})")
                time.sleep(3) # Wait for circuit stabilization
        except Exception:
            log.debug("Tor circuit renewal skipped (Control port inaccessible)")

    def get(self, url: str, **kwargs) -> Optional[requests.Response]:
        """Generic GET through Tor with support for headers, timeouts, and smart renewal."""
        if not self.session:
            self._initialize_tor()
            
        if not self.session:
            return None
            
        try:
            # Clean up V7 specific flags
            kwargs.pop('tor', None)
            
            # Default timeout for slow .onion nodes
            if 'timeout' not in kwargs:
                kwargs['timeout'] = 90
                
            resp = self.session.get(url, **kwargs)
            self.request_count += 1
            
            # Smart circuit renewal every 15 captures
            if self.request_count % 15 == 0:
                self.renew_circuit()
                
            return resp
        except Exception as e:
            log.error(f"GET {url[:60]} failed: {e}")
            if "SOCKS" in str(e) or "Connection refused" in str(e):
                self.tor_available = False
            return None

