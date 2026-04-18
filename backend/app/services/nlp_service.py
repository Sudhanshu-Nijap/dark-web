import logging

log = logging.getLogger("shadowecho_nlp")

def extract_keywords(query: str) -> dict:
    """Step 1: NLP Query Processing (Simple Rule-Based)."""
    log.info(f"NLP: Extracting keywords from query: {query}")
    
    org = None
    keywords = []
    
    leak_words = ["leak", "breach", "dump", "hack", "exposed", "combination", "database", "creds"]
    
    words = query.lower().split()
    
    for w in words:
        if w in leak_words:
            keywords.append(w)
            
    # Simple org detection: First non-leak word or capitalization hint
    # For now, let's pick the first word that's not in leak_words
    potential_orgs = [w for w in query.split() if w.lower() not in leak_words and len(w) > 2]
    if potential_orgs:
        org = potential_orgs[0]
        
    return {
        "organization": org or "Global Unknown",
        "keywords": keywords if keywords else ["general"],
        "raw_query": query
    }
