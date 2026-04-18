import requests

def trigger_test_scan():
    # Bypassing gateway auth to hit backend directly for production verification
    url = "http://127.0.0.1:8000/api/v8/scan"
    payload = {
        "organization": "ShadowEcho Test Mission",
        "query": "bitcoin leak"
    }
    
    print(f"📡 Dispatching ShadowEcho V8 Mission directly to Backend {url}...")
    try:
        r = requests.post(url, json=payload, timeout=30)
        print(f"✅ Response ({r.status_code}): {r.text}")
    except Exception as e:
        print(f"❌ Mission Dispatch Failed: {e}")

if __name__ == "__main__":
    trigger_test_scan()
