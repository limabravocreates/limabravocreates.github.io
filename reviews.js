(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var D=[
['Ease of use',/intuitive|easy|simple|learn|clean|interface|\bui\b|\bux\b|design|confus|hard to|difficult|clunky|nice|ugly|read/i],
['Speed and reliability',/slow|fast|lag|bug|crash|glitch|stuck|reliab|speed|performance|nimble|freez|force close|restart|snappy/i],
['Price and value',/pric|expensive|cheap|\bcost|paid|subscription|\bplans?\b|free|worth|overpriced|afford/i],
['Features and depth',/feature|powerful|flexible|database|automation|function|depth|template|variables|search|\bai\b|limit/i],
['Integrations',/integrat|connect|plugin|\bapi\b|slack|jira|github|third party|extension/i],
['Mobile and offline',/mobile|offline|phone|iphone|android|notification/i],
['Fit as the team grows',/\bteam|scale|grew|growth|enterprise|admin|complex|bloated|heavy|overkill|unmanageable/i]];
var POS=/\b(love[sd]?|great|fast|clean|easy|intuitive|powerful|flexible|simple|nice|slick|reliable|works?|pleasant|nimble|smooth|best|good|magic|helpful|useful|worth|recommend\w*|improv\w*|snappy|well considered|depth)\b/ig;
var NEG=/\b(hate[sd]?|slow|bloated|expensive|overpriced|bugs?|buggy|lag\w*|annoying|frustrat\w*|painful|pain|limited|clunky|terrible|garbage|glitchy|joke|ugly|suck|sucks|impossible|unmanageable|difficult|hard|complex|overkill|useless|broken|unusable|stuck|lose|losing|lost|neglect\w*|insane|slop|barely)\b/ig;
function score(s){var pos=0,neg=0,m;var low=s.toLowerCase().replace(/[\u2019]/g,"'");
function neg3(idx){var b=low.slice(Math.max(0,idx-24),idx);return /(not|n't|never|no|isn't|barely)\s*(\w+\s+){0,2}$/.test(b)}
POS.lastIndex=0;while((m=POS.exec(low))){if(neg3(m.index))neg++;else pos++}
NEG.lastIndex=0;while((m=NEG.exec(low))){if(m[0]==='barely')continue;if(neg3(m.index)&&!/^(hate|frustrat)/.test(m[0]))pos+=0.5;else neg++}
return{pos:pos,neg:neg}}
function sents(t){return t.split(/(?<=[.!?])\s+/).filter(function(x){return x.length>12})}
function analyse(items){var dims=D.map(function(d){return{n:d[0],pos:0,neg:0,q:[]}}),tot={pos:0,neg:0,mix:0,neu:0},ev=[];
items.forEach(function(it){var sc=score(it.t),k=sc.pos-sc.neg,lab=sc.pos>0&&sc.neg>0&&Math.abs(k)<2?'mixed':k>0?'pos':k<0?'neg':'neutral';tot[lab==='pos'?'pos':lab==='neg'?'neg':lab==='mixed'?'mix':'neu']++;
sents(it.t).forEach(function(s){var ss=score(s);if(ss.pos===ss.neg)return;D.forEach(function(d,i){if(d[1].test(s)){if(ss.pos>ss.neg)dims[i].pos++;else dims[i].neg++}})});
ev.push({it:it,lab:lab,k:k,pure:(sc.pos>0)!==(sc.neg>0)})});
return{dims:dims,tot:tot,ev:ev,n:items.length}}
function verdict(a){var p=a.tot.pos,n=a.tot.neg,m=a.tot.mix+a.tot.neu,N=a.n;var r=p/Math.max(p+n,1);
return r>=.7?'Mostly positive':r>=.55?'Mixed, leaning positive':r>=.45?'Mixed':r>=.3?'Mixed, leaning negative':'Mostly negative'}
function render(a,label,note){var h='';var v=verdict(a);
h+='<div class="callout"><b>'+esc(label)+': '+v+'</b>'+a.n+' comments. '+a.tot.pos+' lean positive, '+a.tot.neg+' lean negative, '+(a.tot.mix+a.tot.neu)+' mixed or neutral.'+(note?' '+note:'')+'</div>';
h+='<h2>By theme</h2><p class="cap">Each sentence that sounds clearly positive or negative is counted once under every theme it mentions. Green is praise, red is complaints.</p>';
a.dims.forEach(function(d){var t=d.pos+d.neg;h+='<div class="bar"><span class="l" style="width:130px">'+d.n+'</span><div class="track" style="display:flex;background:#f1ede8">'+(t?'<div style="width:'+Math.round(d.pos/t*100)+'%;background:#9cc7bb"></div><div style="width:'+Math.round(d.neg/t*100)+'%;background:#d98a76"></div>':'')+'</div><span style="width:70px;text-align:right">'+(t?d.pos+' / '+d.neg:'none')+'</span></div>'});
h+='<p class="cap">Counts are praise / complaints. Themes with few mentions say little.</p>';
var pos=a.ev.filter(function(e){return e.lab==='pos'&&e.pure}).sort(function(x,y){return y.k-x.k}).slice(0,2),neg=a.ev.filter(function(e){return e.lab==='neg'&&e.pure}).sort(function(x,y){return x.k-y.k}).slice(0,2);
h+='<h2>Strongest voices</h2>'+(pos.length?'<p><b>Praise</b></p>'+pos.map(q).join(''):'')+(neg.length?'<p><b>Complaints</b></p>'+neg.map(q).join(''):'');
h+='<h2>All comments</h2>'+a.ev.map(q).join('');return h}
function q(e){var it=e.it,tag=e.lab==='pos'?'<span class="pill">positive</span>':e.lab==='neg'?'<span class="tag">negative</span>':'<span class="pill">mixed</span>';
return'<p class="quote">'+tag+' '+esc(it.t)+(it.u?' <a href="'+esc(it.u)+'" target="_blank" rel="noopener">'+esc(it.s)+(it.d?', '+esc(it.d):'')+'</a>':'')+'</p>'}
var R=window.REVIEWS,names=Object.keys(R.tools),cur=names[0];
function view(){var h='<p>Pick a tool to see what real users say about it on Reddit and Hacker News, grouped by theme. Or paste your own comments, one per line.</p><div class="callout"><b>Sampled data, not a survey</b>These are short excerpts from public Reddit threads and Hacker News comments, collected on '+esc(R.retrieved)+' and saved in the page. They are a small sample that leans toward people with something to say, so read the verdict as a pulse check, not a score. Each quote links to its source. Review sites such as G2, Capterra and Trustpilot are not included: their terms restrict automated collection.</div><div class="row">'+names.map(function(n){return'<button class="'+(n===cur?'sel':'')+'" data-t="'+esc(n)+'">'+esc(n)+'</button>'}).join('')+'<button class="'+(cur==='_own'?'sel':'')+'" data-t="_own">Your own text</button></div><div id="out"></div>';
$('#app').innerHTML=h;
document.querySelectorAll('button[data-t]').forEach(function(b){b.onclick=function(){cur=b.getAttribute('data-t');view()}});
if(cur==='_own'){$('#out').innerHTML='<textarea id="own" rows="7" placeholder="One comment per line, for example: Great search but the mobile app is slow."></textarea><div class="row"><button class="dark" id="go">Analyse</button></div><div id="res"></div>';
var go=function(){var L=$('#own').value.split(/\n+/).map(function(s){return s.trim()}).filter(function(s){return s.length>12});$('#res').innerHTML=L.length?render(analyse(L.map(function(t){return{t:t}})),'Your text',''):'<p class="muted">Add at least one line.</p>'};$('#go').onclick=go;$('#own').value="Great search and the automations save time.\nThe mobile app is slow and keeps crashing.\nToo expensive once the team grows, but support was helpful.";go()}
else{$('#out').innerHTML=render(analyse(R.tools[cur]),cur,'Sources: Reddit and Hacker News.')}}
view();
})();
