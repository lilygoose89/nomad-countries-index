# Nomad Countries Index

**Live:** https://lilygoose89.github.io/nomad-countries-index/

A policy-lever index for remote talent. Open a country and see, in a few minutes, where it is strong, where it can do more, what it can't change quickly, and which levers it controls, with options and examples of countries already pulling each one. Every value links to its source.

> No hidden weights: every number sourced, every formula public, set your own.

## What's New
- **Choose Your View**: All, Visa, Banking, Business, Tax, Lifestyle and Context, Changeable Only, Fixed Only.
- **Set Your Priorities**: weight sliders seeded with the published defaults; the URL hash carries your weights (Shared View banner when loaded). Rows with under 75% of the view's weight sourced are marked Provisional and listed after fully sourced rows; unsourced values are missing, not zero.
- **Top Changes, Ranked** on every country page: priority = gap to best peer × published weight × peers ahead, each as an action plan (Specific, Measurable, Evidence, Timeline only when a source dates it). **Make My Brief** prints the chosen plans with sources and the disclaimer.
- **Community Weights** on Convex (`convex/`): `votes` table, `submitVote` mutation (validates 0–100 weights for known factors), `aggregate` query (mean weights and vote count). Shown beside the published formula, labelled with the vote count, refreshed every few seconds.
- **More data** via Exa (`pipeline/exa_context*.py`): internet speed (Speedtest Global Index), Global Peace Index, health care and cost of living (Numbeo), PM2.5 (IQAir), English (EF EPI), tourist arrivals, StartupBlink ecosystem rank, Equaldex legal index, double tax treaties.

## The Problem
Remote work policy debates run on opinion. For every study saying remote workers matter, someone waves another saying they don't. Policymakers rarely know what actually matters to remote workers, or which levers are in their hands.

## Who It's For
Advocates and policymakers: people inside government, destination and economic development agencies, businesses and community groups who need clear, checkable numbers to make the case to people with the power to decide. It's a tool in the toolbox; anyone can use it.

## How It Works
- **Ranking** of 12 countries, re-weighted by goal: Capture Tax Revenue, Boost Tourism Through Longer Stays, or Attract Builders and Founders.
- **Country pages**: strengths, where it can do more, what it can't change quickly (fixed and slow factors), and a card per lever with status, source, options and peers already doing it.
- **Levers page**: each lever, which goals it serves, and who uses it.
- **Methodology page**: published weights, scoring rules, fixed vs changeable labels, sources and checking.

## Objectives and Levers
Eight changeable levers: Remote Work Visa, Long Stay or Residence Path, Startup or Founder Visa, Bank Account Access, Business Registration, Clear Tax Rules, Annual Nomad Event, Nomad Community. Context factors (shown, not yet scored): English Proficiency, Climate, International Flight Access, Tourism Profile, Cost of Living, Foreign-Founded Businesses.

## Methodology Summary
Each lever is Strong (2), Partial (1) or Absent (0). Unsourced levers are excluded, never guessed, and a Coverage figure shows how many are in. Score per goal = weighted sum / best possible weighted sum × 100. Weights live in `data/model.json`. A value is **Checked** only when a person read the source page; otherwise it is **Unverified**. Last checked 12 Dec 2026.

## How Exa Is Used
`pipeline/exa_collect.py` calls the Exa search API with contents for every country × lever (12 × 6 queries), looking for official government sources first, and writes raw results with URLs, excerpts and retrieval dates to `data/sources/<CODE>.json`. Those results were reviewed to build `data/countries.json`.

```
export EXA_API_KEY=...   # never commit
python3 pipeline/exa_collect.py
node build.mjs           # data/*.json -> docs/
```

## Open API
- `api/countries.json`: all countries and scores
- `api/countries/<CODE>.json`: one country, every lever with source, verification and last-checked date, plus Exa source URLs
- `api/levers.json`: levers and the countries using them
- `api/methodology.json`: weights and scale
- `llms.txt`: agent guide

## Credit
Built at the Grok Bot Hackathon Chiang Mai, 12 Dec 2026, by Lily Szabo and team. Inspired by the policy research of Plumia.

## Disclaimer
Research, not legal advice. Check official sources before acting.

## License
MIT
