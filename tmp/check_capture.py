import pymongo
from datetime import datetime, timedelta

def check_recent_threats():
    # Production Atlas URI
    MONGO_URI = "mongodb+srv://sudhanshun10b3720_db_user:Sudhu%402005@cluster0.qnj2231.mongodb.net/?appName=Cluster0"
    client = pymongo.MongoClient(MONGO_URI)
    
    print("✨ ShadowEcho Discovery Audit: Scanning Atlas Infrastructure...")
    
    # 0. List all databases to find the right one
    dbs = client.list_database_names()
    print(f"📁 Active Databases: {dbs}")
    
    # 1. Audit each database for 'threats'
    total_onion_count = 0
    for db_name in dbs:
        db = client[db_name]
        collections = db.list_collection_names()
        if "threats" in collections:
            count = db["threats"].count_documents({"source_type": "onion"})
            total_onion_count += count
            if count > 0:
                print(f"✅ Found {count} .onion links in [{db_name}.threats]")
                
                # Show some recent ones
                recent = db["threats"].find({"source_type": "onion"}).sort("_id", -1).limit(2)
                for doc in recent:
                    print(f"   - {doc.get('title')[:40]}... ({doc.get('post_url')[:30]}...)")

    if total_onion_count == 0:
        print("🚩 Yield Alert: 0 .onion links found in analyzed collections.")
        print("💡 TIP: The mission might still be in progress (3s delay + Tor latency).")
    else:
        print(f"\n🏆 Total Intelligence Yield: {total_onion_count} .onion nodes captured.")

if __name__ == "__main__":
    check_recent_threats()
