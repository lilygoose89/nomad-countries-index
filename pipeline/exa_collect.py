#!/usr/bin/env python3
"""Exa collection pipeline for the Nomad Countries Index.

For every country x factor, asks Exa (search + contents) for official sources,
and writes raw results (URL, title, excerpt, retrieval date) to data/sources/<CODE>.json.
Reads the API key from env EXA_API_KEY. Never logs the key.
"""
import json, os, sys, datetime, concurrent.futures as cf
import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "sources")
KEY = os.environ.get("EXA_API_KEY")
TODAY = datetime.date.today().isoformat()

COUNTRIES = {
  "TH": "Thailand", "VN": "Vietnam", "ID": "Indonesia", "MY": "Malaysia",
  "PH": "Philippines", "PT": "Portugal", "ES": "Spain", "EE": "Estonia",
  "GE": "Georgia", "MX": "Mexico", "CO": "Colombia", "CR": "Costa Rica",
}
FACTORS = {
  "nomad_visa": "{c} official digital nomad remote worker visa requirements duration renewal",
  "startup_visa": "{c} official startup visa entrepreneur residence permit for foreign founders",
  "bank_account": "{c} can foreigners open a bank account requirements non-resident",
  "business_registration": "{c} how foreigners register a company official government business registration",
  "remote_tax": "{c} tax residency rules for remote workers digital nomads foreign income",
  "community": "{c} digital nomad festival conference coworking community association",
}

def exa(query):
    r = requests.post("https://api.exa.ai/search",
        headers={"x-api-key": KEY, "content-type": "application/json"},
        json={"query": query, "numResults": 5, "type": "auto",
              "contents": {"text": {"maxCharacters": 1500}}}, timeout=60)
    r.raise_for_status()
    return r.json()

def job(code, fkey):
    q = FACTORS[fkey].format(c=COUNTRIES[code])
    try:
        data = exa(q)
        results = [{"url": x.get("url"), "title": x.get("title"),
                    "published": x.get("publishedDate"),
                    "excerpt": (x.get("text") or "")[:1500]} for x in data.get("results", [])]
        return code, fkey, {"query": q, "retrieved": TODAY, "results": results}
    except Exception as e:
        return code, fkey, {"query": q, "retrieved": TODAY, "error": type(e).__name__, "results": []}

def main():
    if not KEY:
        sys.exit("Set EXA_API_KEY")
    os.makedirs(OUT, exist_ok=True)
    out = {c: {"country": n, "retrieved": TODAY, "factors": {}} for c, n in COUNTRIES.items()}
    with cf.ThreadPoolExecutor(8) as ex:
        for code, fkey, res in ex.map(lambda a: job(*a), [(c, f) for c in COUNTRIES for f in FACTORS]):
            out[code]["factors"][fkey] = res
    total = 0
    for c, d in out.items():
        total += sum(len(f["results"]) for f in d["factors"].values())
        with open(os.path.join(OUT, c + ".json"), "w") as fh:
            json.dump(d, fh, indent=1, ensure_ascii=False)
    print("countries", len(out), "queries", len(out) * len(FACTORS), "results", total)

if __name__ == "__main__":
    main()
