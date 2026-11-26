/* KiraVault · js/07-v57-money.js
   v57: data checks, USD mode, Cash Trail, typing currency, charges
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* "set balance" moves the opening balance and keeps a record of the change */
function adjB(n,v){const A=acc(n);if(!A||isNaN(v))return;if(Math.abs(v-A.b)<.5)return;S.adj=S.adj||[];S.adj.unshift({date:td(),acc:n,from:A.b,to:v});S.adj=S.adj.slice(0,50);A.ob=(A.ob||0)+v-A.b;A.b=v}
function adjLog(){const L=(S.adj||[]).slice(0,5);if(!L.length)return'';return`<div class=card><small><b>Balance changes you made by hand</b></small>${L.map(x=>`<div class=top style="margin-top:4px"><small>${fm(x.date)} · ${E(x.acc)}</small><small>UGX ${F(x.from)} → ${F(x.to)} <b class="${x.to>=x.from?'g':'r'}">(${x.to>=x.from?'+':'−'}${F(Math.abs(x.to-x.from))})</b></small></div>`).join('')}<small style="display:block;margin-top:6px">If you often need to fix a balance, a transaction was probably not logged.</small></div>`}
/* duplicate income: same amount into the same account on the same day */
const DUPMSG='Not added. Change the amount or date if this is a different payment.';
function dupOk(a,ac,d){const x=S.tx.find(t=>t.type=='income'&&!t.pid&&t.acc==ac&&t.date==(d||td())&&Math.abs(t.amt-a)<.5);
 return!x||confirm(cx(`You already logged UGX ${F(x.amt)} into ${ac} on ${fm(x.date)} (“${x.desc||x.cat}”).\n\nIs this a different payment? Press OK to add it too.`))}
/* data check: problems found in your records, each with a one-tap fix */
function dcIss(){const I=[],dk=new Set(S.dk||[]),U=n=>'UGX '+F(n),nm=L=>L.slice(0,3).map(t=>'“'+E(t.desc||t.cat)+'”').join(', ')+(L.length>3?' …':'');
 const sv=S.tx.filter(t=>t.type=='expense'&&t.cat=='Savings'&&!t.gd),svk='sv:'+sv.map(t=>t.id).join(',');
 if(sv.length&&!dk.has(svk))I.push({t:`${sv.length} purchase${sv.length==1?'':'s'} filed under Savings`,b:`${U(sv.reduce((u,t)=>u+t.amt,0))} · ${nm(sv)}`,tip:'These count as everyday spending, which makes your weekly spending look much higher. If you saved up for it, make it a completed goal: it then counts as savings you reached, not as spending, and is listed under Completed goals.',a:[['Make it a completed goal','dcGoal()',1],['Move to Equipment','dcEq()'],['Keep as is',`dcNo('${svk}')`]]});
 const g={};S.tx.filter(t=>t.type=='income').forEach(t=>{const k=t.date+'|'+t.acc+'|'+t.amt;(g[k]=g[k]||[]).push(t)});
 Object.values(g).map(L=>L.filter(t=>!t.pid)).filter(L=>L.length>1&&new Set(L.map(txMo).filter(Boolean)).size<2&&L.every(t=>t.cat==L[0].cat)&&(L.some(t=>t.ri)||L.some((t,i)=>L.some((u,j)=>j!=i&&(!norm(t.desc).length||norm(t.desc).some(w=>norm(u.desc).includes(w))))))).forEach(L=>{const k='di:'+L.map(t=>t.id).join(',');if(dk.has(k))return;
  I.push({t:`Possible duplicate income: ${L.length} × ${U(L[0].amt)}`,b:`${E(L[0].acc)} · ${fm(L[0].date)} · ${nm(L)}`,tip:'Same amount, same account, same day. If you were only paid once, delete the extra one so your balance is right. If both are real, tap Both are real.',a:[...L.map(t=>['Delete “'+E((t.desc||t.cat).slice(0,18))+'”',`dcDel(${t.id})`]),['Both are real',`dcNo('${k}')`]]})});
 recSug().forEach(x=>{const k='rb:'+x.w;if(dk.has(k))return;I.push({t:`Looks like a ${x.sub?'subscription':'monthly bill'}: ${E(x.t.desc||x.t.cat)}`,b:`${x.n>1?`${x.n} times in ${x.m} months · last `:''}${U(x.t.amt)} on ${fm(x.t.date)}`,tip:x.n>1?'Make it a monthly bill to get a reminder before it is due. It will also count in your safe-to-spend.':'Subscriptions usually renew every month. Make it a monthly bill to get a reminder before it renews.',a:[['Make it monthly',`recForm(${x.t.id})`,1],['Not a bill',`dcNo('${k}')`]]})});
 S.cm.filter(c=>c.st=='pending'&&c.due&&dd(c.due)<-7).forEach(c=>{const k='od:'+c.id+':'+c.due;if(dk.has(k))return;
  I.push({t:`${E(c.title)} is ${-dd(c.due)} days overdue`,b:`${U(rem(c))} still owed`,tip:'Unpaid bills are subtracted from what is safe to spend. If you already paid it, or no longer owe it, clear it here.',a:[['Paid already',`dcPaid(${c.id})`,1],['Delete it',`dcCan(${c.id})`],['Still owed',`dcNo('${k}')`]]})});
 const ic=S.tx.filter(t=>t.type=='income'&&CATS.includes(t.cat)&&!INCS.includes(t.cat)),ick='ic:'+ic.map(t=>t.id).join(',');
 if(ic.length&&!dk.has(ick))I.push({t:`${ic.length} income${ic.length==1?'':'s'} filed under a spending category`,b:`${nm(ic)} · under ${E(ic[0].cat)}`,tip:'This income is filed under a spending category, which mixes it into your spending charts. Allowance is an income source.',a:[['Move to Allowance','dcAl()',1],['Keep as is',`dcNo('${ick}')`]]});
 return I}
/* which month an income is for: from its recurring link, or a month named in its note ("October Salary") */
function txMo(t){if(t.rm)return+t.rm.slice(5);const m=(t.desc||'').toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/);return m?['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[1])+1:0}
let dcAll=0;
function dcCard(){const I=dcIss();if(!I.length)return'';const L=dcAll?I:I.slice(0,3);
 return C('amber','ab',H('Data check · '+I.length+' to review','amber')+L.map(x=>`<div style="margin-top:10px"><b style="display:block">${x.t}</b><small>${x.b}</small>${x.tip?tip(x.tip):''}<div class=row style="justify-content:flex-start;flex-wrap:wrap;margin-top:6px">${x.a.map(([l,f,p])=>`<button class="s${p?' p':''}" onclick="${f}">${l}</button>`).join('')}</div></div>`).join('')+(I.length>L.length?`<button class=s style="margin-top:8px" onclick="dcAll=1;render()">Show ${I.length-L.length} more</button>`:''))}
function dcNo(k){S.dk=[...(S.dk||[]),k].slice(-200);save()}
function dcEq(){UD('Moved to Equipment',()=>S.tx.forEach(t=>{if(t.type=='expense'&&t.cat=='Savings'&&!t.gd){t.cat='Equipment';t.oo=1;delete t.oo0}}))}
function dcAl(){UD('Moved to Allowance',()=>S.tx.forEach(t=>{if(t.type=='income'&&CATS.includes(t.cat)&&!INCS.includes(t.cat))t.cat='Allowance'}))}
function dcDel(i){const t=S.tx.find(x=>x.id==i);if(!t||!confirm(cx(`Delete “${t.desc||t.cat}” (UGX ${F(t.amt)})? Your ${t.acc} balance goes down by that amount.`)))return;UD('Income deleted',()=>delTx(t))}
function dcPaid(i){const c=S.cm.find(x=>x.id==i);if(!c)return;UD('Marked as paid',()=>{c.paid=c.amt;c.st='paid';c.out=1;if(c.rec=='Monthly'||c.rec=='Weekly')S.cm.push({...c,id:id(),paid:0,st:'pending',out:undefined,due:c.rec=='Monthly'?addM(c.due||td(),1):addD(c.due||td(),7)})})}
function dcCan(i){UD('Deleted',()=>{S.cm=S.cm.filter(x=>x.id!=i)})}

/* ---------- v57: USD mode ---------- */
/* an example amount in the currency you see: 200k, or $45 in USD mode */
function xa(n){const r=xr();if(!r||tinU())return n>=1e6?+(n/1e6).toFixed(1)+'m':Math.round(n/1e3)+'k';const u=n/r,v=u>=100?Math.round(u/50)*50:u>=20?Math.round(u/5)*5:Math.max(1,Math.round(u));return'$'+v}
/* rewrites "200k"-style examples inside quotes in assistant answers */
function xq(s){return xr()&&!tinU()?s.replace(/"([^"]*?)\b(\d+(?:\.\d+)?)(k|m)\b([^"]*)"/g,(m,a,n,u,b)=>'"'+a+xa(+n*(u=='k'?1e3:1e6))+b+'"'):s}
function AML(){return xr()&&!tinU()?'Amount in USD (e.g. 25, 1.5k)':'Amount (25k, 1.5m, 150,000)'}
function aiCur(){const r=xr();return r?` The user sees money in US dollars at ${r} UGX = 1 USD: convert and answer in USD. Amounts the user types are ${tinU()?'UGX unless they write $ or USD':'USD unless they write UGX'}.`:''}

/* live exchange rate. Free sources, no key; only the public USD rate table is downloaded, nothing about you is sent.
   1st: currency-api (fawazahmed0), mid-market rate updated daily, close to what Google shows.
   2nd (fallback): open.er-api.com, also daily but often lower for UGX.
   Free sources give a daily rate, not a minute-by-minute one. Checked every 3 hours while the app is open. */
let rlTry=0;
const RSRC=[['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',j=>[j.usd&&j.usd.ugx,Date.parse(j.date)],'currency-api'],
 ['https://latest.currency-api.pages.dev/v1/currencies/usd.json',j=>[j.usd&&j.usd.ugx,Date.parse(j.date)],'currency-api'],
 ['https://open.er-api.com/v6/latest/USD',j=>[j.rates&&j.rates.UGX,(j.time_last_update_unix||0)*1000],'open.er-api.com']];
async function rateGet(){for(const[u,f,src]of RSRC){try{const j=await fetch(u,{cache:'no-store'}).then(r=>r.json()),[v,on]=f(j),r=Math.round(v);if(r>100)return{r,on:on||Date.now(),src}}catch(e){}}return null}
async function rateLive(force){if(!navigator.onLine)return;const L=S.set.rl;if(!force&&((L&&Date.now()-L.ts<3*36e5)||Date.now()-rlTry<6e4))return;rlTry=Date.now();
 try{const g=await rateGet();if(!g)return;const r=g.r;
  S.set.rl={r,ts:Date.now(),on:g.on,src:g.src};const mine=+S.set.rate||0,pc=mine?Math.round(Math.abs(r-mine)/mine*1000)/10:0,R=n=>n.toLocaleString('en-US');
  if(S.set.rauto&&r!==mine){S.set.rate=r;if(mine&&pc>=.5&&S.set.cur=='USD')rateNote('rx:'+td(),`Exchange rate updated: 1 USD = UGX ${R(r)}`,`It was UGX ${R(mine)} (${r>mine?'▲':'▼'} ${pc}%). Amounts in USD now use the new rate.`)}
  else if(!S.set.rauto&&mine&&pc>=2&&S.set.cur=='USD')rateNote('ro:'+Math.round(r/25),`Your exchange rate is ${pc}% off`,`You use 1 USD = UGX ${R(mine)}. Today it is about UGX ${R(r)}. Tap to update it.`);
  save()}catch(e){}}
/* rate alerts join the regular alert list (ntItems), which shows them in-app and on the phone */
function rateNote(k,t,b){S.set.rn=[{k,d:td(),t,b,c:'i',a:'r'},...(S.set.rn||[]).filter(x=>x.k!=k)].slice(0,3)}
function rateUse(){const L=S.set.rl;if(!L)return;S.set.rate=L.r;dcur=null;save();showOk(`Rate set to 1 USD = UGX ${L.r.toLocaleString('en-US')}.`)}
function rateAuto(on){S.set.rauto=on?1:0;save();if(on)rateLive(1)}
function rateCard(){const L=S.set.rl,stale=!L||Date.now()-L.ts>3*36e5||!L.src;if(stale&&navigator.onLine)setTimeout(()=>rateLive(),50);
 const mine=+S.set.rate||0,off=L&&mine?Math.round((mine-L.r)/L.r*1000)/10:0;
 return`<div class=card><small style="display:block">Today's rate (online)</small>${L?`<b style="display:block;font-size:18px;margin:4px 0">1 USD = UGX ${L.r.toLocaleString('en-US')}</b><small style="display:block">Daily rate for ${fm(new Date(L.on||L.ts).toLocaleDateString('sv'))}${L.src?' · '+E(L.src):''} · checked ${new Date(L.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}${mine&&Math.abs(off)>=.5?` · your rate is ${Math.abs(off)}% ${off>0?'higher':'lower'}`:mine?' · matches your rate':''}</small>
 <div class=row style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px">${mine!==L.r?`<button class="s p" onclick="rateUse()">Use this rate</button>`:''}<button class=s onclick="rateLive(1).then(render)">Refresh</button></div>`:`<small style="display:block;margin-top:4px">${navigator.onLine?'Checking today’s rate…':'Connect to the internet to see today’s rate.'}</small>`}
 <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type=checkbox style="width:auto" ${S.set.rauto?'checked':''} onchange="rateAuto(this.checked)">Update my rate automatically when online</label>
 <small style="display:block;margin-top:6px">${S.set.rauto?'You get an alert when the rate changes.':'If your rate drifts more than 2% from today’s, you get an alert.'} Only the rate is downloaded; none of your data leaves this device.</small></div>`}
setTimeout(()=>{if(S.set.cur=='USD'||S.set.rauto)rateLive(!(S.set.rl&&S.set.rl.src))},2000);addEventListener('online',()=>{if(S.set.cur=='USD'||S.set.rauto)rateLive()});

/* ---------- v57: Cash Trail (freelance pipeline) ---------- */
/* stages: lined up (not started) → in progress → delivered, waiting for money → paid.
   "Delivered" date = the earlier of the deadline and the day it was marked complete (projects are often marked complete late). Job projects (salary) are left out. */
let pst_='';
const PSTG=[['up','Lined up','muted'],['wip','In progress','blue'],['wait','Waiting for payment','amber'],['paid','Paid','green']],
 pDel=p=>[p.cd||(p.st=='Completed'&&p.up),p.dl].filter(Boolean).sort()[0]||p.s0||'',
 pOwe=p=>Math.max(p.amt-paid(p),0),
 pStage=p=>p.st=='Completed'?(pOwe(p)>0?'wait':'paid'):p.st=='Pending'?'up':'wip';
/* per client: billed, collected, and how many days after delivery they usually pay (weighted by amount) */
function pClients(L){const C_={};L.forEach(p=>{const c=C_[p.client||'No client']||(C_[p.client||'No client']={n:0,b:0,c:0,w:0,d:0,L:[]});c.n++;c.b+=p.amt;c.c+=paid(p);c.L.push(p);const r=pDel(p);
 if(r)p.pay.forEach(x=>{if(!x.date)return;const g=Math.round((new Date(x.date)-new Date(r))/864e5);c.w+=x.amt;c.d+=g*x.amt})});
 Object.values(C_).forEach(c=>c.avg=c.w?Math.round(c.d/c.w):null);return C_}
function pSpeed(a){return a==null?'no payments yet':a<=-3?`usually pays ${-a} days before delivery`:a<=3?'usually pays on delivery':`usually pays ${a} days after delivery`}
function pipeV(){const L=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>0);
 if(!L.length)return C('pu','',`<small>Freelance projects with an amount show up here, from lined up to paid.</small>`);
 const t=td(),G={};PSTG.forEach(([k])=>G[k]={n:0,v:0,L:[]});
 L.forEach(p=>{const k=pStage(p),g=G[k];g.n++;g.v+=k=='paid'?p.amt:pOwe(p);g.L.push(p)});
 const d90=addD(t,-90),got90=L.flatMap(p=>p.pay).filter(x=>x.date>=d90).reduce((u,x)=>u+x.amt,0),
  CL=pClients(L),mx=Math.max(1,...PSTG.map(([k])=>G[k].v));
 /* funnel */
 let h=C('pu','',H('Cash Trail','pu')+`<div class=top style="margin-top:4px;align-items:baseline"><b style="font-size:22px">UGX ${sh(G.up.v+G.wip.v+G.wait.v)}</b><small>still to collect</small></div><small>Collected in the last 90 days: <b class=g>UGX ${sh(got90)}</b></small>`+
  PSTG.map(([k,l,c])=>`<div role=button tabindex=0 onclick="pst_=pst_=='${k}'?'':'${k}';render()" style="margin-top:10px;cursor:pointer;${pst_&&pst_!=k?'opacity:.45':''}"><div class=top><small><b style="color:var(--${c})">●</b> ${l} · ${G[k].n}</small><small><b>UGX ${sh(G[k].v)}</b></small></div><div class=bar><i style="width:${Math.max(G[k].v/mx*100,G[k].n?3:0)}%;background:var(--${c})"></i></div></div>`).join('')+
  `<small style="display:block;margin-top:8px">${pst_?'Tap the stage again to show everything.':'Tap a stage to see its projects.'}</small>`);
 /* one stage's projects */
 if(pst_){const g=G[pst_],nm=PSTG.find(x=>x[0]==pst_)[1];h+=`<h3>${nm}</h3>`+(g.L.sort((a,b)=>(pDel(a)||'9')<(pDel(b)||'9')?-1:1).map(p=>{const o=pOwe(p),r=pDel(p);
  return C(PSTG.find(x=>x[0]==pst_)[2],'',`<div class=top><b>${E(p.title)}</b><b>UGX ${sh(pst_=='paid'?p.amt:o)}</b></div><small>${E(p.client||'No client')} · ${pst_=='paid'?'paid in full':pst_=='wait'?`delivered ${fm(r)} · ${Math.max(dd(r)*-1,0)} days waiting`:p.dl?'due '+fm(p.dl):'no deadline'}${paid(p)&&pst_!='paid'?` · UGX ${sh(paid(p))} received`:''}</small>`,`onclick="pj=${p.id};render()" style="cursor:pointer"`)}).join('')||'<small>Nothing here.</small>')}
 /* waiting for payment, oldest first, with expected date from the client's habit */
 const W=G.wait.L.map(p=>{const c=CL[p.client||'No client'],r=pDel(p),age=r?-dd(r):0,exp=r?addD(r,Math.max(c.avg==null?30:c.avg,0)):null;return{p,c,age,exp}}).sort((a,b)=>b.age-a.age);
 if(W.length){const B=[[0,30,'green'],[31,60,'amber'],[61,1e5,'red']].map(([a,z,c])=>({a,z,c,v:W.filter(x=>x.age>=a&&x.age<=z).reduce((u,x)=>u+pOwe(x.p),0)}));
  h+=`<h3>Waiting for payment</h3>`+C('amber','',`<div class=row style="gap:8px;margin:0">${B.map(b=>`<div style="flex:1;text-align:center"><small style="display:block">${b.z>1e4?'60+ days':b.a+'–'+b.z+' days'}</small><b style="color:var(--${b.v?b.c:'muted'})">${b.v?sh(b.v):'–'}</b></div>`).join('')}</div>`)+
  W.map(({p,c,age,exp})=>C(age>60?'red':age>30?'amber':'green','',`<div class=top><b>${E(p.title)}</b><b>UGX ${sh(pOwe(p))}</b></div><small style="display:block">${E(p.client||'No client')} · ${age} day${age==1?'':'s'} since delivery${p.inv?' · '+E(p.inv):''}</small><small style="display:block">${exp&&exp>=t?`Expected around ${fm(exp)} (${pSpeed(c.avg)})`:`Later than usual: ${E(p.client||'this client')} ${pSpeed(c.avg)}`}</small><div class=row style="justify-content:flex-start;margin-top:6px"><button class="s p" onclick="remind(${p.id})">Send reminder</button><button class=s onclick="pj=${p.id};render()">Open</button></div>`)).join('')}
 /* clients: everything they have paid you since you started, who still owes, and how fast they pay */
 const EA=cliEarn(),EL=Object.entries(EA).filter(([,c])=>c.e>0||c.o>0).sort((x,y)=>y[1].e-x[1].e),ET=EL.reduce((u,[,c])=>u+c.e,0),em=Math.max(1,...EL.map(([,c])=>c.e));
 h+=`<h3>Clients · all time</h3><div class=card><div class=top style="align-items:baseline"><b style="font-size:20px">UGX ${sh(ET)}</b><small>earned from ${EL.length} client${EL.length==1?'':'s'}</small></div>`+EL.map(([n,c])=>{const sp=CL[n]?pSpeed(CL[n].avg):'';
  return`<div style="margin-top:10px"><div class=top><b>${E(n)}</b><b class=g>UGX ${sh(c.e)}</b></div><div class=bar><i style="width:${c.e/em*100}%;background:var(--green)"></i></div><small>${ET?Math.round(c.e/ET*100)+'% · ':''}${c.first?'since '+new Date(c.first+'T00:00').toLocaleDateString('en',{month:'short',year:'numeric'})+' · ':''}${c.n?c.n+' project'+(c.n>1?'s':''):''}${c.sal?(c.n?' · ':'')+'incl. salary '+sh(c.sal):''}${c.o?` · <b class=r>UGX ${sh(c.o)} owed</b>`:''}${sp?' · '+sp:''}</small>${stmHas(n)?`<div style="margin-top:4px"><button class=s onclick="stmForm('${E(n).replace(/'/g,'&#39;')}')">📄 Statement</button></div>`:''}</div>`}).join('')+`</div>`;
 return h}

/* ---------- v57: typing currency ---------- */
/* In USD mode you can still type in UGX (the default). Writing UGX, shs, $ or USD next to a number always wins. */
function tinU(){return!xr()||(S.set.tin||'UGX')=='UGX'}
function tinSet(c){S.set.tin=c;save();showOk(c=='UGX'?'Amounts you type are read as UGX. Add $ or USD to type dollars.':'Amounts you type are read as USD. Add UGX to type shillings.')}
function tinCard(){if(S.set.cur!='USD')return'';const c=S.set.tin||'UGX';return`<div class=card><small style="display:block">I type amounts in</small><div class=tabs style="margin:8px 0">${['UGX','USD'].map(k=>`<button type=button class="${c==k?'on':''}" onclick="tinSet('${k}')">${k}</button>`).join('')}</div><small>${c=='UGX'?'Amounts show in USD, but you type and paste in UGX. Write $ or USD to type dollars, like “$20”.':'You type in USD. Write UGX next to a number to type shillings, like “50,000 UGX”.'} Pasted mobile money messages are always read in UGX.</small></div>`}
/* the amount preview above each amount field: UGX always, plus dollars while USD is on (exact when untouched) */
function amTxt(i,v){const u=i.value===i.defaultValue&&i.dataset.x?+i.dataset.x:v,g='= UGX '+Math.round(u).toLocaleString('en-US');return xr()?g+' · $'+fu(u/xr()):g}

/* ---------- v57: charges & fees ---------- */
/* Everything filed under Charges. A charge linked to a payment (fo) tells us what that payment cost, so we can
   show which sizes and kinds of payment are expensive. All figures come from your own history, not tariff tables. */
function feeData(ym){const ch=S.tx.filter(t=>t.type=='expense'&&t.cat=='Charges'),by=id=>S.tx.find(t=>t.id==id),
 L=ch.map(f=>{const p=f.fo&&by(f.fo);return{f,p,pct:p&&p.amt?f.amt/p.amt*100:null}}),
 inM=y=>L.filter(x=>x.f.date.startsWith(y)),M=inM(ym),P=inM(addM(ym+'-01',-1).slice(0,7)),sum=A=>A.reduce((u,x)=>u+x.f.amt,0);
 const acc_={};M.forEach(x=>acc_[x.f.acc]=(acc_[x.f.acc]||0)+x.f.amt);
 const moved=M.filter(x=>x.p).reduce((u,x)=>u+x.p.amt,0),linked=M.filter(x=>x.p).reduce((u,x)=>u+x.f.amt,0);
 /* fee % by payment size, over all history */
 const BK=[[0,2e4,'Under 20K'],[2e4,1e5,'20K–100K'],[1e5,1e12,'Over 100K']].map(([a,z,l])=>{const X=L.filter(x=>x.p&&x.p.amt>=a&&x.p.amt<z),f=sum(X),v=X.reduce((u,x)=>u+x.p.amt,0);return{l,n:X.length,pct:v?f/v*100:null,f}});
 /* cash withdrawals (Mobile Money or Bank → Cash) */
 const WD=M.filter(x=>x.p&&x.p.type=='transfer'&&x.p.to=='Cash'),days={};WD.forEach(x=>(days[x.p.date]=days[x.p.date]||[]).push(x));
 const multi=Object.entries(days).filter(([,A])=>A.length>1);
 return{M,P,sum,acc_,moved,linked,BK,WD,multi,all:L}}
function feeCard(){const ym=ym0(im),D=feeData(ym),tot=D.sum(D.M),prev=D.sum(D.P);if(!D.all.length)return'';
 const t=td(),cur=ym==t.slice(0,7),[Y,Mo]=ym.split('-').map(Number),dim_=new Date(Y,Mo,0).getDate(),dn=cur?+t.slice(8):dim_,yr=dn?tot/dn*365:0,
  ch=prev?Math.round((tot-prev)/prev*100):null,rate=D.moved?D.linked/D.moved*100:null,pc=x=>x==null?'–':(x<1?x.toFixed(1):x.toFixed(x<10?1:0)).replace(/\.0$/,'')+'%',
  mxp=Math.max(1,...D.BK.map(b=>b.pct||0)),tips=[];
 const sm_=D.BK[0],big=D.BK[2];
 if(sm_.n>=2&&sm_.pct&&big.pct&&sm_.pct>=big.pct*2)tips.push(`Small payments cost you ${pc(sm_.pct)} in fees against ${pc(big.pct)} for big ones. Fewer, larger transfers save money.`);
 if(D.multi.length){const [d,A]=D.multi[0],f=D.sum(A),v=A.reduce((u,x)=>u+x.p.amt,0);tips.push(`On ${fm(d)} you withdrew cash ${A.length} times (UGX ${sh(v)} in total) and paid UGX ${sh(f)} in fees. One withdrawal for the full amount usually costs less.`)}
 else if(D.WD.length){const f=D.sum(D.WD),v=D.WD.reduce((u,x)=>u+x.p.amt,0);if(v&&f/v>=.04)tips.push(`Cash withdrawals cost you ${pc(f/v*100)} this month (UGX ${sh(f)} on UGX ${sh(v)}). Paying by mobile money or card where you can avoids that.`)}
 return C('red','',H('Charges & fees','red')+
  `<div class=top style="margin-top:4px;align-items:baseline"><b style="font-size:22px">UGX ${sh(tot)}</b><small>${D.M.length} charge${D.M.length==1?'':'s'}${ch===null?'':` · ${ch>0?'▲':'▼'} ${Math.abs(ch)}% vs last month`}</small></div>`+
  `<small style="display:block">${rate!=null?`${pc(rate)} of the money you moved went to fees.`:''}${cur&&yr?` At this pace, about <b>UGX ${sh(yr)}</b> a year.`:''}</small>`+
  (Object.keys(D.acc_).length?`<div class=row style="gap:8px;margin:8px 0 0">${Object.entries(D.acc_).sort((a,b)=>b[1]-a[1]).map(([a,v])=>`<div style="flex:1"><small style="display:block">${E(a)}</small><b>UGX ${sh(v)}</b></div>`).join('')}</div>`:'')+
  (D.BK.some(b=>b.n)?`<small style="display:block;margin-top:10px"><b>Fee as % of the payment</b> (all your history)</small>`+D.BK.filter(b=>b.n).map(b=>`<div style="margin-top:6px"><div class=top><small>${b.l} · ${b.n} payment${b.n==1?'':'s'}</small><small><b>${pc(b.pct)}</b></small></div><div class=bar><i style="width:${(b.pct||0)/mxp*100}%;background:var(--${b.pct>=4?'red':b.pct>=2?'amber':'green'})"></i></div></div>`).join(''):'')+
  tips.map(x=>`<div style="margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--ab)"><small>💡 ${x}</small></div>`).join('')+
  `<div style="margin-top:8px"><button class=s onclick="hf={q:'',cat:'Charges',acc:'All',type:'All',from:'${ym}-01',to:'${ym}-31'};hn=100;mv='t';go('money')">See all charges</button></div>`)}

/* lifetime earnings per client: project payments + incomes that name the client
   (recurring income "from", or the client's name in the note). If all your salary comes from one employer,
   salary incomes without a name are counted for that employer too. */
function cliEarn(){const A={},g=n=>A[n]||(A[n]={e:0,sal:0,n:0,o:0,first:''}),fst=(c,d)=>{if(d&&(!c.first||d<c.first))c.first=d};
 S.pr.forEach(p=>{const c=g(p.client||'No client');c.n++;fst(c,p.s0);p.pay.forEach(x=>{c.e+=x.amt;fst(c,x.date)});if(p.st!='Cancelled'&&p.src!='Job')c.o+=Math.max(p.amt-paid(p),0)});
 const names=Object.keys(A).filter(n=>n.trim().length>=4&&n!='No client'),sf=[...new Set(S.ri.filter(r=>r.src=='Salary'&&r.from).map(r=>r.from.trim()))];
 S.tx.filter(t=>t.type=='income'&&!t.pid).forEach(t=>{const r=t.ri&&S.ri.find(x=>x.id==t.ri),d=(t.desc||'').toLowerCase();
  let n=r&&r.from?r.from.trim():names.find(k=>d.includes(k.trim().toLowerCase()));if(!n&&t.cat=='Salary'&&sf.length==1)n=sf[0];if(!n)return;
  const c=g(n);c.e+=t.amt;if(t.cat=='Salary')c.sal+=t.amt;fst(c,t.date)});
 return A}
function cliLine(n){const c=cliEarn()[n||'No client'];if(!c||!c.e)return'nothing received yet';return`earned ${sh(c.e)}${c.first?' since '+new Date(c.first+'T00:00').toLocaleDateString('en',{month:'short',year:'numeric'}):''}`}
setInterval(()=>{if(S.set.cur=='USD'||S.set.rauto)rateLive()},30*6e4);
