#!/usr/bin/env python3
"""Second Exa pass: context factors. Searches per country for tourist arrivals, plus reference pages
(Numbeo cost of living, annual temperature, foreign-founded business evidence). Output: data/sources/context2.json"""
import json, os, sys, datetime, requests
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = os.environ.get("EXA_API_KEY") or sys.exit("Set EXA_API_KEY")
H = {"x-api-key": KEY, "content-type": "application/json"}
TODAY = datetime.date.today().isoformat()
def search(q, n=4, chars=1800, **kw):
    r = requests.post("https://api.exa.ai/search", headers=H, json={"query": q, "numResults": n, "contents": {"text": {"maxCharacters": chars}}, **kw}, timeout=60)
    r.raise_for_status()
    return [{"url": x["url"], "title": x.get("title"), "excerpt": x.get("text", "")} for x in r.json().get("results", [])]
def contents(urls, chars=80000):
    r = requests.post("https://api.exa.ai/contents", headers=H, json={"urls": urls, "text": {"maxCharacters": chars}}, timeout=120)
    r.raise_for_status()
    return [{"url": x["url"], "title": x.get("title"), "text": x.get("text", "")} for x in r.json().get("results", [])]
out = {"retrieved": TODAY, "arrivals": {}, "reference": {}, "founders": {}}
Q = {"Indonesia": "Indonesia foreign tourist arrivals 2025 BPS statistics million", "Philippines": "Philippines international visitor arrivals 2025 Department of Tourism million",
     "Estonia": "Estonia foreign visitors tourist arrivals 2025 Statistics Estonia", "Georgia": "Georgia international visitor trips 2025 Georgian National Tourism Administration",
     "Costa Rica": "Costa Rica international tourist arrivals 2025 ICT Instituto Costarricense de Turismo"}
for c, q in Q.items(): out["arrivals"][c] = search(q)
out["reference"]["numbeo"] = contents(["https://www.numbeo.com/cost-of-living/rankings_by_country.jsp"])
out["reference"]["temperature"] = contents(["https://en.wikipedia.org/wiki/List_of_countries_by_average_yearly_temperature"])
F = {"Estonia": "e-Residency companies established by e-residents number statistics", "Thailand": "foreign-owned businesses registered Thailand Department of Business Development foreign investors number",
     "Portugal": "foreign-founded startups Portugal immigrant entrepreneurs number Startup Portugal", "Georgia": "foreign-owned companies registered Georgia number non-resident founders",
     "Spain": "foreign entrepreneurs startups founded by foreigners Spain Startup Law residence permits granted number", "Malaysia": "DE Rantau pass approvals number digital nomads Malaysia MDEC"}
for c, q in F.items(): out["founders"][c] = search(q)
json.dump(out, open(os.path.join(ROOT, "data", "sources", "context2.json"), "w"), indent=1, ensure_ascii=False)
print({k: (len(v) if isinstance(v, list) else {a: len(b) for a, b in v.items()}) for k, v in out.items() if k != "retrieved"})
