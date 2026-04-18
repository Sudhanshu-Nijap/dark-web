import sys
import os
import logging

# Ensure project root is in path
sys.path.append(os.getcwd())

from backend.app.core.tor import TorSessionManager

def test_tor():
    print("🚀 Starting ShadowEcho Tor Verification...")
    tor = TorSessionManager()
    
    if tor.verify_tor():
        print("✅ Tor Health Check: SUCCESS")
    else:
        print("❌ Tor Health Check: FAILED (Check if Tor is running on port 9050)")

if __name__ == "__main__":
    test_tor()
