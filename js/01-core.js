/* KiraVault · js/01-core.js
   data model, helpers, money screens, plan month, history, export
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
let HM=0;
const $=s=>document.querySelector(s),K='kiravault.web.v1',E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),xr=()=>S&&S.set&&S.set.cur=='USD'&&+S.set.rate>0?+S.set.rate:0,fu=v=>Math.abs(v)>=1000?Math.round(v).toLocaleString('en-US'):v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),F=n=>HM?'••••':(xr()?fu(n/xr()):Math.round(n).toLocaleString('en-US')),
 td=()=>new Date().toLocaleDateString('sv'),me=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,0).toLocaleDateString('sv')},
 pa0=s=>{const m=String(s).toLowerCase().replace(/[,\s$]|ugx|usd|shs/g,'').match(/^(\d+(?:\.\d+)?)(k|m)?$/);return m?+m[1]*({k:1e3,m:1e6}[m[2]]||1):0},
 pa=s=>{const t=String(s).toLowerCase(),v=pa0(s),r=xr(),rr=+(S&&S.set&&S.set.rate)||0;if(/ugx|shs/.test(t))return v;if(/usd|\$/.test(t)&&rr>0)return Math.round(v*rr);return r&&!tinU()?Math.round(v*r):v},
 addM=(s,n)=>{const[y,m,d]=s.split('-').map(Number),l=new Date(y,m+n,0).getDate();return new Date(y,m-1+n,Math.min(d,l)).toLocaleDateString('sv')},
 addD=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d+n).toLocaleDateString('sv')},
 dd=s=>s?Math.round((new Date(s+'T00:00')-new Date(td()+'T00:00'))/864e5):null;
const KINDS=['Rent','Internet','Electricity','Debt','Subscription','Planned Purchase','Savings','Work Expense','Other'],
 CATS=['Food','Rent','Bills','Internet','Transport','Shopping','Entertainment','Work','Equipment','Health','Education','Family','Subscription','Charges','Others'],
 K2C={Rent:'Rent',Internet:'Internet',Electricity:'Bills',Debt:'Debt',Subscription:'Entertainment','Planned Purchase':'Shopping',Savings:'Savings','Work Expense':'Work',Other:'Others'},
 CW={Food:'lunch dinner breakfast supper food snack rolex groceries restaurant coffee tea juice meal',Transport:'boda taxi uber bolt safeboda fuel transport matatu fare parking petrol',Rent:'rent',Internet:'internet wifi data airtime',Bills:'electricity umeme water nwsc yaka bill tv',Shopping:'shopping clothes shoes shirt dress',Entertainment:'movie party drinks beer game concert cinema',Work:'work software tools',Equipment:'equipment laptop macbook camera lens tripod charger adapter hub gimbal drive ssd mic microphone',Health:'hospital clinic pharmacy medicine doctor drugs dentist lab',Education:'tuition course books training school exam',Family:'family mum mom dad sister brother kids baby',Subscription:'subscription netflix spotify showmax dstv gotv claude chatgpt icloud youtube canva adobe'},
 LT={bg:'#F4F6FC',card:'#FFFFFF',text:'#161D35',muted:'#7683A3',green:'#16A56A',red:'#E5484D',amber:'#F59E0B',line:'#E5E9F4',blue:'#3B5BFF',gb:'#E3F7EC',rb:'#FFE5E7',ab:'#FFF3D6',teal:'#0FB5A0',tb:'#DAF6F1',pu:'#7C5CF5',pb:'#EEE9FF'},
 DK={bg:'#0B1224',card:'#131B35',text:'#F2F5FF',muted:'#8E9BBE',green:'#34D399',red:'#FB7185',amber:'#FBBF24',line:'#243052',blue:'#6C8CFF',gb:'#0F3A33',rb:'#3B1B2B',ab:'#3A2D12',teal:'#2DD4BF',tb:'#0E3B3B',pu:'#A78BFA',pb:'#2A2457'},
 AC={Blue:['#3D5AFE','#6673F5'],Green:['#22A559','#3FD08F'],Purple:['#7C4DFF','#A07BFF'],Orange:['#F57C00','#FFA040']};
let S;try{S=JSON.parse(localStorage.getItem(K))}catch{}
S=S||{n:1,acc:['Bank','Mobile Money','Cash'].map(id=>({id,b:0})),tx:[],cm:[],pr:[],set:{mode:'auto',accent:'Blue'},bk:null};const mig=()=>{S.set=S.set||{mode:'auto',accent:'Blue'};S.ri=S.ri||[];S.cr=S.cr||{};S.gl=S.gl||[];S.bd=S.bd||{};S.bm=S.bm||{};S.ex=S.ex||[];S.pr.forEach(p=>{p.tk=p.tk||[];p.pg=p.pg||0;p.pri=p.pri||'Medium';p.src=p.src||'Freelance';p.wt=p.wt||'';if(p.st=='Active')p.st='In Progress'});mig57()};mig();
const id=()=>S.n++,save=()=>{hideT();fix57();try{localStorage.setItem(K,JSON.stringify(S))}catch(e){alert('Could not save: browser storage is full or blocked. Export a backup now.')}render()},acc=n=>S.acc.find(a=>a.id===n),rem=c=>c.amt-c.paid,
 paid=p=>p.pay.reduce((a,x)=>a+x.amt,0),
 cst=c=>{if(c.st=='paid')return'paid';const n=dd(c.due);return n===null?'up':n<0?'od':n<=3?'soon':'up'},
 dtx=c=>{if(c.st=='paid')return'Paid';const n=dd(c.due);return n===null?'No due date':n<0?`${-n} day${n==-1?'':'s'} overdue`:n==0?'Due today':n==1?'Due tomorrow':`Due in ${n} days`};
function theme(){const d=S.set.mode=='dark'||(S.set.mode=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches),c={...(d?DK:LT),accent:AC[S.set.accent][+d]};for(const k in c)document.documentElement.style.setProperty('--'+k,c[k]);document.querySelector('meta[name=theme-color]').content=c.accent}
function sm(){const e=me(),av=S.acc.reduce((a,x)=>a+x.b,0),g={Bills:0,Debt:0,Savings:0};let pb=0,pn=0;S.cm.filter(c=>c.st=='pending').forEach(c=>{const k=c.kind=='Debt'?'Debt':c.kind=='Savings'?'Savings':'Bills';if(!c.due||c.due<=e)g[k]+=rem(c);if(k=='Bills'){pb+=rem(c);pn++}});const cm=g.Bills+g.Debt+g.Savings,pw=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled').reduce((a,p)=>a+Math.max(p.amt-paid(p),0),0),aw=S.ex.reduce((a,x)=>a+x.amt,0)+riOcc(30).reduce((a,o)=>a+o.amt,0);return{av,cm,g,pb,pn,aw,pw,sv:S.gl.reduce((a,x)=>a+x.saved,0),safe:Math.max(av-cm-goalRes(),0),gr:goalRes(),short:Math.max(cm-av,0)}}
const sh=n=>{if(HM)return'••••';if(xr())return shU(n/xr());const a=Math.abs(n);return(n<0?'-':'')+(a>=1e6?(a/1e6).toFixed(1).replace(/\.0$/,'')+'M':a>=1e3?Math.round(a/1e3)+'K':Math.round(a))},
 C=(c,bg,x,a='')=>`<div class=card ${a} style="border-left:5px solid var(--${c});${bg?'background:var(--'+bg+')':''}">${x}</div>`,
 H=(t,c)=>`<small style="color:var(--${c});font-weight:700;text-transform:uppercase">${t}</small>`,
 KV=(a,b,c='')=>`<div class=top style="margin-top:4px"><small>${a}</small><span class="${c}">${F(b)}</span></div>`,
 UG=x=>typeof x=='string'&&x.startsWith('UGX ')?'<span class=cu>UGX</span> '+x.slice(4):x,
 BG=(c,x,s=22)=>`<b style="display:block;font-size:${s}px;color:var(--${c})">${UG(x)}</b>`;
function addTx(type,amt,a,cat,desc,date,x={}){const T={id:id(),type,amt,acc:a,cat,desc,date:date||td(),...x};S.tx.unshift(T);const A=acc(a);A.b+=type=='income'?amt:-amt;if(type=='transfer')acc(x.to).b+=amt;return T}
/* v52: bank / mobile money charges, logged as their own linked expense (fo = parent id) */
const FEEACC=['Bank','Mobile Money'],feeOk=a=>FEEACC.includes(a),feeLbl=a=>a=='Bank'?'Bank charge':'Mobile Money charge';
function addFee(p,fe){if(fe>0&&feeOk(p.acc))addTx('expense',fe,p.acc,'Charges',feeLbl(p.acc),p.date,{fo:p.id})}
function feeWire(){catWire();const d=$('#dlg'),a=d.querySelector('[name=acc]'),t=d.querySelector('[name=type]'),i=d.querySelector('[name=fee]');if(!a||!i)return;const lb=i.closest('label'),up=()=>{const ok=feeOk(a.value)&&(!t||t.value=='expense');lb.style.display=ok?'':'none';if(ok&&lb.firstChild)lb.firstChild.nodeValue=feeLbl(a.value)+' (optional)'};a.addEventListener('change',up);if(t)t.addEventListener('change',up);up()}
function delTx(t){S.tx.filter(x=>x.fo&&x.fo==t.id).forEach(x=>delTx(x));const A=acc(t.acc);if(A)A.b+=t.type=='income'?-t.amt:t.amt;if(t.type=='transfer'&&acc(t.to))acc(t.to).b-=t.amt;
 if(t.cid){const c=S.cm.find(c=>c.id==t.cid);if(c){c.paid=Math.max(c.paid-t.amt,0);c.st='pending'}}
 if(t.gid){const g=S.gl.find(g=>g.id==t.gid);if(g)g.saved=Math.max(g.saved-t.amt,0)}
 if(t.pid){const p=S.pr.find(p=>p.id==t.pid);if(p)p.pay=p.pay.filter(x=>x.id!=t.pp)}S.tx=S.tx.filter(x=>x!==t)}
function ask(title,fs,ok){const d=$('#dlg'),H=fs.map(f=>!!(f.o||f.t=='date'||f.m)),hw=[];
 for(let i=0;i<fs.length-1;i++){if(H[i]&&H[i+1]){hw[i]=hw[i+1]=1;i++}}
 const bt=/^(new|add|quick|expected)/i.test(title)?'Add':'Save';
 d.innerHTML=`<form class=kf><div class=kh><h3>${title}</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><div class=kb>${fs.map((f,i)=>`<label class="${hw[i]?'hf':''}">${f.l}${f.o?`<select name=${f.k}>${f.o.map(o=>`<option${o==f.v?' selected':''}>${E(o)}</option>`).join('')}</select>`:`<input name=${f.k} type=${f.t||'text'} value="${E(f.m&&xr()&&!tinU()&&typeof f.v=='number'?+(f.v/xr()).toFixed(2):f.v??'')}"${f.m&&typeof f.v=='number'?` data-x="${f.v}"`:''} autocomplete=off ${f.m?'inputmode=decimal':''}${f.ph?` placeholder="${E(f.ph)}"`:''}${fs.length==1?' autofocus':''}>`}${f.h?`<small style="display:block;margin-top:6px;font-weight:400">${f.h}</small>`:''}</label>`).join('')}</div><div class=ke hidden></div><div class=row><button type=button onclick=dlg.close()>Cancel</button><button class=p>${bt}</button></div></form>`;
 const fm=d.querySelector('form'),ke=d.querySelector('.ke');fm.addEventListener('input',()=>{ke.hidden=true});
 fm.onsubmit=e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(e.target));e.target.querySelectorAll('input[data-x]').forEach(i=>{if(i.value===i.defaultValue&&i.value!=='')fd[i.name]=i.dataset.x+' ugx'});const r=ok(fd);if(r){ke.textContent=String(r);ke.hidden=false;ke.scrollIntoView&&ke.scrollIntoView({block:'nearest'})}else d.close()};d.showModal()}
const AN=()=>S.acc.map(a=>a.id);
function txForm(v={}){ask('Add transaction',[{k:'type',l:'Type',o:['expense','income'],v:v.type},{k:'acc',l:'Account',o:AN(),v:v.acc||'Cash'},{k:'amt',l:AML(),v:v.amt,m:1},{k:'fee',l:'Charge (optional)',m:1},{k:'cat',l:catLbl(v.type||'expense'),o:catOpts(v.type||'expense'),v:v.cat},{k:'desc',l:'Note',v:v.desc},{k:'date',l:'Date',t:'date',v:v.date||td()},{k:'oo',l:'One-off? (skips averages)',o:['No','Yes'],v:v.oo?'Yes':'No'}],f=>{
 const a=pa(f.amt),fe=f.type=='expense'&&feeOk(f.acc)?(pa(f.fee)||0):0;if(!a)return'Enter a valid amount';if(bigOk(f,a)){setTimeout(()=>bigQ(f,a,fe,f.oo=='Yes'?{oo:1}:{}),0);return}if(f.type!='income'&&acc(f.acc).b<a+fe)return`${f.acc} only has UGX ${F(acc(f.acc).b)}`;if(f.type=='transfer'&&f.to==f.acc)return'Pick two different accounts';if(f.type=='income'&&!dupOk(a,f.acc,f.date))return DUPMSG;
 const T=addTx(f.type,a,f.acc,f.cat,f.desc,f.date,{...(f.type=='transfer'?{to:f.to}:{}),...(f.oo=='Yes'&&f.type=='expense'?{oo:1}:{})});addFee(T,fe);learn(f.desc,f.cat,f.type);save()});feeWire()}
/* v57: the parsing lives in qkP so Quick add can preview exactly what will be added */
function qk(f){const P=qkP(f.t.value);if(!P){alert('Include an amount, e.g. spent '+xa(25e3)+' on lunch cash');return false}setTimeout(()=>txForm(P),0);return false}
function qkP(t){const l=' '+String(t).toLowerCase()+' ',m=l.match(/(?<![\w.])(\d[\d,]*(?:\.\d+)?)\s*(k|m)?(?![a-z0-9])/);if(!m)return null;
 let r=l.replace(m[0],' '),ac=/mobile|momo|mtn|airtel|\bmm\b/.test(r)?'Mobile Money':/\bbank\b/.test(r)?'Bank':/\bcash\b/.test(r)?'Cash':null,date=td();
 r=r.replace(/mobile money|momo|mtn|airtel money|airtel|mobile|\bmm\b|\bbank\b|\bcash\b|\bugx\b|\bshs?\b|\busd\b|\bdollars?\b|\$/g,' ');if(/\byesterday\b/.test(r))date=addD(date,-1);
 const W=r.match(/[a-z']+/g)||[],inc=W.some(w=>/^(received|got|earned|deposit|deposited|salary|freelance|client|gift)$/.test(w))&&!W.some(w=>/^(spent|paid|bought|pay|buy)$/.test(w)),
 STOP=/^(spent|spend|paid|pay|bought|buy|purchased|gave|received|receive|got|earned|deposit|deposited|on|for|from|via|using|with|by|to|the|a|an|my|in|at|into|of|me|i|ugx|shs|today|yesterday)$/,
 D=W.filter(w=>!STOP.test(w)),cat=gs(D,inc);
 const cu=/\b(ugx|shs?|ush|shillings?)\b/.test(l)?' ugx':/\$|\busd\b|\bdollars?\b/.test(l)?' usd':'';
 return{type:inc?'income':'expense',amt:pa(m[1]+(m[2]||'')+cu),acc:ac,cat,desc:D.join(' ').replace(/^./,c=>c.toUpperCase()),date}}
function payC(c){ask('Pay '+E(c.title),[{k:'amt',l:`Amount (UGX ${F(rem(c))} left)`,v:rem(c),m:1},{k:'acc',l:'From',o:AN(),v:c.acc},...(c.kind=='Savings'?[]:[{k:'fee',l:'Charge (optional)',m:1}])],f=>{const a=pa(f.amt),fe=c.kind!='Savings'&&feeOk(f.acc)?(pa(f.fee)||0):0;if(!a)return'Enter a valid amount';if(a>rem(c)+.5)return`Only UGX ${F(rem(c))} is owed`;if(acc(f.acc).b<a+fe)return`${f.acc} only has UGX ${F(acc(f.acc).b)}`;
 const T=addTx(c.kind=='Savings'?'saving':'expense',a,f.acc,c.cat||K2C[c.kind]||'Others',c.title,td(),{cid:c.id});addFee(T,fe);c.paid+=a;if(c.paid>=c.amt-.5){c.paid=c.amt;c.st='paid';if(c.rec=='Monthly'||c.rec=='Weekly')S.cm.push({...c,id:id(),paid:0,st:'pending',due:c.rec=='Monthly'?addM(c.due||td(),1):addD(c.due||td(),7)})}save()});feeWire()}
function addC(){ask('New bill, debt or saving',[{k:'title',l:'Title'},{k:'amt',l:'Amount',m:1},{k:'kind',l:'Type',o:KINDS},{k:'acc',l:'Pay from',o:AN(),v:'Mobile Money'},{k:'due',l:'Due date',t:'date',v:td()},{k:'rec',l:'Repeats',o:['None','Monthly','Weekly']}],f=>{const a=pa(f.amt);if(!a)return'Enter a valid amount';S.cm.push({id:id(),title:f.title||f.kind,kind:f.kind,amt:a,paid:0,due:f.due,acc:f.acc,rec:f.rec,st:'pending'});save()})}
function payP(p){ask('Payment received: '+E(p.title),[{k:'amt',l:`Amount (UGX ${F(Math.max(p.amt-paid(p),0))} outstanding)`,m:1,v:Math.max(p.amt-paid(p),0)},{k:'acc',l:'Received into',o:AN(),v:'Mobile Money'}],f=>{const a=pa(f.amt);if(!a)return'Enter a valid amount';const pid=id();p.pay.push({id:pid,amt:a,date:td()});addTx('income',a,f.acc,'Freelance',p.title,td(),{pid:p.id,pp:pid});save()})}
const row=(t,s,r,c='',x='')=>`<div class=row2 ${x}><div><b>${E(t)}</b><small>${E(s)}</small></div><div class="rt ${c}">${r}</div></div>`,
 cRow=c=>{const s=cst(c),pd=s=='paid'&&S.tx.filter(t=>t.cid==c.id).map(t=>t.date).sort().pop();return row(c.title,`${c.kind} · ${s=='paid'?(c.out?'Paid outside the app':pd?'Paid '+fm(pd):'Paid'):dtx(c)}`,`${F(s=='paid'?c.amt:rem(c))} ${s!='paid'?`<br><button class="s p" onclick="payC(S.cm.find(c=>c.id==${c.id}))">${c.kind=='Savings'?'Mark saved':'Pay'}</button> <button class=s onclick="editC(${c.id})">✎</button>`:''}`,{od:'r',soon:'a'}[s]||'')};
let tab='home',pj=null,wt='Projects',wf='All',wv='p',mv='a',cd=new Date(),sd=td();const T={home:'Home',work:'Work',cal:'Calendar',money:'Finance',ins:'Insights',more:'Settings'},IC={home:'🏠',work:'💼',cal:'📅',money:'💰',ins:'📊',more:'⚙️'};
const V={home(){const s=sm(),nm=S.set.name,hr=new Date().getHours(),gr=hr<12?'GOOD MORNING':hr<17?'GOOD AFTERNOON':'GOOD EVENING',neg=s.short>0,
 at=[...S.cm.filter(c=>c.st=='pending'&&cst(c)=='od').map(c=>[c.title+' is '+dtx(c),'r',"mv='b';go('money')"]),...S.cm.filter(c=>c.st=='pending'&&cst(c)=='soon').map(c=>[c.title+': '+dtx(c).toLowerCase(),'a',"mv='b';go('money')"]),...S.pr.filter(p=>p.dl&&!DONE.includes(p.st)&&dd(p.dl)<=7).map(p=>[p.title+(dd(p.dl)<0?': deadline passed':': deadline in '+dd(p.dl)+' days'),dd(p.dl)<0?'r':'a',"pj="+p.id+";go('work')"]),...extraAt()],
 wk=S.pr.filter(p=>p.dl&&!DONE.includes(p.st)&&dd(p.dl)<=7).length;
 return`<div class=top><small><b>${gr}${nm?', '+E(nm).toUpperCase():''}</b></small></div>
 
 ${!S.tx.length&&S.acc.every(a=>!a.b)?C('amber','ab',H('Get started','amber')+'<b style="display:block">Set your opening balances</b>',"onclick=\"go('more')\""):''}
 ${at.length?attCard(at):''}
 ${C('blue','',H('Total available','blue')+BG('text','UGX '+F(s.av),28)+S.acc.map(a=>KV(a.id,a.b,a.b<0?'r':'')).join(''))}
 ${C('amber','',H('Committed','amber')+BG('amber','UGX '+F(s.cm))+KV('Bills',s.g.Bills)+KV('Debt',s.g.Debt)+KV('Savings target',s.g.Savings))}
 ${C(neg?'red':'green',neg?'rb':'gb',H('Safe to spend',neg?'red':'green')+BG(neg?'red':'green','UGX '+F(s.safe),36)+'<small>Available money minus everything you\'ve already promised this month.</small>')}
 <div class=grid>${C('teal','tb',H('Expected income','teal')+BG('teal',sh(s.aw),20)+'<small>Not counted until received</small>')}${C('pu','pb',H('Pending bills','pu')+BG('pu',sh(s.pb),20)+`<small>${s.pn} unpaid</small>`)}</div>
 ${C('green','',H('Savings','green')+BG('green','UGX '+F(s.sv),20),"onclick=\"mv='s';go('money')\"")}
 ${C('pu','',H('Work','pu')+`<b style="display:block;font-size:16px">${S.pr.filter(p=>!DONE.includes(p.st)).length} active | ${wk} due within 7 days</b><small>UGX ${F(s.pw)} still unpaid by clients (not counted until received)</small>`,"onclick=\"go('work')\"")}`},
 sav(){return`<div class=top><h1>Savings Goals</h1><button class=p onclick=addG()>+ Goal</button></div>`+(S.gl.map(g=>{const p=g.target?g.saved/g.target:0;return C('green','',`<div class=top><b>${E(g.name)}</b><b class=g>${Math.round(p*100)}%</b></div><div class=top style="align-items:baseline;margin-top:6px"><b style="font-size:26px;letter-spacing:-.02em"><span class=cu>UGX</span> ${sh(g.saved)}</b><small>of ${sh(g.target)}</small></div><div class=bar><i class="${p>1?'ovg':''}" style="width:${Math.min(p,1)*100}%"></i></div><small>${p>1?sh(g.saved-g.target)+' over target':sh(Math.max(g.target-g.saved,0))+' to go'}${g.mo?' · '+sh(g.mo)+' a month':''}</small>${goalEta(g)}${(g.pd||[]).map(p=>`<div class=top style="margin-top:6px;gap:6px"><small class=a style="flex:1">⏳ Pending UGX ${F(p.amt)} from ${p.acc}</small><button class="s p" onclick="mkS(${g.id},${p.id})">Mark saved</button><button class=s onclick="UD('Pending saving removed',()=>{g_(${g.id}).pd=g_(${g.id}).pd.filter(x=>x.id!=${p.id})})">✕</button></div>`).join('')}<div class=row style="justify-content:flex-start"><button class="s p" onclick="saveG(${g.id})">Add savings</button><button class=s onclick="editG(${g.id})">✎ Edit</button><button class=s onclick="gDone(${g.id})">${p>=1?'🎉 Mark as bought':'Mark done'}</button><button class=s onclick="delG(${g.id})">Delete</button></div>`)}).join('')||(S.gd&&S.gd.length?'':'<small>No savings goals yet.</small>'))+gdHTML()},
 money(){return`<div class=top><h1>Money</h1><button class=p onclick="txForm()">+ Add</button></div><div class=grid>${S.acc.map(a=>`<div class=card onclick="setB('${a.id}')"><small>${a.id}</small><b>${F(a.b)}</b></div>`).join('')}</div>
 <h3>Transactions</h3><div class=card>${S.tx.slice(0,60).map(t=>row(t.desc||t.cat||t.type,`${t.date} · ${t.acc}${t.type=='transfer'?' → '+t.to:''}`,(t.type=='income'?'+':t.type=='transfer'?'⇄ ':'−')+F(t.amt),t.type=='income'?'g':'',`onclick="if(confirm('Delete and reverse this transaction?')){delTx(S.tx.find(x=>x.id==${t.id}));save()}"`)).join('')||'<small>No transactions yet</small>'}</div>`},
 bills(){const p=S.cm.filter(c=>c.st=='pending').sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),d=S.cm.filter(c=>c.st=='paid').slice(-5);
 return`<div class=top><h1>Commitments</h1><button class=p onclick=addC()>+ New</button></div><div class=row style="justify-content:flex-start;margin:0 0 10px"><button class=s onclick=ics()>📅 Add bill reminders to my calendar</button></div><div class=card>${p.map(cRow).join('')||'<small>Nothing pending</small>'}</div>${d.length?`<h3>Recently paid</h3><div class=card>${d.map(cRow).join('')}</div>`:''}`},
 work(){const P=S.pr,o=pj&&p_(pj);if(o)return pdet(o);
  const arch=p=>DONE.includes(p.st)&&(p.src=='Job'||p.amt<=paid(p)),tb=`<div class=tabs>${['Projects','Clients'].map(t=>`<button class="${wt==t?'on':''}" onclick="wt='${t}';${t=='Projects'?"wf='All';ws='';wq='';":''}render()">${t}</button>`).join('')}</div>`;let b='';
  if(wt=='Projects'){const L=P.filter(p=>wf=='Completed'?arch(p):!arch(p)&&(wf=='All'||p.src==wf||(wf=='Unpaid'&&p.amt>paid(p)&&p.st!='Cancelled')));
   b=`<div class=tabs style="flex-wrap:wrap">${['All','Freelance','Job','Completed'].map(f=>`<button class="s ${wf==f?'on':''}" onclick="wf='${f}';render()">${f}</button>`).join('')}</div>`+(L.map(pcard).join('')||'<small>No projects yet.</small>')}
  else if(wt=='Tasks')b=P.flatMap(p=>p.tk.filter(t=>!t.d).map(t=>[p,t])).map(([p,t])=>C('pu','',`<b>☐ ${E(t.t)}</b><br><small>${E(p.title)} | tap to complete</small>`,`onclick="tg(${p.id},${t.id})"`)).join('')||'<small>No open tasks. Add them inside a project.</small>';
  else{const cl={};P.filter(p=>p.st!='Cancelled').forEach(p=>{const c=cl[p.client]||(cl[p.client]={b:0,p:0,n:0});c.b+=p.amt;c.p+=paid(p);c.n++});
   b=Object.entries(cl).map(([n,c])=>C('teal','',`<b>${E(n)}</b><br><small>${c.n} project(s)  |  UGX ${F(c.b)} billed</small><br>${c.b>c.p?`<b class=r style="font-size:12px">UGX ${F(c.b-c.p)} outstanding</b>`:c.b?'<b class=g style="font-size:12px">All paid up</b>':''}`)).join('')||'<small>Clients are added automatically with projects.</small>'}
  return`<div class=top><h1>Work</h1><button class=p onclick="projForm()">+ Project</button></div>`+tb+b},
 more(){const o=(k,l,v)=>`<label>${l}<select onchange="S.set.${k}=this.value;save()">${v.map(x=>`<option${S.set[k]==x?' selected':''}>${x}</option>`).join('')}</select></label>`;
 return`<h1>Settings</h1><div class=card><label>Your name<input value="${E(S.set.name||'')}" onchange="S.set.name=this.value;save()"></label>${o('mode','Theme',['auto','light','dark'])}${o('accent','Accent colour',Object.keys(AC))}</div>
 <h3>Opening balances</h3><div class=card><small>Set what you hold in each account right now.</small>${S.acc.map(a=>`<label>${a.id} (UGX)<input inputmode=decimal value="${a.b}" onchange="setBal('${a.id}',this.value)"></label>`).join('')}</div><h3>Backup</h3><div class=card><small>Everything lives on this device only. Last backup: ${bkTxt()}</small><div class=row style="justify-content:flex-start"><button class=p onclick=bak()>Share backup</button><button onclick="$('#imp').click()">Restore</button></div><input id=imp type=file accept=.json hidden onchange=imp(this)><small>Restore accepts backups from this web app and JSON backups from the Android app.</small></div>${bkCfg()}
 <h3>About KiraVault</h3><div class=card style="text-align:center"><img src=icon-192.png width=64 height=64 style="border-radius:16px"><br><b style="font-size:18px">KiraVault</b><br><small>Plan, Work, Grow: your finances and work in one place.</small></div><div class=card><small>KiraVault answers one question: <b>how much can I safely spend?</b> It tracks Bank, Mobile Money and Cash, counts bills, debts and savings as commitments, and never counts client money until it is actually received.</small><ul><li><b>Finance:</b> accounts, transactions, bills &amp; debts and savings goals</li><li><b>Work:</b> projects, tasks, clients and payments</li><li><b>Calendar:</b> colour-coded workload and bills due</li><li><b>Insights:</b> budgets, spending and a 30-day cash forecast</li><li><b>Private and offline:</b> your data stays on this device</li></ul></div><div class=card><small>Developed by</small><br><b>Kirabo Isa Bilal</b><br><small>Version ${typeof APP_VER!='undefined'?APP_VER:'2.3.0'}</small></div><h3>Data</h3><button onclick="if(confirm('Erase ALL data on this device?')){localStorage.removeItem(K);localStorage.removeItem(LK);localStorage.removeItem(FK);location.reload()}">Erase everything</button>`}};
function setBal(n,v){adjB(n,pa(v));save()}
V.mo=V.money;V.money=()=>{const M={a:'Overview',t:'Transactions',p:'Plan Month',b:'Commitments',s:'Savings Goals'};
 return`<div class=stabs>${Object.entries(M).map(([k,v])=>`<button class="${mv==k?'on':''}" onclick="mv='${k}';render()">${v}</button>`).join('')}</div>`+(mv=='a'?dcCard()+V.ov():mv=='t'?V.hist():mv=='p'?V.plan():mv=='b'?V.bills():V.sav())};
const pgc=p=>p.st=='Cancelled'?'var(--muted)':`hsl(${Math.round(Math.min(p.pg,100)*1.2)} 72% 48%)`,
p_=i=>S.pr.find(p=>p.id==i),DONE=['Completed','Cancelled'],ST=['Pending','Started','In Progress','Polishing','Review','Completed','Cancelled'],STP={Pending:0,Started:15,'In Progress':45,Polishing:70,Review:90,Completed:100},SC={Pending:'muted',Started:'blue','In Progress':'pu',Polishing:'teal',Review:'amber',Completed:'green',Cancelled:'muted'},
 late=p=>!DONE.includes(p.st)&&p.dl&&p.dl<td(),pcol=p=>late(p)?'red':SC[p.st]||'accent',DL={"High": 0.6, "Medium": 0.4, "Low": 0.25},
 pcard=p=>{const c=pcol(p);return C(c,'',`<div class=top><b>${E(p.title)}</b><b style="color:${pgc(p)}">${p.pg}%</b></div><small>${[p.client,p.wt,p.st].filter(Boolean).map(E).join('  |  ')}</small><div class=bar><i style="width:${p.pg}%;background:${pgc(p)}"></i></div>${p.src!='Job'?`<small>UGX ${F(p.amt)}  |  Paid ${F(paid(p))}</small><br>`:''}${p.dl?`<small class="${late(p)?'r':''}">${late(p)?'OVERDUE  ':'Due '}${p.dl}</small>`:''}`,`onclick="pj=${p.id};render()"`)};
function pdet(p){const c=pcol(p),o=Math.max(p.amt-paid(p),0),dn=p.tk.filter(t=>t.d).length,rw=(a,b)=>`<div class=top style="margin-top:4px"><small>${a}</small><span>${b}</span></div>`;
 return`<div class=top><button class=s onclick="pj=null;render()">‹ Back</button><b>Project details</b><span></span></div><div style="height:10px"></div>`+
 C(c,'',`<b style="font-size:20px">${E(p.title)}</b><br><small>${[p.client,p.wt,p.src,p.pri+' priority'].filter(Boolean).map(E).join('  |  ')}</small><br><b style="color:${pgc(p)};font-size:13px">${p.st=='Cancelled'?'Cancelled at '+p.pg+'%':p.pg+'% complete'}</b><div class=bar><i style="width:${p.pg}%;background:${pgc(p)}"></i></div>`+
  (p.src!='Job'?`<div style="margin-top:12px"><small>Outstanding</small>${BG(o?'red':'green','UGX '+F(o),32)}</div><div class=grid style="margin:2px 0 8px"><div><small>Quoted</small><b><span class=cu>UGX</span> ${F(p.amt)}</b></div><div><small>Paid</small><b class=g><span class=cu>UGX</span> ${F(paid(p))}</b></div></div>`:'')+rw('Dates',`${p.s0?pdD(p.s0):'–'} → ${p.dl?pdD(p.dl):'–'}${late(p)?' <b class=r>· late</b>':''}`)+(p.est?rw('Estimated effort',`${p.est} days (${(p.est*(1-p.pg/100)).toFixed(1)} left)`):''))+
 `<label style="display:flex;align-items:center;gap:10px;margin:12px 0 0"><small style="white-space:nowrap">Status</small><select onchange="stS(${p.id},this.value)" style="margin:0;flex:1;font-weight:700">${ST.map(s=>`<option${p.st==s?' selected':''}>${s}</option>`).join('')}</select></label>`+pdAct(p,o)+
 C('pu','',H(`Tasks ${dn}/${p.tk.length} done`,'pu')+p.tk.map(t=>`<div class=top style="margin-top:6px;gap:6px"><button style="flex:1;text-align:left;${t.d?'background:var(--gb);color:var(--muted)':''}" onclick="tg(${p.id},${t.id})">${t.d?'☑':'☐'} ${E(t.t)}</button><button class=s onclick="UD('Task deleted',()=>{p_(${p.id}).tk=p_(${p.id}).tk.filter(x=>x.id!=${t.id})})">✕</button></div>`).join('')+`<div style="margin-top:8px"><button class=s onclick="addT(${p.id})">+ Add task</button></div>`)+
 (p.src!='Job'?C('green','',H('Payments','green')+(p.pay.map(y=>`<div class=top style="margin-top:6px;gap:6px"><span class=g style="flex:1;background:var(--gb);border-radius:10px;padding:9px 12px;display:flex;justify-content:space-between"><span>${pdD(y.date)}</span><b>UGX ${F(y.amt)}</b></span><button class=s onclick="delPay(${p.id},${y.id})">✕</button></div>`).join('')||'<br><small>No payments recorded yet.</small>')):'')+`<div style="text-align:center;margin:18px 0 80px"><button class=s style="color:var(--red)" onclick="delP(${p.id})">Delete project</button></div>`}
function projForm(i){const p=i?p_(i):{};ask(i?'Edit project':'New project',[{k:'title',l:'Project',v:p.title},{k:'client',l:'Client',v:p.client=='No client'?'':p.client},{k:'amt',l:'Amount quoted (UGX)',m:1,v:p.amt},{k:'src',l:'Type',o:['Freelance','Job'],v:p.src},{k:'pri',l:'Priority',o:['High','Medium','Low'],v:p.pri||'Medium'},{k:'s0',l:'Start date',t:'date',v:p.s0},{k:'dl',l:'Deadline',t:'date',v:p.dl},{k:'est',l:'Estimated effort in days (optional)',m:1,v:p.est}],f=>{if(!f.title)return'Give the project a name';const q={title:f.title,client:f.client||'No client',amt:pa(f.amt),src:f.src,pri:f.pri,s0:f.s0,dl:f.dl,est:+f.est||0};if(i)Object.assign(p,q);else S.pr.push({id:id(),st:'Pending',pg:0,tk:[],pay:[],wt:'',...q});save()})}
function stS(i,s){const p=p_(i);p.st=s;if(s in STP)p.pg=STP[s];save()}
function tg(i,t){const k=p_(i).tk.find(x=>x.id==t);k.d=!k.d;save()}
function addT(i){ask('New task',[{k:'t',l:'Task'}],f=>{if(!f.t)return'Enter a task';p_(i).tk.push({id:id(),t:f.t,d:false});save()})}
function delPay(i,y){UD('Payment deleted',()=>{const p=p_(i),t=S.tx.find(x=>x.pid==i&&x.pp==y);if(t)delTx(t);else p.pay=p.pay.filter(x=>x.id!=y)})}
function delP(i){UD('Project deleted',()=>{S.pr=S.pr.filter(p=>p.id!=i);pj=null})}
function ld(){const t=td(),sp=[];S.pr.forEach(p=>{if(DONE.includes(p.st))return;let a=p.s0||p.dl,b=p.dl||p.s0;if(!a||!b)return;if(a>b)[a,b]=[b,a];if(b<t)b=t;const n=(x,y)=>Math.round((new Date(y)-new Date(x))/864e5)+1;let tr,rr;if(p.est){tr=Math.min(p.est/n(a,b),1);rr=Math.min(p.est*(1-p.pg/100)/n(a>t?a:t,b),1)}else tr=rr={"High": 0.6, "Medium": 0.4, "Low": 0.25}[p.pri]||.4;sp.push([a,b,tr,rr,p])});
 return d=>{const x=sp.filter(([a,b])=>a<=d&&d<=b);return[x.reduce((s,y)=>s+(d<t?y[2]:y[3]),0),x.map(y=>y[4])]}}
V.cal=()=>{const y=cd.getFullYear(),m=cd.getMonth(),f=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),L=ld(),bl={};S.cm.filter(c=>c.st=='pending'&&c.due).forEach(c=>(bl[c.due]=bl[c.due]||[]).push(c));
 let c='';for(let i=0;i<f;i++)c+='<div></div>';
 for(let d=1;d<=n;d++){const k=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,s=L(k)[0],bg=k==sd?'var(--accent)':s<=0?'transparent':s<.5?'color-mix(in srgb,var(--green) 35%,var(--card))':s<1?'color-mix(in srgb,var(--amber) 45%,var(--card))':'color-mix(in srgb,var(--red) 60%,var(--card))';
  c+=`<div class=dy onclick="sd='${k}';render()" style="padding:11px 0;background:${bg};${k==sd?'color:#fff;':''}${k==td()?'outline:2px solid var(--teal);':''}${bl[k]?'box-shadow:inset 0 -5px var(--blue);':''}">${d}</div>`}
 const[s,ps]=L(sd),lv=s<=0?'Free':s<.5?'Light':s<1?'Moderate':s<1.5?'Heavy':'Overloaded';
 return`<div class=top><button class=s onclick="cd=new Date(${y},${m-1},1);render()">‹</button><b style="color:var(--teal);font-size:17px">${cd.toLocaleString('en',{month:'long',year:'numeric'})}</b><button class=s onclick="cd=new Date(${y},${m+1},1);render()">›</button></div><div class=card style="margin-top:10px"><div class=cg>${[...'MTWTFSS'].map(x=>`<small>${x}</small>`).join('')}${c}</div></div>
 <small><span class=g>■</span> light · <span class=a>■</span> moderate · <span class=r>■</span> full day or more · <span style="color:var(--blue)">▬</span> bill due · teal ring = today</small>
 <h3 style="color:var(--teal)">${new Date(sd+'T00:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3><div class=card><small>Workload: <b>${lv}</b>${s>0?` (${Math.round(s*100)}% of a full day)`:''}</small>${ps.map(p=>`<div class=row2 style="cursor:pointer" onclick="pj=${p.id};go('work')"><b style="color:var(--${pcol(p)})">${E(p.title)}</b><small>${p.st}</small></div>`).join('')}${(bl[sd]||[]).map(c=>`<div class=row2><b class=a>Bill due: ${E(c.title)}</b><small>UGX ${F(rem(c))}</small></div>`).join('')}${S.tx.filter(t=>t.date==sd).map(t=>`<div class=row2><span>${E(t.desc||t.cat||t.type)}</span><span class="${t.type=='income'?'g':'m'}">${t.type=='income'?'+':'−'}${F(t.amt)}</span></div>`).join('')}${!ps.length&&!(bl[sd]||[]).length?'<br><small>Nothing scheduled.</small>':''}</div>`};
function bud(){ask('Set a budget',[{k:'c',l:'Category',o:CATS,v:'Food'},{k:'l',l:'Monthly limit (0 removes it)',m:1}],f=>{const l=pa(f.l);if(l)S.bd[f.c]=l;else delete S.bd[f.c];save()})}
const g_=i=>S.gl.find(g=>g.id==i),PAL=['blue','amber','pu','teal','red','green'],
 mtot=y=>{const t=S.tx.filter(x=>x.date.startsWith(y)),sp=k=>t.filter(x=>x.type==k).reduce((a,x)=>a+x.amt,0);return{i:sp('income'),e:sp('expense'),s:sp('saving'),t}},
 gp=(t,f)=>{const o={};t.forEach(x=>{const k=f(x);o[k]=(o[k]||0)+x.amt});return Object.entries(o).sort((a,b)=>b[1]-a[1])},
 ym0=k=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+k);return d.toLocaleDateString('sv').slice(0,7)},
 dn=(a,z=110)=>{const t=a.reduce((s,x)=>s+x[1],0)||1,c=2*Math.PI*45;let o=0;return`<svg viewBox="0 0 120 120" width=${z} height=${z}><circle cx=60 cy=60 r=45 fill=none stroke="var(--line)" stroke-width=18 />${a.map(([,v,cl])=>{const l=v/t*c,e=`<circle cx=60 cy=60 r=45 fill=none stroke="var(--${cl})" stroke-width=18 stroke-dasharray="${l} ${c-l}" stroke-dashoffset=${-o} transform="rotate(-90 60 60)"/>`;o+=l;return e}).join('')}</svg>`},
 lg=a=>a.map(([l,v,c,g])=>`<div class=top style="margin:4px 0${g?';cursor:pointer':''}"${g?` data-c="${E(l)}" onclick="catGo(this.dataset.c,'${g}')"`:''}><small><span style="color:var(--${c})">●</span> ${E(l)}</small><b>${sh(v)}</b></div>`).join(''),
 dc=a=>a.length?`<div style="display:flex;gap:12px;align-items:center;margin-top:8px">${dn(a)}<div style="flex:1">${lg(a)}</div></div>`:'<br><small>No data yet.</small>',
 ln=(p,cl)=>{const w=300,hh=80,mn=Math.min(...p),mx=Math.max(...p),rg=mx-mn||1,d=p.map((v,i)=>`${i?'L':'M'}${i/(p.length-1)*w},${hh-(v-mn)/rg*(hh-10)-5}`).join('');return`<svg viewBox="0 0 ${w} ${hh}" width=100% height=80 preserveAspectRatio=none><path d="${d}L${w},${hh}L0,${hh}Z" fill="var(--${cl})" opacity=.15 /><path d="${d}" fill=none stroke="var(--${cl})" stroke-width=2.5 vector-effect=non-scaling-stroke /></svg>`},
 bars=(v,cl,lb,hi=-1)=>{const mx=Math.max(...v,1);return`<div style="display:flex;gap:${v.length>12?2:6}px;align-items:flex-end;height:80px;margin-top:8px">${v.map((x,i)=>`<i style="flex:1;height:${Math.max(x/mx*100,2)}%;background:var(--${i==hi?'red':cl});border-radius:3px"></i>`).join('')}</div>${lb?`<div style="display:flex;gap:6px">${lb.map(l=>`<small style="flex:1;text-align:center;font-size:10px">${l}</small>`).join('')}</div>`:''}`},
 hist=n=>{const t=S.acc.reduce((a,x)=>a+x.b,0),o=[];for(let k=n-1;k>=0;k--){const d=addD(td(),-k);o.push(t-S.tx.filter(x=>x.date>d).reduce((s,x)=>s+(x.type=='income'?x.amt:x.type=='transfer'?0:-x.amt),0))}return o},
 vs=(a,b,up)=>b?`<br><small class="${(a>=b)==up?'g':'r'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a-b)/Math.abs(b)*100))}% vs last month</small>`:'';
let im=0;
/* v53: transfers between accounts, four routes, optional charge on the sending account */
const XR=[['Bank','Mobile Money'],['Bank','Cash'],['Mobile Money','Bank'],['Mobile Money','Cash']],xrL=r=>r[0]+' → '+r[1];
function xfer(){ask('Transfer money',[{k:'r',l:'Route',o:XR.map(xrL),v:xrL(XR[0])},{k:'amt',l:AML(),m:1},{k:'fee',l:'Charge (optional)',m:1},{k:'date',l:'Date',t:'date',v:td()},{k:'desc',l:'Note (optional)'}],f=>{
 const r=XR.find(x=>xrL(x)==f.r);if(!r)return'Pick a route';const [from,to]=r;if(!acc(from)||!acc(to))return'Account not found';
 const a=pa(f.amt),fe=pa(f.fee)||0;if(!a)return'Enter a valid amount';
 if(acc(from).b<a+fe)return`${from} only has UGX ${F(acc(from).b)}${fe?` (you need ${F(a+fe)} with the charge)`:''}`;
 const T=addTx('transfer',a,from,'Transfer',f.desc||(from+' to '+to),f.date||td(),{to});addFee(T,fe);save()})}
function recv(i){const x=S.ex.find(e=>e.id==i);ask('Money received',[{k:'acc',l:'Received into',o:AN(),v:x.acc||'Mobile Money'},{k:'date',l:'Date',t:'date',v:td()}],f=>{addTx('income',x.amt,f.acc,x.src,x.project||x.client,f.date);S.ex=S.ex.filter(e=>e.id!=i);save()})}
function mkS(gi,pi){const g=g_(gi),p=g.pd.find(x=>x.id==pi);if(acc(p.acc).b<p.amt)return alert(cx(`${p.acc} only has UGX ${F(acc(p.acc).b)}`));addTx('saving',p.amt,p.acc,'Savings',g.name,td(),{gid:g.id});g.saved+=p.amt;g.pd=g.pd.filter(x=>x.id!=pi);save()}
V.ov=()=>{const s=sm(),hs=hist(30),ch=hs[29]-hs[0],AC2={Bank:'blue','Mobile Money':'amber',Cash:'green'},a=S.acc.map(x=>[x.id,Math.max(x.b,0),AC2[x.id]||'accent']),ym=td().slice(0,7),m=mtot(ym),mi=m.t.filter(t=>t.type=='income');
 return C('blue','',H('Total available','blue')+BG('text','UGX '+F(s.av),30)+`<small class="${ch>=0?'g':'r'}">${ch>=0?'▲':'▼'} UGX ${sh(Math.abs(ch))} in the last 30 days</small>`+ln(hs,'blue'))
 +C('amber','',H('My accounts','amber')+`<div style="display:flex;gap:12px;align-items:center;margin-top:8px">${dn(a)}<div style="flex:1">${S.acc.map(x=>`<div onclick="setB('${x.id}')" style="cursor:pointer;margin:7px 0"><div class=top><small><span style="color:var(--${AC2[x.id]||'accent'})">●</span> ${x.id}</small><b class="${x.b<0?'r':''}">${F(x.b)}</b></div></div>`).join('')}</div></div><small>Tap an account to set its balance</small>`)
 +`<button class=p style="width:100%;margin-bottom:10px;padding:13px" onclick=xfer()>⇄ Transfer money</button>`
 +riCard()+C('teal','tb',H('Expected income (not yet available)','teal')+(S.ex.map(x=>`<div class=row2><div><b>${E(x.project||x.client||x.src)}</b><small>${E(x.client)} · ${x.dt||'no date'}</small></div><div class=rt><b class=g>${F(x.amt)}</b><br><button class="s p" onclick="recv(${x.id})">Received</button> <button class=s onclick="UD('Expected income removed',()=>{S.ex=S.ex.filter(e=>e.id!=${x.id})})">✕</button></div></div>`).join('')||'<small>Nothing expected. Add unpaid gigs here so they don\'t inflate your balance.</small>')+'<div style="margin-top:10px"><button class="s p" onclick=addX()>+ Expected income</button></div>')
 +C('green','gb',H('This month','green')+bars([m.i,m.e,m.s],'green',['Income','Spent','Saved'])+mi.map(t=>`<div class=top style="margin-top:6px"><small>${t.date.slice(5)} ${E(t.desc||t.cat)}</small><b class=g>+${F(t.amt)}</b></div>`).join('')||'')
 +C('pu','',H('Recent activity','pu')+(S.tx.slice(0,5).map(t=>`<div class=top style="margin-top:6px"><small>${E(t.desc||t.cat||t.type)}</small><b class="${t.type=='income'?'g':'r'}">${t.type=='income'?'+':'−'}${F(t.amt)}</b></div>`).join('')||'<br><small>No transactions yet.</small>'))};
V.ins=()=>{const ym=ym0(im),[Y,M]=ym.split('-').map(Number),n=new Date(Y,M,0).getDate(),cur=im==0,dn_=cur?new Date().getDate():n,m=mtot(ym),pm=mtot(ym0(im-1)),ex=m.t.filter(x=>x.type=='expense'),cs=gp(ex,x=>x.cat||'Others'),inc=gp(m.t.filter(x=>x.type=='income'),x=>x.cat||'Other'),day=Array(n).fill(0),wd=Array(7).fill(0),s=sm(),bn=Object.entries(bdOf(ym)),cat=Object.fromEntries(cs),ex2=ex.filter(x=>!x.oo),cs2=gp(ex2,x=>x.cat||'Others'),avg2=ex2.reduce((a,x)=>a+x.amt,0)/dn_;
 ex.forEach(x=>{day[+x.date.slice(8)-1]+=x.amt;wd[(new Date(x.date+'T00:00').getDay()+6)%7]+=x.amt});
 const avg=m.e/dn_,pk=m.e?day.indexOf(Math.max(...day)):-1,WN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],wm=wd.indexOf(Math.max(...wd)),od=S.cm.filter(c=>c.st=='pending'&&cst(c)=='od'),
 ms=[...Array(6)].map((_,k)=>[ym0(k-5-(-im)).slice(5),mtot(ym0(k-5+im))]),mm=Math.max(1,...ms.flatMap(([,x])=>[x.i,x.e])),
 msg=cur?[...(od.length?[[`${od.length} bill${od.length>1?'s':''} overdue (UGX ${F(od.reduce((a,c)=>a+rem(c),0))})`,'r']]:[]),...(s.short?[[`Short by UGX ${F(s.short)} for this month's commitments`,'r']]:[]),...bn.filter(([k,l])=>(cat[k]||0)>=l*.8).map(([k,l])=>[(cat[k]||0)>=l?`Over your ${k} budget`:`Approaching your ${k} budget`,(cat[k]||0)>=l?'r':'a']),...(m.i&&m.e>m.i?[['You have spent more than you earned this month','a']]:m.i>m.e?[[`You are UGX ${F(m.i-m.e)} ahead this month`,'g']]:[]),...(s.pw?[[`UGX ${F(s.pw)} still to collect from clients`,'g']]:[])]:[],
 fe=[];S.cm.filter(c=>c.st=='pending'&&c.due&&dd(c.due)<=30).forEach(c=>fe.push([c.due<td()?td():c.due,c.title,-rem(c)]));S.ex.filter(x=>x.dt&&dd(x.dt)<=30).forEach(x=>fe.push([x.dt<td()?td():x.dt,(x.project||x.client)+' (expected)',x.amt]));S.pr.filter(p=>p.dl&&p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)&&dd(p.dl)<=30).forEach(p=>fe.push([p.dl<td()?td():p.dl,p.title+' (client)',p.amt-paid(p)]));
 riOcc(30).forEach(o=>fe.push([o.date<td()?td():o.date,o.title+' (monthly)',o.amt]));fe.sort((a,b)=>a[0]<b[0]?-1:1);let r=s.av,lo=r;const pd=d=>new Date(d+'T00:00').toLocaleDateString('en',{day:'numeric',month:'short'}),fc=fe.map(([d,l,v])=>{r+=v;lo=Math.min(lo,r);return`<div class=top style="padding:7px 0;border-bottom:1px solid var(--line)"><small>${pd(d)}  ${E(l)}</small><span><span class="${v<0?'r':'g'}">${v>0?'+':'−'}${sh(Math.abs(v))}</span>  <b class="${r<0?'r':''}">${sh(r)}</b></span></div>`}).join(''),
 cl={};S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled').forEach(p=>{const c=cl[p.client]||(cl[p.client]=[0,0]);c[0]+=p.amt;c[1]+=paid(p)});const cle=Object.entries(cl).sort((a,b)=>b[1][0]-a[1][0]).slice(0,6),tb=cle.reduce((a,[,c])=>a+c[0],0),tp=cle.reduce((a,[,c])=>a+c[1],0),
 sc={};S.pr.forEach(p=>sc[p.st]=(sc[p.st]||0)+1);
 return`<div class=top><button class=s onclick="im--;render()">‹</button><h1 style="margin:0">Insights · ${new Date(Y,M-1,1).toLocaleString('en',{month:'long',year:'numeric'})}</h1><button class=s onclick="im=Math.min(im+1,0);render()">›</button></div><div style="height:10px"></div>
 <div class="ig igi">${igc('g','Income',m.i,pm.i,1)}${igc('r','Spent',m.e,pm.e,0)}${igc('n','Saved',m.s,pm.s,1)}</div>`
 +(msg.length?C('accent','',H('Heads up','accent')+msg.map(([t,k])=>`<div class="${k}" style="margin-top:6px"><b>${E(t)}</b></div>`).join('')):'')
 +C('teal','tb',H('Key figures','teal')+'<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:10px">'+[['Savings rate',m.i?Math.round(m.s/m.i*100)+'%':'-'],['Average spend per day','UGX '+sh(avg2)],['Cash runway',avg2?Math.floor(s.av/avg2)+' days':'-'],cur?['Projected month spend','UGX '+sh(avg2*n)]:['Transactions',m.t.length],['Biggest category',cs2[0]?cs2[0][0]:'-'],['Net this month',(m.i>=m.e?'+':'−')+'UGX '+sh(Math.abs(m.i-m.e)),m.i<m.e?'r':''],['No-spend days',day.slice(0,dn_).filter(v=>!v).length+' of '+dn_],['Biggest expense',ex2.length?'UGX '+sh(Math.max(...ex2.map(x=>x.amt))):'-']].map(([a,b,h])=>`<div style="background:color-mix(in srgb,var(--text) 5%,transparent);border-radius:12px;padding:10px 12px"><small>${a}</small><b class="${h||''}" style="display:block;font-size:16px;margin-top:2px">${b}</b></div>`).join('')+'</div>')
 +budgetCard(bn,cat)
 +C('pu','pb',H('Where your money goes','pu')+dc(cs.slice(0,6).map(([k,v],i)=>[k,v,PAL[i],ym])))
 +C('blue','',H('Daily spending','blue')+bars(day,'blue',null,pk)+`<small>Average UGX ${sh(avg)}/day${pk>=0?` · peak: day ${pk+1} (UGX ${sh(day[pk])})`:''}</small>`)
 +C('amber','',H('Spending by weekday','amber')+bars(wd,'amber',WN,m.e?wm:-1)+(m.e?`<small>You spend most on <b>${WN[wm]}s</b></small>`:''))
 +C('green','gb',H('Where your income comes from','green')+dc(inc.map(([k,v],i)=>[k,v,PAL[(i+5)%6]])))
 +C('red','rb',H('Top expenses','red')+(ex.slice().sort((a,b)=>b.amt-a.amt).slice(0,5).map(t=>`<div class=top style="margin-top:6px"><small>${t.date.slice(5)} ${E(t.desc||t.cat)}</small><b class=r>−${F(t.amt)}</b></div>`).join('')||'<br><small>No spending recorded.</small>'))
 +ivxCard()
 +C('teal','',H('Balance, last 30 days','teal')+balChart())
 +C('pu','',H('Work: billed vs collected','pu')+(cle.map(([k,[b,p]])=>`<div style="margin-top:10px"><div class=top><b>${E(k)}</b><small>${sh(p)} / ${sh(b)}</small></div><div class=bar><i style="width:${b?p/b*100:0}%"></i></div></div>`).join('')||'<br><small>Add projects to compare clients.</small>')+(tb?`<small>Collection rate <b>${Math.round(tp/tb*100)}%</b></small>`:''))
 +C('accent','',H('Projects by status','accent')+dc(Object.entries(sc).map(([k,v])=>[k,v,SC[k]||'accent'])))
 +fcCard(fe,s.av)};
function addG(){ask('New savings goal',[{k:'name',l:'Goal (e.g. New Camera)'},{k:'t',l:'Target amount',m:1},{k:'mo',l:'Monthly target (optional)',m:1},{k:'by',l:'Target date (optional)',t:'date'}],f=>{const t=pa(f.t);if(!f.name||!t)return'Enter a name and target';S.gl.push({id:id(),name:f.name,target:t,saved:0,mo:pa(f.mo),by:f.by||''});save()})}
function saveG(i){const g=S.gl.find(x=>x.id==i);ask('Save toward '+E(g.name),[{k:'amt',l:'Amount',m:1},{k:'acc',l:'From',o:AN(),v:'Mobile Money'},{k:'st',l:'Did you save it?',o:['Yes, saved','Not yet (pending)']}],f=>{const a=pa(f.amt);if(!a)return'Enter a valid amount';if(f.st[0]=='N'){(g.pd=g.pd||[]).push({id:id(),amt:a,acc:f.acc,date:td()});save();return}if(acc(f.acc).b<a)return`${f.acc} only has UGX ${F(acc(f.acc).b)}`;addTx('saving',a,f.acc,'Savings',g.name,td(),{gid:g.id});g.saved+=a;save()})}
function delG(i){UD('Goal deleted',()=>{S.gl=S.gl.filter(x=>x.id!=i)})}
function setB(n){ask('Set '+n+' balance',[{k:'b',l:'Current balance',v:acc(n).b,m:1}],f=>{const v=pa(f.b);if(isNaN(v)||f.b==='')return'Enter a number';adjB(n,v);save()})}
function imp(i){const r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!confirm('Replace all current data with this backup?'))return;
 if(d.accounts){const nm={};d.accounts.forEach(a=>nm[a.id]=a.name);const cn={};(d.clients||[]).forEach(c=>cn[c.id]=c.name);
  d={n:100000,acc:d.accounts.map(a=>({id:a.name,b:a.balance})),tx:d.transactions.map(t=>({id:t.id,type:t.type,amt:t.amount,acc:nm[t.account_id],to:nm[t.transfer_to],cat:t.category||t.source,desc:t.description,date:t.date,cid:t.commitment_id,gid:t.goal_id})).sort((a,b)=>b.date<a.date?-1:1),
  cm:d.commitments.map(c=>({id:c.id,title:c.title,kind:c.kind,amt:c.amount,paid:c.paid_amount,due:c.due_date,acc:nm[c.account_id]||'Cash',rec:c.recurring,st:c.status})),
  pr:(d.projects||[]).map(p=>({id:p.id,title:p.title,client:cn[p.client_id]||'No client',amt:p.amount||0,dl:p.deadline,st:p.status,pg:p.progress||0,pri:p.priority,src:p.source,wt:p.work_type,s0:p.start_date,est:p.est_days,tk:(d.tasks||[]).filter(t=>t.project_id==p.id).map(t=>({id:t.id,t:t.title,d:!!t.done})),pay:(d.payments||[]).filter(x=>x.project_id==p.id).map(x=>({id:x.id,amt:x.amount,date:x.paid_on}))})),ex:(d.expected_income||[]).filter(e=>e.status=='awaiting').map(e=>({id:e.id,client:e.client,project:e.project,amt:e.amount,dt:e.expected_date,src:e.source,acc:nm[e.account_id]})),bd:Object.fromEntries((d.budgets||[]).map(b=>[b.category,b.limit_amount])),gl:(d.goals||[]).map(g=>({id:g.id,name:g.name,target:g.target,saved:g.saved,mo:g.monthly_target})),set:S.set,bk:null}}
 if(!d.acc)throw 0;S=d;mig();save()}catch{alert('That file is not a KiraVault backup')}};r.readAsText(i.files[0])}
function go(t){tab=t;render();scrollTo(0,0)}
/* ===== v6 additions ===== */
const LK='kiravault.web.lock',FK='kiravault.web.fail',INCS=['Salary','Freelance','Allowance','Per Diem','Business','Gift','Refund','Other'],
 SRC={salary:'Salary',freelance:'Freelance',client:'Freelance',gig:'Freelance',business:'Business',gift:'Gift',allowance:'Allowance',refund:'Refund',diem:'Per Diem'},
 STOPRE=/^(spent|spend|paid|pay|bought|buy|purchased|gave|received|receive|got|earned|deposit|deposited|on|for|from|via|using|with|by|to|the|a|an|my|in|at|into|of|me|i|ugx|shs|today|yesterday)$/,
 dim=(y,m)=>new Date(y,m+1,0).getDate(),
 fm=d=>new Date(d+'T00:00').toLocaleDateString('en',{day:'numeric',month:'short'});

/* ---------- Undo (snapshot based, like the Android app) ---------- */
let tmr;
function hideT(){clearTimeout(tmr);const t=$('#toast');if(t)t.hidden=true}
function showT(msg,undo){const t=$('#toast');t.innerHTML='';const s=document.createElement('span');s.textContent=msg;const b=document.createElement('button');b.textContent='Undo';b.className='p s';b.onclick=()=>{hideT();undo()};t.append(s,b);t.hidden=false;tmr=setTimeout(hideT,8000)}
function UD(msg,fn){const snap=JSON.stringify(S),set0=JSON.stringify(S.set);fn();const setCh=JSON.stringify(S.set)!=set0;save();showT(msg,()=>{const set=S.set;S=JSON.parse(snap);if(!setCh)S.set=set;mig();save()})}
/* v57: undo restores settings too when the undone action changed them (categories, payment methods); otherwise settings changed meanwhile are kept */

/* ---------- Backup reminder + persistent storage ---------- */
let pst=null;
const bkAge=()=>S.bk?-dd(S.bk):null,
 bkTxt=()=>{const a=bkAge();return a===null?'never':a<=0?'today':a==1?'yesterday':a+' days ago'},
 hasData=()=>S.tx.length||S.cm.length||S.pr.length||S.gl.length;
async function persist(ask){try{if(navigator.storage&&navigator.storage.persisted){pst=await navigator.storage.persisted();if(!pst&&ask&&navigator.storage.persist)pst=await navigator.storage.persist()}}catch(e){}if(tab=='more')render()}
function bkBanner(){const a=bkAge();
 if(bkDue())return C('amber','ab',H('Back up your data','amber')+`<b style="display:block;font-size:16px;margin:4px 0">${bkWhy()}</b><small>Everything lives in this browser. Clearing site data or losing this phone erases it.</small><div class=row style="justify-content:flex-start"><button class=p onclick=bakNow()>Back up now</button></div>`);
 return C('green','gb',H('Backup','green')+`<b style="display:block;font-size:16px;margin-top:4px">Last backup ${bkTxt()}</b>`)}
async function bak(force){const name=`kiravault-${td()}.json`,text=JSON.stringify({...S,bk:td()}),f=new File([text],name,{type:'application/json'});
 try{if(!force&&navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'KiraVault backup'});else dl(name,text,'application/json')}
 catch(e){if(e&&e.name=='AbortError')return;dl(name,text,'application/json')}
 S.bk=td();S.bki=S.n;save()}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const pstTxt=()=>pst===true?'<small class=g><b>✓ Protected.</b> This browser has marked KiraVault data as persistent, so it will not be cleared automatically when the phone runs low on space.</small>':pst===false?'<small class=a><b>Not protected yet.</b> The browser may clear this data when space runs low. Add KiraVault to your home screen, then ask again.</small><div class=row style="justify-content:flex-start"><button class=s onclick="persist(1)">Ask browser to protect my data</button></div>':'<small>This browser cannot mark storage as persistent. Keep regular backups.</small>';

/* ---------- Needs attention extras ---------- */
const avgDaily=(d=60)=>{const f=addD(td(),-d),L=S.tx.filter(t=>t.type=='expense'&&!t.oo&&t.date>=f&&t.date<=td());const first=S.tx.length?S.tx.reduce((m,t)=>t.date<m?t.date:m,td()):td(),span=Math.max(7,Math.min(d,Math.round((new Date(td())-new Date(first))/864e5)+1));return L.reduce((a,t)=>a+t.amt,0)/span};
function smartAt(o){const t=td(),s=sm(),ym=ym0(0),n=+t.slice(8),dl=dim(+t.slice(0,4),+t.slice(5,7)-1)-n+1,m=mtot(ym),B=bdOf(ym),CV=['Rent','Bills','Internet'];
 const sp=Object.fromEntries(gp(m.t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),pcn=n/dim(+t.slice(0,4),+t.slice(5,7)-1);
 Object.entries(B).filter(([k])=>!CV.includes(k)).forEach(([k,l])=>{const u=sp[k]||0;if(!l)return;
  if(u>=l)o.push([`${k} is over budget by UGX ${sh(u-l)}. Hold off or move budget from another category.`,'r','pmGo()']);
  else if(u/l>=.85)o.push([`${k} budget is ${Math.round(u/l*100)}% used with ${dl} day${dl>1?'s':''} left.`,'a','pmGo()']);
  else if(pcn>.15&&u/l>pcn+.25)o.push([`${k} is running ahead of pace: ${Math.round(u/l*100)}% used, ${Math.round(pcn*100)}% of the month gone.`,'a','pmGo()'])});
 const ad=avgDaily(45);if(s.safe>0&&ad>0){const run=Math.floor(s.safe/ad);if(run<=Math.min(7,dl-1))o.push([`At your usual spending of UGX ${sh(ad)} a day, safe-to-spend runs out in about ${run} day${run==1?'':'s'}.`,run<=2?'r':'a',"mv='b';go('money')"])}
 const lim=addD(t,7),due7=S.cm.filter(c=>c.st=='pending'&&c.due&&c.due>=t&&c.due<=lim).reduce((a,c)=>a+rem(c),0);
 if(due7>s.av&&due7>0)o.push([`Bills due in the next 7 days (UGX ${sh(due7)}) are more than the UGX ${sh(s.av)} you have. Plan how to cover them.`,'r',"mv='b';go('money')"]);
 const y=addD(t,-1),big=S.tx.filter(x=>x.type=='expense'&&!x.oo&&(x.date==t||x.date==y));
 big.forEach(x=>{const hist=S.tx.filter(h=>h.type=='expense'&&h.cat==x.cat&&h.id!=x.id&&h.date<y).map(h=>h.amt).sort((a,b)=>a-b);if(hist.length>=4){const med=hist[Math.floor(hist.length/2)];if(x.amt>=med*3&&x.amt>=50000)o.push([`${x.desc||x.cat}: UGX ${sh(x.amt)} is about ${Math.round(x.amt/med)}x your usual ${x.cat} spend. Mark it one-off if it was a one-time cost.`,'a',`txMenu(${x.id})`])}});
 S.pr.filter(p=>!DONE.includes(p.st)&&p.dl&&dd(p.dl)>=0&&dd(p.dl)<=3&&p.pg<50).forEach(p=>o.push([`${p.title} is due in ${dd(p.dl)} day${dd(p.dl)==1?'':'s'} but only ${p.pg}% done.`,'r',`pj=${p.id};go('work')`]));
 S.pr.filter(p=>p.src!='Job'&&p.st=='Completed'&&p.amt>paid(p)).forEach(p=>{const last=(p.pay||[]).length?p.pay[p.pay.length-1].date:(p.dl||t),age=-dd(last);if(age>=14)o.push([`${p.client||'A client'} still owes UGX ${sh(p.amt-paid(p))} for ${p.title}, finished ${age} days ago. Send a reminder.`,'a',`remind(${p.id})`])});
 S.gl.forEach(g=>{if(g.mo&&n>=20){const d=m.t.filter(x=>x.gid==g.id).reduce((a,x)=>a+x.amt,0);if(d<g.mo)o.push([`${g.name}: UGX ${sh(g.mo-d)} short of this month's target with ${dl} day${dl>1?'s':''} left.`,'a',"mv='s';go('money')"])}});
 if(n>=12&&!m.i&&!S.ri.some(r=>r.on!==false))o.push(['No income recorded this month yet. Log what you have received so Safe to spend stays accurate.','a',"txForm({type:'income'})"])}
function extraAt(){const o=[],a=bkAge();
 riOcc(0).forEach(x=>o.push([`${x.title} (${sh(x.amt)}) ${x.date<td()?'was expected '+fm(x.date):'is expected today'}: tap when received`,'g',`riRecv(${x.r.id},'${x.ym}')`]));
 S.ex.filter(x=>x.dt&&x.dt<=td()).forEach(x=>o.push([`${x.project||x.client||'Expected income'} ${x.dt<td()?'was expected '+fm(x.dt):'is expected today'}: tap when received`,'g',`recv(${x.id})`]));
 try{smartAt(o)}catch(e){}
 if(hasData()&&(a===null||a>=7))o.push([a===null?'You have never backed up your data':`Last backup ${a} days ago, back up now`,'a',"go('more')"]);
 return o}

/* ---------- Edit / delete transactions ---------- */
function txMenu(i){const t=S.tx.find(x=>x.id==i);if(!t)return;
 /* v57: action sheet with a clear header, described actions, and Delete set apart */
 const inc=t.type=='income',tf=t.type=='transfer',sv=t.type=='saving',ex=t.type=='expense',fe=S.tx.find(x=>x.fo==t.id),
  nm=tf&&(!t.desc||t.desc==t.cat||/^(transfer|cash withdrawal)$/i.test(t.desc))?`${t.acc} → ${t.to}`:(t.desc||t.cat||t.type),
  dt=new Date(t.date+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
 sheet({ic:inc?ic('in'):tf?ic('transfer'):sv?ic('target'):(CATI[t.cat]||ic('tag')),col:inc?'green':tf?'blue':sv?'teal':'red',title:nm,
  amt:`${inc?'+':tf?'':'−'}UGX ${F(t.amt)}`,sub:[dt,tf?`${t.acc} → ${t.to}`:t.acc,t.cat&&!tf?t.cat:'',fe?'fee '+F(fe.amt):'',t.oo?'one-off':''].filter(Boolean).join(' · '),
  items:[[ic('edit'),'Edit','Amount, category, date or note',`editTx(${i})`],
   ex?[t.oo?ic('repeat'):ic('star'),t.oo?'Count as everyday spending':'Mark as one-off',t.oo?'Include it in averages and weekly comparisons again':'Keep it out of averages and weekly comparisons',`ooTog(${i})`]:null,
   ex?[ic('clip'),t.rc?'Receipt attached':'Add a receipt',t.rc?'View or replace the photo':'Keep a photo of the receipt',`rcOpen(${i})`]:null,
   ex&&!t.cid&&!t.fo?[ic('repeat'),'Make recurring','Turn it into a monthly bill with reminders',`recForm(${i})`]:null].filter(Boolean),
  danger:[ic('trash'),'Delete transaction',`UD('Transaction deleted',()=>{const x=S.tx.find(x=>x.id==${i});if(x)delTx(x)})`]})}
/* v57: shared action sheet used by menus: {ic, col, title, amt, sub, items:[[icon,label,description,js]], danger:[icon,label,js]} */
function sheet(o){const d=$('#dlg'),row=([ic,l,sb,js],dg)=>`<button type=button class=shr onclick="dlg.close();${js}"${dg?' style="color:var(--red)"':''}><span class=shi${dg?' style="--c:var(--red)"':''}>${ic}</span><span class=sht><b>${l}</b>${sb?`<small>${sb}</small>`:''}</span>${dg?'':'<em>›</em>'}</button>`;
 d.innerHTML=`<div class=shh>${o.ic?`<span class=shbig style="--c:var(--${o.col||'accent'})">${o.ic}</span>`:''}<div style="min-width:0;flex:1"><b class=shtitle>${E(o.title)}</b>${o.sub?`<small style="display:block">${E(o.sub)}</small>`:''}</div>${o.amt?`<b class=shamt style="color:var(--${o.col=='green'?'green':o.col=='red'?'red':'text'})">${o.amt}</b>`:''}</div>
 <div class=shl>${o.items.map(x=>row(x)).join('')}</div>${o.danger?`<div class=shl style="margin-top:10px">${row([o.danger[0],o.danger[1],'',o.danger[2]],1)}</div>`:''}<button type=button class=shc onclick=dlg.close()>Cancel</button>`;
 d.showModal()}
function editTx(i){const t=S.tx.find(x=>x.id==i);if(!t)return;
 const tr=t.type=='transfer',lk=!!(t.cid||t.gid||t.pid),free=!tr&&!lk&&(t.type=='expense'||t.type=='income'),ft=S.tx.find(x=>x.fo==t.id),hf=!t.fo&&!tr&&(t.type=='expense'||free),co=catOpts(t.type);
 if(t.cat&&!co.includes(t.cat))co.unshift(t.cat);
 ask('Edit transaction',[...(free?[{k:'type',l:'Type',o:['expense','income'],v:t.type}]:[]),{k:'amt',l:AML(),v:t.amt,m:1},...(hf?[{k:'fee',l:'Charge (optional)',m:1,v:ft?ft.amt:''}]:[]),...(tr?[]:[{k:'acc',l:'Account',o:AN(),v:t.acc}]),...(tr||t.type=='saving'?[]:[{k:'cat',l:catLbl(t.type),o:co,v:t.cat}]),{k:'desc',l:'Note',v:t.desc},{k:'date',l:'Date',t:'date',v:t.date},...(t.type=='expense'||free?[{k:'oo',l:'One-off? (kept out of averages)',o:['No','Yes'],v:t.oo?'Yes':'No'}]:[])],f=>{
  const a=pa(f.amt);if(!a)return'Enter a valid amount';
  const nt=free?f.type:t.type,na=tr?t.acc:f.acc,ef=(y,m)=>y=='income'?m:-m,B={};
  S.acc.forEach(x=>B[x.id]=x.b);B[t.acc]-=ef(t.type,t.amt);if(tr)B[t.to]-=t.amt;if(ft)B[ft.acc]+=ft.amt;
  const av=B[na];B[na]+=ef(nt,a);if(tr)B[t.to]+=a;const nf=hf&&nt=='expense'&&feeOk(na)?(pa(f.fee)||0):0;B[na]-=nf;
  if(nt!='income'&&B[na]<0&&B[na]<acc(na).b)return`${na} only has UGX ${F(Math.max(av,0))}`;
  if(t.cid){const c=S.cm.find(x=>x.id==t.cid);if(c&&c.paid-t.amt+a>c.amt+.5)return`This bill is only UGX ${F(c.amt-c.paid+t.amt)}`}
  S.acc.forEach(x=>x.b=B[x.id]);const df=a-t.amt;
  if(t.cid){const c=S.cm.find(x=>x.id==t.cid);if(c){c.paid=Math.max(c.paid+df,0);c.st=c.paid>=c.amt-.5?'paid':'pending'}}
  if(t.gid){const g=g_(t.gid);if(g)g.saved=Math.max(g.saved+df,0)}
  if(t.pid){const p=p_(t.pid),y=p&&p.pay.find(x=>x.id==t.pp);if(y)y.amt=a}
  Object.assign(t,{type:nt,amt:a,acc:na,desc:f.desc,date:f.date||t.date});if(ft)S.tx=S.tx.filter(x=>x!==ft);if(nf)S.tx.unshift({id:id(),type:'expense',amt:nf,acc:t.acc,cat:'Charges',desc:feeLbl(t.acc),date:t.date,fo:t.id});
  if(!tr&&t.type!='saving'&&f.cat)t.cat=f.cat;
  if(f.oo!==undefined){if(f.oo=='Yes'&&t.type=='expense')t.oo=1;else delete t.oo}learn(f.desc,t.cat,t.type);save()});feeWire()}

/* ---------- Smarter quick add: remember corrections ---------- */
const norm=s=>(String(s||'').toLowerCase().match(/[a-z']+/g)||[]).filter(w=>!STOPRE.test(w));
function gs(D,inc){const ok=c=>c&&(inc?INCS.includes(c):CATS.includes(c)),ph=D.join(' ');let c=S.cr[ph];if(ok(c))return c;c=D.map(w=>S.cr[w]).find(ok);if(c)return c;
 return inc?(D.map(w=>SRC[w]).find(Boolean)||'Other'):(D.map(w=>Object.keys(CW).find(k=>CW[k].split(' ').includes(w))).find(Boolean)||'Others')}
function learn(desc,cat,type){if(type!='expense'&&type!='income')return;const D=norm(desc);if(!D.length||!cat)return;
 /* v57: the whole phrase is learned at once; a single word only after it gets the same category twice,
    and never for month names or generic words like "pro" or "rest" */
 const ph=D.join(' '),oth=cat=='Others'||cat=='Other';if(oth)delete S.cr[ph];else S.cr[ph]=cat;
 if(D.length<=2){S.crc=S.crc||{};D.filter(w=>w.length>3&&!lrisk(w)).forEach(w=>{
  if(oth){delete S.cr[w];delete S.crc[w];return}
  const c=S.crc[w];if(c&&c[0]==cat)c[1]++;else{S.crc[w]=[cat,1];if(S.cr[w]&&S.cr[w]!=cat)delete S.cr[w]}
  if(S.crc[w][1]>=2)S.cr[w]=cat})}
 [S.cr,S.crc||{}].forEach(o=>{const ks=Object.keys(o);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete o[k])})}
function forgetR(k){UD('Forgot "'+k+'"',()=>{delete S.cr[k]})}
function memCard(){const e=Object.entries(S.cr);return`<h3>Quick add memory</h3><div class=card><small>${e.length?'KiraVault remembers the category you pick, so the same words land there next time.':'When you pick a category after a quick add, KiraVault remembers it (for example rolex → Food).'}</small>${e.slice(mqAll?-300:-3).reverse().map(([k,v])=>`<div class=top style="margin-top:6px"><small>${E(k)} → <b>${E(v)}</b></small><button class=s data-k="${E(k)}" onclick="forgetR(this.dataset.k)">✕</button></div>`).join('')}${e.length?`<div class=row style="justify-content:flex-start"><button class=s onclick="UD('Quick add memory cleared',()=>{S.cr={}})">Forget all (${e.length})</button>${e.length>3?`<button class=s onclick="mqAll=!mqAll;render()">${mqAll?'Show less':'See all ('+e.length+')'}</button>`:''}</div>`:''}</div>`}

/* ---------- Recurring income ---------- */
function riDate(r,ym){const[y,m]=ym.split('-').map(Number);return`${ym}-${String(Math.min(r.day,dim(y,m-1))).padStart(2,'0')}`}
function riOcc(days){const lim=addD(td(),days),o=[];
 S.ri.filter(r=>r.on!==false).forEach(r=>[0,1].forEach(k=>{const ym=ym0(k),d=riDate(r,ym);
  if(d<=lim&&!(r.skip||[]).includes(ym)&&!S.tx.some(t=>t.ri==r.id&&t.rm==ym))o.push({r,ym,date:d,amt:r.amt,title:r.title+(r.from?' · '+r.from:'')})}));return o}
function riForm(i){const r=i?S.ri.find(x=>x.id==i):{};
 ask(i?'Edit monthly income':'New monthly income',[{k:'title',l:'Name (e.g. Salary)',v:r.title},{k:'from',l:'From (client or employer)',v:r.from},{k:'amt',l:'Amount each month',m:1,v:r.amt},{k:'day',l:'Day of month it arrives (1 to 31)',t:'number',v:r.day||25},{k:'src',l:'Type',o:INCS,v:r.src||'Salary'},{k:'acc',l:'Arrives in',o:AN(),v:r.acc||'Bank'},{k:'on',l:'Active',o:['Yes','No'],v:r.on===false?'No':'Yes'}],f=>{
  const a=pa(f.amt),d=Math.round(+f.day);if(!f.title)return'Give it a name';if(!a)return'Enter a valid amount';if(!(d>=1&&d<=31))return'Day must be between 1 and 31';
  const q={title:f.title,from:f.from||'',amt:a,day:d,src:f.src,acc:f.acc,on:f.on=='Yes'};
  if(i)Object.assign(r,q);else{const n=id();S.ri.push({id:n,skip:+td().slice(8)>d?[ym0(0)]:[],...q})}save()})}
function riMenu(i){const r=S.ri.find(x=>x.id==i);if(!r)return;const d=$('#dlg');
 d.innerHTML=`<h3>${E(r.title)}</h3><small>UGX ${F(r.amt)} on day ${r.day} of each month · ${r.on===false?'paused':'active'}</small><div class=row style="justify-content:flex-start;flex-wrap:wrap"><button class=p onclick="dlg.close();riForm(${i})">Edit</button><button onclick="dlg.close();riSkip(${i})">Skip this month</button><button onclick="dlg.close();UD('Monthly income deleted',()=>{S.ri=S.ri.filter(x=>x.id!=${i})})">Delete</button><button onclick=dlg.close()>Close</button></div>`;d.showModal()}
function riSkip(i){const r=S.ri.find(x=>x.id==i);if(r){r.skip=[...(r.skip||[]),ym0(0)];save()}}
function riRecv(i,ym){const r=S.ri.find(x=>x.id==i);if(!r)return;
 ask('Received: '+r.title,[{k:'amt',l:'Amount',m:1,v:r.amt},{k:'acc',l:'Received into',o:AN(),v:acc(r.acc)?r.acc:'Bank'},{k:'date',l:'Date',t:'date',v:td()}],f=>{
  const a=pa(f.amt);if(!a)return'Enter a valid amount';if(!dupOk(a,f.acc,f.date))return DUPMSG;addTx('income',a,f.acc,r.src,r.title,f.date,{ri:r.id,rm:ym});save()})}
function riCard(){if(!S.ri.length)return'';const o=riOcc(35).sort((a,b)=>a.date<b.date?-1:1);
 return C('teal','tb',H('Recurring income','teal')+(o.map(x=>`<div class=row2><div><b>${E(x.title)}</b><small>${x.date<td()?'was due ':'expected '}${fm(x.date)}</small></div><div class=rt><b class=g>${F(x.amt)}</b><br><button class="s p" onclick="riRecv(${x.r.id},'${x.ym}')">Received</button></div></div>`).join('')||'<br><small>Nothing due in the next few weeks.</small>')+`<div style="margin-top:8px"><button class=s onclick="mv='p';render()">Manage in Plan Month</button></div>`)}

/* ---------- Plan Month ---------- */
let pmo=0,pmAll=0;
function cmMonth(ym,cur){const[Y,M]=ym.split('-').map(Number),f=ym+'-01',l=ym+'-'+String(dim(Y,M-1)).padStart(2,'0'),o=[];
 S.cm.forEach(c=>{if(!c.due)return;
  if(c.st=='paid'){if(c.due>=f&&c.due<=l)o.push({c,due:c.due,amt:c.amt,left:0,paid:1});return}
  if(c.due>=f&&c.due<=l)o.push({c,due:c.due,amt:c.amt,left:rem(c)});
  else if(cur&&c.due<f)o.push({c,due:c.due,amt:c.amt,left:rem(c),late:1});
  if(c.rec=='Monthly'&&c.due<=l){let k=1,d=addM(c.due,k);while(d<f&&k<240)d=addM(c.due,++k);if(d>=f&&d<=l&&d!=c.due)o.push({c,due:d,amt:c.amt,left:c.amt,proj:1})}
  if(c.rec=='Weekly'){let d=addD(c.due,7);while(d<f)d=addD(d,7);for(;d<=l;d=addD(d,7))o.push({c,due:d,amt:c.amt,left:c.amt,proj:1})}});
 return o.sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0)}


/* v42: every month has its own budget. A month without one shows the closest earlier budget until you edit it. */
/* v44: a month with no budget gets its OWN copy the first time it is used (this month, next month, or any past month after the first budget). Later edits to another month never change it. Months further ahead only preview the nearest earlier budget until you edit them. */
function bdOf(ym){S.bm=S.bm||{};if(S.bm[ym])return S.bm[ym];const ks=Object.keys(S.bm).filter(k=>k<ym).sort(),src=ks.length?ks[ks.length-1]:null,base=src?S.bm[src]:(S.bd||{});
 if(ym<=ym0(1)&&Object.keys(base).length){S.bm[ym]={...base};(S.bmc=S.bmc||{})[ym]=src||'start';try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}return S.bm[ym]}
 return base}
function bdSet(ym,o){S.bm=S.bm||{};S.bm[ym]={...o};if(S.bmc)delete S.bmc[ym]}
const BY=()=>ym0(pmo),bdLab=ym=>new Date(ym+'-01T00:00').toLocaleString('en',{month:'long'});
let lmB={},lmR=null;
function lmCalc(){
 const CV=['Rent','Bills','Internet'],ms=[ym0(pmo-1),ym0(pmo-2),ym0(pmo-3)],
  by=ms.map(m=>{const o={};mtot(m).t.filter(x=>x.type=='expense'&&!x.oo).forEach(x=>{const k=x.cat||'Others',c=o[k]||(o[k]={a:0,n:0});c.a+=x.amt;c.n++});return o}),
  oo=mtot(ms[0]).t.filter(x=>x.type=='expense'&&x.oo).reduce((a,x)=>a+x.amt,0),
  rnd=v=>{const u=v<20000?1000:v<100000?5000:10000;return Math.ceil(v/u)*u},lines=[],skip=[];
 Object.keys(by[0]).forEach(k=>{
  if(CV.includes(k))return;
  const l=by[0][k],h=by.slice(1).map(o=>o[k]?o[k].a:0).filter(v=>v>0);
  if(!(h.length>=1||l.n>=3||k in bdOf(BY()))){skip.push([k,l.a]);return}
  const typ=h.length?h.reduce((a,v)=>a+v,0)/h.length:0,spike=typ>0&&l.a>typ*1.4;
  lines.push({k,v:rnd(spike?typ:l.a),last:l.a,note:spike?'last month was high, using your usual':''})});
 lines.sort((a,b)=>b.v-a.v);skip.sort((a,b)=>b[1]-a[1]);
 return{lines,skip,oo,lab:new Date(ms[0]+'-01T00:00').toLocaleString('en',{month:'long'})}}
function lmOpen(){lmR=lmCalc();lmB=Object.fromEntries(lmR.lines.map(l=>[l.k,l.v]));lmUI();if(!$('#dlg').open)$('#dlg').showModal()}
function lmUI(){const d=$('#dlg'),r=lmR,tot=Object.values(lmB).reduce((a,v)=>a+v,0);
 d.innerHTML=`<div class=kh><h3>Copy from ${E(r.lab)}</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><small class=kh2>Based on what you really spent. One-off spending, one-time categories and costs already in your bills are left out.</small>
 <div class=bgk><div class=top><small>This budget totals</small><b>UGX ${F(tot)}</b></div>${r.oo?`<div class=top><small>One-off spending left out</small><b>UGX ${F(r.oo)}</b></div>`:''}</div>
 <div class=bgl>${r.lines.map(l=>`<div class=bmr><div><b>${E(l.k)}</b><small>spent ${sh(l.last)}${l.note?' · '+l.note:''}</small></div><input inputmode=decimal value="${F(lmB[l.k]||0)}" data-k="${E(l.k)}" onchange="lmEd(this)" aria-label="${E(l.k)} budget"></div>`).join('')||'<small>Not enough regular spending last month to copy.</small>'}</div>
 ${r.skip.length?`<small style="display:block">Left out as one-time: ${r.skip.map(([k,v])=>E(k)+' '+sh(v)).join(', ')}</small>`:''}
 <small style="display:block;margin-top:6px">Applying updates these categories for this month only. Other months are not touched.</small>
 <div class=row style="margin-top:14px"><button type=button onclick="dlg.close()">Cancel</button><button type=button class=p ${r.lines.length?'':'disabled'} onclick="lmApply()">Apply</button></div>`}
function lmEd(el){lmB[el.dataset.k]=pa(el.value)||0;lmUI()}
function lmApply(){const ym=BY(),nb={...bdOf(ym)};Object.entries(lmB).forEach(([k,v])=>{if(v>0)nb[k]=v});
 const cc=[...new Set([...(S.set.cc||[]),...Object.keys(nb).filter(k=>!BASEC.includes(k))])];
 UD('Budget copied into '+bdLab(ym),()=>{bdSet(ym,nb);S.set.cc=cc});syncCats();dlg.close()}
function pmGo(m){mv='p';pmo=+m||0;go('money')}
function bdEdit(k){const ym=BY(),b=bdOf(ym);ask(k+' budget',[{k:'l',l:'Limit for '+bdLab(ym)+' (0 removes it)',m:1,v:b[k]||''}],f=>{const l=pa(f.l);UD('Budget updated for '+bdLab(ym),()=>{const nb={...bdOf(ym)};if(l)nb[k]=l;else delete nb[k];bdSet(ym,nb)})})}
function K45(x){return`<div class="card k45bc">${x}</div>`}
function pmBud(ym,cur,n){
 const BD=bdOf(ym),pc=cur?paceF():null,CV=['Rent','Bills','Internet'],sp=Object.fromEntries(gp(mtot(ym).t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),
  ks=Object.keys(BD).sort((a,b)=>(CV.includes(a)?1:0)-(CV.includes(b)?1:0)||(sp[b]||0)/BD[b]-(sp[a]||0)/BD[a]),
  ev=ks.filter(k=>!CV.includes(k)),tl=ev.reduce((a,k)=>a+BD[k],0),tu=ev.reduce((a,k)=>a+(sp[k]||0),0),
  dl=cur?Math.max(1,n-new Date().getDate()+1):0,left=Math.max(0,tl-tu),
  un=gp(mtot(ym).t.filter(x=>x.type=='expense'&&!x.oo&&!x.gd&&!x.fo&&x.cat!='Charges'&&x.cat!='Savings'),x=>x.cat||'Others').filter(([k,v])=>!(k in BD)&&v>0).sort((a,b)=>b[1]-a[1]).slice(0,3),
  hd=`<div class=k43h><div><b class=k43t>Budget</b><small style="display:block">${S.bmc&&S.bmc[ym]?(S.bmc[ym]=='start'?'Starting budget · only '+bdLab(ym)+' changes':'Copied from '+bdLab(S.bmc[ym])+' · only '+bdLab(ym)+' changes'):S.bm&&S.bm[ym]?'':'Preview only · edit to set '+bdLab(ym)}</small></div><div class=k43b><button class=s onclick=sbOpen()>✨ Smart</button><button class="s p" onclick=budMgr()>Manage</button></div></div>`,
  TB=ks.reduce((a,k)=>a+BD[k],0),TS=ks.reduce((a,k)=>a+(sp[k]||0),0),TL=TB-TS,TF=TB?TS/TB:0,
  fc=TF>=1?'red':TF>=.85?'amber':'green',
  tot=`<div class=k45s><div class=k45c><small>Total budget</small><b><span class=cu>UGX</span> ${sh(TB)}</b></div><div class=k45c><small>Spent</small><b style="color:var(--${fc})"><span class=cu>UGX</span> ${sh(TS)}</b></div><div class=k45c><small>${TL>=0?'Left':'Over by'}</small><b class="${TL>=0?'g':'r'}"><span class=cu>UGX</span> ${sh(Math.abs(TL))}</b></div></div><div class=k9ptp><div class=bar style="height:10px"><i class="${TF>1?'ovf':''}" style="width:${Math.min(TF,1)*100}%;background:var(--${fc})"></i>${cur?pcT(pc):''}</div><b>${Math.round(TF*100)}%</b></div>`;
 if(!ks.length)return K45(hd+'<br><small>No budgets yet. Copy last month\'s regular spending, tap Smart budget to build one from your income, or use Manage to set limits yourself. Watch how you are doing in Insights.</small>');
 return K45(hd+tot
  +(cur&&tl?`<small>${tu>=tl?'Everyday budgets are used up for this month.':'UGX '+sh(left)+' left, about <b>UGX '+sh(left/dl)+' a day</b> for the next '+dl+' day'+(dl>1?'s':'')+'.'}</small>`:'')
  +ks.slice(0,pmAll?ks.length:4).map(k=>{const l=BD[k],u=sp[k]||0,fr=u/l,c=pcC(fr,pc);return`<div class=k9bgr style="--c:var(--${c});cursor:pointer" data-c="${E(k)}" onclick="bdEdit(this.dataset.c)"><span class=k9txi>${CATI[k]||E(k[0].toUpperCase())}</span><div class=k9txm><div class=top><b>${E(k)}</b><span class=k9bgp>${Math.round(fr*100)}%</span></div><div class=bar style="margin:6px 0 3px"><i class="${fr>1?'ovf':''}" style="width:${Math.min(fr,1)*100}%;background:var(--${c})"></i>${pcT(pc)}</div><small>${CV.includes(k)?'In your bills · ':''}${fr>=1?(u>l?'Over by '+sh(u-l):'Fully used'):sh(l-u)+' left'}${pc!=null&&fr<1&&fr>pc+.15?' · ahead of pace':''}</small></div><div class=k9txa><b style="color:var(--${c})">${sh(u)}</b><small>of ${sh(l)}</small></div></div>`}).join('')
  +(ks.length>4?`<button class=s style="width:100%;margin-top:14px" onclick="pmAll=${pmAll?0:1};render()">${pmAll?'Show less':'Show all '+ks.length+' categories'}</button>`:'')
  +(un.length?`<div style="margin-top:16px"><small><b>Spending with no budget</b></small>${un.map(([k,v])=>`<div class=top style="margin-top:6px"><small>${E(k)} · ${sh(v)}</small><button class=s data-c="${E(k)}" onclick="bdEdit(this.dataset.c)">Set budget</button></div>`).join('')}</div>`:'')
  +'<small style="display:block;margin-top:10px">Rent, Bills and Internet are already counted in your bills above, so they are not added twice. See trends and warnings in Insights.'+(pc!=null?' The thin mark on each bar is where you should be by today.':'')+'</small>')}
V.plan=()=>{
 const ym=ym0(pmo),[Y,M]=ym.split('-').map(Number),n=dim(Y,M-1),f=ym+'-01',l=ym+'-'+String(n).padStart(2,'0'),cur=pmo==0,
  lab=new Date(Y,M-1,1).toLocaleString('en',{month:'long',year:'numeric'}),
  ri=S.ri.map(r=>{const g=S.tx.find(t=>t.ri==r.id&&t.rm==ym);return{r,got:!!g,amt:g?g.amt:r.amt,date:g?g.date:riDate(r,ym),off:!g&&(r.on===false||(r.skip||[]).includes(ym))}}).filter(x=>!x.off),
  ex=S.ex.filter(x=>x.dt&&x.dt>=f&&x.dt<=l),
  cl=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.dl&&p.dl>=f&&p.dl<=l&&p.amt>paid(p)).map(p=>({p,amt:p.amt-paid(p)})),
  got=S.tx.filter(t=>t.type=='income'&&!t.ri&&t.date>=f&&t.date<=l),
  bl=cmMonth(ym,cur),B=bl.filter(x=>x.c.kind!='Debt'&&x.c.kind!='Savings'),D=bl.filter(x=>x.c.kind=='Debt'),SV=bl.filter(x=>x.c.kind=='Savings'),
  gm=S.gl.filter(g=>g.mo&&g.saved<g.target),bd=Object.entries(bdOf(ym)).filter(([k])=>!['Rent','Bills','Internet'].includes(k)),
  sum=a=>a.reduce((s,x)=>s+x.amt,0),tin=sum(ri)+sum(ex)+sum(cl)+sum(got),tb=sum(B),tdb=sum(D),ts=sum(SV)+gm.reduce((s,g)=>s+g.mo,0),tbd=bd.reduce((s,[,v])=>s+v,0),
  left=tin-tb-tdb-ts,after=left-tbd,still=bl.reduce((s,x)=>s+x.left,0),
  br=x=>row(x.c.title,`${x.c.kind} · ${x.late?'overdue since ':'due '}${fm(x.due)}${x.proj?' · repeats':''}${x.paid?' · paid ✓':''}`,F(x.amt),x.paid?'g':x.late?'r':''),
  sec=(t,c,bg,items,tot,empty,btn)=>`<div class=k9pmh><i style="background:var(--${c})"></i>${t}</div><div class="card k9pmc">${items.join('')||`<small>${empty}</small>`}<div class=k9pmt><b>Total</b><b><span class=cu>UGX</span> ${F(tot)}</b></div>${btn?`<div style="margin-top:10px">${btn}</div>`:''}</div>`,
  pos=left>=0;
 return`<div class=k9pmsel><button onclick="pmo--;render()">‹</button><b>${lab}</b><button onclick="pmo=Math.min(pmo+1,12);render()">›</button></div>`
 +C(pos?'green':'red',pos?'gb':'rb',H(pos?'Left to spend freely':'Short by',pos?'green':'red')+BG(pos?'green':'red','UGX '+F(Math.abs(left)),34)+`<small>Planned income minus bills, debts and savings.${tbd?` After your everyday budgets (UGX ${sh(tbd)}): <b class="${after<0?'r':'g'}">${after<0?'short by ':''}UGX ${sh(Math.abs(after))}</b>.`:''}</small>${cur&&still?`<br><small>Still to pay this month: <b><span class=cu>UGX</span> ${F(still)}</b></small>`:''}`)
 +pmBud(ym,cur,n)
 +sec('Income','teal','tb',[...ri.map(x=>row(x.r.title+(x.r.from?' · '+x.r.from:'')+(x.got?' ✓':''),`${x.got?'received ':'expected '}${fm(x.date)} · every month`,'+'+F(x.amt),'g',`onclick="riMenu(${x.r.id})" style="cursor:pointer"`)),...ex.map(x=>row(x.project||x.client||x.src,`expected ${fm(x.dt)}`,'+'+F(x.amt),'g')),...cl.map(x=>row(x.p.title,`client balance · deadline ${fm(x.p.dl)}`,'+'+F(x.amt),'g')),...got.map(t=>row(t.desc||t.cat,`received ${fm(t.date)}`,'+'+F(t.amt),'g'))],tin,'No income planned yet. Add your salary or expected payments.',`<button class="s p" onclick=addX()>+ Expected income</button>`)
 +sec('Bills','amber','ab',B.map(br),tb,'No bills due this month.','<button class="s p" onclick=addC()>+ Bill</button>')
 +(D.length?sec('Debts','red','rb',D.map(br),tdb,''):'')
 +sec('Savings','green','',[...SV.map(br),...gm.map(g=>row(g.name,'monthly goal target',F(g.mo)))],ts,'No savings planned. Set a monthly target on a goal.','<button class=s onclick="mv=\'s\';render()">Open savings goals</button>')
 +(cur?'':'<small>Future months show bills that repeat and income you have set up. One-off items appear once they have a date in that month.</small>')}

/* ---------- History: search + filters ---------- */
let hf={q:'',cat:'All',acc:'All',type:'All',from:'',to:''},hn=100;
function hfl(){const q=hf.q.trim().toLowerCase().replace(/,/g,''),n=pa(q);
 return S.tx.filter(t=>(hf.cat=='All'||t.cat==hf.cat)&&(hf.acc=='All'||t.acc==hf.acc||t.to==hf.acc)&&(hf.type=='All'||t.type==hf.type)&&(!hf.from||t.date>=hf.from)&&(!hf.to||t.date<=hf.to)&&(!q||(n&&t.amt==n)||[t.desc,t.cat,t.acc,t.to,t.type,t.date].some(x=>String(x??'').toLowerCase().includes(q)))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.id-a.id)}
function hl(){const e=$('#hl');if(e)e.innerHTML=hlHTML()}
function hclr(){hf={q:'',cat:'All',acc:'All',type:'All',from:'',to:''};hn=100;render()}
let hfo=0;
function hfT(){hfo=!hfo;render();if(hfo)setTimeout(()=>{const q=$('#hq');q&&q.focus()},30)}
V.hist=()=>{const cats=[...new Set(S.tx.map(t=>t.cat).filter(Boolean))].sort(),
  sel=(k,list)=>`<select onchange="hf.${k}=this.value;hn=100;hl()">${list.map(([v,t])=>`<option value="${E(v)}"${hf[k]==v?' selected':''}>${E(t)}</option>`).join('')}</select>`,
  on=hf.q||hf.cat!='All'||hf.acc!='All'||hf.type!='All'||hf.from||hf.to,
  panel=`<div class="card k42sp"><div class=top style="margin-bottom:8px"><b>Search &amp; filter</b><button class=s onclick="hfT()">Hide</button></div><input id=hq type=search placeholder="Search note, category, amount…" value="${E(hf.q)}" oninput="hf.q=this.value;hn=100;hl()">
 <div class=grid style="margin-top:8px">${sel('cat',[['All','All categories'],...cats.map(c=>[c,c])])}${sel('acc',[['All','All accounts'],...AN().map(c=>[c,c])])}${sel('type',[['All','All types'],['expense','Spending'],['income','Income'],['saving','Savings'],['transfer','Transfers']])}${on?'<button onclick=hclr()>Clear filters</button>':'<span></span>'}
 <label style="margin:0">From<input type=date value="${hf.from}" onchange="hf.from=this.value;hn=100;hl()"></label><label style="margin:0">To<input type=date value="${hf.to}" onchange="hf.to=this.value;hn=100;hl()"></label></div></div>`;
 return`<div class=top><h3>Transactions</h3><div><button class="s${on?' p':''}" onclick="hfT()">🔍 ${on?'Filtered':'Search'}</button> <button class=p onclick="txForm()">+ Add</button></div></div>${hfo?panel:(on?`<div class=k42fc><small>Filters are on</small><button class=s onclick=hclr()>Clear</button></div>`:'')}
 <div id=hl style="margin-top:10px">${hlHTML()}</div>`};

/* ---------- CSV + calendar export ---------- */
const qc=v=>{if(typeof v=='number')return String(v);let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return/[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},
 csv=rows=>'\uFEFF'+rows.map(r=>r.map(qc).join(',')).join('\r\n');
function expTx(L){if(!L.length)return alert('Nothing to export');const sg=t=>t.type=='income'?t.amt:t.type=='transfer'?0:-t.amt;
 dl(`kiravault-transactions-${td()}.csv`,csv([['Date','Type','Account','Transfer to','Category','Note','Amount (UGX)','Net effect (UGX)'],...L.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.id-b.id).map(t=>[t.date,t.type,t.acc,t.to||'',t.cat||'',t.desc||'',t.amt,sg(t)])]),'text/csv;charset=utf-8')}
function expCsv(){ask('Export CSV',[{k:'w',l:'What to export',o:['Transactions','Bills & debts','Projects']},{k:'a',l:'Transactions from (optional)',t:'date'},{k:'b',l:'Transactions to (optional)',t:'date'}],f=>{
 if(f.w=='Transactions')expTx(S.tx.filter(t=>(!f.a||t.date>=f.a)&&(!f.b||t.date<=f.b)));
 else if(f.w=='Bills & debts')dl(`kiravault-bills-${td()}.csv`,csv([['Title','Type','Amount (UGX)','Paid (UGX)','Remaining (UGX)','Due date','Repeats','Pay from','Status'],...S.cm.map(c=>[c.title,c.kind,c.amt,c.paid,c.st=='paid'?0:rem(c),c.due||'',c.rec||'None',c.acc||'',c.st])]),'text/csv;charset=utf-8');
 else dl(`kiravault-projects-${td()}.csv`,csv([['Project','Client','Type','Status','Progress %','Quoted (UGX)','Paid (UGX)','Outstanding (UGX)','Start','Deadline'],...S.pr.map(p=>[p.title,p.client,p.src,p.st,p.pg,p.src=='Job'?0:p.amt,paid(p),p.src=='Job'?0:Math.max(p.amt-paid(p),0),p.s0||'',p.dl||''])]),'text/csv;charset=utf-8')})}
function ics(){const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z'),t=td(),ev=[],
  esc=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n'),dt=s=>s.replace(/-/g,''),
  fold=s=>{let o='';while(s.length>70){o+=s.slice(0,70)+'\r\n ';s=s.slice(70)}return o+s},
  al='BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:KiraVault reminder\r\nTRIGGER:-PT15H\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:KiraVault reminder\r\nTRIGGER:PT9H\r\nEND:VALARM',
  add=(uid,d,sm_,ds,rr)=>ev.push(['BEGIN:VEVENT','UID:'+uid+'@kiravault','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+dt(d),'DTEND;VALUE=DATE:'+dt(addD(d,1)),fold('SUMMARY:'+esc(sm_)),fold('DESCRIPTION:'+esc(ds)),...(rr?['RRULE:'+rr]:[]),al,'END:VEVENT'].join('\r\n'));
 S.cm.filter(c=>c.st=='pending'&&c.due).forEach(c=>{let d=c.due,rr='';
  if(c.rec=='Monthly'){rr='FREQ=MONTHLY;COUNT=12';for(let k=1;d<t&&k<240;k++)d=addM(c.due,k)}
  else if(c.rec=='Weekly'){rr='FREQ=WEEKLY;COUNT=26';while(d<t)d=addD(d,7)}
  else if(d<t)d=t;
  add('bill'+c.id,d,`Bill due: ${c.title} (UGX ${F(rem(c))})`,`${c.kind}. Pay from ${c.acc||'your account'}, then record it in KiraVault.`,rr)});
 S.pr.filter(p=>!DONE.includes(p.st)&&p.dl).forEach(p=>add('proj'+p.id,p.dl<t?t:p.dl,'Deadline: '+p.title,`${p.client||''} ${p.st}`.trim()));
 if(!ev.length)return alert('No bills or deadlines with dates to export yet.');
 dl('kiravault-reminders.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KiraVault//Web//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:KiraVault',...ev,'END:VCALENDAR'].join('\r\n')+'\r\n','text/calendar;charset=utf-8')}

/* ---------- v57: data you can trust ---------- */
function lrisk(w){return/^(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec|monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|yesterday|week|weekly|month|monthly|days?|paid|sent|send|payment|money|mobile|account|card|virtual|your|limited|ltd|company|supermarket|shop|store|pro|plus|rest|balance|new|old|offices?|trip|from|with|other|others)$/.test(w)}
/* what a transaction does to one account: the same rule addTx uses */
function txNet(a){let n=0;for(const t of S.tx){if(t.acc===a&&!t.fg)n+=t.type=='income'?t.amt:-t.amt;if(t.type=='transfer'&&t.to===a)n+=t.amt}return n}
/* once per load: give every account an opening balance so its balance can be rebuilt from history */
function mig57(){if(!S.v57b&&S.gd){S.v57b=1;S.tx.forEach(t=>{if(t.type=='expense'&&t.gd&&!t.fg&&S.gd.some(g=>g.id==t.gd&&g.kind=='bought')){t.type='saving';t.cat='Savings';delete t.oo;delete t.oo0}})}S.acc.forEach(a=>{if(a.ob==null)a.ob=(+a.b||0)-txNet(a.id)});S.adj=S.adj||[];S.dk=S.dk||[];S.gd=S.gd||[];S.crc=S.crc||{};if(S.bk&&S.bki==null)S.bki=S.n;
 if(!S.v57){S.v57=1;Object.keys(S.cr).forEach(k=>{if(!k.includes(' ')&&(k.length<=3||lrisk(k)))delete S.cr[k]})}}
/* before every save: tidy stray fields, then balance = opening balance + every transaction */
function fix57(){if(typeof catSync=='function')catSync();S.tx.forEach(t=>{if(t.type!='transfer'&&'to' in t)delete t.to;if(t.type=='expense'&&t.cat=='Equipment'&&!t.oo&&!t.oo0)t.oo=1});
 S.acc.forEach(a=>{if(a.ob==null)a.ob=(+a.b||0)-txNet(a.id);const v=Math.round((a.ob+txNet(a.id))*100)/100;if(Math.abs(v-a.b)>.5)console.warn('KiraVault: '+a.id+' balance corrected from',a.b,'to',v);a.b=v})}

/* v57: project page helpers: friendly dates and a compact action grid */
function pdD(d){const x=new Date(d+'T00:00');return x.toLocaleDateString('en-GB',{day:'numeric',month:'short',...(x.getFullYear()!=new Date().getFullYear()?{year:'numeric'}:{})})}
function pdAct(p,o){const B=(ic,l,js,pr)=>`<button onclick="${js}" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 2px;border-radius:14px;font-size:12px;min-width:0${pr?';background:var(--accent);color:#fff':''}"><span style="font-size:18px;line-height:1">${ic}</span>${l}</button>`,J=p.src=='Job',
 L=[B(ic('edit'),'Edit',`projForm(${p.id})`,1),J?'':B(ic('plus'),'Payment',`payP(p_(${p.id}))`),!J&&o>0?B(ic('chat'),'Remind',`remind(${p.id})`):'',J?'':B(ic('doc'),'Invoice',`invForm(${p.id})`),B(ic('copy'),'Repeat',`repP(${p.id})`)].filter(Boolean);
 return`<div style="display:grid;grid-template-columns:repeat(${L.length},1fr);gap:6px;margin:12px 0">${L.join('')}</div>`}
