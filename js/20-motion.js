/* KiraVault · js/20-motion.js
   Motion (from v2.1.8): screen transitions, count-up numbers, goal/bill celebrations,
   swipe a transaction (right = Edit, left = Delete with Undo), pull down to sync, charts that draw themselves.
   Everything respects the device "reduce motion" setting.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ===== v60: motion ===== */
const RMq=matchMedia('(prefers-reduced-motion:reduce)');let mvT=null;
function mvAnim(){
 if(RMq.matches)return;
 const m=$('#m');if(!m)return;
 m.classList.remove('mv','bf');void m.offsetWidth;
 if(tab=='home'){const els=[];[...m.children].forEach(c=>{if(c.classList&&c.classList.contains('hcs'))els.push(...c.children);else els.push(c)});els.slice(0,14).forEach((el,i)=>{el.style.animationDelay=i*45+'ms';el.classList.add('ci')})}
 else m.classList.add('mv');
 m.classList.add('bf');try{cuRun()}catch{}clearTimeout(mvT);
 mvT=setTimeout(()=>{m.classList.remove('bf','mv');m.querySelectorAll('.ci').forEach(e=>{e.classList.remove('ci');e.style.animationDelay=''})},1200)}
{const go0=go;go=function(t){const ch=t!==tab;go0.apply(this,arguments);if(ch)mvAnim()};
 const sg0=stGo;stGo=function(){const p=stg;sg0.apply(this,arguments);if(stg!==p)mvAnim()};
 const un0=unlockNow;unlockNow=function(){un0.apply(this,arguments);mvAnim()};
 const r0=render;let thP=null;
 render=function(){const d=S.set.mode=='dark'||(S.set.mode=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches),k=d+'|'+S.set.accent;
  if(thP!==null&&k!==thP&&document.startViewTransition&&!RMq.matches){thP=k;try{document.startViewTransition(()=>{r0();clCheck()});return}catch{}}
  thP=k;r0();clCheck()}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled||!navigator.vibrate||b.closest('.kp'))return;const t=(b.textContent||'').trim();if(/^(delete|remove|erase|clear all|reset)/i.test(t))navigator.vibrate([22,40,22]);else if(b.classList.contains('p')||/^(save|add|pay|record|mark|done|create|confirm|received|apply|log)\b/i.test(t))navigator.vibrate(12)},true);

/* ===== v61: count-up numbers + goal/bill celebration ===== */
let clM=null;
function cuRun(){
 if(RMq.matches)return;
 const L=[];
 document.querySelectorAll('#m .sc b,#m .hero b,#m .grid b,#m .chs b').forEach(b=>{[...b.childNodes].forEach(n=>{
  if(n.nodeType!==3)return;
  const mt=n.nodeValue.match(/^(\s*)(-?)(\d[\d,]*(?:\.\d+)?)([KM]?)(\s*)$/);if(!mt)return;
  const v=parseFloat(mt[3].replace(/,/g,'')),d=(mt[3].split('.')[1]||'').length,c=mt[3].includes(',');
  if(!isFinite(v)||v<=0)return;
  L.push({n,o:n.nodeValue,v,f:x=>mt[1]+mt[2]+(c?x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):x.toFixed(d))+mt[4]+mt[5]})})});
 if(!L.length)return;
 L.forEach(i=>{i.n.nodeValue=i.f(0)});
 const t0=performance.now()+120,D=750,st=t=>{let live=false;L.forEach(i=>{if(!i.n.isConnected)return;const p=Math.min(Math.max((t-t0)/D,0),1);i.n.nodeValue=p>=1?i.o:i.f(i.v*(1-Math.pow(1-p,3)));if(p<1)live=true});if(live)requestAnimationFrame(st)};
 requestAnimationFrame(st)}
function clMap(){
 const o={};
 (S.gl||[]).forEach(g=>{if(g.target>0)o['g'+g.id]=g.saved>=g.target});
 (S.cm||[]).forEach(c=>{if(c.amt>0)o['b'+c.id]=c.st=='paid'||c.paid>=c.amt});
 (S.pr||[]).forEach(p=>{try{if(p.src!='Job'&&p.amt>0)o['p'+p.id]=paid(p)>=p.amt}catch{}});
 return o}
function clLabel(k){
 const i=k.slice(1);
 if(k[0]=='g'){const g=S.gl.find(x=>x.id==i);return g?'Goal reached: '+g.name:''}
 if(k[0]=='b'){const c=S.cm.find(x=>x.id==i);return c?(c.kind=='Savings'?'Saved in full: ':'Paid in full: ')+c.title:''}
 const p=S.pr.find(x=>x.id==i);return p?'Fully paid: '+p.title:''}
function clCheck(){
 let n;try{n=clMap()}catch{return}
 const o=clM;clM=n;if(!o)return;
 const hit=Object.keys(n).filter(k=>n[k]&&o[k]===false);
 if(!hit.length)return;
 let t='';try{t=clLabel(hit[0])}catch{}
 if(t)clFire(t+(hit.length>1?'  +'+(hit.length-1)+' more':''))}
function clFire(msg){
 try{navigator.vibrate&&navigator.vibrate([30,50,30,50,90])}catch{}
 const d=document.createElement('div');d.className='cel';
 d.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+E(msg)+'</b>';
 document.body.appendChild(d);
 if(!RMq.matches){
  const w=document.createElement('div');w.className='cfw';const CL=['#5CF0B0','#3D5AFE','#F59E0B','#E5484D','#7C5CF5','#0FB5A0'];
  for(let i=0;i<28;i++){const e=document.createElement('i');e.className='cf';const s=e.style;
   s.setProperty('--x',(Math.random()*300-150).toFixed(0)+'px');s.setProperty('--u',(-60-Math.random()*90).toFixed(0)+'px');s.setProperty('--y',(90+Math.random()*190).toFixed(0)+'px');s.setProperty('--r',(Math.random()*720-360).toFixed(0)+'deg');
   s.background=CL[i%CL.length];s.animationDelay=(Math.random()*.12).toFixed(2)+'s';w.appendChild(e)}
  document.body.appendChild(w);setTimeout(()=>w.remove(),1500)}
 setTimeout(()=>d.classList.add('out'),2800);setTimeout(()=>d.remove(),3300)}
clCheck();

/* ===== v2.1.8: swipe a transaction, pull down to sync, charts that draw themselves ===== */
const kvEase='cubic-bezier(.22,.8,.2,1)',kvSpring='cubic-bezier(.34,1.56,.64,1)', /* the spring overshoots a little, then settles */
 kvBuzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}},
 kvLocked=()=>document.body.classList.contains('locked')||!!document.querySelector('dialog[open]'),
 kvNap=ms=>new Promise(r=>setTimeout(r,ms));

/* --- 1. swipe a transaction: right = Edit, left = Delete (with Undo) --- */
function kvWrap(h){
 const t=document.createElement('template');t.innerHTML=h;
 t.content.querySelectorAll('.k9txr').forEach(r=>{
  const m=(r.getAttribute('onclick')||'').match(/txMenu\((\d+)\)/);if(!m)return;
  const w=document.createElement('div');w.className='kvsw';w.dataset.id=m[1];
  w.innerHTML='<div class=kvsb aria-hidden=true><span class=kvse>✎ Edit</span><span class=kvsd>Delete 🗑</span></div>';
  r.replaceWith(w);w.appendChild(r)});
 let seen=0;try{seen=localStorage.getItem('kvSwHint')}catch{}
 const c=t.content.querySelector('.k9txl');
 if(c&&!seen&&matchMedia('(pointer:coarse)').matches){const x=document.createElement('small');x.className='kvhint';x.textContent='Tip: swipe a row right to edit, left to delete';c.before(x)}
 return t.innerHTML}
{const hl1=hlHTML;hlHTML=function(){return kvWrap(hl1.apply(this,arguments))}}
function kvHintDone(){try{localStorage.setItem('kvSwHint','1')}catch{}document.querySelectorAll('.kvhint').forEach(x=>x.remove())}
function kvSnap(el,from,done){ /* spring back to rest */
 el.style.transform='';
 if(RMq.matches||!el.animate){done&&done();return}
 const a=el.animate([{transform:`translateX(${from}px)`},{transform:'translateX(0)'}],{duration:460,easing:kvSpring});
 a.onfinish=a.oncancel=()=>done&&done()}
let kvSw=null,kvSwT=0;
document.addEventListener('pointerdown',e=>{
 if(kvSw||(e.pointerType=='mouse'&&e.button)||kvLocked())return;
 const r=e.target.closest&&e.target.closest('.kvsw>.k9txr');if(!r)return;
 kvSw={r,w:r.parentNode,id:+r.parentNode.dataset.id,x:e.clientX,y:e.clientY,pid:e.pointerId,lock:0,dx:0,eff:0,past:false,TH:Math.min(110,Math.max(76,r.offsetWidth*.26))}},{passive:true});
document.addEventListener('pointermove',e=>{
 const s=kvSw;if(!s||e.pointerId!==s.pid)return;
 const dx=e.clientX-s.x,dy=e.clientY-s.y;
 if(!s.lock){
  if(Math.abs(dx)<9&&Math.abs(dy)<9)return;
  if(Math.abs(dy)>Math.abs(dx)){kvSw=null;return}   /* it is a scroll, not a swipe */
  s.lock=1;try{s.r.setPointerCapture(s.pid)}catch{}s.w.classList.add('on')}
 s.dx=dx;const a=Math.abs(dx);
 s.eff=Math.sign(dx)*(a<=s.TH?a:s.TH+(a-s.TH)*.3);   /* rubber band past the commit point */
 s.r.style.transform=`translateX(${s.eff}px)`;
 s.w.dataset.dir=dx>0?'e':'d';s.w.style.setProperty('--p',Math.min(a/s.TH,1).toFixed(3));
 const past=a>=s.TH;if(past!==s.past){s.past=past;s.w.classList.toggle('past',past);if(past)kvBuzz(14)}},{passive:true});
function kvSwEnd(e){
 const s=kvSw;if(!s||e.pointerId!==s.pid)return;kvSw=null;
 if(!s.lock)return;kvSwT=Date.now();
 const commit=e.type=='pointerup'&&s.past;
 s.w.classList.remove('on','past');
 const reset=()=>{s.w.style.removeProperty('--p');delete s.w.dataset.dir};
 if(!commit){kvSnap(s.r,s.eff,reset);return}
 kvHintDone();
 if(s.dx>0){kvSnap(s.r,s.eff,reset);editTx(s.id);return}
 /* delete: slide out, close the gap, then delete with the normal 8 second Undo */
 kvBuzz(22);
 const go=()=>UD('Transaction deleted',()=>{const x=S.tx.find(x=>x.id==s.id);if(x)delTx(x)});
 if(RMq.matches){go();return}
 const W=s.w.offsetWidth,h=s.w.offsetHeight;
 s.w.classList.add('on');s.w.dataset.dir='d';s.w.classList.add('past');
 s.r.style.transition='transform .22s ease-in';s.r.style.transform=`translateX(${-W-40}px)`;
 setTimeout(()=>{s.w.style.height=h+'px';void s.w.offsetHeight;s.w.style.transition='height .22s ease,opacity .22s';s.w.style.height='0';s.w.style.opacity='0'},200);
 setTimeout(go,440)}
document.addEventListener('pointerup',kvSwEnd);document.addEventListener('pointercancel',kvSwEnd);
document.addEventListener('click',e=>{if(Date.now()-kvSwT<400){e.stopPropagation();e.preventDefault()}},true); /* a swipe must not also be a tap */

/* --- 2. pull down to sync --- */
const kvPT=58,kvPM=120,
 kvIcArrow='<svg viewBox="0 0 24 24"><path d="M12 5v13M6.5 12.5 12 18l5.5-5.5"/></svg>',
 kvIcSpin='<svg viewBox="0 0 24 24"><circle cx=12 cy=12 r=8 stroke-dasharray="38 14"/></svg>',
 kvIcOk='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
 kvIcNo='<svg viewBox="0 0 24 24"><path d="M12 6v7M12 17.5v.01"/></svg>';
let kvPt=null,kvPtBusy=false;
function kvPtEl(){let e=document.getElementById('kvptr');if(!e){e=document.createElement('div');e.id='kvptr';e.setAttribute('aria-hidden','true');e.innerHTML=kvIcArrow;document.body.appendChild(e)}return e}
function kvPtPos(p,ease){ /* p = how far the indicator has been pulled, in px */
 const e=kvPtEl(),f=Math.min(p/kvPT,1);
 e.style.transition=ease?'transform .42s '+kvSpring+',opacity .25s':'none';
 e.style.opacity=Math.min(p/22,1);
 e.style.transform=`translateY(${p-70}px) scale(${(1-.1*f).toFixed(3)},${(1+.16*f).toFixed(3)})`;   /* stretches as you pull */
 const sv=e.firstElementChild;if(sv&&!e.classList.contains('spin'))sv.style.transform=`rotate(${(f*180).toFixed(0)}deg)`}
document.addEventListener('touchstart',e=>{
 if(kvPtBusy||e.touches.length!=1||window.scrollY>0||kvLocked()||(e.target.closest&&e.target.closest('input,textarea,select,.chw')))return;
 kvPt={x:e.touches[0].clientX,y:e.touches[0].clientY,on:0,p:0,past:false}},{passive:true});
document.addEventListener('touchmove',e=>{
 const s=kvPt;if(!s)return;
 const dx=e.touches[0].clientX-s.x,dy=e.touches[0].clientY-s.y;
 if(!s.on){
  if(dy<0||window.scrollY>0||(Math.abs(dx)>10&&Math.abs(dx)>dy)){kvPt=null;return}
  if(dy<12)return;s.on=1}
 if(e.cancelable)e.preventDefault();
 s.p=kvPM*(1-Math.exp(-(dy-12)/150));   /* resistance grows the further you pull */
 kvPtPos(s.p);
 const past=s.p>=kvPT;if(past!==s.past){s.past=past;if(past)kvBuzz(12)}},{passive:false});
function kvPtEnd(){const s=kvPt;kvPt=null;if(!s||!s.on)return;if(s.p>=kvPT)kvPtGo();else kvPtPos(0,1)}
document.addEventListener('touchend',kvPtEnd);document.addEventListener('touchcancel',kvPtEnd);
function kvNote(m){const t=$('#toast');t.innerHTML='';const x=document.createElement('span');x.textContent=m;t.append(x);t.hidden=false;clearTimeout(tmr);tmr=setTimeout(hideT,4500)}
async function kvPtGo(){
 kvPtBusy=true;const e=kvPtEl(),t0=Date.now();let ok=true,msg='';
 e.innerHTML=kvIcSpin;e.classList.add('spin');e.style.transition='transform .3s '+kvSpring;e.style.opacity=1;e.style.transform='translateY(14px)';
 try{
  if(!syOn()){ok=false;msg='Cloud sync is off. Turn it on in Settings › Cloud sync.'}
  else if(syBusy){const w=Date.now();while(syBusy&&Date.now()-w<8000)await kvNap(150)}
  else{syMsg='';await syRun(1);if(syMsg&&!/^Synced/.test(syMsg)&&syMsg!='Syncing…'){ok=false;msg=syMsg}}
 }catch(err){ok=false;msg='Sync failed. Try again.'}
 await kvNap(Math.max(0,650-(Date.now()-t0)));
 e.classList.remove('spin');e.innerHTML=ok?kvIcOk:kvIcNo;
 if(ok)showOk('Synced just now');else kvNote(msg);
 await kvNap(ok?700:1000);kvPtPos(0,1);await kvNap(450);e.innerHTML=kvIcArrow;kvPtBusy=false}

/* --- 3. charts that draw themselves (Insights). Plays when a chart first appears or its data changes --- */
const kvDrawn=new Set();
function kvDrawIn(svg){
 const all=[...svg.querySelectorAll('path')],sig=all.map(p=>p.getAttribute('d')).join('|');
 if(!sig||kvDrawn.has(sig)||!svg.animate)return;kvDrawn.add(sig);
 const P=all.filter(p=>!p.closest('[id$="-x"]')),
  lines=P.filter(p=>p.getAttribute('fill')==='none'&&!p.hasAttribute('stroke-dasharray')),
  fills=P.filter(p=>/^url/.test(p.getAttribute('fill')||'')),
  dashed=P.filter(p=>p.hasAttribute('stroke-dasharray')),
  dots=[...svg.querySelectorAll(':scope>circle')];
 if(lines.some(p=>p.hasAttribute('vector-effect'))){
  /* stretched charts (forecast, pace): reveal left to right */
  const els=[...svg.children].filter(n=>/^(path|circle)$/i.test(n.tagName));if(!els.length)return;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');svg.insertBefore(g,els[0]);els.forEach(n=>g.appendChild(n));
  g.animate([{clipPath:'inset(-4px 100% -4px -4px)'},{clipPath:'inset(-4px -4px -4px -4px)'}],{duration:1000,easing:kvEase,fill:'backwards'})}
 else lines.forEach((p,i)=>{p.setAttribute('pathLength','1');
  p.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:900,delay:i*140,easing:kvEase,fill:'backwards'})});
 fills.concat(dashed).forEach(p=>p.animate([{opacity:0}],{duration:700,delay:350,easing:'ease-out',fill:'backwards'}));
 dots.forEach(d=>{d.style.transformBox='fill-box';d.style.transformOrigin='center';
  d.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}],{duration:380,delay:820,easing:kvSpring,fill:'backwards'})})}
function kvDrawAll(){if(RMq.matches||tab!='ins')return;document.querySelectorAll('#m .chw svg,#m .fch svg,#m svg.kvd').forEach(kvDrawIn)}
{const r2=render;render=function(){const o=r2.apply(this,arguments);if(tab=='ins')setTimeout(kvDrawAll,90);return o}}
if(tab=='ins')setTimeout(kvDrawAll,90);

