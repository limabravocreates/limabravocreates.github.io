(function(){
const D=window.DATA,NEWS=window.NEWS,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const YRS=['2014/15','2015/16','2016/17','2017/18','2018/19','2019/20','2020/21','2021/22','2022/23','2023/24','2024/25'];
const U='https://www.hesa.ac.uk/data-and-analysis';
const SS={l:'HESA Student Table 1',u:U+'/students/table-1'},SF={l:'HESA Finance Table 1',u:U+'/finances/table-1'},S6={l:'HESA Finance Table 6',u:U+'/finances/table-6'};
const a=(s)=>`<a href="${s.u}" target="_blank" rel="noopener">${s.l}</a>`;
const pct=(x,y)=>(x==null||y==null||y===0)?null:x/y*100;
const chg=(x,y)=>(x==null||y==null||y===0)?null:(x/y-1)*100;
const f1=n=>n==null?'Not available':n.toFixed(1)+'%',f2=n=>n==null?'Not available':n.toFixed(2)+'%';
const num=n=>n==null?'Not available':Math.round(n).toLocaleString('en-GB');
const gbp=n=>'£'+Math.round(n).toLocaleString('en-GB');
const fmtD=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const items=(rows)=>rows.map((r,i)=>`<div class="item"><div class="n">${r.n??''}</div><div class="b"><div>${r.name}</div>${r.d?`<div class="d">${r.d}</div>`:''}</div>${r.v?`<div class="v">${r.v}</div>`:''}</div>`).join('');
const callout=(t,b)=>`<div class="callout"><b>${t}</b>${b}</div>`;
const facts=r=>`<div class="facts">${r.map(x=>`<div><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div>`;
const btns=(opts,val,attr)=>`<div class="row">${opts.map(o=>`<button class="${o[0]===val?'sel':''}" data-${attr}="${esc(o[0])}">${esc(o[1])}</button>`).join('')}</div>`;

/* ---- BD ---- */
const prov=Object.entries(D.prov).filter(([,p])=>p.s['2024/25']&&p.s['2024/25'][0]>0).map(([id,p])=>({id,n:p.n,tot:p.s['2024/25'][0]})).sort((x,y)=>y.tot-x.tot);
function metrics(id){const p=D.prov[id],sec=D.sector,s24=p.s['2024/25']||[],s23=p.s['2023/24']||[],f24=p.f['2024/25']||[],ss24=sec.s['2024/25'],ss23=sec.s['2023/24'],sf24=sec.f['2024/25'];
const sE=(s23[5]??0)<100,sP=(s23[6]??0)<100;
return[
{id:'intl',label:'International student fees, share of total income',sector:pct(sf24[5],sf24[0]),val:pct(f24[5],f24[0]),hw:true,band:5,src:S6,year:'2024/25',angle:'Heavy reliance on international fees. OfS names over-reliance on international fee income as a persistent risk, so lead with diversification: new markets, transnational education, UK and research growth.'},
{id:'tui',label:'Tuition fees and education contracts, share of total income',sector:pct(sf24[1],sf24[0]),val:pct(f24[1],f24[0]),hw:true,band:5,src:SF,year:'2024/25',angle:'Income is concentrated in fees. Pitch an income-diversification review: research, commercial, philanthropy and professional education.'},
{id:'uk',label:'Students with a UK permanent address, share of enrolments',sector:pct(ss24[1],ss24[0]),val:pct(s24[1],s24[0]),hw:false,band:5,src:SS,year:'2024/25',angle:'A large non-UK student base means more exposure to visa and market shifts. Offer international market and pipeline research.'},
{id:'neu',label:'Non-EU entrants, change on previous year',sector:chg(ss24[5],ss23[5]),val:sE?null:chg(s24[5],s23[5]),hw:false,band:3,src:SS,year:'2024/25 vs 2023/24',angle:'International recruitment is falling faster than the sector. Offer a recruitment diagnostic: proposition, pricing and agent or partner channels.',caution:sE?'Fewer than 100 non-EU entrants last year, so the change is too noisy to use.':''},
{id:'pgt',label:'Postgraduate taught entrants, change on previous year',sector:chg(ss24[6],ss23[6]),val:sP?null:chg(s24[6],s23[6]),hw:false,band:3,src:SS,year:'2024/25 vs 2023/24',angle:"Postgraduate taught demand is weakening. Offer a portfolio and pricing review of Master's courses.",caution:sP?'Fewer than 100 postgraduate taught entrants last year, so the change is too noisy to use.':''},
{id:'sur',label:'Surplus or deficit for the year, share of total income',sector:pct(sf24[4],sf24[0]),val:pct(f24[4],f24[0]),hw:false,band:3,src:SF,year:'2024/25 (includes pension adjustments)',angle:'A weak or negative result puts cost and income resilience first. Offer a recovery and income-plan review.'}];}
function status(m,v){if(v==null||m.sector==null)return'No data';const w=m.hw?v-m.sector:m.sector-v;return w>m.band?'Pressure signal':w<-m.band?'Ahead of sector':'In line';}
function series(id,kind){const p=D.prov[id],sec=D.sector;return(kind==='income'?YRS.slice(1):YRS).map(y=>{let v=null;
if(kind==='enrol')v=pct(p.s[y]?.[0],sec.s[y]?.[0]);else if(kind==='nonuk'){const x=p.s[y],z=sec.s[y];v=x&&z&&x[2]!=null&&x[3]!=null?pct(x[2]+x[3],z[2]+z[3]):null}else v=pct(p.f[y]?.[0],sec.f[y]?.[0]);return{y,v}});}
function chart(data,label){const W=360,H=250,L=22,R=22,T=52,B=34;const vs=data.filter(d=>d.v!=null).map(d=>d.v);if(!vs.length)return'';
let lo=Math.min(...vs),hi=Math.max(...vs);const pad=(hi-lo)*.12||.05;lo-=pad;hi+=pad;
const X=i=>L+(data.length>1?i*(W-L-R)/(data.length-1):(W-L-R)/2),Y=v=>T+(hi-v)*(H-T-B)/(hi-lo);
let path='',pen=false;data.forEach((d,i)=>{if(d.v==null){pen=false;return}path+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(d.v).toFixed(1);pen=true});
const dots=data.map((d,i)=>d.v==null?'':`<circle cx="${X(i).toFixed(1)}" cy="${Y(d.v).toFixed(1)}" r="3.5" fill="#5f9e91"><title>${d.y}: ${d.v.toFixed(2)}%</title></circle><text transform="translate(${(X(i)+4).toFixed(1)} ${(Y(d.v)-9).toFixed(1)}) rotate(-90)" text-anchor="start" font-size="11.5" font-weight="600" fill="#2a2220" stroke="#fdfcfa" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${d.v.toFixed(2)}%</text>`).join('');
const xl=[0,Math.floor(data.length/2),data.length-1].map(i=>`<text x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="${i===0?'start':i===data.length-1?'end':'middle'}">${data[i].y}</text>`).join('');
return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" width="100%"><path d="${path}" fill="none" stroke="#5f9e91" stroke-width="2.5"/>${dots}${xl}</svg>
<details><summary>View chart data</summary><table>${data.map(d=>`<tr><td>${d.y}</td><td>${d.v==null?'No data':d.v.toFixed(2)+'%'}</td></tr>`).join('')}</table></details>`;}
const TOP={cuts:['Cost and portfolio restructuring','Offer a fast course-viability and cost review: which programmes carry their cost, which markets sustain income, and what to protect.'],
finance:['Income resilience','Open a conversation on financial planning: income mix, scenarios for fee and recruitment shocks, and which choices to make first.'],
intl:['International recruitment and partnerships','Offer market intelligence and a diversification plan: which countries, partner types and routes to grow, and what to cut back.'],
tne:['Transnational education','Offer a benchmark of partnership and transnational models: economics, quality risk and which markets fit.'],
partner:['Partnership value','Offer a review of what the partnership should deliver: pipeline, income, research and reputation, and how to measure it.'],
research:['Research impact and commercialisation','Offer research positioning work: where the institution is strong, who funds it, and how to turn it into income and partnerships.'],
funding:['Funding wins and delivery','Offer support to turn new funding into evidence: outcomes measures, delivery plans and the case for the next bid.'],
studentsvc:['Student experience and retention','Offer a student-voice and retention study: what drives continuation and satisfaction, and what to prioritise.'],
ai:['AI strategy and skills','Offer an AI readiness review for teaching, research and operations, with peer benchmarks.'],
governance:['Reputation and policy governance','Offer a stakeholder and policy review: how decisions are made, tested and explained to students, staff and regulators.'],
cyber:['Resilience and trust after a data incident','Offer a resilience and communications review: continuity planning, student and staff trust, and sector lessons.'],
rank:['Using recognition in recruitment','Offer positioning work: how to turn awards and rankings into recruitment and partnership messages that applicants and partners act on.'],
strategy:['Strategy and sector outlook',"Offer a horizon scan: demand, funding and policy scenarios for the next five years, tied to the institution's strategy."],
outcomes:['Student outcomes',"Offer a student outcomes benchmark: continuation, completion and progression against peers, and the regulator's expectations."],
recruit:['Course demand and recruitment','Offer demand forecasting for health and professional courses: where recruitment is weak, where to invest.'],
capital:['Estates and capital programmes','Offer a business-case review for new facilities: demand, utilisation, funding and return.'],
enterprise:['Enterprise and regional growth','Offer an engagement and enterprise review: which regional and industry links create income and student opportunities.'],
engage:['Public and community engagement','Offer an impact framework for engagement work, so it can be shown to funders and regulators.'],
heritage:['Institutional reputation and community','Offer a stakeholder perception study, covering communities, alumni and partners.']};
const bd={mode:'share',sel:(prov.find(p=>p.n.includes('University of Manchester'))||prov[0]).id,q:'',kind:'enrol',edits:{}};
function bdView(){
const p=D.prov[bd.sel];
const m=bd.q.trim().length>1?prov.filter(x=>x.n.toLowerCase().includes(bd.q.trim().toLowerCase())).slice(0,6):prov.slice(0,6);
let h=`<h2>Higher education benchmarker</h2><p>Pick a UK higher education provider and see its share of the UK market over time, or screen it as a consulting prospect against the sector. Every figure comes from HESA open data, with the table and years shown.</p>`+
btns([['share','Market share, benchmarks and news'],['screen','Prospect screener']],bd.mode,'mode');
h+=`<h2>Provider: ${esc(p.n)}</h2><label>Search providers<input type="text" id="q" value="${esc(bd.q)}" placeholder="e.g. Leeds, Open University, Warwick"></label>
<div class="row">${m.map(x=>`<button class="sm ${x.id===bd.sel?'dark':''}" data-pick="${x.id}">${esc(x.n)}</button>`).join('')}</div>
<p class="cap">${bd.q.trim().length>1?m.length+' match'+(m.length===1?'':'es')+' shown':'Showing the six largest by 2024/25 enrolments. Type to search all 300 or so providers.'}</p>`;
return h+(bd.mode==='share'?shareView():screenView());}
function shareView(){const id=bd.sel,p=D.prov[id],sec=D.sector,k=bd.kind,data=series(id,k),have=data.filter(d=>d.v!=null);
const ms=metrics(id);
const nw=NEWS[id]||[],flag=ms.filter(x=>status(x,x.val)==='Pressure signal'),tags=[...new Set(nw.map(n=>n.tag))];
let h=(`<h2>Key talking points</h2>`+((tags.length||flag.length)?`<ol class="l">${tags.map(t=>`<li><b>${TOP[t][0]}</b> (from the news below): ${TOP[t][1]}</li>`).join('')}${flag.map(x=>`<li><b>${x.label}</b> (HESA, ${x.year}): ${x.angle}</li>`).join('')}</ol>`:'<p>No topic suggestions: no news in the snapshot and no pressure signals against the sector.</p>')+`<p class="cap">Rule-based suggestions: each headline is tagged by theme and mapped to a standard offer, then combined with any HESA pressure signals. They are starting points for a conversation about the university.</p>`)+`<h2>Market share</h2>`+btns([['enrol','All students'],['nonuk','Non-UK students'],['income','Income']],k,'kind');
if(!have.length)h+=`<div class="callout"><b>No data for this measure</b>HESA has no figures for this provider on this measure.</div>`;else{
const last=have[have.length-1],first=have[0],ref=data.find(d=>d.y==='2019/20'),y1='2024/25',y0='2019/20';
const sum=(o)=>o&&o[2]!=null&&o[3]!=null?o[2]+o[3]:null;
const gp=k==='income'?chg(p.f[y1]?.[0],p.f[y0]?.[0]):k==='nonuk'?chg(sum(p.s[y1]),sum(p.s[y0])):chg(p.s[y1]?.[0],p.s[y0]?.[0]);
const gs=k==='income'?chg(sec.f[y1][0],sec.f[y0][0]):k==='nonuk'?chg(sum(sec.s[y1]),sum(sec.s[y0])):chg(sec.s[y1][0],sec.s[y0][0]);
const dp=last&&ref&&ref.v!=null&&last.v!=null?last.v-ref.v:null;const sg=n=>n==null?'Not available':(n>=0?'+':'')+n.toFixed(1)+'%';
const T=k==='enrol'?'Share of all UK HE student enrolments':k==='nonuk'?'Share of all UK enrolments from students with a non-UK permanent address':'Share of total UK HE provider income';
h+=`<p class="cap" style="margin-top:16px">${T}</p>`+chart(data,T)+facts([[`Share, ${last.y}`,f2(last.v)],['Change in share since 2019/20',dp==null?'Not available':(dp>=0?'+':'')+dp.toFixed(2)+' percentage points'],['Growth since 2019/20, this provider',sg(gp)],['Growth since 2019/20, whole sector',sg(gs)],[`Earliest share, ${first.y}`,f2(first.v)]])+
`<p>${dp==null?'There is no 2019/20 figure to compare with.':dp>.005?'The provider has gained share since 2019/20.':dp<-.005?'The provider has lost share since 2019/20.':"The provider's share is broadly unchanged since 2019/20."}</p><p class="cap">Source: ${a(k==='income'?SF:SS)}. Share is the provider's figure divided by the sector total in the same table and year.</p>`;}
const s24=p.s['2024/25'],f24=p.f['2024/25'];
h+=`<h2>Latest figures</h2>`+facts([['Enrolments 2024/25',num(s24?.[0])],['Non-UK students 2024/25',s24&&s24[2]!=null?num(s24[2]+s24[3]):'Not available'],['Total income 2024/25',f24?.[0]==null?'Not available':'£'+(f24[0]/1000).toFixed(1)+'m']])+`<p class="cap">Enrolments: ${a(SS)}. Income: ${a(SF)}.</p>`;

h+=`<h2>Benchmark against the sector</h2>`+items(ms.map((x,i)=>{const d=x.val!=null&&x.sector!=null?x.val-x.sector:null;return{n:i+1,name:x.label,d:`Sector ${f1(x.sector)} (${x.year}). ${d==null?(x.caution||'No HESA figure.'):(d>=0?'+':'')+d.toFixed(1)+' points vs sector.'}`,v:f1(x.val)}}))+`<p class="cap">Sources: ${a(S6)}, ${a(SF)}, ${a(SS)}. Calculated from provider and sector totals for the year shown.</p>`;

h+=`<h2>Recent news</h2>`+(nw.length?items(nw.map((n,i)=>({n:i+1,name:`<a href="${esc(n.u)}" target="_blank" rel="noopener">${esc(n.t)}</a>`,d:`${esc(n.src)}, ${fmtD(n.d)}`})))+`<p class="cap">Snapshot taken 2 Dec 2026 from public web search: the most recent relevant articles found for this provider, with date and link. It does not update itself, and it is a sample of the stories.</p>`:`<p>No news snapshot for this provider yet. This page cannot fetch live news, so only the largest providers show headlines. The metric-based topics below still apply.</p>`);

h+=callout('Read these shares with care',"HESA rounds student numbers to the nearest 5. The student record changed in 2022/23 under the Data Futures programme, so earlier years are not strictly comparable. More providers report each year (226 in 2014/15, 304 in 2024/25), which pushes every share down slightly without any real loss. Income is only available from 2015/16. A provider that merged or changed its UKPRN can show a break.");
return h;}
function screenView(){const ms=metrics(bd.sel);
let h=`<h2>Prospect screener</h2><p>Figures are filled in from HESA for the selected provider and compared with the UK sector. Move a slider to test a what-if, or reset to the HESA value.</p>`;
ms.forEach(x=>{if(x.val==null){h+=`<div><b>${x.label}</b>: Not available<p class="cap">${x.caution||'HESA has no figure for this provider.'}</p></div>`;return}
const v=Math.round(x.val*10)/10;h+=`<div style="margin:18px 0"><div class="line"><b>${x.label}</b><span id="o-${x.id}">${v.toFixed(1)}%</span></div><input type="range" data-s="${x.id}" min="${Math.min(-50,Math.floor(x.val)-5)}" max="${Math.max(100,Math.ceil(x.val)+5)}" step="0.1" value="${v}" aria-label="${esc(x.label)}"><p class="cap">HESA value ${f1(x.val)}, sector ${f1(x.sector)} (${x.year}). Source: ${a(x.src)}.</p></div>`});
h+=`<div class="row"><button class="sm" id="reset">Reset to HESA values</button></div><h2>Result</h2><div id="res"></div>`;
h+=`<h2>Context from other public sources</h2>`+facts([['UK providers reporting a surplus','60% in 2024/25, up from 58% (HESA)'],['English providers in deficit','35.8% in 2024-25, forecast 42.7% for 2025-26 (OfS)'],['UCAS applicants, 30 June deadline','+4.6% in 2026 (695,740 vs 665,070)']])+`<p class="cap"><a href="https://www.hesa.ac.uk/news/14-05-2026/he-provider-data-finance-release-2-202425" target="_blank" rel="noopener">HESA finance release</a>, <a href="https://www.officeforstudents.org.uk/news-blog-and-events/press-and-media/ofs-warns-against-persistent-over-optimism-as-analysis-finds-institutions-under-continued-financial-pressure/" target="_blank" rel="noopener">OfS report</a>, <a href="https://www.ucas.com/corporate/news-and-key-documents/news/record-number-of-uk-school-leavers-head-into-the-results-period-with-an-offer-of-a-university-or" target="_blank" rel="noopener">UCAS June deadline data</a>. Sector-wide figures only.</p>`;
h+=callout('What is data and what is judgement','Provider and sector figures are calculated from the HESA tables linked above. The thresholds that decide "pressure signal" (5 points on shares, 3 points on changes) and the suggested offers are judgement calls by the author, with no published benchmark behind them. Entrant changes use HESA numbers rounded to 5, so small providers are left out.');
return h;}
function screenRes(){const ms=metrics(bd.sel);const rows=ms.map(x=>{const v=bd.edits[x.id]??x.val;return{x,v,st:status(x,v)}});const fl=rows.filter(r=>r.st==='Pressure signal'),known=rows.filter(r=>r.v!=null).length;
$('#res').innerHTML=`<div class="score"><span class="big">${fl.length}</span><span>pressure signals out of ${known} with data</span></div>`+items(rows.map((r,i)=>({n:i+1,name:r.x.label,d:`${r.st}. Sector ${f1(r.x.sector)}`,v:f1(r.v)})))+`<h2>What to lead with</h2>`+(fl.length?`<ol class="l">${fl.map(r=>`<li><b>${r.x.label}</b>: ${r.x.angle}</li>`).join('')}</ol>`:'<p>No pressure signals against the sector on the figures available. This is a weaker opening for a turnaround pitch. Consider growth or positioning work instead.</p>');}
function bdRender(){$('#app').innerHTML=bdView();if(bd.mode==='screen')screenRes();
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{bd.mode=b.dataset.mode;bdRender()});
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{bd.kind=b.dataset.kind;bdRender()});
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{bd.sel=b.dataset.pick;bd.edits={};bd.q='';bdRender();window.scrollTo(0,0)});
const q=$('#q');if(q)q.oninput=()=>{bd.q=q.value;bdRender();const n=$('#q');n.focus();n.setSelectionRange(n.value.length,n.value.length)};
document.querySelectorAll('[data-s]').forEach(r=>r.oninput=()=>{bd.edits[r.dataset.s]=+r.value;$('#o-'+r.dataset.s).textContent=(+r.value).toFixed(1)+'%';screenRes()});
const rs=$('#reset');if(rs)rs.onclick=()=>{bd.edits={};bdRender()};}

/* ---- Interviews ---- */
const themes=[['Cost and value','price,cost,budget,afford,expensive,value,fund'],['Ease of use','easy,simple,confusing,clunky,intuitive,complicated,login'],['Time and workload','time,workload,hours,admin,busy,capacity,manual'],['Support and training','support,training,onboarding,help,guidance,coach'],['Outcomes and evidence','results,outcome,impact,evidence,progress,retention,grades'],['Integration and data','integrate,system,data,spreadsheet,report,export,platform']].map(t=>({name:t[0],words:t[1].split(',')}));
const sample=`We spend hours every week on manual admin to export learner data into spreadsheets for reporting.\n\nThe price was fine but I could not show the budget holder what value we get back.\n\nOnboarding was great, the training team were really helpful, but new staff still find the login confusing.\n\nOur funders want evidence of progress and retention, and the platform does not integrate with our system.\n\nIt is simple to use once you know it. Capacity is the issue, we are too busy to learn more.`;
function intView(){$('#app').innerHTML=`<h2>Interview theme coder</h2>${callout('Confidential data','Do not paste client confidential data. Use anonymised or non-confidential notes only.')}<p>Paste all your interview notes here, as full notes or one comment per line. Long, multi-paragraph notes are fine. The tool splits them into comments (by line, paragraph and, for long paragraphs, sentence), tags each against a set of themes, counts them and pulls out example quotes, ready for a first synthesis.</p>${callout('Keyword matching','Themes are matched on keywords, so it will miss nuance and tone. Use it to speed up a first read, then check every theme by hand. The pre-filled notes are invented examples.')}<h2>Your notes</h2><textarea id="t" rows="9" aria-label="Interview notes">${esc(sample)}</textarea><label>Add your own theme (comma-separated keywords)<input type="text" id="c" placeholder="e.g. safeguarding, ofsted, inspection"></label><p class="cap" id="cnt"></p><div id="res"></div>`;
const go=()=>{const text=$('#t').value,cu=$('#c').value.trim();const all=cu?[...themes,{name:'Custom: '+cu,words:cu.split(',').map(w=>w.trim().toLowerCase()).filter(Boolean)}]:themes;
const qs=[];text.split(/\r?\n/).forEach(l=>{l=l.replace(/^\s*(?:[-*\u2022]|\d+[.)]|[QA]:)\s*/,'').trim();if(!l)return;if(l.length>220){l.split(/(?<=[.!?])\s+(?=[A-Z"\u2018\u201c])/).map(x=>x.trim()).filter(x=>x.length>12).forEach(x=>qs.push(x))}else qs.push(l)});const coded=all.map(t=>({...t,hits:qs.filter(q=>t.words.some(w=>q.toLowerCase().includes(w)))}));
const mx=Math.max(1,...coded.map(c=>c.hits.length)),un=qs.filter(q=>!coded.some(c=>c.hits.includes(q))),rk=[...coded].sort((x,y)=>y.hits.length-x.hits.length);
$('#cnt').textContent=`${qs.length} comments read, ${qs.length-un.length} tagged, ${un.length} not matched to any theme.`;
$('#res').innerHTML=`<h2>Themes by frequency</h2>`+rk.map((c,i)=>`<div style="margin:14px 0"><div class="line"><b>${esc(c.name)}</b><span>${c.hits.length} of ${qs.length}</span></div><div class="track"><div class="fill ${i===0&&c.hits.length?'s':''}" style="width:${c.hits.length/mx*100}%"></div></div>${c.hits.slice(0,2).map(q=>`<p class="quote">${esc(q)}</p>`).join('')}</div>`).join('')+(un.length?`<h2>Not matched</h2>${items(un.map(q=>({name:esc(q)})))}`:'');};
$('#t').oninput=go;$('#c').oninput=go;go();}

/* ---- Proposal ---- */
const grades=[['partner','Partner',1800],['manager','Manager',1100],['consultant','Consultant',750],['analyst','Analyst',500]];
const pr={days:[2,8,18,10],rates:grades.map(g=>g[2]),showRates:false,cont:10,disc:0,exp:10};
function prView(){$('#app').innerHTML=`<section aria-labelledby="budget-builder"><h2 id="budget-builder">Proposal budget builder</h2><section class="proposal-summary" aria-labelledby="proposal-total-title"><h3 id="proposal-total-title">Overall proposal cost</h3><div class="score" id="proposal-total" aria-live="polite"></div><h3 class="proposal-fees-title">Fee breakdown</h3><div id="proposal-fees"></div><button type="button" class="sm" id="edit-proposal">Edit scope and fees ↓</button></section>${mpMarkup()}<h3 id="proposal-inputs" tabindex="-1">Scope and fee inputs</h3><p>Adjust days by grade, contingency, discount and expenses. The overall cost and margin above update as you make changes.</p>${callout('Illustrative day rates','The default rates and day split are placeholders picked to show the logic. Use Set day rates below to enter your own.')}<div style="margin:14px 0"><button type="button" id="tr" class="sm" aria-expanded="${pr.showRates}" aria-controls="rates">${pr.showRates?'Hide day rates':'Set day rates'}</button></div><div id="rates" ${pr.showRates?'':'hidden'}><p class="cap">Day rate per grade in pounds, ex VAT. The fee, total and team mix update as you type.</p>${grades.map((g,i)=>`<div style="margin:10px 0"><label for="r${i}" style="margin:0">${g[1]} day rate (£)</label><input type="number" id="r${i}" data-r="${i}" min="0" step="10" value="${pr.rates[i]}" inputmode="numeric" style="width:100%;margin-top:6px;padding:10px;font:inherit;border:1px solid var(--line);border-radius:4px;background:#fff"></div>`).join('')}<button type="button" id="rr" class="sm">Reset to default rates</button></div><h4 class="proposal-subtitle">Days by grade</h4>${grades.map((g,i)=>`<div style="margin:14px 0"><div class="line"><span>${g[1]} days</span><span id="d${i}"></span></div><input type="range" data-g="${i}" min="0" max="60" step="1" value="${pr.days[i]}" aria-label="${g[1]} days"></div>`).join('')}<div style="margin:14px 0"><div class="line"><span>Contingency</span><span id="oc"></span></div><input type="range" id="rc" min="0" max="30" value="${pr.cont}"></div><div style="margin:14px 0"><div class="line"><span>Discount</span><span id="od"></span></div><input type="range" id="rd" min="0" max="30" value="${pr.disc}"></div><div style="margin:14px 0"><label for="rx" style="margin:0">Expenses uplift, % of fees</label><input type="number" id="rx" min="0" max="100" step="0.5" value="${pr.exp}" inputmode="decimal" style="width:100%;margin-top:6px;padding:10px;font:inherit;border:1px solid var(--line);border-radius:4px;background:#fff"></div><h3 class="proposal-detail-heading">Team and day-rate breakdown</h3><p class="cap">The amounts by grade are before contingency, discount and expenses.</p><div id="res"></div></section>`;
document.querySelectorAll('[data-g]').forEach(r=>r.oninput=()=>{pr.days[+r.dataset.g]=+r.value;prRes()});
$('#tr').onclick=()=>{pr.showRates=!pr.showRates;$('#rates').hidden=!pr.showRates;$('#tr').textContent=pr.showRates?'Hide day rates':'Set day rates';$('#tr').setAttribute('aria-expanded',pr.showRates)};
document.querySelectorAll('[data-r]').forEach(r=>r.oninput=()=>{const v=parseFloat(r.value);pr.rates[+r.dataset.r]=isFinite(v)&&v>=0?v:0;prRes()});
$('#rr').onclick=()=>{pr.rates=grades.map(g=>g[2]);document.querySelectorAll('[data-r]').forEach(r=>r.value=pr.rates[+r.dataset.r]);prRes()};
mpBind();
$('#edit-proposal').onclick=()=>{const target=$('#proposal-inputs');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});};
$('#rx').oninput=e=>{const v=parseFloat(e.target.value);pr.exp=isFinite(v)&&v>=0?v:0;prRes()};$('#rc').oninput=e=>{pr.cont=+e.target.value;prRes()};$('#rd').oninput=e=>{pr.disc=+e.target.value;prRes()};prRes();}
function prRes(){const td=pr.days.reduce((x,y)=>x+y,0),gross=grades.reduce((s,g,i)=>s+pr.days[i]*pr.rates[i],0),fee=gross*(1+pr.cont/100)*(1-pr.disc/100),exp=fee*pr.exp/100,tot=fee+exp;
mpResult(fee);
const band=fee<30000?'Below typical £30k to £150k range':fee>150000?'Above typical £30k to £150k range':'Inside typical £30k to £150k range';
const sen=td?Math.round((pr.days[0]+pr.days[1])/td*100):0;
grades.forEach((g,i)=>$('#d'+i).textContent=`${pr.days[i]} days at ${gbp(pr.rates[i])}`);$('#oc').textContent=pr.cont+'%';$('#od').textContent=pr.disc+'%';
$('#proposal-total').innerHTML=`<span class="big">${gbp(tot)}</span><span>Includes expenses, excludes VAT</span>`;
$('#proposal-fees').innerHTML=facts([['Professional fees',gbp(fee)],[`Expenses (${pr.exp}% of fees)`,gbp(exp)]]);
$('#res').innerHTML=facts([['Total days',td],['Senior share',sen+'% partner and manager time'],['Size check (on fees, before expenses)',band]])+items(grades.map(g=>({name:g[1],d:pr.days[grades.indexOf(g)]+' days',v:gbp(pr.days[grades.indexOf(g)]*pr.rates[grades.indexOf(g)])})))+(sen>40?callout('Senior-heavy team','More than 40% of days are partner or manager time. Check the client will pay for that mix, or shift work down a grade.'):'');}

/* ---- Margin and pricing ---- */
const baseCostRates=[950,650,450,300];
const pricing={costs:[...baseCostRates],target:30,manual:false,fee:null,show:false};
const marginMoney=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:2,minimumFractionDigits:0});
const mm=n=>marginMoney.format(n);
const ap=(v,max=Infinity)=>Number.isFinite(v)&&v>=0&&v<=max?v:null;
function mpMarkup(){return `<section class="margin-tool" aria-labelledby="margin-title">
<h3 id="margin-title">Margin and pricing</h3>
<p>See estimated delivery cost and profit on the professional fee. Try a different fee without changing the overall proposal cost.</p>
<p class="cap">Example costs are illustrative. Margin excludes VAT and expenses.</p>
<div id="margin-result" aria-live="polite"></div>
<div class="margin-fields"><label>Target margin (%)<input id="margin-target" type="number" inputmode="decimal" min="0" max="99" step="any" value="${pricing.target??''}"></label>
<label id="margin-fee-field" ${pricing.manual?'':'hidden'}>Proposed fee (£)<input id="margin-fee" type="number" inputmode="decimal" min="0" step="any" value="${pricing.fee??''}"></label></div>
<div class="row"><button type="button" id="margin-override" class="sm" aria-expanded="${pricing.manual}" aria-controls="margin-fee-field">${pricing.manual?'Use budget-builder fee':'Try a different fee'}</button><button type="button" class="sm" id="margin-toggle" aria-expanded="${pricing.show}" aria-controls="margin-costs">${pricing.show?'Hide cost rates':'Set cost rates'}</button></div>
<div id="margin-costs" ${pricing.show?'':'hidden'}><p class="cap">Include any overheads you want to recover in the cost per day.</p><div class="margin-fields">${grades.map((g,i)=>`<label>${g[1]} cost per day (£)<input type="number" inputmode="decimal" data-margin-cost="${i}" min="0" step="any" value="${pricing.costs[i]??''}"></label>`).join('')}</div><button type="button" class="sm" id="margin-reset">Reset cost rates</button></div>
<p class="cap">Margin = (fee − delivery cost) ÷ fee. The target fee rounds up to a whole pound.</p>
</section>`;}
function mpBind(){
const paint=()=>prRes();
$('#margin-target').oninput=e=>{pricing.target=ap(e.target.valueAsNumber,99);paint();};
$('#margin-fee').oninput=e=>{pricing.fee=ap(e.target.valueAsNumber);paint();};
$('#margin-override').onclick=e=>{
  pricing.manual=!pricing.manual;
  if(pricing.manual){const budget=$('#margin-result').dataset.budgetFee;pricing.fee=budget?ap(Number(budget)):null;$('#margin-fee').value=pricing.fee??'';}
  $('#margin-fee-field').hidden=!pricing.manual;
  e.currentTarget.textContent=pricing.manual?'Use budget-builder fee':'Try a different fee';
  e.currentTarget.setAttribute('aria-expanded',pricing.manual);paint();
};
$('#margin-toggle').onclick=e=>{pricing.show=!pricing.show;$('#margin-costs').hidden=!pricing.show;e.currentTarget.textContent=pricing.show?'Hide cost rates':'Set cost rates';e.currentTarget.setAttribute('aria-expanded',pricing.show);};
const inputs=document.querySelectorAll('[data-margin-cost]');
inputs.forEach((input,i)=>{input.oninput=()=>{pricing.costs[i]=ap(input.valueAsNumber);paint();};});
$('#margin-reset').onclick=()=>{pricing.costs=[...baseCostRates];inputs.forEach((input,i)=>input.value=pricing.costs[i]);paint();};
}
function mpResult(budgetFee){
  const out=$('#margin-result');
  if(!out)return;
  out.dataset.budgetFee=Number.isFinite(budgetFee)?budgetFee.toFixed(2):'';
  const cost=pr.days.reduce((s,d,i)=>s+d*pricing.costs[i],0);
  const fee=pricing.manual?pricing.fee:budgetFee;
  if(pricing.target===null||fee===null||!Number.isFinite(fee)||!Number.isFinite(cost)||pricing.costs.includes(null)){
    out.innerHTML=callout('Check the inputs','Use non-negative amounts and a target from 0% to 99%.');return;
  }
  const profit=fee-cost;
  const pct=fee>0?100*profit/fee:null;
  const need=Math.ceil(cost/(1-pricing.target/100)-1e-8);
  out.innerHTML=`<div class="margin-results-grid"><div class="margin-key"><b>${pct===null?'Not available':pct.toFixed(1)+'%'}</b><span>Project margin</span></div><div class="margin-key"><b>${cost>0?mm(need):'No delivery cost'}</b><span>Minimum fee for ${pricing.target}% margin</span></div></div>`+facts([['Delivery cost',mm(cost)],[pricing.manual?'Entered professional fee':'Professional fee from budget',mm(fee)],['Project profit',mm(profit)]])+(fee<cost?callout('Fee below delivery cost','The fee does not cover the estimated cost of doing the work.'):(pct!==null&&pct<pricing.target?callout('Below target margin',`At this estimated cost, increase the fee to at least ${mm(need)} to reach the target.`):''));
}

/* ---- Overview + routing ---- */
function ovView(){const L=(n,h,name,d,tag)=>`<a class="tool" href="${h}"><div class="ic">${n}</div><b>${name}</b><span class="d">${d}</span><span class="tg">${tag}</span></a>`;
$('#app').innerHTML=`<p>I\'ve developed AI tools and agents to support various aspects of my work and inform client discussions for different purposes. I have shared these tools with colleagues who report significant time and cost savings.</p><div class="grid">`+
L(1,'#/proposal','Proposal budget builder','Scope the team, fee and expenses, then check delivery margin and target pricing.','Editable inputs')+
L(2,'reviews.html','Software review analyser','Type in any company or app for a rapid search of public posts on Hacker News, Lemmy, Stack Exchange and Bluesky, or open the saved examples, which include Reddit threads. Praise and complaints are grouped by theme, with links to the sources.','Live and sampled data')+
`</div><h2>For the Nous HE team</h2><a class="tool" href="universityinsight/" style="margin:0 0 18px;background:#c85a0a;border-color:#c85a0a"><b style="color:#fff">University Insight</b><span class="d" style="color:#fff">A benchmarker for UK higher education providers, built for the HE team to use with clients and prospects. It has a sector view, a university view with market share, benchmarks and news, and a prospect screener.</span><span class="tg" style="background:#fff;color:#c85a0a;font-weight:600">Public data, refreshed automatically</span></a>${callout('How the tools work','Each tool runs on simple, visible rules, so I can explain every number. Each data set is labelled live, sampled or invented for the demo. Nothing you type is saved, except in the live search, which sends the name you type to Hacker News, Lemmy, Stack Exchange and Bluesky.')}`;
}
const R={'/':ovView,'/proposal':prView};
function route(){const r=(location.hash.replace('#','')||'/');(R[r]||ovView)();const ft=document.querySelector('footer');if(ft)ft.hidden=!R[r]||r==='/';
$('#nav').innerHTML=[['/','Overview','index.html#/'],['/proposal','Proposal budget builder','index.html#/proposal'],['r','Review analyser','reviews.html']].map(x=>`<a href="${x[2]}" class="${x[0]===r?'on':''}">${x[1]}</a>`).join('');}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});route();
})();
