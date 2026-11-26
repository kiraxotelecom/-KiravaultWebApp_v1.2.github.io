/* KiraVault · js/22-aris-charts.js
   How Aris's replies look, and charts on request.
   - Normal replies read like a person writing: short paragraphs, amounts in bold, a verdict ("Yes.", "Not quite.")
     coloured, and lists of 3+ items ("Shopping UGX 523,700 (16%), Food …") turned into a tidy bullet list.
   - Only data-heavy replies (3+ breakdown rows, or a step-by-step sum) use the boxed table from js/16.
   - Ask for a chart ("show my spending as a chart", "graph my income vs spending", "chart my clients") and she draws one.
     The chart data is saved inside the reply as [[chart]]{json}, so old replies keep showing what was true then.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */

/* ---------- charts on request ---------- */
const ACOL=['var(--accent)','#7C5CF5','#0FB5A0','#F57C00','#E5484D','#3D5AFE','#9AA3B8'];
const acMon=ym=>{const[y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleString('en',{month:'short'})};
function acData(k){const ym=ym0(0);
 if(k=='cli'){const C=Object.entries(cliEarn()).map(([n,x])=>[n.trim(),x.e||0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!C.length)return null;const top=C.slice(0,6),rest=C.slice(6).reduce((a,x)=>a+x[1],0);if(rest)top.push(['Others',rest]);
  const tot=C.reduce((a,x)=>a+x[1],0);return{t:'hbar',title:'What each client has paid you',rows:top,cap:`UGX ${sh(tot)} in total`,say:`Here is what each client has paid you. ${top[0][0]} leads with UGX ${sh(top[0][1])} (${Math.round(top[0][1]/tot*100)}%).`}}
 if(k=='mon'){const M=[];for(let i=5;i>=0;i--){const y=ym0(-i),P=mParts(y);M.push([acMon(y),P.i,P.out-P.s])}if(!M.some(x=>x[1]||x[2]))return null;const c=M[M.length-1];
  return{t:'pair',title:'Income and spending, last 6 months',rows:M,leg:['Income','Spending'],say:`Here are the last 6 months. This month you have received UGX ${sh(c[1])} and spent UGX ${sh(c[2])}.`}}
 if(k=='day'){const R=[];for(let i=13;i>=0;i--){const d=addD(td(),-i);R.push([String(+d.slice(8)),S.tx.filter(t=>t.type=='expense'&&!t.fo&&t.date==d).reduce((a,t)=>a+t.amt,0)])}
  const tot=R.reduce((a,x)=>a+x[1],0),mi=R.reduce((b,x,i)=>x[1]>R[b][1]?i:b,0),mx=[fm(addD(td(),mi-13)).replace(/,?\s*\d{4}$/,''),R[mi][1]];return{t:'col',title:'Daily spending, last 14 days',rows:R,cap:`UGX ${sh(tot)} in 14 days · about UGX ${sh(tot/14)} a day`,say:`Here is your daily spending for the last 14 days. The biggest day was ${mx[0]} at UGX ${sh(mx[1])}.`}}
 if(k=='bud'){const B=bdOf(ym),sp={};mtot(ym).t.filter(t=>t.type=='expense').forEach(t=>sp[t.cat||'Others']=(sp[t.cat||'Others']||0)+t.amt);const R=Object.entries(B).filter(([,l])=>l>0).map(([c,l])=>[c,sp[c]||0,l]).sort((a,b)=>b[1]/b[2]-a[1]/a[2]).slice(0,8);if(!R.length)return null;
  const over=R.filter(r=>r[1]>r[2]).length;return{t:'bud',title:'Budget used this month',rows:R,say:over?`Here is your budget for this month. ${over} categor${over>1?'ies are':'y is'} over the limit.`:'Here is your budget for this month. Everything is within its limit so far.'}}
 if(k=='inc'){const g={};mtot(ym).t.filter(t=>t.type=='income').forEach(t=>g[t.cat||'Other']=(g[t.cat||'Other']||0)+t.amt);const R=Object.entries(g).sort((a,b)=>b[1]-a[1]);if(!R.length)return null;const tot=R.reduce((a,x)=>a+x[1],0);
  return{t:'hbar',title:'Income by source this month',rows:R,cap:`UGX ${sh(tot)} received`,say:`Here is where your money came from this month. ${R[0][0]} gave the most: UGX ${sh(R[0][1])}.`}}
 /* spending by category (default) */
 const g={};mtot(ym).t.filter(t=>t.type=='expense').forEach(t=>g[t.cat||'Others']=(g[t.cat||'Others']||0)+t.amt);const C=Object.entries(g).sort((a,b)=>b[1]-a[1]);if(!C.length)return null;
 const top=C.slice(0,6),rest=C.slice(6).reduce((a,x)=>a+x[1],0);if(rest)top.push(['Other categories',rest]);const tot=C.reduce((a,x)=>a+x[1],0);
 return{t:'hbar',title:'Spending by category this month',rows:top,cap:`UGX ${sh(tot)} spent so far`,say:`Here is your spending by category this month. ${top[0][0]} is the biggest at UGX ${sh(top[0][1])} (${Math.round(top[0][1]/tot*100)}%).`}}
function aChart(l){
 if(!/\b(chart|graph|plot|visuali[sz]e|diagram|bar chart|pie)\b/.test(l)&&!/^(show|draw|display)( me)? (my |a |the )?(spending|expenses|income|clients|budget|daily|month)/.test(l))return null;
 if(/\b(what (is|does)|explain|mean|meaning)\b/.test(l))return null;
 const k=/client|customer/.test(l)?'cli':/budget/.test(l)?'bud':/(income|earn).*(spend|expense)|(spend|expense).*(income|earn)|month(s|ly)? (trend|by month)|cash ?flow|last \d+ months|over time|trend/.test(l)?'mon':/\b(day|daily|week|days)\b/.test(l)?'day':/income|earn|source/.test(l)?'inc':'cat';
 const d=acData(k);if(!d)return'There is not enough data for that chart yet. Add a few transactions and ask again.';
 const say=d.say;delete d.say;return'[[chart]]'+JSON.stringify(d)+'\n'+say}
function asChart(o){const V=v=>HM?'••••':'UGX '+sh(v);let h=`<div class=ach><b class=acht>${E(o.title)}</b>`;
 if(o.t=='hbar'){const mx=Math.max(1,...o.rows.map(r=>r[1]));h+=o.rows.map((r,i)=>`<div class=acr><span>${E(r[0])}</span><b>${V(r[1])}</b><div class=acb><i style="width:${Math.max(2,r[1]/mx*100)}%;background:${ACOL[i%ACOL.length]}"></i></div></div>`).join('')}
 else if(o.t=='bud'){h+=o.rows.map(r=>{const p=r[1]/r[2];return`<div class=acr><span>${E(r[0])}</span><b class="${p>1?'r':''}">${Math.round(p*100)}%</b><div class=acb><i style="width:${Math.min(100,Math.max(2,p*100))}%;background:${p>1?'var(--red)':p>.85?'#F5A524':'var(--green)'}"></i></div><small>${V(r[1])} of ${V(r[2])}</small></div>`}).join('')}
 else if(o.t=='col'){const mx=Math.max(1,...o.rows.map(r=>r[1]));h+=`<div class=acc>${o.rows.map(r=>`<div><i style="height:${Math.max(2,r[1]/mx*100)}%" title="${E(r[0])}: ${V(r[1])}"></i><small>${E(r[0])}</small></div>`).join('')}</div>`}
 else if(o.t=='pair'){const mx=Math.max(1,...o.rows.flatMap(r=>[r[1],r[2]]));h+=`<div class="acc pr">${o.rows.map(r=>`<div><span><i class=g style="height:${Math.max(2,r[1]/mx*100)}%" title="Income ${V(r[1])}"></i><i class=s style="height:${Math.max(2,r[2]/mx*100)}%" title="Spending ${V(r[2])}"></i></span><small>${E(r[0])}</small></div>`).join('')}</div><div class=acl><span><i class=g></i>${o.leg[0]}</span><span><i class=s></i>${o.leg[1]}</span></div>`}
 return h+(o.cap?`<small class=accap>${HM?'':E(o.cap)}</small>`:'')+'</div>'}

/* ---------- reply formatting ---------- */
const asFmtBox=asFmt;
const AS_IT=/((?:UGX|USD)\s?-?\d|\d+(?:\.\d+)?%|\$\d)/;
const asSplit=s=>{const o=[];let d=0,c='';for(let i=0;i<s.length;i++){const ch=s[i];if(ch=='(')d++;if(ch==')')d--;if(ch==','&&!d&&!/\d/.test(s[i+1]||'')){o.push(c);c=''}else c+=ch}o.push(c);return o.map(x=>x.trim().replace(/^and\s+/i,'').replace(/[.\s]+$/,'')).filter(Boolean)};
const asList=it=>`<ul class=arul>${it.map(x=>{const m=x.match(/^(.*?)\s*((?:UGX|USD)\s?[\d,.]+\s?[KM]?\b|\$[\d,.]+[KM]?)\s*(\(.*\))?$/);return m&&m[1]?`<li><span>${asB(m[1].replace(/[:\s]+$/,''))}</span><b>${E(m[2])}</b>${m[3]?`<em>${E(m[3].slice(1,-1))}</em>`:''}</li>`:`<li><span>${asB(x)}</span></li>`}).join('')}</ul>`;
function asPara(ln){let out='';
 /* "Over budget: A at 300%, B at 200%, C at 150%" */
 let m=ln.match(/^([^:]{3,40}):\s*(.+)$/);if(m){const it=asSplit(m[2]);if(it.length>=3&&it.every(x=>x.length<70&&AS_IT.test(x)))return`<p class=arlh>${asB(m[1])}</p>`+asList(it)}
 /* a list inside brackets: "(Salary UGX 3,000,000, Freelance UGX 900,000, Per Diem UGX 320,000)" */
 m=ln.match(/^(.*?)\s*\(([^()]*(?:\([^()]*\))?[^()]*)\)(.*)$/);if(m){const it=asSplit(m[2]);if(it.length>=3&&it.every(x=>AS_IT.test(x)))return`<p>${asB((m[1]+m[3]).replace(/\s+([.,])/g,'$1'))}</p>`+asList(it)}
 /* sentences; a sentence of 3+ comma items with amounts becomes a list */
 const S_=ln.split(/(?<=[.!?])\s+(?=[A-Z])/);S_.forEach(s=>{const it=asSplit(s);if(it.length>=3&&it.every(x=>x.length<70&&AS_IT.test(x)))out+=asList(it);else out+=`<p>${asB(s)}</p>`});
 return out.replace(/<\/p><p>/g,' ')}
asFmt=function(r0){let r=String(r0),ch='';const cm=r.match(/^\[\[chart\]\](\{.*?\})\n?/);if(cm){try{ch=asChart(JSON.parse(cm[1]))}catch(e){}r=r.slice(cm[0].length)}
 const t=asMask(xq(r)),L=t.split('\n').map(x=>x.trim()).filter(Boolean);
 const rowish=x=>/^[−–+-]\s*\S/.test(x)&&AS_IT.test(x)||/^[^:]{2,40}?:?\s+(?:UGX|USD)\s?\d[\d,]*(?:\.\d+)?\s?[KM]?\s*(\(.*\))?\.?$/.test(x)&&!/^(you|your|it|this|that|about|last|total)\b/i.test(x);
 const nRows=L.filter(rowish).length,heavy=nRows>=3||L.some(x=>/^[−–]\s/.test(x));
 if(heavy)return ch+asFmtBox(r);
 let h='';L.forEach((ln,i)=>{
  if(i==0){const v=ln.match(/^(Yes|No|Not quite|Not safely|Careful|Yes, but)\b[.,!]?/);if(v){const tn=asTone(ln);h+=`<p><b class="arv${tn?' t-'+tn:''}">${E(v[0])}</b> ${asB(ln.slice(v[0].length).trim())}</p>`;return}}
  if(rowish(ln)){h+=asList([ln.replace(/^[•+]\s*/,'')]);return}
  if(/^(💡|Heads up|Tip|Note|\(Add your API key)/i.test(ln)){h+=`<p class=arnote>${asB(ln.replace(/^💡\s*/,''))}</p>`;return}
  h+=asPara(ln)});
 return ch+h.replace(/<\/ul><ul class=arul>/g,'')};
