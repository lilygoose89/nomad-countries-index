#!/usr/bin/env python3
"""Third Exa pass: cross-country reference indexes (internet speed, peace, health care, air quality,
LGBTQ+ legal climate, startup ecosystems). Full text via Exa /contents -> data/sources/context3.json"""
import json, os, sys, datetime, requests
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = os.environ.get("EXA_API_KEY") or sys.exit("Set EXA_API_KEY")
URLS = {
 "internet": "https://www.speedtest.net/global-index",
 "peace": "https://en.wikipedia.org/wiki/Global_Peace_Index",
 "health": "https://www.numbeo.com/health-care/rankings_by_country.jsp",
 "air": "https://www.iqair.com/world-most-polluted-countries",
 "lgbtq": "https://www.equaldex.com/equality-index",
 "startups": "https://www.startupblink.com/startupecosystem",
 "startups_wiki": "https://en.wikipedia.org/wiki/Startup_ecosystem",
}
r = requests.post("https://api.exa.ai/contents", headers={"x-api-key": KEY, "content-type": "application/json"},
                  json={"urls": list(URLS.values()), "text": {"maxCharacters": 120000}, "livecrawl": "fallback"}, timeout=180)
r.raise_for_status()
got = {x["url"].rstrip("/"): x for x in r.json().get("results", [])}
out = {"retrieved": datetime.date.today().isoformat(), "pages": {}}
for k, u in URLS.items():
    x = got.get(u.rstrip("/"), {})
    out["pages"][k] = {"url": u, "title": x.get("title"), "text": x.get("text", "")}
json.dump(out, open(os.path.join(ROOT, "data", "sources", "context3.json"), "w"), indent=1, ensure_ascii=False)
print({k: len(v["text"]) for k, v in out["pages"].items()})
