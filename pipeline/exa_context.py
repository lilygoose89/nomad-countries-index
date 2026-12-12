#!/usr/bin/env python3
"""Exa contents pass for context factors (slow or fixed to change).
Pulls full page text for a few cross-country reference pages via Exa /contents
and saves them to data/sources/context.json with retrieval dates."""
import json, os, sys, datetime, requests
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = os.environ.get("EXA_API_KEY") or sys.exit("Set EXA_API_KEY")
URLS = {
  "english": "https://www.ef.com/wwen/epi/",
  "tourism_profile": "https://en.wikipedia.org/wiki/World_Tourism_rankings",
}
r = requests.post("https://api.exa.ai/contents", headers={"x-api-key": KEY, "content-type": "application/json"},
                  json={"urls": list(URLS.values()), "text": {"maxCharacters": 60000}}, timeout=120)
r.raise_for_status()
res = {x["url"]: x for x in r.json().get("results", [])}
out = {"retrieved": datetime.date.today().isoformat(), "pages": {}}
for k, u in URLS.items():
    hit = res.get(u) or next((v for kk, v in res.items() if kk.rstrip("/") == u.rstrip("/")), {})
    out["pages"][k] = {"url": u, "title": hit.get("title"), "text": hit.get("text", "")}
json.dump(out, open(os.path.join(ROOT, "data", "sources", "context.json"), "w"), indent=1, ensure_ascii=False)
print({k: len(v["text"]) for k, v in out["pages"].items()})


# --- English proficiency: one Exa search per country for its EF EPI page ---
COUNTRIES = ["Thailand","Vietnam","Indonesia","Malaysia","Philippines","Portugal","Spain","Estonia","Georgia","Mexico","Colombia","Costa Rica"]
eng = {"retrieved": out["retrieved"], "results": {}}
for c in COUNTRIES:
    rr = requests.post("https://api.exa.ai/search", headers={"x-api-key": KEY, "content-type": "application/json"},
        json={"query": "EF English Proficiency Index " + c + " ranking score", "numResults": 3, "includeDomains": ["ef.com"],
              "contents": {"text": {"maxCharacters": 2500}}}, timeout=60)
    rr.raise_for_status()
    eng["results"][c] = [{"url": x.get("url"), "title": x.get("title"), "excerpt": x.get("text", "")} for x in rr.json().get("results", [])]
json.dump(eng, open(os.path.join(ROOT, "data", "sources", "context_english.json"), "w"), indent=1, ensure_ascii=False)
print("english", sum(len(v) for v in eng["results"].values()))
