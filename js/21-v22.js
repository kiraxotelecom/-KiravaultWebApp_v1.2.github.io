/* KiraVault · js/21-v22.js
   Rebuilt from the 2.1.9 – 2.2.0 changelog:
   - Animations switch (all motion off) and optional "repeat every 10 s"; charts replay when scrolled into view,
     when you come back after 30 s, and after pull-down sync.
   - Undo for edits (any Edit dialog), with a shrinking line on the Undo bar; newer toasts are never hidden early.
   - Safe-to-spend alerts: hint while typing an amount, a notice with "Why?" when an expense takes you below zero,
     and Needs attention lists a bill due today/overdue that your money cannot cover.
   - Same as last time: one tap logs an expense you repeat (2+ times in 90 days), with Undo.
   - Share an SMS to KiraVault (Android, installed app). One-tap file backup. One-line Install card.
   - Settings grouped into sections.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */

/* ---------- Animations switch ---------- */
const anOn=()=>S.set.anim!==0;
{const mq=matchMedia('(prefers-reduced-motion:reduce)');try{Object.defineProperty(RMq,'matches',{get:()=>mq.matches||!anOn()})}catch(e){}}
function anApply(){document.documentElement.classList.toggle('noanim',!anOn())}
anApply();
function anSet(k,v){S.set[k]=v;save();anApply();if(k=='anim'&&v)setTimeout(()=>{kvDrawn.clear();kvObs()},50);render()}
function anPg(){const sw=(k,on,l,d)=>`<div class=tgr><div style="flex:1"><b>${l}</b>${d?`<small>${d}</small>`:''}</div><button type=button class="tgl${on?' on':''}" role=switch aria-checked=${on} onclick="anSet('${k}',${on?0:1})"><i></i></button></div>`;
 return`<div class=card>${sw('anim',anOn(),'Animations','Charts, count-ups, screen changes, swipes and celebrations.')}${anOn()?sw('animRep',!!S.set.animRep,'Repeat charts every 10 s','Replays the charts on screen. Stops after 5 repeats until you touch the screen.'):''}</div>
 <small style="display:block;margin-top:4px">The phone’s “reduce motion” setting also turns animations off.</small>`}
STG.anim=['Animations',()=>anPg()];

/* ---------- charts replay: on scroll into view, on return after 30 s, after pull-down sync, optional every 10 s ---------- */
let kvIO=null;
function kvObs(){if(RMq.matches||!('IntersectionObserver'in window))return;if(!kvIO)kvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){kvIO.unobserve(e.target);kvDrawIn(e.target)}}),{threshold:.35});
 document.querySelectorAll('#m .chw svg,#m .fch svg,#m svg.kvd,#m .insv svg').forEach(s=>kvIO.observe(s))}
kvDrawAll=function(){if(RMq.matches||!['ins','money','home'].includes(tab))return;kvObs()};
let kvHid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)kvHid=Date.now();else if(kvHid&&Date.now()-kvHid>=3e4){kvDrawn.clear();setTimeout(kvObs,120)}});
{const pg0=kvPtGo;kvPtGo=async function(){await pg0.apply(this,arguments);if(syOn()){kvDrawn.clear();kvObs()}}}
let kvRepN=0;document.addEventListener('pointerdown',()=>{kvRepN=0},{passive:true});
setInterval(()=>{if(!S.set.animRep||RMq.matches||document.hidden||kvLocked()||kvPt||kvSw||syEdit()||kvRepN>=5)return;
 const vis=[...document.querySelectorAll('#m .chw svg,#m .fch svg,#m svg.kvd')].filter(s=>{const r=s.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});if(!vis.length)return;
 kvRepN++;vis.forEach(s=>{const sig=[...s.querySelectorAll('path')].map(p=>p.getAttribute('d')).join('|');kvDrawn.delete(sig);const g=s.querySelector(':scope>g');if(g&&g.getAnimations)g.getAnimations().forEach(a=>a.cancel());kvDrawIn(s)})},1e4);

/* ---------- toast: newer messages are not hidden early; Undo bar shows the 8 s running out ---------- */
showT=function(msg,undo,ms){const t=$('#toast');clearTimeout(tmr);t.innerHTML='';const s=document.createElement('span');s.textContent=msg;const b=document.createElement('button');b.textContent='Undo';b.className='p s';b.onclick=()=>{hideT();undo()};
 const ln=document.createElement('i');ln.className='tln';ln.style.animationDuration=(ms||8000)+'ms';t.append(s,b,ln);t.hidden=false;tmr=setTimeout(hideT,ms||8000)};
function tNote(msg,btn,fn,ms){const t=$('#toast');clearTimeout(tmr);t.innerHTML='';const s=document.createElement('span');s.textContent=msg;t.append(s);if(btn){const b=document.createElement('button');b.textContent=btn;b.className='p s';b.onclick=()=>{hideT();fn()};t.append(b)}t.hidden=false;tmr=setTimeout(hideT,ms||6000)}

/* ---------- Undo for edits, and safe-to-spend alerts in the Add forms ---------- */
const safeRaw=()=>{const s=sm();return s.av-s.cm-s.gr};
{const ask0=ask;ask=function(title,fs,ok){const ed=/^edit\b/i.test(title),add=/^(add transaction|add from sms|confirm|record)/i.test(title)&&fs.some(f=>f.k=='amt'),snap=ed?JSON.stringify(S):null,set0=ed?JSON.stringify(S.set):null,r0=add?safeRaw():0,n0=S.tx.length;
 ask0.call(this,title,fs,f=>{const r=ok(f);if(!r){
  if(ed)setTimeout(()=>{if(JSON.stringify(S)===snap)return;const setCh=JSON.stringify(S.set)!==set0;showT('Changes saved',()=>{const set=S.set;S=JSON.parse(snap);if(!setCh)S.set=set;mig();save();render()})},60);
  if(add)setTimeout(()=>{const T=S.tx.length>n0?S.tx.find(x=>!x.fo):null;if(T&&T.type=='expense'&&!T.cid&&r0>=0&&safeRaw()<0)tNote(`This takes you UGX ${sh(-safeRaw())} below safe to spend.`,'Why?',safeOpen,9000)},80)}
  return r});
 if(add){const d=$('#dlg'),a=d.querySelector('[name=amt]'),ty=d.querySelector('[name=type]');if(a){const h=document.createElement('small');h.className='sfh';h.hidden=true;a.closest('label').append(h);
  const chk=()=>{const v=pa(a.value)||0,sf=sm().safe;h.hidden=!(v>0&&(!ty||ty.value=='expense')&&v>sf);h.textContent=sf>0?`More than your safe to spend (UGX ${sh(sf)}).`:'You have nothing safe to spend right now.'};a.addEventListener('input',chk);if(ty)ty.addEventListener('change',chk);chk()}}}}

/* Needs attention: a bill due today or overdue that the money cannot cover */
{const sa0=smartAt;smartAt=function(o){sa0(o);try{const t=td(),tot=S.acc.reduce((a,x)=>a+x.b,0);
 S.cm.filter(c=>c.st=='pending'&&c.kind!='Savings'&&c.due&&c.due<=t).forEach(c=>{const need=rem(c),from=c.acc&&S.acc.find(a=>a.id==c.acc);
  if(need>tot)o.push([`${c.title} (UGX ${sh(need)}) is ${c.due<t?'overdue':'due today'} and your accounts cannot cover it.`,'r',"go('money')"]);
  else if(from&&from.b<need)o.push([`${c.title} is ${c.due<t?'overdue':'due today'}: ${from.id} has UGX ${sh(from.b)} of UGX ${sh(need)}. Move money first.`,'a',"xfer()"])})}catch(e){}}}

/* ---------- Same as last time (Quick add) ---------- */
function satList(){const f=addD(td(),-90),g={};S.tx.forEach(t=>{if(t.type!='expense'||t.fo||t.cid||t.gd||t.oo||t.cat=='Savings'||!t.desc||t.date<f)return;const k=t.desc.trim().toLowerCase();(g[k]=g[k]||[]).push(t)});
 return Object.values(g).filter(L=>L.length>=2).sort((a,b)=>b.length-a.length).slice(0,6).map(L=>L[0])}
function satGo(id_){const t=S.tx.find(x=>x.id==id_);if(!t)return;const f=S.tx.find(x=>x.fo==t.id),fe=f?f.amt:0;dlg.close();
 if(acc(t.acc).b<t.amt+fe){txForm({type:'expense',acc:t.acc,amt:t.amt,cat:t.cat,desc:t.desc});return}
 UD(`${t.desc} · UGX ${sh(t.amt)} logged`,()=>{const T=addTx('expense',t.amt,t.acc,t.cat,t.desc,td(),t.oo?{oo:1}:{});if(fe)addFee(T,fe)})}
{const qa0=quickAdd;quickAdd=function(){qa0.apply(this,arguments);const L=satList(),kb=$('#dlg .kb');if(!L.length||!kb)return;
 const box=document.createElement('div');box.innerHTML=`<small style="display:block;margin:14px 0 6px"><b>Same as last time</b> · one tap logs it</small><div class=qacs>${L.map(t=>`<button type=button class="qac sat" onclick="satGo(${t.id})">${CATI[t.cat]||ic('tag')}${E(t.desc)} · ${sh(t.amt)}</button>`).join('')}</div>`;
 const again=[...kb.querySelectorAll('small')].find(s=>/^Again$/.test(s.textContent.trim()));if(again){again.nextElementSibling&&again.nextElementSibling.remove();again.replaceWith(box)}else kb.querySelector('.qap').after(box)}}

/* ---------- Share an SMS to KiraVault (Android): manifest share_target sends ?text= ---------- */
(()=>{const q=new URLSearchParams(location.search),txt=[q.get('text'),q.get('title'),q.get('url')].filter(Boolean).join('\n').trim();if(!txt)return;
 history.replaceState(null,'',location.pathname);
 const run=()=>{if(document.body.classList.contains('locked')||$('#sp')||$('#sgo')||(dlg.open&&!/Welcome|setup/i.test(dlg.textContent))){setTimeout(run,600);return}
  if(dlg.open)dlg.close();smsLike(txt)?smsFlow(txt):(quickAdd(),setTimeout(()=>{const ta=$('#qa-t');if(ta){ta.value=txt;qaPrev()}},80))};
 setTimeout(run,800)})();

/* ---------- One-tap backup: save straight to Downloads and confirm ---------- */
function bakNow(){bak(1);showOk(`Backup saved to Downloads (kiravault-${td()}.json)`)}

/* ---------- Install card: one line, Install (or How) and ✕ ---------- */
instCard=function(){if(S.set.ih||isApp())return'';const how=isIos()?'In Safari, tap Share, then Add to Home Screen.':'In your browser menu, choose Install app or Add to Home screen.';
 return`<div class="card inl">${ic('phone')}<b>Install KiraVault</b><span style="flex:1"></span>${ipE?`<button class="s p" onclick="ihInst()">Install</button>`:`<button class=s onclick="alert('${how}')">How</button>`}<button class=kx aria-label="Dismiss" onclick="ihGo()">✕</button></div>`};

/* ---------- Settings grouped into sections ---------- */
const STGRP=[['Money',[['cur','cash','Currency',()=>S.set.cur=='USD'?'USD':'UGX'],['acc','wallet','Accounts & balances',''],['cats','tag','Categories & sources','']]],
 ['Work & documents',[['docs','doc','Documents & invoices','']]],
 ['App',[['home','folder','Screen layouts',''],['nf','clock','Notifications & alerts',()=>{const c=nfc();return c.on||c.ph?'On':'Off'}],['ai','sparkle','Aris (AI assistant)',()=>aic().on?'Online':'Offline'],['anim','bolt','Animations',()=>anOn()?'On':'Off']]],
 ['Data & security',[['sync','repeat','Cloud sync',()=>syTxt()],['bak','folder','Backup & export',()=>bkTxt()],['sec','check','Security & PIN',()=>lkS?'On':'Off']]],
 ['About',[['about','star','About KiraVault',()=>'v'+APP_VER]]]];
{const vm0=V.more;V.more=()=>{if(stg)return vm0();const nm=(S.set.name||'').trim(),on=navigator.onLine;
 const row=([k,i,l,v])=>`<div class=sr onclick="stGo('${k}')"><i>${ic(i)}</i><b>${l}</b><small ${k=='cur'?'data-nocur=1':''}>${E(typeof v=='function'?v():v)}</small><em>›</em></div>`;
 return`<h1>Settings</h1>${bkBanner()}<div class="card pf" onclick="stGo('profile')"><div class=av>${E((nm[0]||'K').toUpperCase())}</div><div style="flex:1"><b style="font-size:17px">${E(nm||'Your name')}</b><br><small>Profile, preferences, kinds of work</small></div><em>›</em></div>`
 +STGRP.map(([g,R])=>`<div class=sgh>${g}</div><div class="card stp">${R.map(row).join('')}</div>`).join('')
 +`<small class=sto><i class="asd${on?' on':''}"></i>${on?'Online':'Offline'} · works either way · ${syOn()?'synced to your account':aic().on?'only your AI questions leave this device':'everything stays on this device'}</small>`}}
{const r3=render;render=function(){const o=r3.apply(this,arguments);if(tab!='ins')setTimeout(kvDrawAll,90);return o}}
