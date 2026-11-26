/* KiraVault · js/13-onboard.js
   First-run setup: name → balances → salary → regular bills → savings goal → summary.
   Shows after "Get Started" when there is no data yet; every step can be skipped; nothing is saved until Finish.
   Can be run again from Settings › Accounts & balances.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
let obS=null;
const OBN=6;
function obNeeded(){return!S.set.obd&&!hasData()&&S.acc.every(a=>!a.b)&&!(S.ri||[]).length}
function obMaybe(){if(obNeeded()&&!document.body.classList.contains('locked'))setTimeout(()=>obOpen(),250)}
function obOpen(){obS={st:0,name:S.set.name||'',bal:Object.fromEntries(S.acc.map(a=>[a.id,a.b?String(a.b):''])),
 sal:{on:1,amt:'',day:'28',from:'',acc:'Bank'},rent:{on:1,amt:'',day:'1',acc:'Mobile Money'},bills:{Electricity:'',Internet:'',other:'',otherName:''},goal:{on:0,name:'',target:'',mo:''}};obUI();const d=$('#dlg');if(!d.open)d.showModal()}
/* remember what is typed before moving between steps */
function obGrab(){const d=$('#dlg');d.querySelectorAll('[data-ob]').forEach(e=>{const [g,k]=e.dataset.ob.split('.'),v=e.type=='checkbox'?(e.checked?1:0):e.value;if(k)obS[g][k]=v;else obS[g]=v})}
function obTog(ob){obGrab();const [g,k]=ob.split('.');obS[g][k]=+obS[g][k]?0:1;obUI()}
function obGo(n){obGrab();if(n>obS.st){const er=obCheck();if(er){const e=$('#dlg .ke');e.textContent=er;e.hidden=false;return}}obS.st=Math.max(0,Math.min(OBN-1,n));obUI()}
function obCheck(){const s=obS,bad=v=>v!==''&&v!=null&&!pa(v)&&!/^[\s0.,]*$/.test(v);
 if(s.st==1&&Object.values(s.bal).some(bad))return'Enter amounts like 250k, 1.5m or 150,000.';
 if(s.st==2&&s.sal.on&&s.sal.amt&&!pa(s.sal.amt))return'Enter your salary like 1.5m.';
 if(s.st==3&&((s.rent.on&&s.rent.amt&&!pa(s.rent.amt))||[s.bills.Electricity,s.bills.Internet,s.bills.other].some(bad)))return'Enter amounts like 250k or 21,000.';
 if(s.st==4&&s.goal.on&&s.goal.name&&!pa(s.goal.target))return'Enter a target amount for your goal.';return''}
/* next date for a day of the month (today or later) */
function obDue(day){const t=td(),[y,m]=t.split('-').map(Number),d=Math.min(+day||1,dim(y,m-1)),c=`${t.slice(0,7)}-${String(d).padStart(2,'0')}`;if(c>=t)return c;const n=addM(t.slice(0,7)+'-01',1),[y2,m2]=n.split('-').map(Number);return`${n.slice(0,7)}-${String(Math.min(+day||1,dim(y2,m2-1))).padStart(2,'0')}`}
function obUI(){const s=obS,d=$('#dlg'),days=sel=>[...Array(31)].map((_,i)=>`<option${String(i+1)==String(sel)?' selected':''}>${i+1}</option>`).join(''),
 accs=sel=>AN().map(a=>`<option${a==sel?' selected':''}>${E(a)}</option>`).join(''),cu=xr()&&!tinU()?'USD':'UGX',
 inp=(ob,l,v,ph,mode)=>`<label>${l}<input data-ob="${ob}" value="${E(v||'')}" ${ph?`placeholder="${E(ph)}"`:''} ${mode?'inputmode=decimal':''} autocomplete=off></label>`,
 chk=(ob,l,v)=>`<button type=button role=switch aria-checked="${v?'true':'false'}" onclick="obTog('${ob}')" style="display:flex;width:100%;gap:12px;align-items:center;margin:4px 0 8px;padding:12px 14px;border-radius:14px;text-align:left;border:2px solid ${v?'var(--accent)':'var(--line)'};background:${v?'color-mix(in srgb,var(--accent) 9%,var(--card))':'var(--card)'};color:var(--text)"><span style="flex:none;width:22px;height:22px;border-radius:7px;display:grid;place-items:center;font-size:14px;font-weight:900;color:#fff;background:${v?'var(--accent)':'transparent'};border:2px solid ${v?'var(--accent)':'var(--muted)'}">${v?'✓':''}</span><b style="font-size:15px">${l}</b></button>`;
 const steps=[
  /* 0 */ [ic('sparkle'),'Welcome to KiraVault','Two minutes of setup and your money picture is ready. You can skip anything and add it later.',inp('name','What should we call you?',s.name,'Your name')],
  /* 1 */ [ic('wallet'),'Your money right now','How much do you have in each place today? A rough figure is fine.',S.acc.map(a=>inp('bal.'+a.id,`${E(a.id)} (${cu})`,s.bal[a.id],a.id=='Cash'?'e.g. 50k':a.id=='Bank'?'e.g. 1.2m':'e.g. 200k',1)).join('')],
  /* 2 */ [ic('brief'),'Your income','Do you get a salary or other money every month?',chk('sal.on','Yes, I get paid every month',+s.sal.on)+(+s.sal.on?inp('sal.amt',`Amount (${cu})`,s.sal.amt,'e.g. 1.5m',1)+`<div class=row style="gap:8px;margin:0"><label style="flex:1">Payday<select data-ob="sal.day">${days(s.sal.day)}</select></label><label style="flex:1">Paid into<select data-ob="sal.acc">${accs(s.sal.acc)}</select></label></div>`+inp('sal.from','From (employer, optional)',s.sal.from,'e.g. Switch Media'):`<small style="display:block;margin-top:6px">No problem. Freelance payments go in as you receive them, and Work › Cash Trail tracks what clients owe you.</small>`)],
  /* 3 */ [ic('bill'),'Regular bills','Bills you pay every month. They get reminders and are kept aside in your safe-to-spend.',chk('rent.on','I pay rent',+s.rent.on)+(+s.rent.on?inp('rent.amt',`Rent (${cu})`,s.rent.amt,'e.g. 250k',1)+`<div class=row style="gap:8px;margin:0"><label style="flex:1">Due on day<select data-ob="rent.day">${days(s.rent.day)}</select></label><label style="flex:1">Pay from<select data-ob="rent.acc">${accs(s.rent.acc)}</select></label></div>`:'')+
    `<small style="display:block;margin:12px 0 2px"><b>Other monthly bills</b> (optional)</small><div class=row style="gap:8px;margin:0">${inp('bills.Electricity','Electricity',s.bills.Electricity,'e.g. 21k',1).replace('<label>','<label style="flex:1">')}${inp('bills.Internet','Internet / data',s.bills.Internet,'e.g. 20k',1).replace('<label>','<label style="flex:1">')}</div><div class=row style="gap:8px;margin:0">${inp('bills.otherName','Another bill',s.bills.otherName,'e.g. DSTV').replace('<label>','<label style="flex:1">')}${inp('bills.other','Amount',s.bills.other,'e.g. 40k',1).replace('<label>','<label style="flex:1">')}</div>`],
  /* 4 */ [ic('target'),'Saving for something?','A goal keeps money aside each month so you reach it on time.',chk('goal.on','Yes, add a savings goal',+s.goal.on)+(+s.goal.on?inp('goal.name','What for?',s.goal.name,'e.g. New camera')+`<div class=row style="gap:8px;margin:0">${inp('goal.target',`Target (${cu})`,s.goal.target,'e.g. 3.5m',1).replace('<label>','<label style="flex:1">')}${inp('goal.mo','Each month',s.goal.mo,'e.g. 300k',1).replace('<label>','<label style="flex:1">')}</div>`:'')],
  /* 5 */ [ic('check'),'You are all set',"Here is what KiraVault knows now.",obSum()]];
 const [icn,t,sub,body]=steps[s.st],last=s.st==OBN-1;
 d.innerHTML=`<form class=kf onsubmit="return false"><div class=kh><div style="display:flex;gap:6px">${steps.map((_,i)=>`<i style="width:${i==s.st?22:8}px;height:8px;border-radius:4px;background:var(--${i<=s.st?'accent':'line'});transition:width .2s"></i>`).join('')}</div>${last?'':`<button type=button class=s onclick="obSkipAll()">Skip setup</button>`}</div>
 <div class=kb style="display:block"><span class=shbig style="--c:var(--accent);width:54px;height:54px;font-size:26px;margin:4px 0 12px;display:grid">${icn}</span><h3 style="margin:0 0 4px">${t}</h3><small style="display:block;margin-bottom:12px">${sub}</small>${body}<div class=ke hidden></div></div>
 <div class=row>${s.st?`<button type=button onclick="obGo(${s.st-1})">Back</button>`:'<span></span>'}${last?`<button type=button class=p onclick="obFinish()">Start using KiraVault</button>`:`<button type=button class=p onclick="obGo(${s.st+1})">${s.st==0?'Let’s go':'Next'}</button>`}</div></form>`;
 const f=d.querySelector('input:not([type=checkbox])');if(f&&s.st<5)setTimeout(()=>f.focus(),60)}
/* what will be created, and what that means for safe to spend */
function obPlan(){const s=obS,bal=S.acc.map(a=>[a.id,pa(s.bal[a.id]||'0')||0]),av=bal.reduce((u,x)=>u+x[1],0),e=me(),bills=[];
 if(+s.rent.on&&pa(s.rent.amt))bills.push({title:'Rent',kind:'Rent',amt:pa(s.rent.amt),due:obDue(s.rent.day),acc:s.rent.acc});
 if(pa(s.bills.Electricity))bills.push({title:'Electricity',kind:'Electricity',amt:pa(s.bills.Electricity),due:obDue(1),acc:'Mobile Money'});
 if(pa(s.bills.Internet))bills.push({title:'Internet',kind:'Internet',amt:pa(s.bills.Internet),due:obDue(1),acc:'Mobile Money'});
 if(pa(s.bills.other)&&(s.bills.otherName||'').trim())bills.push({title:s.bills.otherName.trim(),kind:'Other',amt:pa(s.bills.other),due:obDue(1),acc:'Mobile Money'});
 const sal=+s.sal.on&&pa(s.sal.amt)?{amt:pa(s.sal.amt),day:+s.sal.day,acc:s.sal.acc,from:(s.sal.from||'').trim()}:null,
  goal=+s.goal.on&&(s.goal.name||'').trim()&&pa(s.goal.target)?{name:s.goal.name.trim(),target:pa(s.goal.target),mo:pa(s.goal.mo)||0}:null,
  dueNow=bills.filter(b=>b.due<=e).reduce((u,b)=>u+b.amt,0),safe=Math.max(av-dueNow-(goal?Math.min(goal.mo,goal.target):0),0),t=td(),[y,m]=t.split('-').map(Number),dl=dim(y,m-1)-+t.slice(8)+1;
 return{bal,av,bills,sal,goal,safe,dl}}
function obSum(){const P=obPlan(),row=(a,b)=>`<div class=top style="margin-top:6px;gap:10px"><small>${a}</small><small style="text-align:right"><b>${b}</b></small></div>`;
 return`<div style="padding:14px;border-radius:16px;background:color-mix(in srgb,var(--green) 13%,transparent)"><small>Safe to spend right now</small><b style="display:block;font-size:26px;color:var(--green)">UGX ${F(P.safe)}</b><small>${P.safe?`About <b>UGX ${sh(P.safe/P.dl)} a day</b> for the ${P.dl} day${P.dl>1?'s':''} left this month.`:'Add your balances to see what is safe to spend.'}</small></div>
 <div style="margin-top:12px">${row('Money now',`UGX ${F(P.av)}`)}${P.sal?row('Salary',`${sh(P.sal.amt)} on the ${P.sal.day}${[,'st','nd','rd'][P.sal.day%10*(P.sal.day<11||P.sal.day>13)]||'th'}`):row('Salary','none')}${P.bills.length?P.bills.map(b=>row(E(b.title),`${sh(b.amt)} · next ${fm(b.due)}`)).join(''):row('Monthly bills','none yet')}${P.goal?row('Goal: '+E(P.goal.name),`${sh(P.goal.target)}${P.goal.mo?' · '+sh(P.goal.mo)+'/month':''}`):''}</div>
 <small style="display:block;margin-top:12px">Next: add spending as it happens with the <b>+</b> button. You can paste mobile money SMS too.</small>`}
function obSkipAll(){S.set.obd=1;S.set.obt=td();save();dlg.close()}
function obFinish(){obGrab();const s=obS,P=obPlan();
 UD('Setup saved',()=>{if((s.name||'').trim())S.set.name=s.name.trim();
  P.bal.forEach(([n,v])=>{const A=acc(n);if(A&&v!==A.b){if(!hasData()){A.ob=(A.ob||0)+v-A.b;A.b=v}else adjB(n,v)}});
  if(P.sal)S.ri.push({id:id(),skip:[],title:'Salary',amt:P.sal.amt,day:P.sal.day,src:'Salary',acc:P.sal.acc,on:true,from:P.sal.from});
  P.bills.forEach(b=>S.cm.push({id:id(),title:b.title,kind:b.kind,amt:b.amt,paid:0,due:b.due,acc:b.acc,rec:'Monthly',st:'pending'}));
  if(P.goal)S.gl.push({id:id(),name:P.goal.name,target:P.goal.target,saved:0,mo:P.goal.mo,by:'',pd:[]});
  S.set.obd=1;S.set.obt=td()});
 dlg.close();tab='home';render()}
