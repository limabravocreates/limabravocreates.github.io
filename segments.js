(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var F=['price','security','support','integration','innovation','ease'];
var FL={price:'Price and cost',security:'Security',support:'Support',integration:'Integration',innovation:'Innovation and AI',ease:'Ease of use'};
var PH={price:'total cost and hidden fees',security:'security and compliance proof',support:'who answers when it breaks',integration:'fit with the existing stack',innovation:'a credible AI and roadmap story',ease:'how little work it is to run'};
var ACT={price:'Give a three-year cost calculator and fixed renewal terms.',security:'Offer a ready security pack and named certifications.',support:'Put named support and response times in the contract.',integration:'Publish integration guides and offer a proof of concept.',innovation:'Show a roadmap and a small pilot of the AI features.',ease:'Offer a managed rollout with a short time to value.'};
var NAME={price:'Cost guardians',security:'Risk managers',support:'Service seekers',integration:'Stack builders',innovation:'Early adopters',ease:'Simplifiers'};
var PAIN={price:'Surprise renewals and extra licence fees',security:'Late patches and unclear compliance evidence',support:'Slow tickets and no named contact',integration:'Weak APIs and a clunky link to existing systems',innovation:'Vague AI claims with nothing to test',ease:'Long rollouts and heavy training'};
var STAGES=['Trigger','Research','Evaluate','Decide','Deploy','Renew'];
var W={Trigger:[.5,.8,.1,.3,.7,.2],Research:[.4,.5,.2,.6,.8,.5],Evaluate:[.6,.9,.4,.9,.5,.6],Decide:[.9,.6,.5,.3,.2,.2],Deploy:[.2,.4,.8,.9,.3,.9],Renew:[.9,.3,.9,.4,.4,.4]};
var TPL={Trigger:'Starts looking when {p} slips: a renewal, an incident or a new mandate.',Research:'Searches and asks peers about {p}.',Evaluate:'Tests vendors mainly on {p}.',Decide:'Needs proof on {p} to get sign-off.',Deploy:'Judges the rollout by {p}.',Renew:'Reviews the contract against {p}.'};
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){var u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function synth(){var r=rng(42);var A=[[.3,[4.6,3,2.8,2.5,1.8,3.5],150],[.25,[2.8,4.7,3.5,3.5,2.5,2.5],3000],[.25,[2.6,3.3,3,4.6,3.8,3],800],[.2,[3.3,3,4.6,2.8,2,4.2],400]];var rows=[];
for(var i=0;i<300;i++){var x=r(),c=0,acc=0;for(c=0;c<A.length;c++){acc+=A[c][0];if(x<acc)break}c=Math.min(c,A.length-1);
var row=A[c][1].map(function(m){return Math.max(1,Math.min(5,Math.round((m+gauss(r)*0.7)*10)/10))});row.push(Math.max(20,Math.round(A[c][2]*Math.exp(gauss(r)*0.5))));rows.push(row)}return rows}
function parseCSV(t){var L=t.trim().split(/\n+/);if(L.length<8)return null;var h=L[0].toLowerCase().split(/[,\t;]/).map(function(s){return s.trim()});var idx=F.map(function(f){return h.indexOf(f)}).concat([h.indexOf('employees')]);if(idx.slice(0,6).some(function(i){return i<0}))return null;
var rows=[];L.slice(1).forEach(function(l){var p=l.split(/[,\t;]/);var r=idx.map(function(i,k){var v=parseFloat(p[i]);return isNaN(v)?(k===6?500:NaN):v});if(r.slice(0,6).every(function(v){return!isNaN(v)}))rows.push(r)});return rows.length>=8?rows:null}
function km(X,k){var r=rng(7),best=null;for(var rep=0;rep<12;rep++){var C=[X[Math.floor(r()*X.length)].slice()];while(C.length<k){var d=X.map(function(x){return Math.min.apply(null,C.map(function(c){return dist(x,c)}))});var s=d.reduce(function(a,b){return a+b},0),t=r()*s,j=0;while(j<d.length-1&&(t-=d[j])>0)j++;C.push(X[j].slice())}
var lab=[];for(var it=0;it<60;it++){var ch=false;lab=X.map(function(x,i){var b=0,bd=1e9;C.forEach(function(c,j){var d=dist(x,c);if(d<bd){bd=d;b=j}});return b});
C=C.map(function(c,j){var m=X.filter(function(x,i){return lab[i]===j});if(!m.length)return c;return c.map(function(_,f){return m.reduce(function(a,x){return a+x[f]},0)/m.length})});}
var inertia=X.reduce(function(a,x,i){return a+dist(x,C[lab[i]])},0);if(!best||inertia<best.in)best={in:inertia,lab:lab,C:C}}return best}
function dist(a,b){var s=0;for(var i=0;i<a.length;i++)s+=(a[i]-b[i])*(a[i]-b[i]);return s}
function analyse(rows,k){var X=rows.map(function(r){return r.slice(0,6)});var res=km(X,k);var mean=F.map(function(_,f){return X.reduce(function(a,x){return a+x[f]},0)/X.length});var used={};
var segs=[];for(var j=0;j<k;j++){var idx=[];res.lab.forEach(function(l,i){if(l===j)idx.push(i)});if(!idx.length)continue;var m=F.map(function(_,f){return idx.reduce(function(a,i){return a+X[i][f]},0)/idx.length});var emp=idx.map(function(i){return rows[i][6]}).sort(function(a,b){return a-b})[Math.floor(idx.length/2)];
var diff=m.map(function(v,f){return{f:F[f],d:v-mean[f],v:v}}).sort(function(a,b){return b.d-a.d});segs.push({idx:idx,m:m,emp:emp,top:diff,share:idx.length/rows.length})}
segs.sort(function(a,b){return b.share-a.share});
segs.forEach(function(s){var n=NAME[s.top[0].f];if(used[n]){n=NAME[s.top[1].f]}if(used[n]){n=n+' (2)'}used[n]=1;s.name=n});
return{segs:segs,mean:mean,n:rows.length}}
function journey(s,mean){var raw=STAGES.map(function(st){return W[st].reduce(function(a,w,f){return a+w*s.m[f]},0)});var mn=Math.min.apply(null,raw),mx=Math.max.apply(null,raw);var pain=raw.map(function(v){return Math.round(1+4*(v-mn)/((mx-mn)||1))});
var hot=raw.map(function(v,i){return{v:v,i:i}}).sort(function(a,b){return b.v-a.v}).slice(0,2).map(function(x){return x.i});
return STAGES.map(function(st,i){var c=W[st].map(function(w,f){return w*Math.max(.1,s.m[f]-mean[f]+1.5)});var f=c.indexOf(Math.max.apply(null,c));return{st:st,pain:pain[i],hot:hot.indexOf(i)>=0,f:F[f],t:TPL[st].replace('{p}',PH[F[f]])}})}
function reach(e){return e<250?'Peer communities, review sites and resellers.':e<2000?'Analyst notes, partner channels and webinars.':'Account-based outreach, CIO events and formal RFP shortlists.'}
function card(s,A,i){var d=s.top[0].f,d2=s.top[1].f,J=journey(s,A.mean);
var h='<div class="card"><div class="line"><h3>'+(i+1)+'. '+esc(s.name)+'</h3><span class="pill">'+Math.round(s.share*100)+'% of buyers, '+s.idx.length+' respondents</span></div>';
h+='<p class="cap">Typical company size: about '+s.emp+' employees. Cares most about '+FL[d].toLowerCase()+' and '+FL[d2].toLowerCase()+'.</p>';
h+=F.map(function(f,k){return'<div class="bar"><span class="l">'+FL[f]+'</span><div class="track"><div class="fill s" style="width:'+Math.round(s.m[k]/5*100)+'%"></div></div><span>'+s.m[k].toFixed(1)+'<span class="cap"> vs '+A.mean[k].toFixed(1)+'</span></span></div>'}).join('');
h+='<p><b>Pain points.</b> '+PAIN[d]+'. '+PAIN[d2]+'.</p><p><b>How to reach them.</b> '+reach(s.emp)+'</p>';
h+='<p><b>Journey.</b> Red stages are the moments that matter.</p><div class="stages">'+J.map(function(j){return'<div class="stg'+(j.hot?' hot':'')+'"><b>'+j.st+' ('+j.pain+'/5)</b>'+esc(j.t)+'</div>'}).join('')+'</div>';
var hs=J.filter(function(j){return j.hot});
h+='<div class="callout"><b>Implications</b><p>Product: lead with '+FL[d].toLowerCase()+'. '+ACT[d]+'</p><p>Marketing: focus on the '+hs.map(function(j){return j.st.toLowerCase()}).join(' and ')+' stages, where pain peaks. '+ACT[d2]+'</p></div></div>';return h}
function run(){var csv=$('#csv').value.trim(),rows,src;if(csv){rows=parseCSV(csv);if(!rows){$('#out').innerHTML='<p class="muted">Could not read that. Use a header row with price, security, support, integration, innovation, ease and optionally employees, plus at least 8 rows of scores from 1 to 5.</p>';return}src='your data'}else{rows=synth();src='illustrative data'}
var k=parseInt($('#k').value,10);var A=analyse(rows,k);var h='<div class="callout"><b>'+A.n+' buyers, '+A.segs.length+' segments</b>Source: '+src+(src==='your data'?'.':'. These 300 respondents are invented for this demo: enterprise IT buyers scoring how much six things matter when buying device fleet management.')+' Segments come from k-means clustering on the six scores, named by what each group rates above the average.</div>';
h+=A.segs.map(function(s,i){return card(s,A,i)}).join('');$('#out').innerHTML=h}
$('#app').innerHTML='<p>Cluster survey answers from technology buyers into segments, then see each segment profiled with a journey, pain points and what to do about them.</p><div class="callout"><b>Illustrative data</b>By default it runs on 300 invented respondents, a made-up B2B IT buyer survey. Paste your own CSV below to replace it.</div><div class="row"><label for="k" style="margin:0;align-self:center">Segments</label><select id="k"><option>3</option><option selected>4</option><option>5</option><option>6</option></select><button class="dark" id="go">Run</button></div><details><summary>Use your own CSV</summary><p class="cap">Header: price,security,support,integration,innovation,ease,employees. Scores 1 to 5, one buyer per row. Stays in your browser.</p><textarea id="csv" rows="6"></textarea></details><div id="out"></div>';
$('#go').onclick=run;$('#k').onchange=run;run();
})();
