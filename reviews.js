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

var EVL=/\b(love|hate|slow|fast|expensive|buggy|clunky|annoying|frustrat\w*|worth|better|worse|switched|recommend\w*|reliable|intuitive|great|terrible|awful|painful|bloated|laggy|snappy|overpriced|cheap|steep|simple|powerful|lacks?|missing|crash\w*|bugs?|good|bad|problem|issue|useful|easy|hard|support|price|pricing)\b/i;
var liveState=null;
function strip(h){var d=document.createElement('div');d.innerHTML=String(h||'').replace(/<p>/g,' ');return (d.textContent||'').replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\s+/g,' ').trim()}
function nameRe(name){var esc1=function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')};var cap=name.replace(/(^|\s)(\w)/g,function(m,a,b){return a+b.toUpperCase()});var v=[name,cap,name.toUpperCase()].filter(function(x,i,arr){return arr.indexOf(x)===i}).map(esc1);return new RegExp('(?<![@\\w.\\-])(?:'+v.join('|')+')(?![\\w@]|\\.(?:com|co|org|net|io)\\b)')}
function pick(text,name){var re=nameRe(name);if(!re.test(text)||/Willing to relocate|Remote:|Location:|resume|is hiring|we.re hiring/i.test(text))return null;var ss=text.split(/(?<=[.!?])\s+/).filter(function(x){return x.length>=45&&x.length<=300&&EVL.test(x)&&re.test(x)});return ss.length?ss.slice(0,2).join(' '):null}
function tf(url){var c=new AbortController();var t=setTimeout(function(){c.abort()},9000);return fetch(url,{signal:c.signal}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})}
var WIN=2*365*86400;
function liveSearch(name){var enc=encodeURIComponent;var cut=Math.floor(Date.now()/1000)-WIN,cutD=new Date(cut*1000).toISOString().slice(0,10),nf='&numericFilters='+enc('created_at_i>'+cut);var jobs=[
['Hacker News',tf('https://hn.algolia.com/api/v1/search_by_date?tags=comment&hitsPerPage=100'+nf+'&query='+enc(name))],
['Hacker News',tf('https://hn.algolia.com/api/v1/search?tags=comment&hitsPerPage=100'+nf+'&query='+enc(name))]].concat(['slow','expensive','love','hate','switched','support','bug','annoying','privacy'].map(function(w){return['Hacker News',tf('https://hn.algolia.com/api/v1/search?tags=comment&hitsPerPage=50'+nf+'&query='+enc(name+' '+w))]})).concat([
['Lemmy',tf('https://lemmy.world/api/v3/search?type_=Comments&sort=New&limit=40&q='+enc(name))],
['Lemmy',tf('https://lemmy.world/api/v3/search?type_=Comments&sort=TopYear&limit=40&q='+enc(name))]]);
return Promise.all(jobs.map(function(j){return j[1].then(function(d){return{src:j[0],d:d}},function(e){return{src:j[0],err:String(e.message||e)}})})).then(function(rs){var items=[],seen={},src={'Hacker News':0,'Lemmy':0},errs=[];
rs.forEach(function(r){if(r.err){errs.push(r.src+': '+r.err);return}
if(r.src==='Hacker News')(r.d.hits||[]).forEach(function(h){var t=pick(strip(h.comment_text),name);if(t&&(h.created_at||'').slice(0,10)>=cutD&&!seen[h.objectID]){seen[h.objectID]=1;src[r.src]++;items.push({s:'Hacker News',u:'https://news.ycombinator.com/item?id='+h.objectID,d:(h.created_at||'').slice(0,10),t:t})}});
else(r.d.comments||[]).forEach(function(c){var t=pick(strip(c.comment&&c.comment.content),name),id=c.comment&&c.comment.id;if(t&&(c.comment.published||'').slice(0,10)>=cutD&&!seen['l'+id]){seen['l'+id]=1;src[r.src]++;items.push({s:'Lemmy',u:c.comment.ap_id,d:(c.comment.published||'').slice(0,10),t:t})}})});
items.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});return{items:items.slice(0,40),src:src,errs:errs,cutD:cutD}})}
var R=window.REVIEWS,names=Object.keys(R.tools),cur=names[0];
function view(){var h='<p>Pick a tool to see what real users say about it on Reddit and Hacker News, grouped by theme. Or paste your own comments, one per line.</p><div class="callout"><b>Sampled data, not a survey</b>These are short excerpts from public Reddit threads and Hacker News comments, collected on '+esc(R.retrieved)+' and saved in the page. They are a small sample that leans toward people with something to say, so read the verdict as a pulse check, not a score. Each quote links to its source. Review sites such as G2, Capterra and Trustpilot are not included: their terms restrict automated collection.</div><div class="callout"><b>Live search</b>Type any company or app. The page asks Hacker News and Lemmy for comments about it right now, then runs the same analysis. Reddit cannot be searched live from a web page, so Reddit appears only in the saved examples below.<div class="row"><input type="text" id="lq" placeholder="e.g. Zoom, Canva, Salesforce" style="flex:1;min-width:180px"><button class="dark" id="lgo">Search live</button></div></div><p><b>Saved examples</b> (collected 3 Dec 2026)</p><div class="row">'+names.map(function(n){return'<button class="'+(n===cur?'sel':'')+'" data-t="'+esc(n)+'">'+esc(n)+'</button>'}).join('')+'<button class="'+(cur==='_own'?'sel':'')+'" data-t="_own">Your own text</button></div><div id="out"></div>';
$('#app').innerHTML=h;
document.querySelectorAll('button[data-t]').forEach(function(b){b.onclick=function(){cur=b.getAttribute('data-t');view()}});
var lg=function(){var n=$('#lq').value.trim();if(n.length<2)return;cur='_live';liveState={name:n,loading:true};view()};
if(liveState&&liveState.name)$('#lq').value=liveState.name;
$('#lgo').onclick=lg;$('#lq').onkeydown=function(e){if(e.key==='Enter')lg()};
if(cur==='_live'){var st=liveState;if(st.loading){$('#out').innerHTML='<p class="muted">Searching Hacker News and Lemmy for '+esc(st.name)+'...</p>';liveSearch(st.name).then(function(r){liveState={name:st.name,res:r};if(cur==='_live')view()})}
else{var r=st.res,n=r.items.length;var meta='Only comments from the last two years are used (since '+r.cutD+'), newest first, and each link shows its date. Fetched just now: '+r.src['Hacker News']+' from Hacker News, '+r.src['Lemmy']+' from Lemmy.'+(r.errs.length?' Could not reach: '+esc(r.errs.join('; '))+'.':'');
if(n<8){$('#out').innerHTML='<div class="callout"><b>Not enough to judge</b>'+(n?'Only '+n+' usable comment'+(n>1?'s':''):'No usable comments')+' about "'+esc(st.name)+'" on Hacker News and Lemmy in the last two years, so there is not enough recent evidence to judge. '+meta+' Hacker News and Lemmy lean toward technical products, so smaller or consumer brands often return little. Try the product name alone or the saved examples.</div>'+(n?r.items.map(function(it){return q({it:it,lab:'neutral'})}).join(''):'')}
else $('#out').innerHTML=render(analyse(r.items),'Live: '+st.name,meta+(n<20?' Small sample, treat it as a hint.':'')+' Matches are by name only, so a common word (such as Linear) can pull in unrelated comments.')}}
else if(cur==='_own'){$('#out').innerHTML='<textarea id="own" rows="7" placeholder="One comment per line, for example: Great search but the mobile app is slow."></textarea><div class="row"><button class="dark" id="go">Analyse</button></div><div id="res"></div>';
var go=function(){var L=$('#own').value.split(/\n+/).map(function(s){return s.trim()}).filter(function(s){return s.length>12});$('#res').innerHTML=L.length?render(analyse(L.map(function(t){return{t:t}})),'Your text',''):'<p class="muted">Add at least one line.</p>'};$('#go').onclick=go;$('#own').value="Great search and the automations save time.\nThe mobile app is slow and keeps crashing.\nToo expensive once the team grows, but support was helpful.";go()}
else{$('#out').innerHTML=render(analyse(R.tools[cur]),cur,'Sources: Reddit and Hacker News.')}}
view();
})();
