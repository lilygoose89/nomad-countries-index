// Build script: data/*.json -> docs/ (static site + JSON API). Written 12 Dec 2026.
import fs from "node:fs"; import path from "node:path";
const R = path.dirname(new URL(import.meta.url).pathname);
const M = JSON.parse(fs.readFileSync(R+"/data/model.json","utf8"));
const D = JSON.parse(fs.readFileSync(R+"/data/countries.json","utf8"));
const OUT = R+"/docs"; fs.rmSync(OUT,{recursive:true,force:true});
const w=(p,s)=>{fs.mkdirSync(path.dirname(OUT+"/"+p),{recursive:true});fs.writeFileSync(OUT+"/"+p,s)};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const OBJ=Object.keys(M.objectives), CH=Object.keys(M.levers);
const FIXED=["english","climate","flights","tourism_profile","cost_of_living","expat_founders"];
const sources = {}; for (const c of Object.keys(D)) { try { sources[c]=JSON.parse(fs.readFileSync(R+"/data/sources/"+c+".json","utf8")); } catch {} }
function score(c,obj){ let got=0,max=0,known=0;
  for(const k of CH){const wt=obj==="all"?OBJ.reduce((a,o)=>a+M.factors[k].w[o],0):M.factors[k].w[obj]; const s=D[c].f[k]?.[0];
    if(wt===0)continue; if(s===null||s===undefined)continue; known++; got+=wt*s; max+=wt*2;}
  return {score:max?Math.round(100*got/max):null, coverage:Math.round(100*known/CH.length)}; }
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch{return ""}};
const rec=(c,k,src)=>{const v=src[k]||[null,"Not yet sourced.","",false];return {factor:k,name:M.factors[k].name,type:M.factors[k].type,status:v[0],statusLabel:v[0]===2?"Strong":v[0]===1?"Partial":v[0]===0?"Absent":"Not yet sourced",note:v[1],source:v[2]||null,verification:v[2]?(v[3]?"Checked":"Unverified"):null,lastChecked:v[2]?M.checked:null}};
const api={}; for(const c of Object.keys(D)){ const s={}; for(const o of [...OBJ,"all"]) s[o]=score(c,o);
 api[c]={code:c,name:D[c].name,region:D[c].region,scores:s,changeable:CH.map(k=>rec(c,k,D[c].f)),context:FIXED.map(k=>rec(c,k,D[c].fixed||{})),
  exaSources:sources[c]?Object.fromEntries(Object.entries(sources[c].factors).map(([k,v])=>[k,{query:v.query,retrieved:v.retrieved,urls:v.results.map(r=>r.url)}])):null}; }
const leverApi=CH.map(k=>({lever:k,name:M.factors[k].name,why:M.levers[k].why,options:M.levers[k].options,weights:M.factors[k].w,
 strong:Object.keys(D).filter(c=>D[c].f[k]?.[0]===2).map(c=>({code:c,name:D[c].name,note:D[c].f[k][1],source:D[c].f[k][2]})),
 partial:Object.keys(D).filter(c=>D[c].f[k]?.[0]===1).map(c=>c), notYetSourced:Object.keys(D).filter(c=>D[c].f[k]?.[0]==null)}));
// API
w("api/countries.json",JSON.stringify({lastChecked:M.checked,disclaimer:"Research, not legal advice. Check official sources before acting.",objectives:M.objectives,countries:Object.values(api).map(a=>({code:a.code,name:a.name,region:a.region,scores:a.scores,url:"countries/"+a.code+".json"}))},null,1));
for(const c in api) w("api/countries/"+c+".json",JSON.stringify(api[c],null,1));
w("api/levers.json",JSON.stringify({lastChecked:M.checked,levers:leverApi},null,1));
w("api/methodology.json",JSON.stringify({objectives:M.objectives,factors:M.factors,scale:{"2":"Strong","1":"Partial","0":"Absent","null":"Not yet sourced, excluded from the score"}},null,1));
// HTML
const B="/nomad-countries-index/";
const nav=cur=>'<header class="top"><div class="wrap bar"><a class="brand" href="'+B+'">Nomad Countries Index</a><nav>'+[["","Ranking"],["levers/","Levers"],["methodology/","Methodology"],["api/countries.json","API"]].map(([h,t])=>'<a href="'+B+h+'"'+(cur===t?' aria-current="page"':'')+'>'+t+'</a>').join("")+'</nav></div></header>';
const foot='<footer class="foot"><div class="wrap"><p><strong>Research, not legal advice. Check official sources before acting.</strong></p><p>Every figure links to its source. Last checked '+M.checked.split("-").reverse().join(" ").replace(" 12 "," Dec ")+'. Sources collected with Exa. Built at the Grok Bot Hackathon Chiang Mai, 12 Dec 2026, by Lily Szabo and team. <a href="https://github.com/lilygoose89/nomad-countries-index">Open source</a> · <a href="'+B+'llms.txt">llms.txt</a></p></div></footer>';
const page=(title,cur,body,desc)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc||"Which policy levers turn remote workers into tourism, tax revenue and founders? Compare countries with sourced, transparent scores.")+'"><link rel="alternate" type="application/json" href="'+B+'api/countries.json"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,600&display=swap" rel="stylesheet"><link rel="stylesheet" href="'+B+'style.css"></head><body>'+nav(cur)+'<main>'+body+'</main>'+foot+'</body></html>';
const badge=r=>r.source?'<a class="src" href="'+esc(r.source)+'" rel="noopener">'+esc(host(r.source))+'</a> <span class="ver '+r.verification.toLowerCase()+'">'+r.verification+'</span>':'<span class="ver none">Not yet sourced</span>';
const dot=s=>'<span class="lvl l'+(s==null?"n":s)+'" aria-hidden="true"></span>';
// Home
const rows=Object.values(api);
const home='<section class="hero wrap"><h1>Know Which Levers Bring Remote Talent, and What They Bring Back</h1><p class="lede">Make the case for remote work policy with numbers anyone can check. Pick your goal, see how each country scores on the levers it controls, and follow every score back to its official source.</p></section>'+
'<section class="wrap"><div class="toggle" role="group" aria-label="Objective"><button data-o="all" class="on">All Goals</button>'+OBJ.map(o=>'<button data-o="'+o+'">'+M.objectives[o].short+'</button>').join("")+'</div><p class="objblurb" id="blurb">Every lever, weighted across all three goals.</p>'+
'<div class="rank" id="rank"></div><p class="note">Score = weighted share of the best possible result on the levers a country controls, using only sourced factors. Coverage shows how many of the eight levers are sourced so far. <a href="'+B+'methodology/">How the weights work</a>.</p></section>'+
'<section class="wrap goals">'+OBJ.map(o=>'<div class="goal"><h2>'+M.objectives[o].name+'</h2><p>'+M.objectives[o].blurb+'</p></div>').join("")+'</section>'+
'<script>window.NCI='+JSON.stringify({rows:rows.map(a=>({code:a.code,name:a.name,region:a.region,scores:a.scores,levels:Object.fromEntries(a.changeable.map(x=>[x.factor,x.status]))})),obj:M.objectives,levers:CH.map(k=>[k,M.factors[k].name])})+'<\/script><script src="'+B+'app.js"><\/script>';
w("index.html",page("Nomad Countries Index: Policy Levers for Remote Talent","Ranking",home));
// Country pages
for(const a of rows){ const ch=a.changeable; const strong=ch.filter(x=>x.status===2), weak=ch.filter(x=>x.status===0||x.status===1), unk=ch.filter(x=>x.status==null);
 const li=x=>'<li><strong>'+esc(x.name)+'.</strong> '+esc(x.note)+' '+badge(x)+'</li>';
 const peers=k=>rows.filter(o=>o.code!==a.code&&D[o.code].f[k]?.[0]===2).map(o=>'<a href="'+B+'country/'+o.code.toLowerCase()+'/">'+esc(o.name)+'</a>');
 const body='<section class="wrap chead"><p class="crumb"><a href="'+B+'">Ranking</a> / '+esc(a.region)+'</p><h1>'+esc(a.name)+'</h1><div class="scores">'+[...OBJ,"all"].map(o=>'<div><span class="num">'+(a.scores[o].score??"–")+'</span><span class="lab">'+(o==="all"?"All Goals":M.objectives[o].short)+'</span></div>').join("")+'<div><span class="num">'+a.scores.all.coverage+'%</span><span class="lab">Coverage</span></div></div></section>'+
 '<section class="wrap two"><div><h2>Where '+esc(a.name)+' Is Strong</h2>'+(strong.length?'<ul class="facts">'+strong.map(li).join("")+'</ul>':'<p class="muted">No strong levers sourced yet.</p>')+'</div><div><h2>Where It Can Do More</h2>'+(weak.length?'<ul class="facts">'+weak.map(li).join("")+'</ul>':'<p class="muted">No partial levers sourced yet.</p>')+'</div></section>'+
 '<section class="wrap"><h2>What '+esc(a.name)+' Can\'t Change Quickly</h2><p class="muted">Some countries start ahead and need to do less. Others start behind and must work harder on the levers they control.</p><ul class="facts">'+a.context.map(li).join("")+'</ul></section>'+
 '<section class="wrap"><h2>What '+esc(a.name)+' Can Change</h2><div class="levers">'+ch.map(x=>'<article class="lever">'+'<h3>'+dot(x.status)+esc(x.name)+'</h3><p class="status">'+x.statusLabel+'</p><p>'+esc(x.note)+'</p><p class="small">'+badge(x)+'</p>'+(x.status!==2?'<p class="small"><strong>Options:</strong> '+M.levers[x.factor].options.map(esc).join("; ")+'.</p>':'')+(peers(x.factor).length?'<p class="small"><strong>Already doing it:</strong> '+peers(x.factor).join(", ")+'</p>':'')+'</article>').join("")+'</div></section>'+
 '<section class="wrap"><p class="small">Machine-readable: <a href="'+B+'api/countries/'+a.code+'.json">api/countries/'+a.code+'.json</a>'+(unk.length?' · '+unk.length+' levers not yet sourced':'')+'</p></section>';
 w("country/"+a.code.toLowerCase()+"/index.html",page(a.name+" · Nomad Countries Index","",body,"How "+a.name+" scores on the policy levers that bring remote workers, with sources."));}
// Levers page
const lev='<section class="wrap hero"><h1>Policy Levers</h1><p class="lede">Eight things a government can actually change. Each one serves a different goal, and each links to countries already pulling it.</p></section><section class="wrap">'+leverApi.map(l=>'<article class="lrow" id="'+l.lever+'"><div><h2>'+esc(l.name)+'</h2><p>'+esc(l.why)+'</p><p class="tags">'+OBJ.filter(o=>l.weights[o]>0).map(o=>'<span>'+M.objectives[o].short+' ×'+l.weights[o]+'</span>').join("")+'</p><p class="small"><strong>Options:</strong> '+l.options.map(esc).join("; ")+'.</p></div><div><h3>Already Doing It</h3>'+(l.strong.length?'<ul class="facts">'+l.strong.map(s=>'<li><a href="'+B+'country/'+s.code.toLowerCase()+'/">'+esc(s.name)+'</a>: '+esc(s.note)+' <a class="src" href="'+esc(s.source)+'">'+esc(host(s.source))+'</a></li>').join("")+'</ul>':'<p class="muted">None sourced yet.</p>')+'</div></article>').join("")+'</section>';
w("levers/index.html",page("Policy Levers · Nomad Countries Index","Levers",lev));
// Methodology
const typeL={changeable:"Changeable by Policy",slow:"Slow to Change",fixed:"Fixed",signal:"Signal"};
const meth='<section class="wrap hero"><h1>Methodology</h1><p class="lede">Every weight is published and every score traces back to a source, so you can argue with the inputs, not the outcome.</p></section><section class="wrap prose">'+
'<h2>How Scores Work</h2><p>Each lever a country controls gets a level: Strong (2), Partial (1) or Absent (0). Levers not yet sourced are left out of the score rather than guessed, and the Coverage figure shows how many are in. For each goal, the score is the weighted sum of levels divided by the best possible weighted sum, as a share of 100. All Goals adds the three weights together.</p>'+
'<h2>Weights by Goal</h2><div class="wtable" role="table">'+'<div class="wr wh" role="row"><span>Lever</span>'+OBJ.map(o=>'<span>'+M.objectives[o].short+'</span>').join("")+'</div>'+CH.map(k=>'<div class="wr" role="row"><span>'+M.factors[k].name+'</span>'+OBJ.map(o=>'<span>'+M.factors[k].w[o]+'</span>').join("")+'</div>').join("")+'</div>'+
'<h2>Factors</h2><ul class="facts">'+Object.entries(M.factors).map(([k,f])=>'<li><strong>'+f.name+'</strong>: '+typeL[f.type]+'</li>').join("")+'</ul><p>Fixed and slow factors are shown on every country page but not scored yet. They explain why some countries must work harder than others.</p>'+
'<h2>Sources and Checking</h2><p>Sources are collected with the <a href="https://exa.ai">Exa</a> search and contents API: one query per country per lever, looking for official government pages first. Raw results, with URLs and retrieval dates, are in <a href="https://github.com/lilygoose89/nomad-countries-index/tree/main/data/sources">data/sources</a>. A value is marked Checked only when a person has read the source page. Unverified values come from the source excerpt and still need a human read. All values were last checked on 12 Dec 2026.</p>'+
'<h2>What This Is Not</h2><p>It does not predict returns or say what a country should want. It shows the levers, the options, and who is already using them. Research, not legal advice.</p>'+
'<h2>Credit</h2><p>Inspired by the policy research of <a href="https://plumia.org">Plumia</a>.</p></section>';
w("methodology/index.html",page("Methodology · Nomad Countries Index","Methodology",meth));
fs.copyFileSync(R+"/src/style.css",OUT+"/style.css"); fs.copyFileSync(R+"/src/app.js",OUT+"/app.js"); w(".nojekyll","");
w("llms.txt","# Nomad Countries Index\n\n> A policy-lever index for remote talent. For each country: which levers it controls (remote work visa, long stay path, startup visa, bank access, business registration, tax clarity, nomad events, community), how strong each is, with source URL, verification status and last-checked date. Research, not legal advice.\n\n## API\n- [All countries and scores]("+"https://lilygoose89.github.io"+B+"api/countries.json)\n- [One country]("+"https://lilygoose89.github.io"+B+"api/countries/TH.json): replace TH with a code: "+Object.keys(D).join(", ")+"\n- [Levers and who uses them](https://lilygoose89.github.io"+B+"api/levers.json)\n- [Methodology and weights](https://lilygoose89.github.io"+B+"api/methodology.json)\n\n## Pages\n- [Ranking](https://lilygoose89.github.io"+B+")\n- [Levers](https://lilygoose89.github.io"+B+"levers/)\n- [Methodology](https://lilygoose89.github.io"+B+"methodology/)\n");
console.log("built",Object.keys(D).length,"countries");
