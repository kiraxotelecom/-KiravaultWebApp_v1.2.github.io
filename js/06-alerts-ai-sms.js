/* KiraVault · js/06-alerts-ai-sms.js
   alerts, notifications, online AI, SMS paste, card layouts
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ===== v48: in-app alerts (bell), phone notifications, optional online AI ===== */
const NFD={on:1,ph:0,lead:1,b:1,w:1,i:1,g:1,wr:1,wd:0,bk:1},AIK='kiravault.ai.key',
 nfc=()=>({...NFD,...(S.set.nf||{})}),aic=()=>({on:0,model:'claude-sonnet-5-5',...(S.set.ai||{})}),
 BELL='<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
 SPK='<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
 ntOk=()=>typeof Notification!='undefined'&&Notification.permission=='granted',
 ntUn=()=>(S.nt||[]).filter(n=>!n.r).length;
/* alerts are built in UGX and converted to USD when shown (rate alerts are shown as written) */
function ugxConv(s){s=String(s??'');const r=xr();if(!r)return s;return s.replace(/UGX\s?(-?\d[\d,]*(?:\.\d+)?)(\s?[KkMm]\b)?/g,(m,n,u)=>{let v=parseFloat(n.replace(/,/g,''));if(u){v*=/k/i.test(u)?1e3:1e6;return'USD '+shU(v/r)}return'USD '+fu(v/r)}).replace(/\bof\s(\d[\d,]*(?:\.\d+)?)([KkMm])\b/g,(m,n,u)=>'of '+shU(parseFloat(n.replace(/,/g,''))*(/k/i.test(u)?1e3:1e6)/r))}
const ntRate=k=>/^r[xo]:/.test(k||''),ntTx=(n,f)=>ntRate(n.k)?n[f]:ugxConv(n[f]);
function ntItems(){const cur0=S.set.cur;S.set.cur='UGX';try{return ntItems0()}finally{S.set.cur=cur0}}
function ntItems0(){const c=nfc(),L=c.lead,t=td(),o=[],am=n=>S.set.hide?'':'UGX '+F(n)+' · ';
 if(c.b)S.cm.filter(x=>x.st=='pending'&&x.due).forEach(x=>o.push({k:`c${x.id}:${x.due}`,d:addD(x.due,-L),t:(x.kind=='Savings'?'Saving due: ':x.kind=='Debt'?'Debt due: ':'Bill due: ')+x.title,b:am(rem(x))+(x.due<t?'overdue since ':x.due==t?'due today':'due ')+(x.due==t?'':fm(x.due)),c:x.due<t?'r':'a',a:'c'}));
 if(c.w)S.pr.filter(p=>p.dl&&!DONE.includes(p.st)).forEach(p=>o.push({k:`p${p.id}:${p.dl}`,d:addD(p.dl,-L),t:'Deadline: '+p.title,b:`${p.pg}% done · `+(p.dl<t?'passed ':p.dl==t?'due today':'due ')+(p.dl==t?'':fm(p.dl)),c:p.dl<t?'r':'a',a:'p',i:p.id}));
 if(c.i)S.ex.filter(x=>x.dt).forEach(x=>o.push({k:`x${x.id}:${x.dt}`,d:x.dt,t:'Income expected: '+(x.project||x.client||x.src),b:am(x.amt)+(x.dt<t?'was expected ':'expected ')+fm(x.dt),c:'g',a:'x',i:x.id}));
 if(c.g){const ym=ym0(0),BD=bdOf(ym),sp=Object.fromEntries(gp(mtot(ym).t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),n=new Date(),left=new Date(n.getFullYear(),n.getMonth()+1,0).getDate()-n.getDate();
  Object.entries(BD).forEach(([k,lim])=>{if(!(lim>0))return;const u=sp[k]||0,f=u/lim,lv=f>=1?100:f>=.8?80:0;if(!lv)return;
   o.push({k:`b:${ym}:${k}:${lv}`,d:ym+'-01',t:lv==100?`${k} is over budget`:`${k} budget at ${Math.round(f*100)}%`,b:(S.set.hide?'':lv==100?`Over by UGX ${sh(u-lim)} · `:`UGX ${sh(u)} of ${sh(lim)} · `)+(left?left+' days left':'last day of the month'),c:lv==100?'r':'a',a:'g'})})}
 if(c.wr){const rd=rcDate(c.wd,t),b=ntRecap(rd);if(b)o.push({k:'w:'+rd,d:rd,t:'Your weekly recap',b,c:'i',a:'w'})}
 (S.set.rn||[]).forEach(x=>o.push(x));
 if(c.bk&&bkDue())o.push({k:'bk:'+(S.bk||'never'),d:t,t:'Time to back up',b:bkWhy(),c:'a',a:'b'});
 return o}
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function rcDate(wd,from){const d=new Date(from+'T00:00');d.setDate(d.getDate()-((d.getDay()-wd+7)%7));return d.toLocaleDateString('sv')}
function ntRecap(rd){const a=addD(rd,-6),z=addD(rd,-7),b0=addD(rd,-13),W=S.tx.filter(x=>x.date>=a&&x.date<=rd),P=S.tx.filter(x=>x.date>=b0&&x.date<=z),sm_=(L,k)=>L.filter(x=>x.type==k&&!(k=='expense'&&x.oo)).reduce((q,x)=>q+x.amt,0),sp=sm_(W,'expense'),ps=sm_(P,'expense'),inc=sm_(W,'income'),sv=sm_(W,'saving'),due=S.cm.filter(c=>c.st=='pending'&&c.due>rd&&c.due<=addD(rd,7)),top=gp(W.filter(x=>x.type=='expense'&&!x.oo),x=>x.cat||'Others')[0];
 if(!W.length&&!due.length)return null;if(S.set.hide)return'Your week is ready. Open KiraVault to see it.';
 const ch=ps?Math.round((sp-ps)/ps*100):null,o=['Spent '+sh(sp)+(ch===null?'':` (${ch>0?'▲':'▼'} ${Math.abs(ch)}% on last week)`)+(()=>{const q=W.filter(x=>x.type=='expense'&&x.oo).reduce((u,x)=>u+x.amt,0);return q?' + one-off '+sh(q):''})()];
 if(inc)o.push('Income '+sh(inc));if(sv)o.push('Saved '+sh(sv));if(top)o.push('Top: '+top[0]);if(due.length)o.push(due.length+' due next week');return o.join(' · ')}
const ntNext=()=>{const c=nfc();if(!c.wr)return[];const rd=addD(rcDate(c.wd,td()),7);return[{k:'w:'+rd,d:rd,t:'Your weekly recap',b:'Tap to see your week: spending, income, bills due and work progress.'}]};
function ntPush(n){if(!ntOk())return;n={...n,t:ntTx(n,'t'),b:ntTx(n,'b')};const o={body:n.b,icon:'icon-192.png',badge:'icon-192.png',tag:n.k,data:{k:n.k}},f=()=>{try{new Notification(n.t,o)}catch{}};
 navigator.serviceWorker&&navigator.serviceWorker.ready?navigator.serviceWorker.ready.then(r=>r.showNotification(n.t,o)).catch(f):f()}
function ntScan(){const c=nfc();if(!c.on&&!c.ph)return 0;S.nt=S.nt||[];S.nk=S.nk||[];const it=ntItems(),live=new Set(it.map(x=>x.k)),have=new Set(S.nk),t=td(),nw=[];
 it.forEach(x=>{if(x.d<=t&&!have.has(x.k)){const n={k:x.k,t:x.t,b:x.b,c:x.c,a:x.a,i:x.i,ts:Date.now(),r:0};S.nt.unshift(n);S.nk.push(x.k);nw.push(n)}});
 const len=S.nt.length;S.nt=S.nt.filter(n=>live.has(n.k)).slice(0,60);S.nk=S.nk.slice(-400);
 if(nw.length||S.nt.length!=len){try{localStorage.setItem(K,JSON.stringify(S))}catch{}}
 if(c.ph)nw.slice(0,3).forEach(ntPush);return nw.length}
function ntSync(){if(!window.indexedDB)return;try{const r=indexedDB.open('kvn',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{try{r.result.transaction('s','readwrite').objectStore('s').put({on:nfc().ph&&ntOk()?1:0,items:[...ntItems(),...ntNext()].map(n=>({k:n.k,d:n.d,t:ntTx(n,'t'),b:ntTx(n,'b')})),seen:S.nk||[]},'plan')}catch{}}}catch{}}
const ntBell=()=>{const u=ntUn();return`<button class="hb bl" aria-label="Alerts${u?', '+u+' unread':''}" onclick="ntOpen()">${BELL}${u?`<em>${u>9?'9+':u}</em>`:''}</button>`},
 ntBadge=()=>document.querySelectorAll('.bl').forEach(b=>b.outerHTML=ntBell());
function ntIns(){if(!nfc().on)return;const h=$('#hd .hs'),b=$('#nav .brand');if(h&&!h.querySelector('.bl'))h.insertAdjacentHTML('afterbegin',ntBell());if(b&&!b.querySelector('.bl'))b.insertAdjacentHTML('beforeend',ntBell())}
const ntSave=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}ntBadge()};
function ntOpen(){const d=$('#dlg'),L=(S.nt||[]).slice(0,40),ic={r:['rb','red','⚠'],a:['ab','amber','!'],g:['gb','green','↓'],i:['tb','accent','▤']};
 d.innerHTML=`<div class=kh><h3>Alerts</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><div class=nl>`+(L.length?L.map(n=>{const[b,k,i]=ic[n.c]||ic.a;return`<div class="nti${n.r?'':' un'}" onclick="ntGo('${E(n.k)}')"><span style="background:var(--${b});color:var(--${k})">${i}</span><div data-nocur=1><b>${E(ntTx(n,'t'))}</b><small>${E(ntTx(n,'b'))}</small></div></div>`}).join(''):'<small>No alerts right now. Bills, project deadlines and expected income will appear here.</small>')+`</div><div class=row style="justify-content:space-between"><button class=s onclick="ntMark()">Mark all read</button><button class=s onclick="ntClear()">Clear</button><button class=s onclick="dlg.close();tab='more';stg='nf';render();scrollTo(0,0)">⚙ Settings</button></div>`;d.showModal()}
function ntMark(){(S.nt||[]).forEach(n=>n.r=1);ntSave();ntOpen()}
function ntClear(){S.nt=[];ntSave();ntOpen()}
function ntGo(k){const n=(S.nt||[]).find(x=>x.k==k);if(!n)return;n.r=1;ntSave();dlg.close();
 if(n.a=='r'){tab='more';stg='cur';dcur=null;render();scrollTo(0,0)}else if(n.a=='b'){tab='more';stg='bak';render();scrollTo(0,0)}else if(n.a=='p'&&p_(n.i)){pj=n.i;go('work')}else if(n.a=='w'){wkOpen(n.k.slice(2))}else if(n.a=='x'||n.a=='g'){mv='p';go('money')}else{mv='b';go('money')}}
function wkOpen(rd){const d=$('#dlg'),T=S.tx,a=addD(rd,-6),wk=(x,y)=>T.filter(t=>t.date>=x&&t.date<=y),W=wk(a,rd),P=wk(addD(rd,-13),addD(rd,-7)),
 /* v57 redesign: compared with your usual week (average of the 4 weeks before, one-offs left out), not with income,
    so a week without salary does not look like overspending */
 spOf=L=>L.filter(x=>x.type=='expense'&&!x.oo).reduce((q,x)=>q+x.amt,0),sp=spOf(W),ps=spOf(P),inc=W.filter(x=>x.type=='income').reduce((q,x)=>q+x.amt,0),
 prev=[1,2,3,4].map(k=>wk(addD(a,-7*k),addD(rd,-7*k))).filter(L=>L.length),usual=prev.length?prev.reduce((q,L)=>q+spOf(L),0)/prev.length:0,
 OO=W.filter(x=>x.type=='expense'&&x.oo),oo=OO.reduce((q,x)=>q+x.amt,0),EX=W.filter(x=>x.type=='expense'&&!x.oo),
 days=[...Array(7)].map((_,i)=>{const dt=addD(a,i);return{dt,v:EX.filter(x=>x.date==dt).reduce((q,x)=>q+x.amt,0)}}),mx=Math.max(1,...days.map(x=>x.v)),top=days.reduce((m,x)=>x.v>m.v?x:m,days[0]),nsd=days.filter(x=>!x.v).length,
 cw=Object.fromEntries(gp(EX,x=>x.cat||'Others')),cp=Object.fromEntries(gp(P.filter(x=>x.type=='expense'&&!x.oo),x=>x.cat||'Others')),cats=Object.entries(cw).sort((x,y)=>y[1]-x[1]).slice(0,4),
 pays=W.filter(x=>x.type=='income'&&x.pid),got=pays.reduce((q,x)=>q+x.amt,0),ym=rd.slice(0,7),
 mtd=Object.fromEntries(gp(T.filter(x=>x.type=='expense'&&!x.oo&&x.date.startsWith(ym)&&x.date<=rd),x=>x.cat||'Others')),
 bd=Object.entries(bdOf(ym)).filter(([k,l])=>l>0&&(mtd[k]||0)>=l*.8).sort((x,y)=>mtd[y[0]]/y[1]-mtd[x[0]]/x[1]),
 due=S.cm.filter(c=>c.st=='pending'&&c.due>rd&&c.due<=addD(rd,7)).sort((x,y)=>x.due<y.due?-1:1),od=S.cm.filter(c=>c.st=='pending'&&cst(c)=='od'),
 tdn=S.pr.reduce((q,p)=>q+p.tk.filter(k=>k.d&&k.dt&&k.dt>=a&&k.dt<=rd).length,0),mv=S.pr.filter(p=>p.up&&p.up>=a&&p.up<=rd),lp=S.pr.filter(p=>late(p)),
 owed=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)),owedT=owed.reduce((q,p)=>q+p.amt-paid(p),0),gl=S.gl.filter(g=>g.saved<g.target),
 U=n=>'UGX '+sh(n),DL=dt=>new Date(dt+'T00:00'),
 tile=(l,v,c)=>`<div style="background:var(--bg);border-radius:14px;padding:10px 12px;min-width:0"><small style="display:block">${l}</small><b style="display:block;font-size:17px;margin-top:2px${c?';color:var(--'+c+')':''}">${v}</b></div>`,
 row=(l,r,sb)=>`<div class=top style="margin-top:8px;align-items:baseline;gap:10px"><span style="min-width:0"><b>${l}</b>${sb?`<small style="display:block">${sb}</small>`:''}</span><b style="white-space:nowrap">${r}</b></div>`,
 fx=od.length?[`Pay ${od.length} overdue bill${od.length>1?'s':''}`,U(od.reduce((q,c)=>q+rem(c),0))+' is past due.','red']:bd.length?[`Watch ${E(bd[0][0])}`,Math.round(mtd[bd[0][0]]/bd[0][1]*100)+'% of its budget is used this month.','amber']:owed.length?[`Collect from ${E(owed[0].client||'your clients')}`,U(owedT)+' is still unpaid.','teal']:lp.length?[`Finish or reschedule ${E(lp[0].title)}`,'Its deadline has passed.','red']:gl.length&&!W.some(x=>x.type=='saving')?[`Move something into ${E(gl[0].name)}`,'Nothing went to savings this week.','green']:['Nothing urgent','Keep your momentum going.','green'],
 n0=(S.nt||[]).find(x=>x.k=='w:'+rd);if(n0&&!n0.r){n0.r=1;ntSave()}
 const later=addD(rd,7)<=td(),nav=`<div class=row style="gap:6px;align-items:center;margin:4px 0 0"><button type=button class=s onclick="wkOpen('${addD(rd,-7)}')">‹</button><b style="flex:1;text-align:center;font-size:14px">${DL(a).toLocaleDateString('en-GB',{day:'numeric',month:'short'})} – ${DL(rd).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</b><button type=button class=s ${later?'':'disabled style="opacity:.35"'} onclick="${later?`wkOpen('${addD(rd,7)}')`:''}">›</button></div>`;
 let h=`<div class=kh><h3>Your week</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><div class=kb style="display:block">`+nav;
 if(!W.length)h+=`<div class=card style="margin-top:12px"><small>Nothing was recorded this week.</small></div>`;
 else{const diff=sp-usual,good=diff<=0;
  /* 1. headline */
  h+=`<div style="margin-top:12px;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--${usual?(good?'green':'red'):'accent'}) 13%,transparent)"><small>You spent</small><b style="display:block;font-size:28px;letter-spacing:-.02em">${U(sp)}</b>`+
   (usual?`<small><b class="${good?'g':'r'}">${good?'▼':'▲'} ${sh(Math.abs(diff))} ${good?'less':'more'}</b> than your usual week</small>`:`<small>Your usual week shows up after a few weeks of records.</small>`)+
   (oo?`<small style="display:block;margin-top:4px">+ one-off ${U(oo)} · ${OO.slice(0,2).map(x=>E(x.desc||x.cat)).join(', ')}</small>`:'')+`</div>`;
  /* 2. three tiles, no repeated numbers */
  const ch=ps?Math.round((sp-ps)/ps*100):null;
  h+=`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${tile('Came in',inc?sh(inc):'–',inc?'green':'')}${tile('vs last week',ch===null?'–':`${ch>0?'▲':ch<0?'▼':''} ${Math.abs(ch)}%`,ch===null?'':ch>0?'red':'green')}${tile('No-spend days',`${nsd} of 7`)}</div>`;
  /* 3. day chart */
  if(EX.length)h+=`<small style="display:block;margin-top:16px"><b>Day by day</b> · busiest ${DL(top.dt).toLocaleDateString('en-GB',{weekday:'short',day:'numeric'})}, ${sh(top.v)}</small><div style="display:flex;gap:6px;align-items:flex-end;height:78px;margin-top:8px">${days.map(x=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><i style="width:100%;border-radius:6px 6px 2px 2px;height:${Math.max(x.v/mx*48,x.v?4:2)}px;background:var(--${x===top&&x.v?'accent':x.v?'blue':'line'})"></i><small style="font-size:10px;margin-top:4px;line-height:1.15;text-align:center">${DL(x.dt).toLocaleDateString('en-GB',{weekday:'short'})}<br>${+x.dt.slice(8)}</small></div>`).join('')}</div>`;
  /* 4. top categories with change vs last week */
  if(cats.length)h+=`<small style="display:block;margin-top:16px"><b>Where it went</b></small>`+cats.map(([k,v])=>{const pv=cp[k]||0,dv=v-pv;return`<div style="margin-top:8px"><div class=top><small>${CATI[k]||'•'} ${E(k)}</small><span><b>${sh(v)}</b>${pv||dv?` <small class="${dv>0?'r':'g'}">${dv>0?'▲':'▼'}${sh(Math.abs(dv))}</small>`:''}</span></div><div class=bar style="height:6px;margin:3px 0 0"><i style="width:${v/cats[0][1]*100}%;background:var(--accent)"></i></div></div>`}).join('');
  /* 5. one focus point */
  h+=`<div style="margin-top:16px;padding:12px;border-radius:14px;background:color-mix(in srgb,var(--${fx[2]}) 13%,transparent)"><small>Focus next week</small><b style="display:block;margin-top:2px">${fx[0]}</b><small>${fx[1]}</small></div>`;
  /* 6. everything else, folded */
  const more=(got?row('Client payments',U(got),pays.length+' payment'+(pays.length>1?'s':'')):'')+(tdn?row('Tasks completed',tdn):'')+(mv.length?row('Projects moved',mv.length,mv.slice(0,3).map(q=>E(q.title)).join(' · ')):'')+
   (due.length?row('Bills due next 7 days',U(due.reduce((q,c)=>q+rem(c),0)),due.slice(0,3).map(c=>E(c.title)+' · '+fm(c.due)).join(' · ')):'')+bd.slice(0,3).map(([k,l])=>row(E(k)+' budget',Math.round((mtd[k]||0)/l*100)+'%','used this month')).join('')+gl.slice(0,2).map(g=>row(E(g.name),Math.round(g.saved/g.target*100)+'%','savings goal')).join('');
  if(more)h+=`<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;font-size:14px">More this week</summary>${more}</details>`}
 h+=`</div><div class=row><button type=button onclick="dlg.close();go('ins')">Insights</button><button type=button class=p onclick=dlg.close()>Done</button></div>`;
 d.innerHTML=`<form class=kf onsubmit="return false">${h}</form>`;if(!d.open)d.showModal()}
function ntDeep(k){let t=0;const iv=setInterval(()=>{const lk=document.body.classList.contains('locked');if(lk&&++t<600)return;clearInterval(iv);if(lk)return;ntScan();if(k.startsWith('w:'))wkOpen(k.slice(2));else{const n=(S.nt||[]).find(x=>x.k==k);if(n)ntGo(k);else ntOpen()}},500)}
function ntTest(){if(!ntOk()){alert('Turn on phone notifications first and allow them when asked.');return}ntPush({k:'kv-test'+Date.now(),t:'KiraVault test',b:'Phone notifications are working.'})}
/* settings pages */
const sw=(l,s,v,f)=>`<div class=swr><div><b>${l}</b>${s?`<small style="display:block">${s}</small>`:''}</div><input type=checkbox ${v?'checked':''} onchange="${f}"></div>`;
function nfSet(k,v){S.set.nf={...nfc(),[k]:v};save()}
async function nfPhone(el){if(!el.checked){nfSet('ph',0);return}
 if(typeof Notification=='undefined'){el.checked=false;alert('This browser does not support notifications. On iPhone, add KiraVault to your Home Screen first, then try again.');return}
 let p=Notification.permission;if(p=='default')p=await Notification.requestPermission();
 if(p!='granted'){el.checked=false;alert('Notifications are blocked. Allow them for KiraVault in your phone or browser settings, then switch this on again.');return}
 try{const r=await navigator.serviceWorker.ready;r.periodicSync&&await r.periodicSync.register('kv-check',{minInterval:6*36e5})}catch{}
 nfSet('ph',1)}
function nfPg(){const c=nfc(),pm=typeof Notification!='undefined'?Notification.permission:'none',
 st=pm=='granted'?'Allowed on this device.':pm=='denied'?'Blocked. Allow notifications for this app in your phone or browser settings.':pm=='none'?'Not supported here. On iPhone, add the app to your Home Screen first.':'You will be asked to allow them.';
 return`<div class=card>${sw('In-app alerts','Show a bell with bills, deadlines and expected income.',c.on,"nfSet('on',this.checked)")}${sw('Phone notifications','Also send alerts as notifications. '+st,c.ph,'nfPhone(this)')}</div>
 <h3>What to alert me about</h3><div class=card>${sw('Bills, debts and savings','',c.b,"nfSet('b',this.checked)")}${sw('Project deadlines','',c.w,"nfSet('w',this.checked)")}${sw('Expected income','',c.i,"nfSet('i',this.checked)")}${sw('Budget alerts','When a category reaches 80% and 100% of its budget.',c.g,"nfSet('g',this.checked)")}${sw('Backup reminders','When a backup is due (Settings › Backup & Export).',c.bk,"nfSet('bk',this.checked)")}${sw('Weekly recap','A short summary of your week.',c.wr,"nfSet('wr',this.checked)")}${c.wr?`<label>Recap day<select onchange="nfSet('wd',+this.value)">${WD.map((d,i)=>`<option value=${i}${c.wd==i?' selected':''}>${d}</option>`).join('')}</select></label><button type=button class=s style="margin:8px 0" onclick="wkOpen(rcDate(${c.wd},td()))">View this week's recap</button>`:''}<label>Remind me<select onchange="nfSet('lead',+this.value)">${[[0,'On the day'],[1,'1 day before'],[2,'2 days before'],[3,'3 days before']].map(([v,l])=>`<option value=${v}${c.lead==v?' selected':''}>${l}</option>`).join('')}</select></label>
 ${c.ph?'<div class=row style="justify-content:flex-start"><button class=s onclick=ntTest()>Send a test notification</button></div>':''}</div>
 <small>KiraVault has no server, so phone notifications are best effort: they appear when you open the app and, on Android Chrome with the app installed, from a background check that runs about once a day. They are not guaranteed while the app is closed. For guaranteed reminders, use "Add bill reminders to my calendar" under Commitments. With balances hidden, amounts are left out of notifications.</small>`}
function aiSet(k,v){S.set.ai={...aic(),[k]:v};save()}
function aiPg(){const a=aic(),k=localStorage.getItem(AIK)||'';
 return`<div class=card>${sw('Online AI assistant','Adds answers from Claude in Insights › Assistant. Off by default, so nothing leaves your device.',a.on,"aiSet('on',this.checked)")}</div>`+(a.on?`<div class=card><label>Anthropic API key<input type=password value="${E(k)}" placeholder="sk-ant-..." autocomplete=off onchange="localStorage.setItem(AIK,this.value.trim());render()"><small style="display:block;margin-top:6px;font-weight:400">Your key is kept only in this browser, without encryption, and is sent only to Anthropic. Anyone who can open this browser's developer tools could read it, so use a key with a monthly spending limit. It is not included in backups.</small></label><label>Model<input value="${E(a.model)}" autocomplete=off onchange="aiSet('model',this.value.trim()||'claude-sonnet-5-5')"></label><small style="display:block;margin-top:8px">${k?'Key saved on this device.':'Paste your key to start.'} It is not included in backups. Use a key with a spend limit. Each question sends Anthropic your question plus a summary: balances, this month's totals, open bills, active projects (titles, progress, amounts), goals and top spending. No client names or backups are sent. Offline or on error, the built-in assistant answers instead.</small></div>`:'<small>Turn it on to ask free-form questions about your money and work. The built-in offline assistant keeps working either way.</small>')}
function aiCtx(){const s=sm(),m=mtot(ym0(0));return{currency:'UGX',today:td(),available:s.av,safeToSpend:s.safe,shortBy:s.short,monthIncome:m.i,monthExpenses:m.e,expectedIncome:s.aw,bills:S.cm.filter(c=>c.st=='pending').slice(0,25).map(c=>({title:c.title,kind:c.kind,left:rem(c),due:c.due})),projects:S.pr.filter(p=>!DONE.includes(p.st)).slice(0,15).map(p=>({title:p.title,status:p.st,progress:p.pg,deadline:p.dl,unpaid:Math.max(p.amt-paid(p),0)})),goals:S.gl.map(g=>({name:g.name,saved:g.saved,target:g.target})),topSpending:gp(m.t.filter(x=>x.type=='expense'),x=>x.cat||'Others').slice(0,6)}}
async function askQ(q){const a=aic(),k=localStorage.getItem(AIK);
 if(!a.on||!k||!navigator.onLine){chat.unshift([q,ans(q)+(a.on&&!k?'\n\n(Add your API key in Settings › AI assistant to use online AI.)':'')]);asRef();return}
 const e=[q,'Thinking…'];chat.unshift(e);asRef();
 try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:a.model,max_tokens:700,system:'You are Aris, the friendly money assistant inside KiraVault. Introduce yourself as Aris if asked who you are. KiraVault is a personal finance and freelance-work app used in Uganda. Answer briefly and plainly using only the data given. Amounts in the data are UGX.'+aiCur()+' Never invent numbers. You are not a financial advisor.',messages:[{role:'user',content:'My data:\n'+JSON.stringify(aiCtx())+'\n\nQuestion: '+q}]})}),j=await r.json();
  if(!r.ok)throw new Error(j.error&&j.error.message||r.status);e[1]=(j.content||[]).filter(x=>x.type=='text').map(x=>x.text).join('\n').trim()||ans(q)}
 catch(x){e[1]=ans(q)+'\n\n(Online AI unavailable: '+String(x.message||x).slice(0,80)+'. Answered offline.)'}
 asRef()}
const as0=V.asst;V.asst=()=>{const a=aic();return`<small style="display:block;margin-bottom:8px;cursor:pointer" onclick="tab='more';stg='ai';render()">${a.on?'● Aris is online (Claude)':'Aris · offline · turn on online AI in Settings'}</small>`+as0().replace('chat.unshift([v,ans(v)]);render()','askQ(v)').replace(/chat\.unshift\(\['([^']*)',ans\('[^']*'\)\]\);render\(\)/g,"askQ('$1')")};
STG.nf=['Notifications & alerts',()=>nfPg()];STG.ai=['Aris (AI assistant)',()=>aiPg()];
const mo6=V.more;V.more=()=>{const h=mo6();if(stg)return h;const row=(k,i,l,v)=>`<div class=sr onclick="stGo('${k}')"><i><svg viewBox="0 0 24 24">${i}</svg></i><b>${l}</b><small>${v}</small><em>›</em></div>`,c=nfc();
 return h.replace('<div class=sr onclick="stGo(\'home\')">',row('nf',BELL.slice(23,-6),'Notifications &amp; alerts',c.on||c.ph?'On':'Off')+row('ai',SPK,'Aris (AI assistant)',aic().on?'On':'Off')+'<div class=sr onclick="stGo(\'home\')">').replace('nothing is sent anywhere.',aic().on?'only your AI questions leave this device.':'nothing is sent anywhere.')};
const rn0=render;render=function(){rn0();ntScan();ntIns();ntSync()};
const hd0=hdr;hdr=function(){hd0();ntIns()};

function igc(c,l,v,b,up){const a=v,ch=b?(a-b)/Math.abs(b):null,pc=ch===null||!isFinite(ch)?'':`<span class="pc ${(ch>=0)==up?'g':'r'}">${ch>=0?'▲':'▼'} ${Math.abs(Math.round(ch*100))}%</span>`;return`<div class="sc ${c}"><small>${l}</small><div class=iv><b><span class=cu>UGX</span> ${sh(v)}</b>${pc}</div></div>`}

/* ===== v51: paste a Mobile Money SMS ===== */
const smsLike=t=>t.length>30&&/(ugx|shs|ush)/i.test(t)&&/(sent|received|paid|payment|withdraw|deposit|balance|txn|transaction|airtime|credited|debited)/i.test(t);
function smsParse(raw){const t=String(raw).replace(/\s+/g,' ').trim(),l=t.toLowerCase(),nm=v=>+String(v).replace(/,/g,''),C='(?:(?:ugx|shs|ush)\\.?\\s*)?',N='([\\d][\\d,]*(?:\\.\\d+)?)',
 fe=t.match(new RegExp('(?:fee|charge|tax|levy)s?\\s*(?:of|is|:)?\\s*'+C+N,'i')),bl=t.match(new RegExp('balance\\s*(?:is|:)?\\s*'+C+N,'i'));let r=t;[fe,bl].forEach(m=>{if(m)r=r.replace(m[0],' ')});
 const am=r.match(/(?:ugx|shs|ush|amount)\.?\s*:?\s*([\d][\d,]*(?:\.\d+)?)/i)||r.match(/([\d][\d,]*(?:\.\d+)?)\s*(?:ugx|shs|ush)/i),
 IN=['received','credited','deposit','cash in','refund','reversal'],OUT=['sent','paid','payment','withdraw','bought','purchase','transferred','debited','airtime'],
 first=a=>Math.min(...a.map(w=>{const i=l.indexOf(w);return i<0?1e9:i})),mm=S.acc.find(a=>/mobile|momo/i.test(a.id)),ca=S.acc.find(a=>/cash/i.test(a.id));
 let type=first(IN)<first(OUT)?'income':'expense',acc_=mm?mm.id:AN()[0],to=ca?ca.id:AN()[0],cat,desc;
 const cp=((t.match(/\b(?:to|from)\s+([A-Za-z][A-Za-z .'&-]{1,40}?)(?=\s*(?:\(|\+?\d{7,}|\bon\b|\bat\b|\bfee\b|\bnew\b|\bbalance\b|\btxn\b|\btransaction\b|\btid\b|\bref\b|[.,;]|$))/i)||[])[1]||'').trim().toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
 if(/withdraw/.test(l)){type='transfer';desc='Cash withdrawal';cat='Others'}
 else if(/deposit|cash in/.test(l)&&type=='income'){type='transfer';to=acc_;acc_=ca?ca.id:acc_;desc='Cash deposit';cat='Others'}
 else{const D=cp.toLowerCase().split(/\s+/).filter(Boolean);
  cat=/airtime|bundle/.test(l)?'Internet':/umeme|yaka|electric|nwsc|water/.test(l)?'Bills':D.length?gs(D,type=='income'):(type=='income'?'Other':'Others');
  desc=/airtime/.test(l)?'Airtime':type=='income'?'Received'+(cp?' from '+cp:''):/sent|transferred/.test(l)?'Sent'+(cp?' to '+cp:''):'Paid'+(cp?' '+cp:'')}
 let date=td();const d1=t.match(/(\d{4})-(\d{2})-(\d{2})/),d2=t.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/),dv=d1?d1[0]:d2?`${d2[3]}-${d2[2].padStart(2,'0')}-${d2[1].padStart(2,'0')}`:'';if(dv&&dv<=date&&!isNaN(new Date(dv)))date=dv;
 return{type,amt:am?nm(am[1]):0,fee:fe?nm(fe[1]):0,acc:acc_,to,cat,desc,date,ref:(([...t.matchAll(/\b(?:txn|transaction|trans|tid|ref(?:erence)?)\b\.?\s*(?:id|no\.?)?\s*[:#.\-]?\s*([A-Za-z0-9]*\d[A-Za-z0-9]{5,})/gi)][0]||[])[1])||''}}
function smsFlow(t){const p=smsParse(t);if(!p.amt){alert('Could not find an amount in that message. Try typing it instead, for example: sent 20k to John.');return}
 if(p.ref&&S.tx.some(x=>x.ref==p.ref)&&!smsFlow.ok){kvAsk('This message may already be logged','A transaction with reference '+p.ref+' is already in your list.',['Add it anyway','Use this if you are sure it is not in your list yet.']).then(y=>{if(y===true){smsFlow.ok=1;try{smsFlow(t)}finally{smsFlow.ok=0}}});return}
 const cv=n=>n?(xr()&&!tinU()?n+' UGX':n):'';
 ask('Add from SMS',[{k:'type',l:'Type',o:['expense','income','transfer'],v:p.type},{k:'acc',l:'Account',o:AN(),v:p.acc},{k:'amt',l:'Amount',v:cv(p.amt),m:1},{k:'fee',l:'Fee (logged separately)',v:cv(p.fee),m:1},{k:'to',l:'Transfer to (transfers only)',o:AN(),v:p.to},{k:'cat',l:catLbl(p.type),o:catOpts(p.type),v:p.cat},{k:'desc',l:'Note',v:p.desc},{k:'date',l:'Date',t:'date',v:p.date}],f=>{
  const a=pa(f.amt),fe=pa(f.fee)||0;if(!a)return'Enter a valid amount';if(bigOk(f,a)){setTimeout(()=>bigQ(f,a,fe,p.ref?{ref:p.ref}:{}),0);return}if(f.type=='transfer'&&f.to==f.acc)return'Pick two different accounts';if(f.type=='income'&&!dupOk(a,f.acc,f.date))return DUPMSG;
  if(f.type!='income'&&acc(f.acc).b<a+fe)return`${f.acc} only has UGX ${F(acc(f.acc).b)}`;
  const T=addTx(f.type,a,f.acc,f.cat,f.desc,f.date,{...(f.type=='transfer'?{to:f.to}:{}),...(p.ref?{ref:p.ref}:{})});if(fe)addTx('expense',fe,f.acc,'Charges',feeLbl(f.acc),f.date,{fo:T.id});learn(f.desc,f.cat,f.type);save()});catWire()}
/* quickAdd moved to js/14-icons.js (v57 redesign) */

/* ===== v54: choose the order of cards on Finance Overview and Insights (like Home layout) ===== */
const ov9=V.ov,LR={ov:()=>ov9(),ins:()=>insB()};
V.ov=()=>lay('ov',ov9());
function lKey(e){if(e.nodeType!=1)return'';if(e.classList.contains('ig'))return'Summary figures';if(!e.classList.contains('card'))return'';const h=e.querySelector('small[style*=uppercase]')||e.querySelector(':scope>.top>b');return h?h.textContent.trim():''}
function lGrp(html){const t=document.createElement('div');t.innerHTML=html;const lead=[],gr=[],seen={};[...t.childNodes].forEach(n=>{let k=lKey(n);if(k){seen[k]=(seen[k]||0)+1;if(seen[k]>1)k+=' #'+seen[k];gr.push({k,e:n,x:[]})}else if(n.nodeType==3&&!n.textContent.trim())return;else(gr.length?gr[gr.length-1].x:lead).push(n)});return{lead,gr}}
const lSer=n=>n.nodeType==1?n.outerHTML:n.nodeType==3?E(n.textContent):'';
function lOrd(s,keys){const o=((S.set.lo||{})[s]||[]).filter(k=>keys.includes(k));keys.forEach((k,i)=>{if(!o.includes(k)){const j=i?o.indexOf(keys[i-1]):-1;o.splice(j+1,0,k)}});return o}
function lay(s,html){const{lead,gr}=lGrp(html);if(!gr.length)return html;const by={};gr.forEach(g=>by[g.k]=g);const hid=(S.set.lh||{})[s]||[];return lead.map(lSer).join('')+lOrd(s,gr.map(g=>g.k)).map(k=>{const g=by[k];return(hid.includes(k)?'':lSer(g.e))+g.x.map(lSer).join('')}).join('')}
function lList(s){const ks=lGrp(LR[s]()).gr.map(g=>g.k);return lOrd(s,ks)}
function lSet(s,o){const old=((S.set.lo||{})[s]||[]).filter(k=>!o.includes(k));S.set.lo=S.set.lo||{};S.set.lo[s]=[...o,...old];save()}
function lMove(s,i,d){const o=lList(s),j=i+d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];lSet(s,o)}
function lTop(s,i){const o=lList(s);lSet(s,[o[i],...o.filter((_,x)=>x!=i)])}
function lHide(s,i){const k=lList(s)[i];S.set.lh=S.set.lh||{};const h=S.set.lh[s]||[];S.set.lh[s]=h.includes(k)?h.filter(x=>x!=k):[...h,k];save()}
function lReset(s){if(S.set.lo)delete S.set.lo[s];if(S.set.lh)delete S.set.lh[s];save()}
function lCfg(s,t){const o=lList(s),h=(S.set.lh||{})[s]||[];return`<h3>${t}</h3><div class=card><small>Move cards up or down, or send one straight to the top. Hidden cards stay off this screen.</small>${o.map((k,i)=>`<div class=top style="padding:8px 0;border-top:1px solid var(--line);margin-top:6px;opacity:${h.includes(k)?.5:1}"><b>${E(k)}</b><span><button class=s onclick="lTop('${s}',${i})"${i?'':' disabled'}>Top</button> <button class=s onclick="lMove('${s}',${i},-1)"${i?'':' disabled'}>▲</button> <button class=s onclick="lMove('${s}',${i},1)"${i<o.length-1?'':' disabled'}>▼</button> <button class=s onclick="lHide('${s}',${i})">${h.includes(k)?'Show':'Hide'}</button></span></div>`).join('')}<div class=row style="justify-content:flex-start;margin-top:8px"><button class=s onclick="lReset('${s}')">Reset order</button></div></div>`}
