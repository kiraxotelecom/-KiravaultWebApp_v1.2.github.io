/* KiraVault · js/08-v57-plans.js
   v57: backups, goals, recurring bills, big purchases, statements, categories, smart budget
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ---------- v57: backup reminders ---------- */
/* A backup is due every N days (Settings › Backup, default 7), or sooner after 25 new transactions. */
/* function declarations, not consts: the first screen is drawn before this part of the file runs */
/* a backup is also due after 25 new transactions */
function bkEvery(){return S.set.bkf==null?7:+S.set.bkf}
function bkNew(){return S.tx.filter(t=>t.id>=(S.bki||0)).length}
function bkDue(){if(!hasData()||!bkEvery())return false;const a=bkAge();if(a===null&&S.set.obt&&dd(S.set.obt)>-3&&bkNew()<25)return false;return a===null||a>=bkEvery()||(a>=1&&bkNew()>=25)}
function bkWhy(){const a=bkAge(),n=bkNew();return a===null?`You have never backed up · ${n} transaction${n==1?'':'s'} only on this device`:`Last backup ${a} day${a==1?'':'s'} ago${n?` · ${n} new transaction${n==1?'':'s'} since`:''}`}
function bkNudge(){if(!bkDue()||S.set.bks==td())return'';return C('amber','ab',`<div class=top><b>${ic('folder')} Time to back up</b><small><a href="#" onclick="S.set.bks=td();save();return false">Tomorrow</a></small></div><small style="display:block;margin:4px 0 8px">${bkWhy()}. Your data lives only in this browser.</small><button class="s p" onclick="bakNow()">Back up now</button>${bfOk()?' <button class=s onclick="bfNow()">Save to my backup file</button>':''}`)}
/* Desktop (Chrome / Edge): pick a backup file once; KiraVault rewrites it once a day while open */
function bfOk(){return'showSaveFilePicker' in window}
const bdb=()=>new Promise((ok,no)=>{const r=indexedDB.open('kvn',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=no}),
 bget=async k=>{const d=await bdb();return new Promise(ok=>{const q=d.transaction('s').objectStore('s').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok()})},
 bput=async(k,v)=>{const d=await bdb();return new Promise(ok=>{const t=d.transaction('s','readwrite');v===undefined?t.objectStore('s').delete(k):t.objectStore('s').put(v,k);t.oncomplete=()=>ok()})};
async function bfWrite(h){const w=await h.createWritable();await w.write(JSON.stringify({...S,bk:td()}));await w.close();S.bk=td();S.bki=S.n;S.set.bfn=h.name;save()}
async function bfPick(){try{const h=await showSaveFilePicker({suggestedName:'kiravault-backup.json',types:[{description:'KiraVault backup',accept:{'application/json':['.json']}}]});await bput('bkh',h);await bfWrite(h);showOk('Backed up to '+h.name+'. KiraVault updates this file once a day while it is open.')}catch(e){if(e&&e.name!='AbortError')alert('Could not save to that file: '+(e.message||e))}}
async function bfNow(){try{const h=await bget('bkh');if(!h)return bfPick();if(await h.requestPermission({mode:'readwrite'})!='granted')return;await bfWrite(h);showOk('Backup file updated: '+h.name)}catch(e){bfPick()}}
async function bfOff(){await bput('bkh');delete S.set.bfn;save()}
async function bfAuto(){try{if(!bfOk()||S.bk==td()||!hasData())return;const h=await bget('bkh');if(h&&await h.queryPermission({mode:'readwrite'})=='granted')await bfWrite(h)}catch(e){}}
setTimeout(bfAuto,3000);
function bkCfg(){const f=bkEvery(),n=bkNew();return`<div class=card><small style="display:block;margin-bottom:4px"><b>Backup reminders</b></small><label>Remind me to back up<select onchange="S.set.bkf=+this.value;save()">${[[3,'Every 3 days'],[7,'Every week'],[14,'Every 2 weeks'],[30,'Every month'],[0,'Never']].map(([v,l])=>`<option value=${v}${f==v?' selected':''}>${l}</option>`).join('')}</select></label>
 <small style="display:block;margin-top:6px">${f?`You'll also be reminded sooner once you log 25 new transactions. Right now: ${n} since your last backup.`:'Reminders are off. Remember to back up yourself.'} Reminders show on Home and in alerts${nfc().ph?', and as phone notifications':''}.</small>
 ${bfOk()?`<div style="margin-top:12px"><small style="display:block"><b>Automatic backup file</b> (this computer)</small>${S.set.bfn?`<small style="display:block;margin:4px 0">Saving to <b>${E(S.set.bfn)}</b> once a day while KiraVault is open. If the browser asks, allow it to keep editing the file.</small><div class=row style="justify-content:flex-start;flex-wrap:wrap"><button class="s p" onclick="bfNow()">Update it now</button><button class=s onclick="bfPick()">Choose another file</button><button class=s onclick="bfOff()">Stop</button></div>`:`<small style="display:block;margin:4px 0">Pick a file once, for example in Google Drive or Dropbox on this computer, and KiraVault keeps it up to date.</small><button class=s onclick="bfPick()">Choose backup file</button>`}</div>`:''}</div>`}

/* ---------- v57: completed savings goals ---------- */
/* S.gd holds finished goals. kind 'goal' = a goal you saved for and marked done; 'bought' = purchases paid
   straight from your accounts, grouped into a finished goal (their transactions get gd = goal id). */
function gDone(i){const g=g_(i);if(!g)return;if(!confirm(`Mark “${g.name}” as ${g.saved>=g.target?'bought':'done'}?\n\nIt moves to Completed goals. What you saved stays recorded, and nothing is taken from your accounts.`))return;
 UD('Moved to completed goals',()=>{S.gl=S.gl.filter(x=>x.id!=i);S.gd.unshift({...g,kind:'goal',done:td()})})}
function gReopen(i){const g=S.gd.find(x=>x.id==i);if(!g)return;UD('Goal reopened',()=>{S.gd=S.gd.filter(x=>x.id!=i);const{kind,done,...o}=g;S.gl.push(o)})}
function gdDel(i){UD('Removed from completed goals',()=>{S.gd=S.gd.filter(x=>x.id!=i);S.tx.forEach(t=>{if(t.gd==i)delete t.gd})})}
function dcGoal(){const sv=S.tx.filter(t=>t.type=='expense'&&t.cat=='Savings'&&!t.gd);if(!sv.length)return;
 const cnt={};sv.forEach(t=>{const k=(t.desc||'').trim();if(k)cnt[k]=(cnt[k]||0)+t.amt});const nm=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0],sum=sv.reduce((u,t)=>u+t.amt,0);
 ask('Make a completed goal',[{k:'name',l:'Goal name',v:nm?nm[0]:'Purchase',h:`${sv.length} purchase${sv.length==1?'':'s'} · UGX ${F(sum)}: ${sv.map(t=>E(t.desc||t.cat)).join(', ')}`}],f=>{const n=(f.name||'').trim();if(!n)return'Give the goal a name';
  UD('Added to completed goals',()=>{const g={id:id(),name:n,target:sum,saved:sum,kind:'bought',done:sv.map(t=>t.date).sort().pop(),pd:[]};sv.forEach(t=>{t.type='saving';t.cat='Savings';delete t.oo;delete t.oo0;t.gd=g.id});S.gd.unshift(g)})})}
function gdHTML(){if(!S.gd||!S.gd.length)return'';return`<h3>Completed goals 🎉</h3>`+S.gd.map(g=>{const L=S.tx.filter(t=>t.gd==g.id),bought=g.kind=='bought',full=g.saved>=g.target;
 return C('teal','tb',`<div class=top><b>✓ ${E(g.name)}</b><small>${g.done?fm(g.done):''}</small></div><div style="margin-top:4px"><b style="font-size:20px"><span class=cu>UGX</span> ${sh(bought?L.reduce((u,t)=>u+t.amt,0)||g.saved:g.saved)}</b> <small>${bought?'bought':full?'saved, target reached':'saved of '+sh(g.target)}</small></div>${L.length?`<small style="display:block;margin-top:4px">${L.map(t=>`${E(t.desc||t.cat)} · ${sh(t.amt)} · ${t.fg?'from savings':E(t.acc)}`).join('<br>')}</small>`:''}<div class=row style="justify-content:flex-start;margin-top:6px">${bought?'':`<button class=s onclick="gReopen(${g.id})">Reopen</button>`}<button class=s onclick="gdDel(${g.id})">Remove</button></div>`)}).join('')}

/* ---------- v57: recurring bills ---------- */
const RKIND={Internet:'Internet',Rent:'Rent',Bills:'Electricity',Subscription:'Subscription',Entertainment:'Subscription',Work:'Work Expense'};
/* turn a payment into a repeating commitment: reminders come from the normal bill alerts */
function recForm(i){const t=S.tx.find(x=>x.id==i);if(!t)return;
 ask('Make it a recurring bill',[{k:'title',l:'Name',v:t.desc||t.cat},{k:'amt',l:AML(),v:t.amt,m:1},{k:'kind',l:'Type',o:KINDS,v:RKIND[t.cat]||'Other'},{k:'rec',l:'Repeats',o:['Monthly','Weekly'],v:'Monthly'},{k:'due',l:'Next due',t:'date',v:addM(t.date,1)<td()?addM(td(),0):addM(t.date,1),h:'You get a reminder before this date, like other bills.'},{k:'acc',l:'Pay from',o:AN(),v:t.acc}],f=>{
  const a=pa(f.amt);if(!a)return'Enter a valid amount';const ti=(f.title||'').trim()||f.kind;
  UD('Recurring bill added',()=>{S.cm.push({id:id(),title:ti,kind:f.kind,amt:a,paid:0,due:f.due,acc:f.acc,rec:f.rec,st:'pending',cat:t.cat})})})}
/* bill-like payments that repeat in different months (or any subscription), not already a bill */
function recSug(){const BILL=['Internet','Bills','Rent','Subscription','Work'],G={},key=t=>norm(t.desc).find(w=>w.length>=4&&!lrisk(w));
 S.tx.filter(t=>t.type=='expense'&&!t.cid&&!t.fo&&!t.oo&&BILL.includes(t.cat)).forEach(t=>{const w=key(t);if(w)(G[w]=G[w]||[]).push(t)});
 const have=S.cm.filter(c=>c.st=='pending'||c.rec!='None').map(c=>norm(c.title).join(' '));
 return Object.entries(G).map(([w,L])=>{L.sort((a,b)=>a.date<b.date?1:-1);const m=new Set(L.map(t=>t.date.slice(0,7))).size,sub=L[0].cat=='Subscription';return{w,t:L[0],n:L.length,m,sub}})
  .filter(x=>(x.m>=2||x.sub)&&!have.some(h=>h.split(' ').includes(x.w))&&dd(x.t.date)>-62)}

/* ---------- v57: goal from a big purchase ---------- */
/* An expense of UGX 200,000 or more (not rent, bills, debts or fees) asks whether it was saved up for.
   "Paid with my X savings": the part covered by the goal is marked fg (from goal) and does not reduce the
   account, because that money left the account when it was saved; any extra comes from the account. */
function bigOk(f,a){return f.type=='expense'&&a>=2e5&&!S.set.nobig&&!['Rent','Bills','Charges','Debt','Internet'].includes(f.cat)}
function bigQ(f,a,fe,x){const G=S.gl.filter(g=>g.saved>0),nm=(f.desc||f.cat||'Purchase').trim(),
 O=['No, regular spending','Yes, I saved for it (completed goal)',...G.map(g=>`Paid with my “${g.name}” savings (UGX ${F(g.saved)})`),"Don't ask me again"];
 ask('Big purchase: '+E(nm),[{k:'c',l:'Did you save up for this?',o:O,v:O[0],h:`UGX ${F(a)} from ${E(f.acc)}. Saved-up purchases count as savings, not spending, and are listed under Completed goals.`}],r=>{
  const i=O.indexOf(r.c),g=i>=2&&i<2+G.length?G[i-2]:null,cover=g?Math.min(g.saved,a):0,need=a-cover+fe;
  if(need>0&&acc(f.acc).b<need)return`${f.acc} only has UGX ${F(acc(f.acc).b)}${g?` (UGX ${F(need)} is needed on top of your savings)`:''}`;
  if(i==O.length-1)S.set.nobig=1;
  const base={...x,...(i>=1&&i<O.length-1?{oo:1}:{})},add=(amt,ex)=>addTx('expense',amt,f.acc,f.cat,f.desc,f.date,{...base,...ex});
  if(i==1){const gid=id(),T=addTx('saving',a,f.acc,'Savings',f.desc,f.date,{...x,gd:gid});addFee(T,fe);S.gd.unshift({id:gid,name:nm,target:a,saved:a,kind:'bought',done:f.date||td(),pd:[]})}
  else if(g){const T=add(cover,{fg:1,gd:g.id});if(a>cover)add(a-cover,{gd:g.id});addFee(T,fe);S.gl=S.gl.filter(z=>z.id!=g.id);S.gd.unshift({...g,kind:'goal',done:f.date||td(),spent:a})}
  else{const T=add(a,{});addFee(T,fe)}
  learn(f.desc,f.cat,f.type);save();if(i>=1&&i<O.length-1)showOk(`🎉 “${g?g.name:nm}” added to Completed goals.`)})}

/* ---------- v57: client statement (PDF) ---------- */
/* For one client and period: opening balance, work billed, payments received, balance due, with a line per project.
   Billed date = project start (else deadline). Job (salary) and cancelled projects are left out. */
const stmP=n=>S.pr.filter(p=>(p.client||'No client')==n&&p.src!='Job'&&p.st!='Cancelled'&&p.amt>0),stmHas=n=>stmP(n).length>0,stmD=p=>p.s0||p.dl||'';
function stmCalc(n,a,z){const P=stmP(n),pays=P.flatMap(p=>p.pay.map(x=>({...x,p})));
 const bill=P.filter(p=>stmD(p)>=a&&stmD(p)<=z),open=P.filter(p=>stmD(p)<a).reduce((u,p)=>u+p.amt,0)-pays.filter(x=>x.date<a).reduce((u,x)=>u+x.amt,0),
  got=pays.filter(x=>x.date>=a&&x.date<=z).sort((x,y)=>x.date<y.date?-1:1),billed=bill.reduce((u,p)=>u+p.amt,0),rec=got.reduce((u,x)=>u+x.amt,0),
  rows=P.filter(p=>bill.includes(p)||got.some(x=>x.p===p)||(stmD(p)<=z&&p.amt-p.pay.filter(x=>x.date<=z).reduce((u,x)=>u+x.amt,0)>0)).sort((x,y)=>stmD(x)<stmD(y)?-1:1)
   .map(p=>{const pd=p.pay.filter(x=>x.date<=z).reduce((u,x)=>u+x.amt,0);return{d:stmD(p),t:p.title.trim(),inv:p.inv||'',amt:p.amt,pd,bal:Math.max(p.amt-pd,0)}});
 return{open:Math.max(open,0),billed,rec,close:Math.max(open+billed-rec,0),got,rows}}
function stmForm(n){const P=stmP(n);if(!P.length)return;const t=td(),first=[...P.map(stmD),...P.flatMap(p=>p.pay.map(x=>x.date))].filter(Boolean).sort()[0]||t,ms=[];
 for(let m=t.slice(0,7);m>=first.slice(0,7)&&ms.length<24;m=addM(m+'-01',-1).slice(0,7))ms.push(m);
 const ML=m=>new Date(m+'-01T00:00').toLocaleDateString('en',{month:'long',year:'numeric'}),O=['All time',...ms.map(ML)];
 ask('Statement for '+E(n),[{k:'per',l:'Period',o:O,v:'All time'},{k:'biz',l:'Your name or business',v:S.set.bizn||S.set.name||''},{k:'loc',l:'Location',v:S.set.bizl||''},{k:'ct',l:'Your phone and email, separated by a comma',v:S.set.bizc||''},{k:'pay',l:'Payment details (e.g. MTN MoMo number and name)',v:S.set.payd||''}],f=>{
  const i=O.indexOf(f.per),m=i>0?ms[i-1]:null,[Y,Mo]=m?m.split('-').map(Number):[0,0],a=m?m+'-01':'0000-01-01',z=m?m+'-'+String(new Date(Y,Mo,0).getDate()).padStart(2,'0'):t;
  S.set.bizl=f.loc.trim();S.set.bizc=f.ct.trim();S.set.payd=f.pay.trim();save();
  const c=stmCalc(n,a,z),fl=d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  pdfOut(mkPdf(P_=>stmDraw(P_,{biz:f.biz.trim(),loc:f.loc.trim(),ct:f.ct.trim(),pay:f.pay.trim(),cl:n,per:m?ML(m):'All time · up to '+fl(t),dt:fl(t),fl,...c})),`Statement-${n.trim().replace(/[^\w]+/g,'-')}-${m||'all'}.pdf`)})}
function stmDraw(P,o){const H_=[.067,.094,.153],MU=[.45,.48,.55],LN=[.86,.88,.91],GR=[.05,.62,.4],RD=[.8,.1,.1],WH=[1,1,1],DK=[.1,.12,.16],PG=[.98,.985,.995],TH=[.94,.95,.98],mx=40,rx=555;let y;
 const head=()=>{docHead(P,o,'STATEMENT',H_);y=700},
  M=v=>'UGX '+F(v);
 head();P.text('STATEMENT FOR',mx,y,8,{b:1,col:MU});P.text(o.cl,mx,y-16,12,{b:1});
 [['Period:',o.per],['Date:',o.dt]].forEach(([a,b],i)=>{P.text(a,430,y-i*14,9,{r:1,col:MU});P.text(b,rx,y-i*14,9,{r:1,b:1})});
 /* summary */
 y=640;const S4=[['OPENING BALANCE',o.open,DK],['WORK BILLED',o.billed,DK],['PAYMENTS RECEIVED',o.rec,GR],['BALANCE DUE',o.close,o.close>0?RD:GR]],bw=124;
 S4.forEach(([l,v,c],i)=>{const x=mx+i*(bw+6.3);P.rect(x,y-30,bw,46,i==3?(o.close>0?[1,.89,.89]:[.82,.98,.9]):TH);P.text(l,x+8,y+2,7,{b:1,col:MU});P.text(M(v),x+8,y-20,12,{b:1,col:c})});
 /* projects */
 y-=70;const row=(cells,b,col)=>{cells.forEach(([s,x,r])=>P.text(s,x,y,9,{b,r,col}));y-=16};
 P.text('PROJECTS',mx,y,10,{b:1});y-=18;P.rect(mx,y-5,515,18,docTint('Statement',TH));row([['DATE',mx+6],['PROJECT',mx+80],['BILLED',400,1],['RECEIVED',475,1],['BALANCE',rx-6,1]],1);
 if(!o.rows.length){P.text('No projects in this period.',mx+6,y,9,{col:MU});y-=16}
 o.rows.forEach(r=>{if(y<170)head();const ls=P.wrap(r.t+(r.inv?' ('+r.inv+')':''),240,9);P.text(r.d?o.fl(r.d):'-',mx+6,y,9);ls.forEach((l,k)=>P.text(l,mx+80,y-k*12,9));
  P.text(F(r.amt),400,y,9,{r:1});P.text(F(r.pd),475,y,9,{r:1,col:GR});P.text(F(r.bal),rx-6,y,9,{r:1,b:1,col:r.bal>0?RD:DK});y-=Math.max(ls.length,1)*12+6;P.line(mx,y+8,rx,y+8,LN)});
 /* payments */
 y-=14;if(y<200)head();P.text('PAYMENTS RECEIVED',mx,y,10,{b:1});y-=18;P.rect(mx,y-5,515,18,docTint('Statement',TH));row([['DATE',mx+6],['FOR',mx+80],['AMOUNT',rx-6,1]],1);
 if(!o.got.length){P.text('No payments in this period.',mx+6,y,9,{col:MU});y-=16}
 o.got.forEach(x=>{if(y<170)head();P.text(o.fl(x.date),mx+6,y,9);P.text(P.wrap(x.p.title.trim(),330,9)[0],mx+80,y,9);P.text(F(x.amt),rx-6,y,9,{r:1,col:GR});y-=16;P.line(mx,y+8,rx,y+8,LN)});
 /* totals + footer */
 y-=10;if(y<220)head();P.rect(370,y-32,185,46,o.close>0?[1,.89,.89]:[.82,.98,.9]);P.rect(370,y-32,3,46,o.close>0?RD:GR);P.text(o.close>0?'BALANCE DUE':'PAID IN FULL',rx-10,y+2,8,{b:1,r:1,col:o.close>0?RD:GR});P.text(M(o.close),rx-10,y-22,16,{b:1,r:1,col:o.close>0?RD:GR});y-=70;
 if(y<160)head();const yT=y;let yL=y;
 if(o.pay){const ls=P.wrap(String(o.pay).replace(/ \| /g,'\n'),225,9),bh=30+ls.length*12;P.rect(mx,yL-bh+8,250,bh,[.93,.95,.98]);P.text('PAYMENT INFORMATION',mx+10,yL-8,8,{b:1});ls.forEach((l,k)=>P.text(l,mx+10,yL-23-k*12,9))}
 const parts=(o.ct||'').split(/[,;|·\n]+/).map(t=>t.trim()).filter(Boolean),hh=48+parts.length*14;P.rect(330,yT-hh+14,2.5,hh,DK);
 P.text('ISSUED BY',345,yT,11,{b:1});P.text(o.biz||'-',345,yT-19,10,{b:1});parts.forEach((t,i)=>{const e=/@/.test(t);P.text(e?'Email:':'Phone:',345,yT-37-i*14,9,{b:1});P.text(t,345+(e?34:36),yT-37-i*14,9)});
 P.text(docS().footer||'Thank you for your business.',mx,40,9,{col:MU})}

/* ---------- v57: categories & income sources ---------- */
/* Built-in lists stay fixed; your own live in S.set.cc (spending) and S.set.ic (income).
   Hidden built-ins (S.set.chid) disappear from pickers but keep their history and budgets. */
const INCB=[...INCS];
Object.assign(CATI,{Equipment:'🎥',Health:'💊',Education:'🎓',Family:'👪',Subscription:'🔁',Charges:'🏦'});
SI2.t='<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><circle cx=16.5 cy=16.5 r=3.5 />';
function catSync(){try{CATS.splice(0,CATS.length,...BASEC);syncCats();INCS.splice(0,INCS.length,...INCB,...(S.set.ic||[]).filter(x=>!INCB.includes(x)));if(typeof catIcFill=='function')catIcFill()}catch(e){/* a save during startup, before these lists exist */}}
function catOpts(type){const h=S.set.chid||[],ex=CATS.filter(c=>!h.includes(c));return type=='income'?[...INCS]:type=='expense'||type=='transfer'?ex:[...ex,...INCS.filter(x=>!ex.includes(x))]}
function catLbl(type){return type=='income'?'Income source':'Category'}
/* swap the picker when the type changes */
function catWire(){const d=$('#dlg'),t=d.querySelector('select[name=type]'),c=d.querySelector('select[name=cat]');if(!t||!c||c.dataset.cw)return;c.dataset.cw=1;
 const up=()=>{const cur=c.value,o=catOpts(t.value);c.innerHTML=o.map(x=>`<option>${E(x)}</option>`).join('');if(o.includes(cur))c.value=cur;const lb=c.closest('label');if(lb&&lb.firstChild&&lb.firstChild.nodeType==3)lb.firstChild.nodeValue=catLbl(t.value)};
 t.addEventListener('change',up)}
const catUse=(k,n)=>S.tx.filter(t=>t.cat==n&&(k=='i'?t.type=='income':t.type!='income')).length;
function catPg(){const h=S.set.chid||[],cc=S.set.cc||[],ic=S.set.ic||[],bd=bdOf(ym0(0))||{},
 row=(k,n,own)=>{const u=catUse(k,n),hid=h.includes(n),q=E(n).replace(/'/g,'&#39;');return`<div class=top style="margin-top:8px;gap:8px;align-items:center${hid?';opacity:.5':''}"><div style="flex:1;min-width:0"><b>${k=='e'?(CATI[n]||'•')+' ':''}${E(n)}</b><small style="display:block">${u} transaction${u==1?'':'s'}${k=='e'&&bd[n]?' · budget '+sh(bd[n]):''}${own?'':' · built-in'}${hid?' · hidden':''}</small></div>${own?`<button class=s onclick="catRen('${k}','${q}')">Rename</button><button class=s onclick="catDel('${k}','${q}')">Delete</button>`:n=='Others'||n=='Other'?'':`<button class=s onclick="catHide('${q}')">${hid?'Show':'Hide'}</button>`}</div>`};
 return`<div class=card><small style="display:block"><b>Spending categories</b></small><small>Used for expenses, budgets and charts. Hiding a built-in one removes it from pickers but keeps its history.</small>${CATS.map(n=>row('e',n,cc.includes(n)&&!BASEC.includes(n))).join('')}<div class=row style="justify-content:flex-start;margin-top:10px"><button class="s p" onclick="catAdd('e')">+ Add category</button></div></div>
 <div class=card><small style="display:block"><b>Income sources</b></small><small>Where your money comes from. Used for income and the income charts.</small>${INCS.map(n=>row('i',n,ic.includes(n)&&!INCB.includes(n))).join('')}<div class=row style="justify-content:flex-start;margin-top:10px"><button class="s p" onclick="catAdd('i')">+ Add source</button></div></div>`}
function catAdd(k){ask(k=='e'?'New spending category':'New income source',[{k:'n',l:'Name',ph:k=='e'?'e.g. Pets':'e.g. Rental income'}],f=>{const n=(f.n||'').trim().replace(/\s+/g,' ');if(!n)return'Enter a name';
 if([...CATS,...INCS].some(x=>x.toLowerCase()==n.toLowerCase()))return'That name already exists';UD('Added '+n,()=>{if(k=='e')S.set.cc=[...(S.set.cc||[]),n];else S.set.ic=[...(S.set.ic||[]),n]})})}
function catHide(n){UD('Updated',()=>{const h=S.set.chid||[];S.set.chid=h.includes(n)?h.filter(x=>x!=n):[...h,n]})}
function catMove(k,a,b){const m=t=>t.cat==a&&(k=='i'?t.type=='income':t.type!='income');S.tx.forEach(t=>{if(m(t))t.cat=b});S.cm.forEach(c=>{if(c.cat==a)c.cat=b});
 Object.keys(S.cr).forEach(w=>{if(S.cr[w]==a)S.cr[w]=b});
 if(k=='e'){const mv=o=>{if(o&&o[a]!=null){if(b)o[b]=(o[b]||0)+o[a];delete o[a]}};mv(S.bd);Object.values(S.bm||{}).forEach(mv)}}
function catRen(k,n){ask('Rename '+E(n),[{k:'n',l:'New name',v:n}],f=>{const m=(f.n||'').trim().replace(/\s+/g,' ');if(!m||m==n)return m?undefined:'Enter a name';
 if([...CATS,...INCS].some(x=>x.toLowerCase()==m.toLowerCase()))return'That name already exists';
 UD('Renamed to '+m,()=>{catMove(k,n,m);if(k=='e')S.set.cc=(S.set.cc||[]).map(x=>x==n?m:x);else S.set.ic=(S.set.ic||[]).map(x=>x==n?m:x)})})}
function catDel(k,n){const u=catUse(k,n),L=(k=='e'?CATS:INCS).filter(x=>x!=n);
 ask('Delete '+E(n),[...(u?[{k:'to',l:`Move its ${u} transaction${u==1?'':'s'} to`,o:L,v:k=='e'?'Others':'Other'}]:[])],f=>{
  UD('Deleted '+n,()=>{if(u)catMove(k,n,f.to);else if(k=='e')catMove(k,n,'Others');if(k=='e')S.set.cc=(S.set.cc||[]).filter(x=>x!=n);else S.set.ic=(S.set.ic||[]).filter(x=>x!=n)})})}
STG.cats=['Categories & sources',()=>catPg()];
catSync();

/* ---------- v57: simple Smart budget ---------- */
/* Three plain questions on top of the same engine (bgGen): income, how much to save, and the result.
   Nothing changes until Apply; "Advanced settings" opens the full planner. */
let sbS=null;
function sbIncs(){const rel=S.ri.filter(r=>r.on!==false).reduce((a,r)=>a+r.amt,0),ms=bgMo(3),tot=ms.map(m=>S.tx.filter(t=>t.type=='income'&&t.date.startsWith(m)).reduce((a,t)=>a+t.amt,0)),got=tot.filter(x=>x>0);
 return{rel,avg:got.length?Math.round(got.reduce((a,x)=>a+x,0)/got.length):0,n:got.length}}
function sbRun(){const B=BS(),keep={...B},inc=sbS.src=='rel'?sbS.I.rel:sbS.src=='avg'?sbS.I.avg:pa(sbS.fig);
 Object.assign(B,{base:'fig',fig:String(inc||''),mode:'sav',pct:sbS.save,buf:0,trim:0});bgE={};const r=bgGen();if(!sbS.apply)Object.assign(B,keep);return{r,inc}}
function sbOpen(){const I=sbIncs();sbS={I,src:I.rel?'rel':I.avg?'avg':'fig',fig:'',save:20,apply:0};sbUI();const d=$('#dlg');if(!d.open)d.showModal()}
function sbSet(k,v){sbS[k]=v;sbUI()}
function sbUI(){const d=$('#dlg'),{r,inc}=sbRun(),I=sbS.I,L=r.L||{tot:0,items:[]},save=inc*sbS.save/100,lines=(r.lines||[]).filter(l=>l.fx>0),ev=lines.reduce((a,l)=>a+l.fx,0),
 fixed=Math.min(L.tot,Math.max(inc-save,0)),cush=Math.max(inc-save-L.tot-ev,0),over=inc-save-L.tot<0,
 opt=(on,js,a,b)=>`<button type=button onclick="${js}" style="text-align:left;padding:10px 12px;border-radius:14px;border:2px solid ${on?'var(--accent)':'var(--line)'};background:${on?'color-mix(in srgb,var(--accent) 10%,var(--card))':'var(--card)'};color:var(--text)"><small style="display:block">${a}</small><b style="font-size:16px">${b}</b></button>`,
 seg=[['Save',save,'green'],['Fixed costs',fixed,'muted'],['Everyday',ev,'accent'],['Not budgeted',cush,'#14B8A6']].filter(x=>x[1]>0),cv=c=>c[0]=='#'?c:`var(--${c})`;
 const why=l=>!l.h?'new':l.fx<l.h*.95?'trimmed':l.fx>l.h*1.05?'some room':'as usual';
 d.innerHTML=`<form class=kf onsubmit="return false"><div class=kh><h3>✨ Smart budget</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><div class=kb style="display:block">
 <small style="display:block;margin-bottom:12px">Two choices, then KiraVault splits your money. Nothing changes until you press Apply.</small>
 <b style="display:block;margin-bottom:6px">How much do you get a month?</b>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${I.rel?opt(sbS.src=='rel',"sbSet('src','rel')",'Regular income',sh(I.rel)):''}${I.avg?opt(sbS.src=='avg',"sbSet('src','avg')",'Recent average',sh(I.avg)):''}${opt(sbS.src=='fig',"sbSet('src','fig')",'My own figure',sbS.src=='fig'&&pa(sbS.fig)?sh(pa(sbS.fig)):'Type it')}</div>
 ${sbS.src=='fig'?`<input inputmode=decimal placeholder="e.g. 1.5m" value="${E(sbS.fig)}" style="margin-top:8px" onchange="sbSet('fig',this.value)">`:`<small style="display:block;margin-top:6px">${sbS.src=='rel'?'Salary and other money that comes every month. The safest choice.':`What came in over the last ${I.n} month${I.n==1?'':'s'}, gigs included.`}</small>`}
 <b style="display:block;margin:16px 0 6px">How much do you want to save?</b>
 <div class=tabs style="margin:0">${[0,10,20,30].map(v=>`<button type=button class="${sbS.save==v?'on':''}" onclick="sbSet('save',${v})">${v?v+'%':'None'}</button>`).join('')}<button type=button class="${[0,10,20,30].includes(sbS.save)?'':'on'}" onclick="const v=prompt('Save what percent of your income?',${sbS.save});if(v!==null)sbSet('save',Math.min(90,Math.max(0,Math.round(+v)||0)))">${[0,10,20,30].includes(sbS.save)?'Other':sbS.save+'%'}</button></div>
 ${r.err?`<small class=a style="display:block;margin-top:14px">${E(r.err)}</small>`:`
 <b style="display:block;margin:18px 0 8px">Your month</b>
 <div style="display:flex;height:16px;border-radius:8px;overflow:hidden;background:var(--line)">${seg.map(([l,v,c])=>`<i title="${l}" style="width:${v/Math.max(inc,1)*100}%;background:${cv(c)}"></i>`).join('')}</div>
 <div style="display:grid;grid-template-columns:repeat(${seg.length},1fr);gap:6px;margin-top:8px">${seg.map(([l,v,c])=>`<div><small style="display:block"><b style="color:${cv(c)}">●</b> ${l}</small><b>${sh(v)}</b></div>`).join('')}</div>
 ${L.items.length?`<small style="display:block;margin-top:8px">Fixed costs: ${[...new Set(L.items.map(x=>E(x.t)))].join(', ')}.</small>`:''}${cush>0?`<small style="display:block;margin-top:4px">Not budgeted is money left after everyday spending. Save more, or keep it as a buffer for surprises.</small>`:''}
 ${over?`<small class=r style="display:block;margin-top:8px">Your fixed costs are more than you can spend. Choose a smaller saving, or a fixed cost like rent has to come down.</small>`:''}
 ${lines.length?`<b style="display:block;margin:16px 0 8px">Everyday budgets</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${lines.map(l=>`<div style="background:var(--bg);border-radius:12px;padding:8px 10px"><small style="display:block">${CATI[l.c]||'•'} ${E(l.c)}</small><b>${sh(l.fx)}</b> <small>${why(l)}</small></div>`).join('')}</div><small style="display:block;margin-top:6px">Based on what you usually spend in each category.</small>`:''}
 ${(r.warn||[]).slice(0,1).map(([c,t])=>`<div style="margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--${c=='r'?'rb':'ab'})"><small>${E(t)}</small></div>`).join('')}`}
 </div><div class=row><button type=button onclick="dlg.close();bgOpen()">Advanced</button><button type=button class=p ${r.err||!(r.lines||[]).length?'disabled':''} onclick="sbS.apply=1;sbRun();bgApply()">Apply budget</button></div></form>`}
