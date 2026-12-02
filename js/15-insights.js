/* KiraVault · js/15-insights.js
   Insights v2: a headline for the month, money flow, fixed vs flexible, category trends, top places,
   income health (client concentration + stability), unusual days; All time charts (savings rate, stacked months,
   heatmap); the Safe-to-spend waterfall; tap-a-category drill-down; and the monthly report PDF.
   Repeated older cards are hidden by default once (they stay available in Settings › Screen layouts).
   Loaded in order by index.html; all files share one global scope. Do not reorder. */

/* ---------- shared month maths ---------- */
const FIXC=['Rent','Bills','Internet','Subscription'],ML_=y=>new Date(y+'-01T00:00').toLocaleString('en',{month:'long'}),MS_=y=>new Date(y+'-01T00:00').toLocaleString('en',{month:'short'});
function mParts(ym){const T=mtot(ym).t,ex=T.filter(t=>t.type=='expense'),sum=L=>L.reduce((u,t)=>u+t.amt,0),
 fee=ex.filter(t=>t.cat=='Charges'),oo=ex.filter(t=>t.oo&&t.cat!='Charges'),fixed=ex.filter(t=>!t.oo&&t.cat!='Charges'&&(t.cid||FIXC.includes(t.cat))),every=ex.filter(t=>!t.oo&&t.cat!='Charges'&&!(t.cid||FIXC.includes(t.cat)));
 const i=sum(T.filter(t=>t.type=='income')),s=sum(T.filter(t=>t.type=='saving'));
 return{T,i,s,fee:sum(fee),oo:sum(oo),fixed:sum(fixed),every:sum(every),fixedL:fixed,everyL:every,out:sum(ex)+s}}
function catMonth(ym){const o={};mtot(ym).t.filter(t=>t.type=='expense'&&!t.oo&&t.cat!='Charges').forEach(t=>o[t.cat||'Others']=(o[t.cat||'Others']||0)+t.amt);return o}
const rowL=(k,inner)=>`<div role=button tabindex=0 onclick="catOpen('${E(k).replace(/'/g,'&#39;')}')" style="cursor:pointer;margin-top:8px">${inner}</div>`;

/* ---------- 1. headline ---------- */
function insHead(){const ym=ym0(im),P=mParts(ym),pv=mParts(ym0(im-1)),cur=im==0,c=catMonth(ym),cp=catMonth(ym0(im-1)),
 ch=Object.keys({...c,...cp}).map(k=>[k,(c[k]||0)-(cp[k]||0)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0],kept=P.i-P.out,ud=unusualDays(ym)[0];
 let t=`${cur?'So far in':'In'} ${ML_(ym)} `+(kept>=0?`you kept <b class=g>${P.i?Math.round(kept/P.i*100):0}%</b> of your income${P.s?`, including <b>${sh(P.s)}</b> saved`:''}.`:`you used <b class=r>${sh(-kept)}</b> more than came in.`);
 if(ch&&Math.abs(ch[1])>0&&(pv.out||pv.i))t+=` Biggest change: <b>${E(ch[0])}</b> ${ch[1]>0?'up':'down'} ${sh(Math.abs(ch[1]))} on ${MS_(ym0(im-1))}.`;
 if(ud)t+=` ${new Date(ud.d+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric'})} was ${ud.x}× a normal day.`;
 return C('accent','',H('This month in brief','accent')+`<p style="margin:6px 0 0;line-height:1.5"><small style="font-size:14px;color:var(--text)">${t}</small></p><div class=row style="justify-content:flex-start;margin-top:10px"><button class="s p" onclick="insReport('${ym}')">${ic('doc')} Monthly report (PDF)</button></div>`)}

/* ---------- 2. money flow (income splitting into where it went) ---------- */
function insFlow(){const ym=ym0(im),P=mParts(ym);if(!P.i&&!P.out)return'';
 const R=[['Fixed bills',P.fixed,'#7C5CF5'],['Everyday',P.every,'#F57C00'],['One-offs',P.oo,'#E5484D'],['Fees',P.fee,'#9AA3B8'],['Saved',P.s,'#16A56A'],['Kept',Math.max(P.i-P.out,0),'#0FB5A0']].filter(x=>x[1]>0),
  L=[['Income',P.i,'#16A56A'],['From your balance',Math.max(P.out-P.i,0),'#9AA3B8']].filter(x=>x[1]>0),tot=Math.max(1,R.reduce((u,x)=>u+x[1],0)),
  W=340,Hh=200,gap=6,sc=(Hh-gap*(R.length-1))/tot,scL=(Hh-gap*(L.length-1))/tot;
 let y=0,ly=0,lu=0,li=0,svg='';const labs=[];const lp=[];L.forEach(x=>{lp.push([ly,ly+x[1]*scL]);svg+=`<rect x=0 y=${ly.toFixed(1)} width=12 height=${(x[1]*scL).toFixed(1)} rx=3 fill="${x[2]}"/>`;ly+=x[1]*scL+gap});
 /* bands: walk down the left stack while filling each right node */
 R.forEach(x=>{const h=x[1]*sc;let need=x[1],ry=y;while(need>0.5&&li<L.length){const avail=L[li][1]-lu,take=Math.min(avail,need),a=lp[li][0]+lu*scL,b=a+take*scL,rh=take*sc;
   svg+=`<path d="M12 ${a.toFixed(1)} C120 ${a.toFixed(1)} 130 ${ry.toFixed(1)} 230 ${ry.toFixed(1)} L230 ${(ry+rh).toFixed(1)} C130 ${(ry+rh).toFixed(1)} 120 ${b.toFixed(1)} 12 ${b.toFixed(1)}Z" fill="${x[2]}" opacity=".28"/>`;
   need-=take;lu+=take;ry+=rh;if(L[li][1]-lu<0.5){li++;lu=0}}
  svg+=`<rect x=230 y=${y.toFixed(1)} width=12 height=${Math.max(h,2).toFixed(1)} rx=3 fill="${x[2]}"/>`;labs.push([y+h/2,x]);y+=h+gap});
 /* labels: centred on their bar, pushed apart so they never overlap */
 for(let i=0;i<labs.length;i++){if(i&&labs[i][0]<labs[i-1][0]+24)labs[i][0]=labs[i-1][0]+24}const ov=labs.length?labs[labs.length-1][0]+12-Hh:0;if(ov>0)for(let i=labs.length-1;i>=0;i--){labs[i][0]-=ov;if(i&&labs[i][0]<labs[i-1][0]+24)labs[i-1][0]=labs[i][0]-24}
 labs.forEach(([ly2,x])=>{svg+=`<text x=248 y=${(ly2-1).toFixed(1)} style="font:700 10.5px system-ui;fill:var(--text)">${x[0]}</text><text x=248 y=${(ly2+11).toFixed(1)} style="font:600 10px system-ui;fill:var(--muted)">${sh(x[1])} · ${Math.round(x[1]/tot*100)}%</text>`});
 const lab=L.map((x,i)=>`<small style="display:inline-flex;align-items:center;gap:5px;margin-right:12px"><i style="width:10px;height:10px;border-radius:3px;background:${x[2]}"></i>${x[0]} <b>${sh(x[1])}</b></small>`).join('');
 return C('green','',H('Money flow','green')+`<small style="display:block;margin-top:2px">Where ${ML_(ym)}'s money went${tip('Left: money that came in (and any extra taken from your balance). Right: where it went. Fixed bills are rent, bills, internet, subscriptions and bill payments. Everyday is the rest of your spending. One-offs are purchases you marked as one-off. Kept is income you did not spend.')}</small><svg viewBox="0 0 ${W} ${Hh+4}" style="width:100%;height:auto;margin-top:10px;overflow:visible">${svg}</svg><div style="margin-top:6px">${lab}</div>`)}

/* ---------- 3. fixed vs flexible ---------- */
function insFixed(){const ym=ym0(im),P=mParts(ym),flex=P.every+P.fee,tot=P.fixed+flex;if(!tot)return'';
 const fp=Math.round(P.fixed/tot*100),top=gp(P.fixedL,t=>t.cid?(S.cm.find(c=>c.id==t.cid)||{}).title||t.desc||t.cat:(t.desc||t.cat)).slice(0,4),rec=S.cm.filter(c=>c.st=='pending'&&c.rec=='Monthly').reduce((u,c)=>u+c.amt,0);
 return C('pu','',H('Fixed vs flexible','pu')+`<div class=top style="margin-top:6px;align-items:baseline"><b style="font-size:20px">${100-fp}% <small style="font-weight:600">is up to you</small></b>${tip('Fixed: rent, bills, internet, subscriptions and bill payments, which are hard to change quickly. Flexible: everyday spending and fees, which you can cut back. One-offs and savings are left out.')}</div>
 <div style="display:flex;height:14px;border-radius:7px;overflow:hidden;margin-top:8px"><i style="width:${fp}%;background:#7C5CF5"></i><i style="width:${100-fp}%;background:var(--accent)"></i></div>
 <div class=top style="margin-top:6px"><small><b style="color:#7C5CF5">●</b> Fixed <b>${sh(P.fixed)}</b></small><small><b style="color:var(--accent)">●</b> Flexible <b>${sh(flex)}</b></small></div>
 ${top.length?`<small style="display:block;margin-top:10px">Fixed this month: ${top.map(([k,v])=>`${E(k)} ${sh(v)}`).join(' · ')}</small>`:''}${rec?`<small style="display:block;margin-top:4px">Your monthly bills add up to <b>${sh(rec)}</b> a month.</small>`:''}`)}

/* ---------- 4. category trends ---------- */
function insTrends(){const f0=(S.tx.map(t=>t.date).sort()[0]||td()).slice(0,7),ms=[3,2,1,0].map(k=>ym0(im-k)).filter(m=>m>=f0);if(!ms.length)return'';while(ms.length<4)ms.unshift(null);const M=ms.map(m=>m?catMonth(m):{}),tot={};M.forEach(o=>Object.entries(o).forEach(([k,v])=>tot[k]=(tot[k]||0)+v));
 const ks=Object.entries(tot).filter(([k])=>k!='Savings').sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);if(!ks.length)return'';const cur=im==0;
 const verdict=v=>{const [a,b,c,d]=v,prev=[a,b,c].filter(x=>x>0),avg=prev.length?prev.reduce((u,x)=>u+x,0)/prev.length:0;
  if(b>0&&c>b&&d>c)return[`up 3 months in a row`,'r'];if(b>0&&c<b&&d<c&&!cur)return[`down 3 months in a row`,'g'];
  if(!avg)return[d?'new this period':'',''];const p=Math.round((d-avg)/avg*100);return Math.abs(p)<10?['about usual','']:p>0?[`${p}% above usual${cur?' already':''}`,'r']:[`${-p}% below usual${cur?' so far':''}`,'g']};
 return C('blue','',H('Category trends','blue')+`<small style="display:block;margin-top:2px">${MS_(ms.find(Boolean))} – ${MS_(ms[3])} · tap one for details</small>`+ks.map(k=>{const v=M.map(o=>o[k]||0),mx=Math.max(1,...v),[t,c]=verdict(v);
  return rowL(k,`<div style="display:flex;gap:10px;align-items:center"><div style="flex:1;min-width:0"><small>${CATI[k]||ic('tag')} <b>${E(k)}</b></small><small style="display:block" class="${c}">${t}</small></div><div style="display:flex;gap:3px;align-items:flex-end;height:30px;width:76px">${v.map((x,i)=>ms[i]?`<i title="${MS_(ms[i])}: ${sh(x)}" style="flex:1;border-radius:3px 3px 1px 1px;height:${Math.max(x/mx*30,2)}px;background:var(--${i==3?'blue':'line'})"></i>`:'<i style="flex:1"></i>').join('')}</div><b style="width:52px;text-align:right;font-size:13px">${sh(v[3])}</b></div>`)}).join(''))}

/* ---------- 5. top places ---------- */
function placeKey(d){return String(d||'').replace(/^(paid( to)?|sent( to)?|payment( to)?|pay|bought( at)?)\s+/i,'').replace(/\s+(limited|ltd|uganda|u)\.?$/i,'').replace(/\s+/g,' ').trim()}
function insPlaces(){let ym=ym0(im),L=mtot(ym).t,lab=ML_(ym);const pick=L=>L.filter(t=>t.type=='expense'&&!t.fo&&!t.cid&&!t.oo&&!t.gd&&!['Charges','Savings','Equipment','Debt',...FIXC].includes(t.cat)&&placeKey(t.desc).length>2&&!/^(paid|sent|payment|transfer|others?|expense|purchase|shopping|food)$/i.test(placeKey(t.desc)));
 let X=pick(L);const g=()=>{const o={};X.forEach(t=>{const k=placeKey(t.desc),q=k.toLowerCase();(o[q]=o[q]||{k,n:0,v:0,c:t.cat}).n++;o[q].v+=t.amt});return Object.values(o).sort((a,b)=>b.v-a.v)};
 let G=g();if(G.filter(x=>x.n>1).length<2){const a=addD(td(),-90);X=pick(S.tx.filter(t=>t.date>=a));G=g();lab='the last 90 days'}if(!G.length)return'';
 const mx=G[0].v;return C('amber','',H('Top places','amber')+`<small style="display:block;margin-top:2px">Where you spent most in ${lab}</small>`+G.slice(0,5).map(x=>`<div style="margin-top:8px"><div class=top><small>${CATI[x.c]||ic('tag')} <b>${E(x.k)}</b></small><small><b>${sh(x.v)}</b> · ${x.n} time${x.n>1?'s':''}</small></div><div class=bar style="height:6px;margin:3px 0 0"><i style="width:${x.v/mx*100}%;background:var(--amber)"></i></div></div>`).join(''))}

/* ---------- 6. income health: who pays you, and how steady it is ---------- */
function incWho(t){if(t.pid){const p=S.pr.find(x=>x.id==t.pid);if(p)return p.client||'No client'}if(t.ri){const r=S.ri.find(x=>x.id==t.ri);if(r)return r.from||r.title}
 const d=(t.desc||'').toLowerCase(),c=Object.keys(cliEarn()).find(n=>n.trim().length>=4&&d.includes(n.trim().toLowerCase()));if(c)return c;
 const sf=[...new Set(S.ri.filter(r=>r.src=='Salary'&&r.from).map(r=>r.from.trim()))];if(t.cat=='Salary'&&sf.length==1)return sf[0];return t.cat||'Other'}
function insIncome(){const f0=(S.tx.map(t=>t.date).sort()[0]||td()).slice(0,7),ms=[5,4,3,2,1,0].map(k=>ym0(im-k)).filter(m=>m>=f0);if(!ms.length)return'';const I=S.tx.filter(t=>t.type=='income'&&t.date>=ms[0]+'-01'&&t.date.slice(0,7)<=ms[ms.length-1]),tot=I.reduce((u,t)=>u+t.amt,0);if(!tot)return'';
 const by={};I.forEach(t=>{const w=incWho(t);by[w]=(by[w]||0)+t.amt});const B=Object.entries(by).sort((a,b)=>b[1]-a[1]),top=B[0],tp=Math.round(top[1]/tot*100);
 const fm_=ms.map(m=>I.filter(t=>t.date.startsWith(m)&&t.cat!='Salary'&&!t.ri).reduce((u,t)=>u+t.amt,0)),act=fm_.filter(x=>x>0),avg=act.length?act.reduce((u,x)=>u+x,0)/act.length:0,sw=avg?(Math.max(...act)-Math.min(...act))/avg:0,mx=Math.max(1,...fm_);
 const risk=tp>=50?['r',`${tp}% of your income came from ${E(top[0])}. If that stops, most of your money stops. A second regular client would make you safer.`]:tp>=35?['a',`${E(top[0])} brings ${tp}% of your income. Worth keeping other clients active.`]:['g',`Your income is well spread: the biggest source is ${tp}%.`];
 return C('teal','',H('Income health','teal')+`<small style="display:block;margin-top:2px">${ms.length>1?`${MS_(ms[0])} – ${MS_(ms[ms.length-1])}`:ML_(ms[0])}</small>
 <div style="display:flex;height:14px;border-radius:7px;overflow:hidden;margin-top:8px">${B.slice(0,4).map(([k,v],i)=>`<i title="${E(k)}" style="width:${v/tot*100}%;background:${['#0FB5A0','#3B5BFF','#F59E0B','#7C5CF5'][i]}"></i>`).join('')}<i style="flex:1;background:var(--line)"></i></div>
 <div style="margin-top:6px">${B.slice(0,4).map(([k,v],i)=>`<small style="display:inline-flex;align-items:center;gap:5px;margin:2px 12px 2px 0"><i style="width:10px;height:10px;border-radius:3px;background:${['#0FB5A0','#3B5BFF','#F59E0B','#7C5CF5'][i]}"></i>${E(k)} <b>${Math.round(v/tot*100)}%</b></small>`).join('')}</div>
 <small class=${risk[0]} style="display:block;margin-top:8px">${risk[1]}</small>
 ${act.length?`<small style="display:block;margin-top:12px"><b>Freelance & other income</b> · ${act.length<2?'not enough months yet':sw<.5?'steady':sw<1?'varies month to month':'swings a lot'}${tip('Income that is not salary, month by month. When it swings a lot, keep a bigger cushion and budget on your regular income only.')}</small><div style="display:flex;gap:6px;align-items:flex-end;height:46px;margin-top:6px">${fm_.map((x,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><i style="width:100%;border-radius:4px 4px 1px 1px;height:${Math.max(x/mx*32,2)}px;background:var(--${x?'teal':'line'})"></i><small style="font-size:10px;margin-top:2px">${MS_(ms[i])}</small></div>`).join('')}</div>`:''}`)}

/* ---------- 7. unusual days ---------- */
function unusualDays(ym){const a=addD(td(),-90),E_={};S.tx.filter(t=>t.type=='expense'&&t.cat!='Charges'&&t.date>=a).forEach(t=>E_[t.date]=(E_[t.date]||0)+t.amt);
 const v=Object.values(E_).sort((x,y)=>x-y);if(v.length<5)return[];const med=v[Math.floor(v.length/2)];if(!med)return[];
 return Object.entries(E_).filter(([d,x])=>d.startsWith(ym)&&x>=med*3).map(([d,x])=>({d,v:x,x:Math.round(x/med),top:S.tx.filter(t=>t.date==d&&t.type=='expense'&&t.cat!='Charges').sort((p,q)=>q.amt-p.amt)[0]})).sort((p,q)=>q.v-p.v)}
function insUnusual(){const ym=ym0(im),U=unusualDays(ym);
 return C('red','',H('Unusual days','red')+(U.length?`<small style="display:block;margin-top:2px">Days far above your normal spending${tip('A normal day is the middle value of your spending days over the last 90 days. Days at 3× or more are shown here, with the biggest purchase that day.')}</small>`+U.slice(0,4).map(u=>`<div class=top style="margin-top:8px;gap:10px"><div style="min-width:0"><b style="display:block">${new Date(u.d+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}</b><small>${u.top?E(u.top.desc||u.top.cat):''}</small></div><div style="text-align:right"><b>${sh(u.v)}</b><small class=r style="display:block">${u.x}× normal</small></div></div>`).join(''):`<small style="display:block;margin-top:4px">No unusual spending days in ${ML_(ym)}. Nice and steady.</small>`))}

/* ---------- 8. All time extras: savings rate, stacked months, heatmap ---------- */
function atExtra(D){if(!D)return'';const ms=D.ms.slice(-12);let h='';
 /* savings rate */
 const R=ms.map(m=>{const P=mParts(m);return[m,P.i?Math.round((P.i-P.out+P.s)/P.i*100):null]});
 h+=C('green','',H('Savings rate by month','green')+`<small style="display:block;margin-top:2px">Share of income you did not spend${tip('Saved plus kept, as a share of income. 20% or more is a strong rate. A red bar means you spent more than came in that month.')}</small><div style="display:flex;gap:8px;align-items:flex-end;height:96px;margin-top:10px">${R.map(([m,r])=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><small style="font-size:10px;font-weight:700;color:var(--${r==null?'muted':r<0?'red':'text'})">${r==null?'–':r+'%'}</small><i style="width:100%;border-radius:5px 5px 1px 1px;height:${r==null?2:Math.max(Math.min(Math.abs(r),100)/100*62,3)}px;background:var(--${r==null?'line':r<0?'red':r>=20?'green':'amber'})"></i><small style="font-size:11px;margin-top:3px">${MS_(m)}</small></div>`).join('')}</div>`);
 /* stacked months */
 const CM=ms.map(catMonth),tot={};CM.forEach(o=>Object.entries(o).forEach(([k,v])=>tot[k]=(tot[k]||0)+v));const top=Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]),COL=['#F57C00','#3B5BFF','#7C5CF5','#0FB5A0','#E5484D','#9AA3B8'],
  rows=CM.map(o=>{const r=top.map(k=>o[k]||0),oth=Object.entries(o).filter(([k])=>!top.includes(k)).reduce((u,[,v])=>u+v,0);return[...r,oth]}),mx=Math.max(1,...rows.map(r=>r.reduce((u,x)=>u+x,0)));
 h+=C('accent','',H('Spending mix by month','accent')+`<small style="display:block;margin-top:2px">What each month's spending was made of (one-offs and fees left out)</small><div style="display:flex;gap:8px;align-items:flex-end;height:120px;margin-top:10px">${rows.map((r,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><small style="font-size:10px;font-weight:700">${sh(r.reduce((u,x)=>u+x,0))}</small><div style="width:100%;display:flex;flex-direction:column-reverse;border-radius:5px 5px 1px 1px;overflow:hidden;height:${Math.max(r.reduce((u,x)=>u+x,0)/mx*90,2)}px">${r.map((v,j)=>v?`<i style="display:block;height:${v/Math.max(1,r.reduce((u,x)=>u+x,0))*100}%;background:${COL[j]}"></i>`:'').join('')}</div><small style="font-size:11px;margin-top:3px">${MS_(ms[i])}</small></div>`).join('')}</div><div style="margin-top:8px">${[...top,'Other'].map((k,j)=>`<small style="display:inline-flex;align-items:center;gap:5px;margin:2px 10px 2px 0"><i style="width:10px;height:10px;border-radius:3px;background:${COL[j]}"></i>${E(k)}</small>`).join('')}</div>`);
 /* heatmap: last 18 weeks */
 const t=td(),dow=(new Date(t+'T00:00').getDay()+6)%7,start=addD(t,-(17*7+dow)),day={};S.tx.filter(x=>x.type=='expense'&&!x.oo&&x.cat!='Charges'&&x.date>=start).forEach(x=>day[x.date]=(day[x.date]||0)+x.amt);
 const vals=Object.values(day).sort((a,b)=>a-b),q=p=>vals.length?vals[Math.min(vals.length-1,Math.floor(vals.length*p))]:0,lv=v=>!v?0:v<=q(.25)?1:v<=q(.5)?2:v<=q(.75)?3:4,cols=[];
 for(let w=0;w<18;w++){const c=[];for(let d=0;d<7;d++){const ds=addD(start,w*7+d);c.push(ds>t?null:ds)}cols.push(c)}
 h+=C('red','',H('Spending heatmap','red')+`<small style="display:block;margin-top:2px">Last 18 weeks · darker means more spent</small><div style="display:flex;gap:3px;margin-top:10px;overflow-x:auto"><div style="display:flex;flex-direction:column;gap:3px;margin-right:2px">${['M','','W','','F','','S'].map(x=>`<small style="height:13px;font-size:9px;line-height:13px">${x}</small>`).join('')}</div>${cols.map(c=>`<div style="display:flex;flex-direction:column;gap:3px">${c.map(ds=>ds?`<i title="${ds}: UGX ${F(day[ds]||0)}" style="display:block;width:13px;height:13px;border-radius:3px;background:${['var(--line)','color-mix(in srgb,var(--red) 25%,var(--card))','color-mix(in srgb,var(--red) 45%,var(--card))','color-mix(in srgb,var(--red) 70%,var(--card))','var(--red)'][lv(day[ds]||0)]};${ds==t?'outline:1.5px solid var(--text);':''}"></i>`:'<i style="display:block;width:13px;height:13px"></i>').join('')}</div>`).join('')}</div><div style="display:flex;gap:4px;align-items:center;margin-top:8px"><small style="font-size:10px">Less</small>${[0,1,2,3,4].map(i=>`<i style="width:11px;height:11px;border-radius:3px;background:${['var(--line)','color-mix(in srgb,var(--red) 25%,var(--card))','color-mix(in srgb,var(--red) 45%,var(--card))','color-mix(in srgb,var(--red) 70%,var(--card))','var(--red)'][i]}"></i>`).join('')}<small style="font-size:10px">More</small></div>`);
 return h}

/* ---------- 9. Safe-to-spend waterfall ---------- */
function safeWF(s,bills,debts,sav,goals){const sum=L=>L.reduce((u,c)=>u+rem(c),0),steps=[['Have',s.av,'#3B5BFF'],['Bills',-sum(bills),'#7C5CF5'],['Debts',-sum(debts),'#E5484D'],['Savings',-sum(sav),'#0FB5A0'],['Goals',-s.gr,'#F59E0B']].filter((x,i)=>i==0||x[1]);
 /* running total after each step; the chart's scale covers everything from the lowest point (can be below zero) to the highest */
 let run=0;const R=steps.map(([,v],i)=>run=i==0?v:run+v),end=run,lo=Math.min(0,...R,end),hi=Math.max(1,...R,s.av),H=120,sc=H/(hi-lo),Y=v=>(hi-v)*sc;
 const all=[...steps,[end<0?'Short':'Safe',end,end<0?'#E5484D':'#16A56A']],w=100/all.length;let prev=0,bars='';
 all.forEach(([l,v,c],i)=>{const last=i==all.length-1,a=i==0||last?0:prev,b=i==0||last?v:prev+v;if(i==0)prev=v;else if(!last)prev+=v;
  const y1=Y(Math.max(a,b)),hh=Math.max(Math.abs(a-b)*sc,2),lab=(i==0||last?(v<0?'−':''):'−')+sh(Math.abs(v)),ly=y1-4;
  bars+=`<g><rect x="${(i*w+w*.15).toFixed(1)}%" y=${y1.toFixed(1)} width="${(w*.7).toFixed(1)}%" height=${hh.toFixed(1)} rx=4 fill="${c}"/><text x="${(i*w+w/2).toFixed(1)}%" y=${ly.toFixed(1)} text-anchor=middle style="font:700 9.5px system-ui;fill:var(--text)">${lab}</text><text x="${(i*w+w/2).toFixed(1)}%" y=${H+16} text-anchor=middle style="font:600 10px system-ui;fill:var(--muted)">${l}</text></g>`});
 const zl=lo<0?`<line x1=0 x2="100%" y1=${Y(0).toFixed(1)} y2=${Y(0).toFixed(1)} stroke="var(--muted)" stroke-dasharray="3 3" opacity=.6 />`:'';
 return`<svg width="100%" height=${H+24} style="margin-top:22px;overflow:visible">${zl}${bars}</svg>${end<0?`<small style="display:block;margin-top:4px">Your bills, debts and goal savings add up to <b>UGX ${sh(-end)}</b> more than you have, so nothing is safe to spend.</small>`:''}`}

/* ---------- 10. tap a category: trend + transactions ---------- */
function catOpen(k){const f0=(S.tx.map(t=>t.date).sort()[0]||td()).slice(0,7),ms=[5,4,3,2,1,0].map(i=>ym0(im-i)).filter((m,i)=>m>=f0||i==5),v=ms.map(m=>catMonth(m)[k]||0),mx=Math.max(1,...v),ym=ms[ms.length-1],L=mtot(ym).t.filter(t=>t.type=='expense'&&(t.cat||'Others')==k).sort((a,b)=>b.date.localeCompare(a.date)),
 bd=(bdOf(ym)||{})[k],avg=v.slice(0,-1).filter(Boolean),av=avg.length?avg.reduce((u,x)=>u+x,0)/avg.length:0,d=$('#dlg');
 d.innerHTML=`<div class=shh><span class=shbig style="--c:var(--accent)">${CATI[k]||ic('tag')}</span><div style="flex:1;min-width:0"><b class=shtitle>${E(k)}</b><small style="display:block">${ML_(ym)}${bd?` · budget ${sh(bd)}`:''}${av?` · usually ${sh(av)}`:''}</small></div><b class=shamt>${sh(v[v.length-1])}</b></div>
 <div style="display:flex;gap:8px;align-items:flex-end;height:96px">${v.map((x,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><small style="font-size:10px;font-weight:700">${x?sh(x):''}</small><i style="width:100%;border-radius:5px 5px 1px 1px;height:${Math.max(x/mx*64,2)}px;background:var(--${i==v.length-1?'accent':'line'})"></i><small style="font-size:11px;margin-top:3px">${MS_(ms[i])}</small></div>`).join('')}</div>
 ${bd?`<div style="margin-top:12px"><div class=top><small>Budget used</small><small><b>${Math.round(v[v.length-1]/bd*100)}%</b></small></div><div class=bar style="height:8px;margin:4px 0 0"><i style="width:${Math.min(v[v.length-1]/bd*100,100)}%;background:var(--${v[v.length-1]>bd?'red':v[v.length-1]>bd*.8?'amber':'green'})"></i></div></div>`:''}
 <small style="display:block;margin:14px 0 4px"><b>${L.length} transaction${L.length==1?'':'s'} in ${ML_(ym)}</b></small><div class=shl style="max-height:40vh;overflow:auto">${L.map(t=>`<button type=button class=shr onclick="dlg.close();txMenu(${t.id})"><span class=sht><b>${E(t.desc||t.cat)}</b><small>${fm(t.date)} · ${E(t.acc)}${t.oo?' · one-off':''}</small></span><b style="white-space:nowrap">${F(t.amt)}</b></button>`).join('')||'<small style="display:block;padding:12px">Nothing this month.</small>'}</div>
 <div class=row style="margin-top:12px"><button type=button onclick="dlg.close();hf={q:'',cat:'${E(k).replace(/'/g,'&#39;')}',acc:'All',type:'All',from:'',to:''};hn=100;mv='t';go('money')">All ${E(k)} transactions</button><button type=button class=p onclick=dlg.close()>Done</button></div>`;
 if(!d.open)d.showModal()}

/* ---------- 11. monthly report PDF ---------- */
function insReport(ym){const P=mParts(ym),pv=mParts(addM(ym+'-01',-1).slice(0,7)),c=catMonth(ym),cp=catMonth(addM(ym+'-01',-1).slice(0,7)),cats=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8),
 inc={};mtot(ym).t.filter(t=>t.type=='income').forEach(t=>{const w=incWho(t);inc[w]=(inc[w]||0)+t.amt}),IN=Object.entries(inc).sort((a,b)=>b[1]-a[1]).slice(0,6),bd=bdOf(ym)||{},
 head=insHead().replace(/<[^>]+>/g,'').replace(/This month in brief/,'').replace(/Monthly report \(PDF\)/,'').replace(/\s+/g,' ').trim(),biz=S.set.bizn||S.set.name||'KiraVault',per=new Date(ym+'-01T00:00').toLocaleString('en',{month:'long',year:'numeric'});
 const bytes=mkPdf(Pd=>{const MU=[.45,.48,.55],DK=[.1,.12,.16],GR=[.05,.62,.4],RD=[.8,.1,.1],LN=[.86,.88,.91],TH=docTint('Report',[.94,.95,.98]),mx=40,rx=555;let y;
  const page=()=>{docHead(Pd,{biz,loc:S.set.bizl||'',kind:'Report'},'MONTHLY REPORT',[.067,.094,.153]);y=700},need=h=>{if(y-h<60)page()},
   sec=t=>{need(60);Pd.text(t,mx,y,10,{b:1});y-=8;Pd.line(mx,y,rx,y,LN,1);y-=14},row=(cells,b,cols)=>{need(16);cells.forEach(([s,x,r],i)=>Pd.text(String(s),x,y,9,{b,r,col:cols&&cols[i]}));y-=15;Pd.line(mx,y+6,rx,y+6,LN)};
  page();Pd.text('REPORT FOR',mx,y,8,{b:1,col:MU});Pd.text(per,mx,y-16,13,{b:1});Pd.text('Prepared '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),rx,y,9,{r:1,col:MU});y-=40;
  const boxes=[['INCOME',P.i,DK],['SPENT',P.out-P.s,DK],['SAVED',P.s,GR],['KEPT',P.i-P.out,P.i-P.out>=0?GR:RD]];boxes.forEach(([l,v,cl],i)=>{const x=mx+i*130.3;Pd.rect(x,y-30,124,44,TH);Pd.text(l,x+8,y+2,7,{b:1,col:MU});Pd.text((v<0?'-':'')+'UGX '+F(Math.abs(v)),x+8,y-19,11,{b:1,col:cl})});y-=56;
  Pd.wrap(head,515,9.5).forEach(l=>{Pd.text(l,mx,y,9.5,{col:[.25,.28,.34]});y-=13});y-=10;
  sec('WHERE THE MONEY WENT');
  [['Fixed bills',P.fixed],['Everyday spending',P.every],['One-off purchases',P.oo],['Fees & charges',P.fee],['Saved',P.s],['Kept (not spent)',Math.max(P.i-P.out,0)]].filter(x=>x[1]).forEach(([l,v])=>row([[l,mx+6],['UGX '+F(v),rx-60,1],[(P.i?Math.round(v/P.i*100):0)+'%',rx-6,1]]));y-=10;
  sec('SPENDING BY CATEGORY');Pd.rect(mx,y-5,515,17,TH);row([['CATEGORY',mx+6],['THIS MONTH',360,1],['LAST MONTH',450,1],['BUDGET',rx-6,1]],1);
  cats.forEach(([k,v])=>row([[k,mx+6],[F(v),360,1],[F(cp[k]||0),450,1],[bd[k]?Math.round(v/bd[k]*100)+'% of '+F(bd[k]):'-',rx-6,1]],0,[null,null,null,bd[k]&&v>bd[k]?RD:null]));y-=10;
  if(IN.length){sec('INCOME BY SOURCE');IN.forEach(([k,v])=>row([[k,mx+6],['UGX '+F(v),rx-60,1],[Math.round(v/Math.max(P.i,1)*100)+'%',rx-6,1]]));y-=10}
  const U=unusualDays(ym);if(U.length){sec('UNUSUAL DAYS');U.slice(0,4).forEach(u=>row([[new Date(u.d+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),mx+6],[u.top?(u.top.desc||u.top.cat):'',150],['UGX '+F(u.v),rx-60,1],[u.x+'x normal',rx-6,1]]))}
  Pd.text('Made with KiraVault · figures from your own records',mx,40,8,{col:MU})});
 pdfOut(bytes,`KiraVault-report-${ym}.pdf`)}

/* ---------- 12. hide the repeated older cards once (still available in Screen layouts) ---------- */
if(!S.set.ins2){S.set.ins2=1;const h=new Set(((S.set.lh||{}).ins)||[]);['Summary figures','Balance, last 30 days','Top expenses','Daily spending','Work: billed vs collected','Projects by status','Where your income comes from'].forEach(k=>h.add(k));S.set.lh={...(S.set.lh||{}),ins:[...h]}}
