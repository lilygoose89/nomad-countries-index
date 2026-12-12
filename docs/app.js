(function(){var N=window.NCI,F=N.F,C=N.C,view="all",mode="published",W={},comm=null,sortK="score";
var $=function(s){return document.querySelector(s)};
function def(){var o={};F.forEach(function(f){o[f.k]=f.d});return o}
function inView(f){return view==="all"||(view==="changeable"?f.t==="changeable":view==="fixed"?f.t==="fixed":f.c===view)}
function weights(){if(mode==="community"&&comm)return comm.w;if(mode==="mine")return W;return def()}
function score(c,w){var g=0,a=0,t=0;F.forEach(function(f){if(!inView(f))return;var x=+(w[f.k]||0);if(!x)return;t+=x;var v=c.v[f.k][0];if(v==null)return;a+=x;g+=x*v});return{s:a?Math.round(100*g/a):null,cov:t?Math.round(100*a/t):0}}
function hash(){var p="v="+view+"&m="+mode;if(mode==="mine")p+="&w="+F.map(function(f){return f.k+":"+W[f.k]}).join(",");history.replaceState(null,"","#"+p)}
function render(){var w=weights();var rows=C.map(function(c){var s=score(c,w);return{c:c,s:s.s,cov:s.cov}});
rows.sort(function(a,b){if(sortK==="name")return a.c.n.localeCompare(b.c.n);var pa=a.cov<75,pb=b.cov<75;if(pa!==pb)return pa?1:-1;return (b.s==null?-1:b.s)-(a.s==null?-1:a.s)});
var h='<div class="rh"><span>#</span><button data-k="name">Country</button><button data-k="score">Score</button><span></span><span>Sourced</span></div>';
rows.forEach(function(r,i){var pv=r.cov<75;h+='<a class="rr'+(pv?' prov':'')+'" href="country/'+r.c.c.toLowerCase()+'/"><span class="pos">'+(i+1)+'</span><span class="nm">'+r.c.n+'<small>'+r.c.r+(pv?' · Provisional':'')+'</small></span><span class="barw"><span class="barf" style="width:'+(r.s||0)+'%"></span></span><span class="sc">'+(r.s==null?"–":r.s)+'</span><span class="cov">'+r.cov+'% sourced</span></a>'});
$("#rank").innerHTML=h;document.querySelectorAll(".rh button").forEach(function(b){b.onclick=function(){sortK=b.dataset.k;render()}});
var fs=F.filter(inView),t='<div class="rawt" style="grid-template-columns:140px repeat('+fs.length+',minmax(90px,1fr))"><span class="hd">Country</span>'+fs.map(function(f){return'<span class="hd">'+f.n+'<em>'+(f.t==="changeable"?"Changeable":"Fixed")+' · w'+(w[f.k]||0)+'</em></span>'}).join("");
rows.forEach(function(r){t+='<span class="hd">'+r.c.n+'</span>'+fs.map(function(f){var v=r.c.v[f.k];return'<span'+(v[0]==null?' class="miss"':'')+'>'+v[1]+'</span>'}).join("")});$("#raw").innerHTML=t+'</div>';
$("#modenote").textContent=mode==="community"&&comm?"Community Weights: based on "+comm.n+" vote"+(comm.n===1?"":"s")+". The published formula is unchanged.":mode==="mine"?"My Priorities: your own weights. Copy the share link to send this view.":"Published Weights: the default formula on the Methodology page.";
sliders();hash()}
function sliders(){var w=weights(),h="";F.forEach(function(f){if(!inView(f))return;h+='<label class="sl"><span>'+f.n+'<em>'+(f.t==="changeable"?"Changeable":"Fixed")+'</em></span><input type="range" min="0" max="10" step="1" data-k="'+f.k+'" value="'+(w[f.k]||0)+'"><b>'+(Math.round((w[f.k]||0)*10)/10)+'</b></label>'});
$("#sl").innerHTML=h;document.querySelectorAll("#sl input").forEach(function(i){i.oninput=function(){if(mode!=="mine"){W=Object.assign({},weights());setMode("mine",true)}W[i.dataset.k]=+i.value;i.nextElementSibling.textContent=i.value;renderLite()}})}
function renderLite(){var s=sortK;var a=document.activeElement&&document.activeElement.dataset.k;render();if(a){var el=document.querySelector('#sl input[data-k="'+a+'"]');if(el)el.focus()}}
function setMode(m,silent){mode=m;document.querySelectorAll("#modes button").forEach(function(b){b.classList.toggle("on",b.dataset.m===m)});if(!silent)render()}
document.querySelectorAll("#views button").forEach(function(b){b.onclick=function(){view=b.dataset.v;document.querySelectorAll("#views button").forEach(function(x){x.classList.toggle("on",x===b)});render()}});
document.querySelectorAll("#modes button").forEach(function(b){b.onclick=function(){if(b.dataset.m==="mine"&&mode!=="mine")W=Object.assign({},weights());setMode(b.dataset.m)}});
document.querySelectorAll(".presets button").forEach(function(b){b.onclick=function(){var p=b.dataset.p;W={};F.forEach(function(f){W[f.k]=p==="def"?f.d:f.g[+p]});setMode("mine")}});
$("#share").onclick=function(){if(mode!=="mine"){W=Object.assign({},weights());setMode("mine")}hash();var u=location.href;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){$("#actmsg").textContent="Link copied."},function(){$("#actmsg").textContent=u})};
// load from hash
var q=new URLSearchParams(location.hash.slice(1));if(q.get("v")){view=q.get("v");document.querySelectorAll("#views button").forEach(function(x){x.classList.toggle("on",x.dataset.v===view)})}
if(q.get("w")){W=def();q.get("w").split(",").forEach(function(p){var kv=p.split(":");if(kv[0] in W&&!isNaN(+kv[1]))W[kv[0]]=Math.max(0,Math.min(10,+kv[1]))});mode="mine";$("#shared").hidden=false;setMode("mine",true)}
else if(q.get("m")==="community")mode="community";
// community weights via Convex HTTP API
if(N.convex){$("#commbtn").hidden=false;$("#vote").hidden=false;
 function call(kind,path,args){return fetch(N.convex+"/api/"+kind,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:path,args:args,format:"json"})}).then(function(r){return r.json()})}
 function poll(){call("query","votes:aggregate",{}).then(function(r){if(r.status!=="success")return;var v=r.value;if(!v||!v.count){comm={n:0,w:def()}}else{var w=def();Object.keys(v.mean).forEach(function(k){if(k in w)w[k]=v.mean[k]/10});comm={n:v.count,w:w}}$("#commbtn").textContent="Community Weights ("+comm.n+")";if(mode==="community")render()}).catch(function(){})}
 poll();setInterval(poll,4000);
 $("#vote").onclick=function(){var w=mode==="mine"?W:weights(),o={};F.forEach(function(f){o[f.k]=Math.round((+w[f.k]||0)*10)});$("#actmsg").textContent="Sending…";call("mutation","votes:submitVote",{weights:o,goal:view}).then(function(r){$("#actmsg").textContent=r.status==="success"?"Saved. Taking you to your profile…":"Could not save: "+(r.errorMessage||"error");if(r.status==="success"){location.href="/nomad-countries-index/room/"}else{poll()}}).catch(function(){$("#actmsg").textContent="Could not reach the vote server."})}}
if(mode==="community"&&!N.convex)mode="published";setMode(mode,true);render()})();