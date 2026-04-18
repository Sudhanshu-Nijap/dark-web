import requests
import random
import re
import os
import json
import time
from bs4 import BeautifulSoup
from typing import List, Dict, Optional, Any
from models import ScrapedResult
from services.scoring import calculate_relevance_score

# ── Optimized Configuration ───────────────────────────────────────────────────

# Flagship Tor-optimized User-Agents
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; rv:109.0) Gecko/20100101 Firefox/115.0",
    "Mozilla/5.0 (X11; Linux x86_64; rv:102.0) Gecko/20100101 Firefox/102.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/113.0"
]

# Advanced PII & Leak Detection Patterns
LEAK_PATTERNS = {
    "email": r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',
    "bitcoin": r'\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b',
    "ethereum": r'\b0x[a-fA-F0-9]{40}\b',
    "api_key": r'(?:api|secret|token|key)[_-]?(\b[a-zA-Z0-9]{32,64}\b)',
    "private_key": r'-----BEGIN (?:RSA|OPENSSH) PRIVATE KEY-----',
    "phone": r'\b(?:\+\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b'
}

class DarkDumpScraper:
    def __init__(self, use_tor=False):
        self.use_tor = use_tor
        self._cached_port = None
        self._last_port_check = 0
        self.ahmia_base = "http://juhanurmihxlp77nkq76vuj3cy2y4w3h6yofum6th73howbqwkh7id.onion" if use_tor else "https://ahmia.fi"
        self.ahmia_search = f"{self.ahmia_base}/search/?q="

    def _get_tor_port(self) -> Optional[int]:
        """Dynamically detects the active Tor port (9150/9050) with 60s caching."""
        now = time.time()
        if self._cached_port and (now - self._last_port_check < 60):
            return self._cached_port

        import socket
        for port in [9150, 9050]:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                s.settimeout(0.5)
                if s.connect_ex(('127.0.0.1', port)) == 0:
                    print(f"[Tor:Live] Active circuit detected on port {port}")
                    self._cached_port = port
                    self._last_port_check = now
                    return port
        
        # If we previously had a port but it's now down
        if self._cached_port:
            print("[Tor:Warn] Previously active Tor circuit is now unreachable.")
            self._cached_port = None
        
        self._last_port_check = now
        return None

    def _get_proxy_config(self, force_onion=False) -> Dict[str, str]:
        """Returns proxy config. If force_onion is True, requires Tor or raises Exception."""
        port = self._get_tor_port()
        if port:
            return {
                'http': f'socks5h://127.0.0.1:{port}',
                'https': f'socks5h://127.0.0.1:{port}'
            }
        
        if force_onion:
            raise ConnectionError("Tor Service Required (.onion targets are unreachable without an active Tor circuit). Please start Tor Browser.")
        
        return {} # Clearnet fallback

    def _get_headers(self):
        return {'User-Agent': random.choice(USER_AGENTS)}

    def clean_html(self, soup: BeautifulSoup) -> str:
        """Removes underlying code noise but strictly preserves all page readable text layout."""
        for tag in soup(["script", "style", "noscript"]):
            tag.decompose()
        return "\n".join([line.strip() for line in soup.get_text(separator="\n", strip=True).splitlines() if line.strip()])

    async def universal_search_async(self, engine_name: str, base_url: str, query: str, amount: int = 10) -> List[Dict]:
        """
        Generic Playwright-based search discovery. 
        Highly resilient: tries standard 'q' parameter first, then falls back to manual injection.
        """
        from playwright.async_api import async_playwright
        
        print(f"[Discovery:{engine_name}] Starting search for: {query}...")
        
        async with async_playwright() as pw:
            port = self._get_tor_port()
            is_onion = ".onion" in base_url
            
            launch_args = ["--no-sandbox", "--disable-dev-shm-usage", "--disable-blink-features=AutomationControlled"]
            if port:
                launch_args.append(f"--proxy-server=socks5://127.0.0.1:{port}")
            elif is_onion:
                print(f"[Discovery:{engine_name}] Critical: Tor offline. Skipping .onion engine.")
                return []

            browser = await pw.chromium.launch(headless=True, args=launch_args)
            context = await browser.new_context(
                user_agent=random.choice(USER_AGENTS),
                viewport={'width': 1280, 'height': 800}
            )
            page = await context.new_page()

            try:
                # 1. Direct URL injection (most efficient)
                # We try different common query params
                encoded_query = query.replace(' ', '+')
                search_urls = [
                    f"{base_url.rstrip('/')}/search/?q={encoded_query}",
                    f"{base_url.rstrip('/')}/search.php?q={encoded_query}",
                    f"{base_url.rstrip('/')}/?q={encoded_query}",
                    f"{base_url.rstrip('/')}/search?q={encoded_query}"
                ]
                
                results = []
                for s_url in search_urls:
                    try:
                        await page.goto(s_url, wait_until="domcontentloaded", timeout=45000)
                        # Detection logic: look for .onion links after loading
                        await page.wait_for_timeout(3000) # Wait for JS hydration
                        
                        raw_results = await page.evaluate("""
                            () => {
                                const links = Array.from(document.querySelectorAll('a[href*=".onion"]'));
                                return links.map(a => {
                                    const container = a.parentElement;
                                    return {
                                        title: container.innerText.split('\\n')[0].substring(0, 100) || "No Title",
                                        url: a.href,
                                        description: container.innerText.substring(0, 200)
                                    };
                                }).filter(r => r.url.includes('.onion'));
                            }
                        """)
                        if raw_results:
                            results = raw_results
                            break
                    except: continue

                # 2. Cleanup and Deduplicate
                final_results = []
                seen_urls = set()
                for r in results:
                    # Clean URL to base onion
                    match = re.search(r'([a-z2-7]{16,56}\.onion)', r['url'].lower())
                    if match:
                        clean_url = f"http://{match.group(1)}"
                        if clean_url not in seen_urls:
                            final_results.append({
                                "title": r['title'].strip(),
                                "url": clean_url,
                                "description": r['description'].strip() or "No description available"
                            })
                            seen_urls.add(clean_url)

                print(f"[Discovery:{engine_name}] Success. Extracted {len(final_results)} targets.")
                return final_results[:amount]

            except Exception as e:
                print(f"[Discovery:{engine_name}] Failed: {str(e)[:100]}")
                return []
            finally:
                await browser.close()

    def universal_search(self, engine_name: str, base_url: str, query: str, amount: int = 10) -> List[Dict]:
        """
        Synchronous bridge for universal_search_async.
        Necessary for multi-threaded Windows environments using async Playwright.
        """
        import asyncio
        import sys
        
        # On Windows, we must ensure the ProactorEventLoop is used by asyncio.run
        if sys.platform == 'win32':
            asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
            
        try:
            return asyncio.run(self.universal_search_async(engine_name, base_url, query, amount))
        except Exception as e:
            print(f"[Search:BridgeError] {engine_name} failed: {e}")
            return []

    def search_ahmia(self, query: str, amount: int = 20) -> List[Dict]:
        """Legacy wrapper for Ahmia specialized search."""
        return self.universal_search("Ahmia", "https://ahmia.fi", query, amount)

    def extract_intel(self, soup: BeautifulSoup, url: str) -> Dict[str, Any]:
        """Unified extraction logic for intelligence gathering."""
        # 0. Load Threat Patterns (Categorized)
        try:
            config_path = os.path.join(os.path.dirname(__file__), '..', 'threat_config.json')
            with open(config_path, 'r') as f:
                threat_config = json.load(f)
        except Exception as e:
            print(f"[Threat:Error] Config load failed: {e}")
            threat_config = {"leak_patterns": {}, "threat_keywords": []}

        # 1. Basic Metadata
        metadata = {
            "title": soup.title.string.strip() if soup.title and soup.title.string else "Untitled",
            "description": "",
            "keywords": [],
            "author": "",
            "fonts": []
        }
        
        for meta in soup.find_all('meta'):
            name = meta.get('name', '').lower()
            cont = meta.get('content', '')
            if not cont: continue
            
            if name in ['description', 'abstract']: metadata['description'] = cont
            elif name in ['keywords', 'tags']: metadata['keywords'] = [k.strip() for k in cont.split(',')]
            elif name in ['author', 'creator']: metadata['author'] = cont

        if not metadata['description']:
            for p in soup.find_all('p'):
                text = p.get_text(separator=' ', strip=True)
                if len(text) > 30:
                    metadata['description'] = (text[:200] + "...") if len(text) > 200 else text
                    break

        if metadata['title'] == "Untitled":
            h1 = soup.find('h1')
            if h1: metadata['title'] = h1.get_text(strip=True)[:100]

        fonts_found = set()
        for link in soup.find_all('link', href=True):
            href = link.get('href', '')
            if 'font' in href.lower() or 'googleapis.com/css' in href.lower():
                fonts_found.add(href)
        
        for style in soup.find_all('style'):
            if style.string:
                for match in re.findall(r'font-family:\s*([^;\}]+)', style.string, re.I):
                    fonts_found.add(match.strip().strip("'\""))

        for tag in soup.find_all(style=re.compile(r'font-family:', re.I)):
            for match in re.findall(r'font-family:\s*([^;]+)', tag.get('style', ''), re.I):
                fonts_found.add(match.strip().strip("'\""))

        metadata['fonts'] = list(fonts_found)[:20]

        # 2. Text Intelligence & Deep Leak Detection
        text_content = self.clean_html(soup)
        title = metadata["title"]
        
        # We categorize leaks based on the threat_config
        leaked_data = {}
        
        # Legacy/Standard patterns first
        for leak_type, pattern in LEAK_PATTERNS.items():
            matches = list(set(re.findall(pattern, text_content, re.IGNORECASE)))
            if matches:
                leaked_data[leak_type] = matches

        # Specialized categorized patterns from JSON
        patterns = threat_config.get("leak_patterns", {})
        for category, cat_patterns in patterns.items():
            if category not in leaked_data:
                leaked_data[category] = []
            
            for p_name, p_raw in cat_patterns.items():
                try:
                    # The patterns in JSON are strings like "r'...'". We need to eval or strip.
                    # Strip "r'" and "'"
                    p_clean = p_raw.strip().lstrip("r'").rstrip("'")
                    matches = list(set(re.findall(p_clean, text_content, re.IGNORECASE)))
                    if matches:
                        # Normalize matches (flattening tuples if needed)
                        flat_matches = []
                        for m in matches:
                            if isinstance(m, tuple): flat_matches.append(":".join(m))
                            else: flat_matches.append(str(m))
                        leaked_data[category].extend(flat_matches)
                except Exception as e:
                    print(f"[Threat:PatternErr] {category}/{p_name}: {e}")

        # Final cleanup of leaked_data (unique values)
        leaked_data = {k: list(set(v)) for k, v in leaked_data.items() if v}

        # 3. Image Evidence extraction
        images = []
        for img in soup.find_all('img'):
            src = img.get('src')
            if src and not src.startswith('data:image'):
                abs_src = src if src.startswith('http') else f"{url.rstrip('/')}/{src.lstrip('/')}"
                images.append(abs_src)

        # 4. Link Discovery (.onion only)
        internal_links = []
        for a in soup.find_all('a', href=True):
            href = a['href']
            if ".onion" in href:
                abs_href = href if href.startswith('http') else f"{url.rstrip('/')}/{href.lstrip('/')}"
                if abs_href not in internal_links:
                    internal_links.append(abs_href)

        # Inject discovered onion links into leaked data directly
        if internal_links:
            leaked_data['onion_links'] = internal_links[:50]

        return {
            "title": title,
            "text": text_content,
            "leaks": leaked_data,
            "metadata": metadata,
            "images": list(dict.fromkeys(images))[:50],
            "internal_links": internal_links[:50]
        }

    async def playwright_scrape(self, url: str) -> Optional[str]:
        """Internal async method for JS-rendered scraping via Tor."""
        try:
            from playwright.async_api import async_playwright
            async with async_playwright() as pw:
                port = self._get_tor_port()
                is_onion = ".onion" in url
                
                if not port and is_onion:
                    print(f"[Scraper:Error] Cannot scrape {url} - Tor is offline.")
                    return None

                launch_args = ["--no-sandbox", "--disable-dev-shm-usage"]
                if port:
                    launch_args.append(f"--proxy-server=socks5://127.0.0.1:{port}")

                browser = await pw.chromium.launch(headless=True, args=launch_args)
                
                context = await browser.new_context(
                    proxy={"server": f"socks5://127.0.0.1:{port}"} if port else None
                )
                page = await context.new_page()
                # Use high timeout for Tor
                await page.goto(url, wait_until="domcontentloaded", timeout=90000)
                html = await page.content()
                await browser.close()
                return html
        except Exception as e:
            print(f"[Scraper] Playwright failed: {e}")
            return None

    def scrape_onion(self, url: str, primary_keyword: str = "", secondary_keywords: List[str] = [], 
                     include_images: bool = False, use_js: Optional[bool] = None) -> Optional[ScrapedResult]:
        """Deep scrape an individual onion site with optional JS rendering."""
        try:
            start_time = time.time()
            html = None
            
            # Use Playwright if explicitly requested OR if it's an .onion site (default)
            if use_js is True or (use_js is None and ".onion" in url):
                import asyncio
                from concurrent.futures import ThreadPoolExecutor
                print(f"[Scraper] Launching Playwright for intelligence extraction on {url}...")
                
                try:
                    with ThreadPoolExecutor(max_workers=1) as executor:
                        future = executor.submit(asyncio.run, self.playwright_scrape(url))
                        html = future.result()
                except Exception as e:
                    print(f"[Scraper:Error] Async bridge failure for {url}: {e}")
                    html = None
            
            if not html:
                try:
                    headers = self._get_headers()
                    proxies = self._get_proxy_config(force_onion=".onion" in url)
                    response = requests.get(url, headers=headers, proxies=proxies, timeout=30)
                    if response.status_code == 200:
                        html = response.text
                except Exception as e:
                    print(f"[Scraper:Fallback] Fallback request failed: {e}")

            if not html:
                return None
                
            soup = BeautifulSoup(html, 'html.parser')
            intel = self.extract_intel(soup, url)
            
            # AI Intelligence Tagging
            ai_tags = {}
            try:
                from services.groq_nlp_engine import groq_nlp_engine
                nlp = groq_nlp_engine.parse_query(intel["text"][:1500])
                ai_tags = {
                    "topic": nlp.get("primary", "unknown"),
                    "confidence": nlp.get("confidence_score", 0.0)
                }
            except: pass

            score, matched_kws = calculate_relevance_score(intel["text"], intel["title"], primary_keyword, secondary_keywords)
            
            snippet = ""
            if matched_kws:
                match = re.search(f".{{0,100}}{re.escape(matched_kws[0])}.{{0,100}}", intel["text"], re.IGNORECASE)
                snippet = f"...{match.group(0)}..." if match else intel["text"][:200]
            
            return ScrapedResult(
                title=intel["title"],
                url=url,
                description=intel["metadata"].get('description', "Shadow intelligence index"),
                snippet=snippet or intel["text"][:200],
                full_text=intel["text"],
                score=score,
                matched_keywords=matched_kws,
                leaked_data=intel["leaks"],
                metadata={
                    **intel["metadata"], 
                    **ai_tags,
                    "leaks": intel["leaks"],
                    "stego_status": "pending_background"
                },
                emails=intel["leaks"].get("emails", intel["leaks"].get("email", [])),
                images=intel["images"],
                steganography_results=[]
            )
        except Exception as e:
            print(f"[Scraper] Critical failure on {url}: {e}")
            return None

    def analyze_site_images(self, image_urls: List[str]) -> List[str]:
        """
        Standalone, multi-threaded steganography scan for a list of target images.
        Designed for background execution 'at the same time after scraping'.
        """
        stego_results = []
        if not image_urls: return []
        
        from services.steganography import analyze_image_bytes
        from concurrent.futures import ThreadPoolExecutor, as_completed
        
        def download_and_analyze(img_url):
            try:
                print(f"[Stego:PostProcess] Scanning target: {img_url[:60]}")
                proxies = self._get_proxy_config(force_onion=".onion" in img_url)
                r = requests.get(img_url, proxies=proxies, timeout=12)
                if r.status_code == 200:
                    return analyze_image_bytes(r.content)
            except Exception as e:
                print(f"[Stego:Warn] Analysis failed for {img_url[:40]}: {e}")
            return []

        print(f"[Intelligence:Stego] Starting background scan for {len(image_urls)} images...")
        with ThreadPoolExecutor(max_workers=5) as stego_pool:
            futures = [stego_pool.submit(download_and_analyze, img) for img in image_urls[:50]]
            for future in as_completed(futures):
                stego_results.extend(future.result())
                
        return list(set(stego_results))
