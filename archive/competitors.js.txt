(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var THEMES=[
['Pricing and hidden costs',/pric|cost|expens|fee|licen[cs]e|renewal|uplift|invoice|budget|hidden|overcharg/],
['Onboarding and rollout',/onboard|rollout|roll-out|deploy|implement|setup|set-up|migrat|training|ramp/],
['Support and service',/support|ticket|response|account manager|helpdesk|escalat|call ?back|sla/],
['Integration and compatibility',/integrat|compatib|api|plug|connect|sso|sync|legacy|works with/],
['Reliability and performance',/reliab|crash|outage|downtime|slow|bug|latency|fail|unstable|battery|performance/],
['Security and compliance',/secur|complian|audit|gdpr|encrypt|patch|vulnerab|certif|iso ?27001/],
['Reporting and visibility',/report|dashboard|visib|analytic|insight|track|inventory|data export/],
['Contract flexibility',/contract|lock-?in|lock in|minimum term|cancellation|flexib|commitment|exit/]];
var NEG=/slow|poor|hard|difficult|confus|expens|hidden|unclear|clunky|late|delay|never|lack|missing|limited|broken|crash|outage|bug|fail|frustrat|nightmare|unusable|painful|struggl|overpriced|locked|rigid|unhelpful|ignored|not |no |can't|cannot|couldn't|didn't|wasn't|isn't|too /;
var POS=/excellent|great|fast|easy|smooth|helpful|clear|reliable|solid|love|impressed|responsive|simple|flexible|worked well|good/;
var STRONG=/nightmare|unusable|switch|cancel|churn|walked away|dealbreaker|deal-breaker|never again|lost|ignored|outage|months|furious|worst/;
var SAMPLE="Vendor A: Rollout took four months and the training was a nightmare, we nearly cancelled.\nVendor A: Support tickets sit for days, nobody escalates until we shout.\nVendor A: The price looked fine until the renewal uplift and hidden licence fees appeared.\nVendor A: Great security audit pack, our compliance team was impressed.\nVendor A: Integration with our SSO was clunky and the API docs are out of date.\nVendor A: Reporting dashboard is limited, we export everything to spreadsheets.\nVendor B: Onboarding was smooth and the account manager was very responsive.\nVendor B: Pricing is clear, but the minimum contract term is rigid and we feel locked in.\nVendor B: Frequent outages last quarter, our field teams could not work for hours.\nVendor B: The inventory dashboard is excellent, easy to see every device.\nVendor B: Integration with our legacy HR system was painful and never fully worked.\nVendor B: Support is fast on chat, but complex issues bounce between teams.\nVendor B: Hard to cancel or reduce seats mid contract, no flexibility.\nVendor C: Cheapest option, but the hidden costs for extra support made it overpriced in the end.\nVendor C: Setup was quick and the training videos are simple.\nVendor C: Battery and performance problems on the standard devices, lots of bugs after updates.\nVendor C: Security patches arrive late and we failed a client audit because of it.\nVendor C: Reporting is missing basics, no usage analytics at all.\nVendor C: Support never called back, we felt ignored for weeks.\nVendor C: Flexible monthly contract, no lock-in, which we love.\nVendor C: Works with our existing tools and the API is solid.\nVendor A: Reliable devices, very few crashes in two years.\nVendor A: Contract renewal terms were confusing and the cancellation process is painful.\nVendor B: Security certifications are solid and the patching is on time.";
function parse(t){var out=[];t.split(/\n+/).forEach(function(l){var m=l.match(/^\s*([^:|]{1,40})\s*[:|]\s*(.+)$/);if(m)out.push({v:m[1].trim(),q:m[2].trim()})});return out}
function analyse(rows){var vs=[],cells={};
rows.forEach(function(r){if(vs.indexOf(r.v)<0)vs.push(r.v);
THEMES.forEach(function(th,i){if(th[1].test(r.q.toLowerCase())){var k=r.v+'|'+i;var c=cells[k]||(cells[k]={neg:0,pos:0,sev:0,q:[]});
var low=r.q.toLowerCase(),neg=NEG.test(low),pos=POS.test(low);
if(neg&&(!pos||/but|however|until|although/.test(low))){c.neg++;c.sev+=STRONG.test(low)?3:(/hard|painful|late|never|frustrat|clunky|rigid|hidden/.test(low)?2:1);c.q.push({t:r.q,s:'neg'})}
else if(pos){c.pos++;c.q.push({t:r.q,s:'pos'})}else{c.q.push({t:r.q,s:'neutral'})}}})});
var th=THEMES.map(function(t,i){var tot=0,weak=0,strong=0;vs.forEach(function(v){var c=cells[v+'|'+i];if(c){tot+=c.sev;if(c.sev>0)weak++;if(c.pos>c.neg)strong++}});
var opp=tot*(1+weak/Math.max(vs.length,1))*(strong===vs.length?0.5:1);return{i:i,name:t[0],tot:tot,weak:weak,strong:strong,opp:opp}}).sort(function(a,b){return b.opp-a.opp});
return{vs:vs,cells:cells,th:th}}
function shade(c){if(!c)return'background:#faf8f5;color:#bbb';if(c.sev===0)return c.pos?'background:#dcebe6;color:#2a5a4e':'background:#f1ede8;color:#6b5f5b';var a=Math.min(c.sev/6,1);return'background:rgba(205,98,70,'+(0.18+a*0.6).toFixed(2)+');color:#2a2220'}
function render(){var rows=parse($('#in').value);var A=analyse(rows);var h='';
if(!rows.length){$('#out').innerHTML='<p class="muted">Add lines in the form <b>Competitor: what the customer said</b>.</p>';return}
var top=A.th.filter(function(x){return x.tot>0}).slice(0,3);
h+='<div class="callout"><b>Read this first</b>'+rows.length+' comments about '+A.vs.length+' competitors. ';
if(top.length)h+='The strongest openings are '+top.map(function(x){return '<em>'+esc(x.name.toLowerCase())+'</em>'}).join(', ')+': customers complain about them across several competitors, and no one is clearly strong there.';else h+='No clear pain points found. Add more comments.';h+='</div>';
h+='<h2>Pain-point matrix</h2><p class="cap">Darker red means more and stronger complaints about that competitor on that theme. Green means praise outweighs complaints. Tap a cell for the quotes.</p><div class="scroll"><table class="hm"><tr><th>Theme</th>'+A.vs.map(function(v){return'<th>'+esc(v)+'</th>'}).join('')+'</tr>';
A.th.forEach(function(t){h+='<tr><td>'+esc(t.name)+'</td>'+A.vs.map(function(v){var c=A.cells[v+'|'+t.i];return'<td data-k="'+esc(v)+'|'+t.i+'" style="'+shade(c)+'">'+(c?(c.sev>0?'\u2212'+c.sev:(c.pos?'+'+c.pos:'\u00b7')):'')+'</td>'}).join('')+'</tr>'});
h+='</table></div><div id="det" class="cap">Tap a cell to see the evidence.</div>';
h+='<h2>Ranked opportunities</h2><p class="cap">Score = total pain weight, boosted when more competitors share the pain, halved when every competitor is praised on it.</p>';
var mx=Math.max.apply(null,A.th.map(function(x){return x.opp}))||1;
A.th.forEach(function(t,n){if(t.tot<=0)return;h+='<div class="item"><div class="n">'+(n+1)+'</div><div class="b"><div class="line"><b>'+esc(t.name)+'</b><span class="pill">'+t.weak+' of '+A.vs.length+' competitors weak</span></div><div class="track"><div class="fill s" style="width:'+Math.round(t.opp/mx*100)+'%"></div></div><div class="d">'+oppLine(t,A)+'</div></div></div>'});
h+='<h2>Where competitors are strong</h2><p class="cap">Hard to win against. Position around these only if you can match them.</p>';
var st=A.th.filter(function(t){return t.strong>0}).sort(function(a,b){return b.strong-a.strong});
h+=st.length?st.map(function(t){return'<div class="item"><div class="b">'+esc(t.name)+'</div><div class="v">'+t.strong+' of '+A.vs.length+'</div></div>'}).join(''):'<p class="muted">None found.</p>';
$('#out').innerHTML=h;
document.querySelectorAll('td[data-k]').forEach(function(td){td.onclick=function(){var k=td.getAttribute('data-k').split('|'),c=A.cells[td.getAttribute('data-k')];if(!c){$('#det').innerHTML='No comments on this.';return}
$('#det').innerHTML='<b>'+esc(k[0])+': '+esc(THEMES[k[1]][0])+'</b>'+c.q.map(function(q){return'<p class="quote">'+(q.s==='neg'?'<span class="tag">pain</span> ':q.s==='pos'?'<span class="pill">praise</span> ':'')+esc(q.t)+'</p>'}).join('')}})}
function oppLine(t,A){var w=A.vs.filter(function(v){var c=A.cells[v+'|'+t.i];return c&&c.sev>0});return 'Complaints about '+w.map(esc).join(', ')+'. '+(t.weak===A.vs.length?'Every competitor is weak here, so it is a gap in the market.':'A competitor that is strong here would be the benchmark to beat.')}
$('#app').innerHTML='<p>Paste customer interview or review notes about competing products, one comment per line, as <b>Competitor: comment</b>. The tool tags each comment to a theme, scores the pain and ranks where a new offer could win.</p><div class="callout"><b>Illustrative data</b>The sample below is invented, about three made-up vendors of enterprise laptop fleet management. Replace it with your own notes.</div><textarea id="in" rows="10"></textarea><div class="row"><button class="dark" id="go">Synthesise</button><button id="rs">Reset sample</button></div><div id="out"></div>';
$('#in').value=SAMPLE;$('#go').onclick=render;$('#rs').onclick=function(){$('#in').value=SAMPLE;render()};render();
})();
