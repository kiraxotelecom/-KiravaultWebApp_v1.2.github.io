/* KiraVault · js/05-settings-assistant.js
   settings pages, currency, charts, offline assistant
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ===== v40: organised Settings, USD display ===== */
function shU(v){const a=Math.abs(v);return(v<0?'-':'')+(a>=1e6?(a/1e6).toFixed(1).replace(/\.0$/,'')+'M':a>=1e3?(a/1e3).toFixed(a>=1e4?0:1).replace(/\.0$/,'')+'K':a>=100?Math.round(a):a.toFixed(2).replace(/\.00$/,''))}
const cx=s=>S.set&&S.set.cur=='USD'?String(s).replace(/UGX/g,'USD'):s;
function curFx(){if(!(S.set&&S.set.cur=='USD'))return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),L=[];let n;while(n=w.nextNode()){if(n.nodeValue.includes('UGX')&&!n.parentElement.closest('[data-nocur],script,style,textarea'))L.push(n)}L.forEach(n=>n.nodeValue=n.nodeValue.replace(/UGX/g,'USD'))}
new MutationObserver(curFx).observe(document.body,{childList:true,subtree:true,characterData:true});
const alert0=window.alert.bind(window);window.alert=m=>alert0(xr()?String(m).replace(/UGX/g,'USD'):m);

/* ===== v42: settings pages with an explicit Save button ===== */
let stOk=null,dcur=null;
const stBar=k=>`<div class=kst><small id=kse class=r hidden></small><button id=ksb class="p kbtn" onclick="stSave('${k}')" disabled>${stOk&&stOk.k==k?'✓ All changes saved':'Save changes'}</button></div>`,
 stBan=k=>stOk&&stOk.k==k?`<div class=kok><b>✓</b><div><b>Saved</b><small>${E(stOk.m)}</small></div></div>`:'';
function showOk(m){const t=$('#toast');t.innerHTML='';const x=document.createElement('span');x.textContent='✓ '+m;t.append(x);t.hidden=false;clearTimeout(tmr);tmr=setTimeout(hideT,3500)}
function stDirty(){const b=$('#ksb');return !!(b&&!b.disabled)}
function stGo(k){if(stDirty()&&!confirm('Leave without saving your changes?'))return;stg=k;dcur=null;stOk=null;render();scrollTo(0,0)}
function curPick(k){dcur=k;[...$('#cr-t').children].forEach(b=>b.classList.toggle('on',b.textContent==k));stChk('cur')}
function stChk(k){let d=false;
 if(k=='cur'){const r=parseFloat(String($('#cr-r').value).replace(/,/g,''))||0,sc=S.set.cur=='USD'?'USD':'UGX',sr=+S.set.rate>0?+S.set.rate:0;d=dcur!=sc||(r>0?r!=sr:sr>0);const p=$('#cr-p');if(p)p.textContent=r>0?`1 USD = UGX ${r.toLocaleString('en-US')} · UGX 100,000 = USD ${(100000/r).toFixed(2)}`:'Enter the rate to switch to US dollars.'}
 else if(k=='acc')d=[...document.querySelectorAll('.kai')].some(el=>el.value.trim()!==el.dataset.o);
 else if(k=='profile')d=$('#pf-n').value.trim()!=(S.set.name||'')||$('#pf-m').value!=S.set.mode||$('#pf-a').value!=S.set.accent;
 const b=$('#ksb');if(b){b.disabled=!d;b.textContent=d?'Save changes':(stOk&&stOk.k==k?'✓ All changes saved':'Save changes')}
 const e=$('#kse');if(e)e.hidden=true}
function stInit(){if(tab=='more'&&['cur','acc','profile'].includes(stg))stChk(stg)}
function stSave(k){const er=m=>{const e=$('#kse');e.textContent=m;e.hidden=false};
 if(k=='cur'){const r=parseFloat(String($('#cr-r').value).replace(/,/g,''))||0;
  if(dcur=='USD'&&!(r>0))return er('Enter the exchange rate to show amounts in US dollars.');
  if(r>0&&r<10)return er('That rate looks too small. Enter how many UGX make 1 USD, like 3,700.');
  S.set.cur=dcur;S.set.rate=r>0?r:0;
  stOk={k,m:dcur=='USD'?`Amounts now show in US dollars at 1 USD = UGX ${r.toLocaleString('en-US')}.`:'Amounts now show in Uganda shillings (UGX).'}}
 else if(k=='acc'){const ch=[];
  for(const el of document.querySelectorAll('.kai')){if(el.value.trim()===el.dataset.o)continue;const raw=el.value.trim(),v=pa(raw);if(!raw||(!v&&!/^[\s0.,]*$/.test(raw)))return er('Enter a valid amount for '+el.dataset.n+', like 250k or 1.5m.');ch.push([el.dataset.n,v])}
  ch.forEach(([n,v])=>adjB(n,v));stOk={k,m:'Balances updated: '+S.acc.map(a=>a.id+' UGX '+F(a.b)).join(' · ')}}
 else if(k=='profile'){S.set.name=$('#pf-n').value.trim();S.set.mode=$('#pf-m').value;S.set.accent=$('#pf-a').value;stOk={k,m:'Profile and appearance updated.'}}
 dcur=null;save();showOk(stOk.m)}
function curPg(){const r=+S.set.rate>0?+S.set.rate:0,c=S.set.cur=='USD'?'USD':'UGX';if(dcur===null)dcur=c;
 return`<div data-nocur=1>${stBan('cur')}<div class=card><small style="display:block">Show amounts in</small><div class=tabs id=cr-t style="margin:8px 0 12px">${['UGX','USD'].map(k=>`<button type=button class="${dcur==k?'on':''}" onclick="curPick('${k}')">${k}</button>`).join('')}</div><label>Exchange rate (UGX for 1 USD)<input id=cr-r inputmode=decimal placeholder="e.g. 3,700" value="${r||''}" oninput="stChk('cur')" autocomplete=off></label><small id=cr-p style="display:block;margin-top:8px"></small></div>${stBar('cur')}${tinCard()}${rateCard()}<small>Your data is always saved in UGX. This changes how amounts are shown and typed.</small></div>`}
function accPg(){return`<div>${stBan('acc')}<div class=card style="display:flex;align-items:center;gap:10px"><span style="font-size:22px">🧭</span><div style="flex:1"><b style="display:block">First-time setup</b><small>Balances, salary, bills and a goal in one go</small></div><button class=s onclick="obOpen()">Run</button></div><div class=card><small>Set what you hold in each account right now.</small>${S.acc.map(a=>{const v=xr()&&!tinU()?(a.b/xr()).toFixed(2):String(a.b);return`<label>${E(a.id)} (UGX)<input class=kai data-n="${E(a.id)}" data-o="${v}" inputmode=decimal value="${v}" oninput="stChk('acc')" autocomplete=off></label>`}).join('')}</div>${adjLog()}${stBar('acc')}</div>`}
function profPg(){const o=(id,l,k,v)=>`<label>${l}<select id="${id}" onchange="stChk('profile')">${v.map(x=>`<option${S.set[k]==x?' selected':''}>${x}</option>`).join('')}</select></label>`;
 return`${stBan('profile')}<div class=card><label>Your name<input id=pf-n value="${E(S.set.name||'')}" oninput="stChk('profile')" autocomplete=off></label>${o('pf-m','Theme','mode',['auto','light','dark'])}${o('pf-a','Accent colour','accent',Object.keys(AC))}</div>${stBar('profile')}`}

let stg='';
const MORE_ALL=V.more,nh2=x=>(x||'').replace(/^<h3>.*?<\/h3>/,''),
 SI2={p:'<circle cx=12 cy=8 r=4 /><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',c:'<circle cx=12 cy=12 r=9 /><path d="M15 9.5c-.5-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3.1-1.6M12 6v2M12 16v2"/>',w:IS.money,h:IS.home,l:'<rect x=5 y=11 width=14 height=10 rx=2 /><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',b:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',i:'<circle cx=12 cy=12 r=9 /><path d="M12 11v6M12 7.5v.5"/>'};
function stSects(){const ps=MORE_ALL().split(/(?=<h3>)/),o={top:ps[0].replace('<h1>Settings</h1>','').replace(bkBanner(),'')};ps.slice(1).forEach(x=>{const m=x.match(/^<h3>(.*?)<\/h3>/);if(m)o[m[1]]=x});return o}
const STG={profile:['Profile & Preferences',o=>profPg()+(o['Kind of work (optional)']||'')+(o['Quick add memory']||'')],cur:['Currency',curPg],acc:['Accounts & balances',accPg],home:['Screen layouts',o=>nh2(o['Home layout'])+(o['Finance Overview layout']||'')+(o['Insights layout']||'')],sec:['Security & PIN',o=>nh2(o['App lock'])],bak:['Backup & Export',o=>(o['Backup']||'')+(o['Export and reminders']||'')+(o['Data']||'')],about:['About KiraVault',o=>nh2(o['About KiraVault'])]};
V.more=()=>{const o=stSects();
 if(stg&&STG[stg])return`<div class=top style="margin-bottom:12px"><button class=s onclick="stGo('')">‹ Settings</button><b>${STG[stg][0]}</b><span style="width:70px"></span></div>`+STG[stg][1](o);
 const nm=(S.set.name||'').trim(),on=navigator.onLine,sw=!!(navigator.serviceWorker&&navigator.serviceWorker.controller),
 R=[['cur','c','Currency',S.set.cur=='USD'?'USD':'UGX'],['acc','w','Accounts & balances',''],['home','h','Screen layouts',''],['sec','l','Security & PIN',lkS?'On':'Off'],['cats','t','Categories & sources',''],['docs','d','Documents',''],['bak','b','Backup & Export',bkTxt()],['sync','b','Cloud sync',typeof syTxt=='function'?syTxt():''],['about','i','About KiraVault',typeof APP_VER!='undefined'?'v'+APP_VER:'']];
 return`<h1>Settings</h1>${bkBanner()}<div class="card pf" onclick="stGo('profile')"><div class=av>${E((nm[0]||'K').toUpperCase())}</div><div style="flex:1"><b style="font-size:17px">${E(nm||'Your name')}</b><br><small>Profile &amp; preferences</small></div><em>›</em></div>`
 +`<div class="card stp">${R.map(([k,i,l,v])=>`<div class=sr onclick="stGo('${k}')"><i><svg viewBox="0 0 24 24">${SI2[i]}</svg></i><b>${l}</b><small ${k=='cur'?'data-nocur=1':''}>${v}</small><em>›</em></div>`).join('')}</div>`
 +`<div class="card offc"><div class=top><b>${on?'🟢 Online':'🟠 Offline'} · works either way</b></div><small>Everything is saved on this device and nothing is sent anywhere.${sw?' The app is stored for offline use.':' Open it once online to store it for offline use.'}</small></div>`};
const go2=go;go=function(k){if(k=='more'||tab=='more'){stg=k=='more'?'':stg;dcur=null;stOk=null}return go2.apply(this,arguments)};
addEventListener('online',()=>tab=='more'&&render());addEventListener('offline',()=>tab=='more'&&render());
curFx();


/* ===== v42: smarter advisor ===== */
function adv(){const o=adv_old(),t=td(),n=+t.slice(8),Y=+t.slice(0,4),M=+t.slice(5,7),dm=dim(Y,M-1),dl=dm-n+1,s=sm(),m=mtot(ym0(0)),pm=mtot(ym0(-1)),extra=[];
 const sp=gp(m.t.filter(x=>x.type=='expense'&&!x.oo),x=>x.cat||'Others'),tot=sp.reduce((a,x)=>a+x[1],0);
 if(tot>0&&sp.length>1&&sp[0][1]/tot>=.4)extra.push([`${sp[0][0]} takes ${Math.round(sp[0][1]/tot*100)}% of your spending this month (UGX ${F(sp[0][1])}). That is where a small cut saves the most.`,'blue']);
 if(n>=5&&m.e>0){const proj=m.e/n*dm;extra.push([`At this pace you will spend about UGX ${F(proj)} this month${pm.e?` (${proj>pm.e?'up':'down'} ${Math.abs(Math.round((proj/pm.e-1)*100))}% on last month)`:''}.`,pm.e&&proj>pm.e*1.15?'amber':'blue'])}
 if(m.i>0){const rate=Math.round((m.i-m.e)/m.i*100);extra.push([rate>=20?`You are keeping ${rate}% of what you earn this month. Strong. Moving some into a goal locks it in.`:rate>=0?`You are keeping ${rate}% of what you earn this month. Aim for 20% if you can.`:`You are spending ${Math.round(m.e/m.i*100)}% of what you earn this month (savings rate ${rate}%).`,rate>=20?'green':rate>=0?'blue':'amber'])}
 const dw=Array(7).fill(0),dc=Array(7).fill(0);S.tx.filter(x=>x.type=='expense'&&!x.oo&&x.date>=addD(t,-60)).forEach(x=>{const d=new Date(x.date+'T00:00').getDay();dw[d]+=x.amt;dc[d]++});
 const dn=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'],bi=dw.indexOf(Math.max(...dw));if(dw[bi]>0&&dc.filter(c=>c).length>=4&&dw[bi]/(dw.reduce((a,x)=>a+x,0)||1)>.24)extra.push([`${dn[bi]} are your heaviest spending day over the last 2 months.`,'blue']);
 S.gl.filter(g=>g.saved<g.target).forEach(g=>{const e=goalTxt(g);if(e)extra.push([`${g.name}: ${e}`,'blue'])});
 const ssum=S.cm.filter(c=>c.kind=='Subscription'&&c.st=='pending');if(ssum.length>=3)extra.push([`You have ${ssum.length} subscriptions costing UGX ${F(ssum.reduce((a,c)=>a+c.amt,0))} a cycle. Cancel the ones you did not use this month.`,'amber']);
 return[...o,...extra].slice(0,14)}
/* ===== v47: smooth charts, true percentages, smarter assistant ===== */
/* Percentages are never capped: 130% and -200% are shown as they are. Only the bar fill is capped (and striped when it overflows). */
const PCT=x=>(Number.isFinite(x)?Math.round(x*100):0)+'%',
 SPCT=x=>Number.isFinite(x)?(x>0?'+':x<0?'-':'')+Math.abs(Math.round(x*100))+'%':'',
 CHG=(a,b)=>b?(a-b)/Math.abs(b):null,
 goalTxt=g=>goalEta(g).replace(/<br>/g,'').replace(/<[^>]+>/g,'').trim();

/* ---------- smooth area chart engine ---------- */
const CH={};
function chScale(lo,hi,zero){if(zero)lo=Math.min(lo,0);if(hi<=lo)hi=lo+1;const raw=(hi-lo)/4,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p,a=Math.floor(lo/st+1e-9)*st,b=Math.ceil(hi/st-1e-9)*st,t=[];for(let v=a;v<=b+st/2;v+=st)t.push(Math.round(v*100)/100);return{a,b,t}}
function chMono(P){const n=P.length;if(n<2)return'';const dx=[],m=[],t=[];for(let i=0;i<n-1;i++){dx[i]=P[i+1][0]-P[i][0];m[i]=(P[i+1][1]-P[i][1])/dx[i]}
 t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
 for(let i=0;i<n-1;i++){if(m[i]==0){t[i]=t[i+1]=0}else{const a=t[i]/m[i],b=t[i+1]/m[i],s=a*a+b*b;if(s>9){const k=3/Math.sqrt(s);t[i]=k*a*m[i];t[i+1]=k*b*m[i]}}}
 const r=v=>Math.round(v*10)/10;let d=`M${r(P[0][0])},${r(P[0][1])}`;
 for(let i=0;i<n-1;i++)d+=`C${r(P[i][0]+dx[i]/3)},${r(P[i][1]+t[i]*dx[i]/3)} ${r(P[i+1][0]-dx[i]/3)},${r(P[i+1][1]-t[i+1]*dx[i]/3)} ${r(P[i+1][0])},${r(P[i+1][1])}`;return d}
function chart(id,o){const labels=o.labels,series=o.series,n=labels.length;if(n<2)return'<br><small>Not enough data yet. Check back tomorrow.</small>';
 const W=340,H=178,ml=40,mr=12,mt=12,mb=26,iw=W-ml-mr,ih=H-mt-mb,all=series.flatMap(s=>s.v),sc=chScale(Math.min(...all),Math.max(...all),o.zero!==0),X=i=>ml+i/(n-1)*iw,Y=v=>mt+(sc.b-v)/(sc.b-sc.a)*ih,xs=labels.map((_,i)=>X(i)),ys=series.map(s=>s.v.map(Y)),yb=Y(sc.a),
  r=v=>Math.round(v*10)/10;
 CH[id]={labels,series,W,ml,iw,n,xs,ys,extra:o.extra};
 const grid=sc.t.map(v=>`<line x1=${ml} x2=${W-mr} y1=${r(Y(v))} y2=${r(Y(v))} stroke="var(--line)" stroke-width=1 ${v==sc.a&&o.zero!==0?'':'stroke-dasharray="3 4"'} /><text x=${ml-7} y=${r(Y(v))+3.5} text-anchor=end>${v==0?'0':sh(v)}</text>`).join(''),
  xt=(o.xl||[]).map(([i,tx],k,a)=>`<text x=${r(X(i))} y=${H-7} text-anchor="${i==0?'start':i==n-1?'end':'middle'}">${E(tx)}</text>`).join(''),
  defs=series.map((s,k)=>`<linearGradient id="${id}g${k}" x1=0 y1=0 x2=0 y2=1><stop offset="0" style="stop-color:var(--${s.c});stop-opacity:.34"/><stop offset="1" style="stop-color:var(--${s.c});stop-opacity:0"/></linearGradient>`).join(''),
  body=series.map((s,k)=>{const P=s.v.map((v,i)=>[xs[i],ys[k][i]]),d=chMono(P);return`<path d="${d}L${r(xs[n-1])},${r(yb)}L${r(xs[0])},${r(yb)}Z" fill="url(#${id}g${k})" /><path d="${d}" fill=none stroke="var(--${s.c})" stroke-width=2.6 stroke-linecap=round stroke-linejoin=round />`}).join(''),
  ends=series.map((s,k)=>`<circle cx=${r(xs[n-1])} cy=${r(ys[k][n-1])} r=3.6 fill="var(--${s.c})" stroke="var(--card)" stroke-width=2 />`).join(''),
  cur=`<g id="${id}-x" style="display:none;pointer-events:none"><line id="${id}-xl" y1=${mt} y2=${mt+ih} stroke="var(--muted)" stroke-width=1 stroke-dasharray="3 3" opacity=.7 />${series.map((s,k)=>`<circle id="${id}-d${k}" r=5 fill="var(--${s.c})" stroke="var(--card)" stroke-width=2.4 />`).join('')}</g>`;
 return`<div class=chw><svg viewBox="0 0 ${W} ${H}" role=img aria-label="${E(o.aria||'Chart')}"><defs>${defs}</defs>${grid}${xt}${body}${ends}${cur}<rect x=${ml} y=0 width=${iw} height=${H-mb} fill=transparent style="touch-action:pan-y;cursor:crosshair" onpointermove="chP(event,'${id}')" onpointerdown="chP(event,'${id}')" onpointerleave="chL(event,'${id}')" /></svg><div class=cht id="${id}-t" hidden></div></div>`}
function chP(e,id){const c=CH[id];if(!c)return;const s=e.currentTarget.ownerSVGElement,r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*c.W,i=Math.max(0,Math.min(c.n-1,Math.round((x-c.ml)/c.iw*(c.n-1)))),g=document.getElementById(id+'-x'),t=document.getElementById(id+'-t');if(!g||!t)return;
 g.style.display='';const px=c.xs[i],l=document.getElementById(id+'-xl');l.setAttribute('x1',px);l.setAttribute('x2',px);c.series.forEach((se,k)=>{const d=document.getElementById(id+'-d'+k);d.setAttribute('cx',px);d.setAttribute('cy',c.ys[k][i])});
 t.hidden=false;t.innerHTML=`<b>${E(c.labels[i])}</b>`+c.series.map(se=>`<span><i style="background:var(--${se.c})"></i>${E(se.n)}<b>${F(se.v[i])}</b></span>`).join('')+(c.extra?c.extra(i):'');
 const w=r.width,tw=t.offsetWidth||140;t.style.left=Math.max(0,Math.min(px/c.W*w-tw/2,w-tw))+'px'}
function chL(e,id){if(e.pointerType&&e.pointerType!='mouse')return;const g=document.getElementById(id+'-x'),t=document.getElementById(id+'-t');if(g)g.style.display='none';if(t)t.hidden=true}

/* ---------- Income vs Expenses card ---------- */
let ivm='d';
const IVM=[['d','Daily'],['c','Running'],['6','6 months'],['12','Year']];
function ivxCard(){
 const ym=ym0(im),[Y,M]=ym.split('-').map(Number),nd=dim(Y,M-1),cur=im==0,last=cur?Math.max(+td().slice(8),1):nd,mn=(y,m)=>new Date(y,m,1).toLocaleString('en',{month:'short'});
 let labels=[],inc=[],exp=[],xl=[],pi=0,pe=0,I=0,Ex=0,sub='';
 if(ivm=='d'||ivm=='c'){
  inc=Array(last).fill(0);exp=Array(last).fill(0);
  mtot(ym).t.forEach(x=>{const d=+x.date.slice(8)-1;if(d>=0&&d<last){if(x.type=='income')inc[d]+=x.amt;else if(x.type=='expense')exp[d]+=x.amt}});
  I=inc.reduce((a,x)=>a+x,0);Ex=exp.reduce((a,x)=>a+x,0);
  if(ivm=='c')for(let i=1;i<last;i++){inc[i]+=inc[i-1];exp[i]+=exp[i-1]}
  const mm=mn(Y,M-1);labels=inc.map((_,i)=>`${i+1} ${mm}`);
  let prev=-9;[0,7,14,21,last-1].forEach(i=>{if(i<last&&i-prev>=4){xl.push([i,labels[i]]);prev=i}});
  mtot(ym0(im-1)).t.forEach(x=>{if(+x.date.slice(8)<=last){if(x.type=='income')pi+=x.amt;else if(x.type=='expense')pe+=x.amt}});sub=cur?`This month so far · change vs the same days last month`:'Whole month · change vs the month before'
 }else{
  const cnt=ivm=='6'?6:12;
  for(let k=-(cnt-1);k<=0;k++){const y=ym0(im+k),t=mtot(y),yy=+y.slice(0,4),mo=+y.slice(5)-1;labels.push(new Date(yy,mo,1).toLocaleString('en',{month:'long',year:'numeric'}));inc.push(t.i);exp.push(t.e);if(cnt==6||k%2==0||k==0)xl.push([labels.length-1,mn(yy,mo)])}
  if(cnt==12){xl=xl.filter(([i])=>i==11||i%2==1&&i<10)}
  I=inc.reduce((a,x)=>a+x,0);Ex=exp.reduce((a,x)=>a+x,0);
  for(let k=-(2*cnt-1);k<=-cnt;k++){const t=mtot(ym0(im+k));pi+=t.i;pe+=t.e}
  sub=`Last ${cnt} months`}
 const net=I-Ex,rate=I?net/I:null,ci=CHG(I,pi),ce=CHG(Ex,pe),
  chip=(c,up)=>c===null||!isFinite(c)?'':`<em style="color:var(--${(c>=0)==up?'green':'red'})">${c>=0?'▲':'▼'} ${Math.abs(Math.round(c*100))}%</em>`,
  netMsg=I?`Spending is <b>${PCT(Ex/I)}</b> of income`:Ex?'No income recorded in this period':'Nothing recorded in this period yet',
  ex2=i=>{const v=inc[i]-exp[i];return`<span>Net<b style="color:var(--${v>=0?'green':'red'})">${v<0?'-':''}${F(Math.abs(v))}</b></span>`};
 return C('blue','',`<div class=top style="align-items:flex-start"><div>${H('Income vs Expenses','blue')}<br><small>${sub}</small></div><div class=chl><small><i style="background:var(--green)"></i>Income</small><small><i style="background:var(--red)"></i>Expenses</small></div></div>`
  +`<div class=mt style="margin:10px 0 0">${IVM.map(([k,l])=>`<button class="s ${ivm==k?'p':''}" onclick="ivm='${k}';render()">${l}</button>`).join('')}</div>`
  +chart('ivx',{labels,xl,aria:'Income versus expenses',extra:ex2,series:[{n:'Income',c:'green',v:inc},{n:'Expenses',c:'red',v:exp}]})
  +`<div class=chs><div><small>Income</small><b>${sh(I)}</b>${chip(ci,true)}</div><div><small>Expenses</small><b>${sh(Ex)}</b>${chip(ce,false)}</div><div><small>Net</small><b style="color:var(--${net>=0?'green':'red'})">${net<0?'-':''}${sh(Math.abs(net))}</b>${rate===null?'':`<em style="color:var(--${rate>=0?'green':'red'})">${SPCT(rate)} of income</em>`}</div></div><small style="display:block;margin-top:10px">${netMsg} · <span style="color:var(--muted)">tap the chart for exact figures</span></small>`)}
function balChart(){const h=hist(30),t=td(),labels=h.map((_,i)=>fm(addD(t,i-29)));return chart('bal',{labels,xl:[0,7,14,21,29].map(i=>[i,labels[i]]),zero:0,aria:'Balance over the last 30 days',series:[{n:'Balance',c:'teal',v:h}]})}

/* ---------- assistant ---------- */
const U=n=>'UGX '+F(n),
 AST=new Set('the a an i my me is it to of for on in at and or if can do does did how much many what whats when where who will would should could am are be this that with from about get got have has you your any some please just out over under then than there their them they her his him she he we us our not no yes ok okay fine safe send give pay paid spend spent buy afford lend loan transfer money bill bills rent due owe owes month today week next last year day days every each per daily weekly monthly time thing things stuff cash amount ugx shs'.split(' '));
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]==b[j-1]?0:1));p=t}}return d[b.length]}
const toks=l=>l.match(/[a-z][a-z'\-]*/g)||[],
 fz=(T,w)=>T.some(t=>t==w||(w.length>=5&&t.length>=4&&lev(t,w)<=(w.length>=8?2:1)));

function aNums(l){const out=[],re=/(?:ugx|shs?|ush|usd|\$)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|m|mil|million|thousand|grand)?(?![a-z0-9])/g;let m;
 while((m=re.exec(l))){const suf=m[2]||'',after=l.slice(m.index+m[0].length,m.index+m[0].length+14);
  if(!suf&&/^\s*(days?|weeks?|months?|years?|hrs?|hours?|mins?|minutes?|%|percent|times|x\b|pm\b|am\b)/.test(after))continue;
  if(!suf&&/^\s*(st|nd|rd|th)\b/.test(after))continue;
  const u={k:'k',thousand:'k',grand:'k',m:'m',mil:'m',million:'m'}[suf]||'',cu=/usd|\$/.test(m[0])||/^\s*(usd|dollars?|bucks)\b/.test(after)?'usd':/ugx|sh/.test(m[0])||/^\s*(ugx|shs?|shillings?)\b/.test(after)?'ugx':'',v=pa(m[1].replace(/,/g,'')+u+cu);if(v>0)out.push(v)}
 return out}
const REC=[[/\b(every ?day|everyday|each day|daily|per day|a day|\/day|every single day|each and every day)\b/,'d'],[/\b(every ?week|each week|weekly|per week|a week|\/week)\b/,'w'],[/\b(every ?month|each month|monthly|per month|a month|\/month)\b/,'m']],
 PD={d:1,w:7,m:30};
function aPeriod(l,A){const t=A.t;let m;
 if(/\btoday\b/.test(l))return[t,t,'today'];if(/\byesterday\b/.test(l))return[addD(t,-1),addD(t,-1),'yesterday'];
 if(/this week|past 7|last 7|7 days/.test(l))return[addD(t,-6),t,'in the last 7 days'];
 if((m=l.match(/(?:last|past) (\d{1,3}) days?/)))return[addD(t,-(+m[1]-1)),t,`in the last ${m[1]} days`];
 if(/last month|previous month/.test(l))return[ym0(-1)+'-01',ym0(-1)+'-31','last month'];
 if(/this year|so far this year|year to date/.test(l))return[t.slice(0,4)+'-01-01',t,'this year'];
 return[ym0(0)+'-01',t,'this month']}
const CATW={Food:/food|lunch|dinner|breakfast|eat|eating|meal|grocer|restaurant|snack|drink|coffee/,Transport:/transport|boda|uber|taxi|fuel|petrol|fare|bolt|travel|matatu/,Rent:/\brent|landlord/,Bills:/\bbills?\b|electric|umeme|yaka|water|power/,Internet:/internet|wifi|bundle|airtime|\bdata\b/,Shopping:/shop|cloth|shoe/,Entertainment:/entertain|movie|netflix|\bfun\b|party|beer|\bbar\b|games?/,Work:/\bwork\b|equipment|\btools?\b/};
function aCat(l,syn){const all=[...new Set([...CATS,...(S.set.cc||[])])];let c=all.find(k=>new RegExp('\\b'+k.toLowerCase().replace(/[^a-z0-9 ]/g,'')+'s?\\b').test(l));if(c)return c;
 if(syn)for(const k in CATW)if(all.includes(k)&&CATW[k].test(l))return k;return null}
function aDesc(l){const T=toks(l).filter(t=>t.length>=4&&!AST.has(t)&&!/^(spen|much|many|total|earn|made|income|receiv|budget|month|afford)/.test(t));let best=null,bn=0;
 T.forEach(t=>{const n=S.tx.filter(x=>x.type=='expense'&&((x.desc||'').toLowerCase().includes(t))).length;if(n>bn){bn=n;best=t}});return best}
function aFind(l){const T=new Set(toks(l).filter(t=>t.length>=3&&!AST.has(t)&&!CATS.some(c=>c.toLowerCase()==t)&&!KINDS.some(k=>k.toLowerCase().split(' ').includes(t))&&!['project','client','clients','allowance','budget','budgets','income','salary','expense','expenses','goal','goals','saving','savings','spending','subscription','subscriptions','food','transport','loan','debt','debts','okay','alright','afford','safe'].includes(t))),
  ts=s=>(String(s||'').toLowerCase().match(/[a-z][a-z'\-]{2,}/g)||[]).filter(t=>!AST.has(t)),hit=s=>ts(s).filter(t=>T.has(t)),
  bills=S.cm.filter(c=>c.st=='pending'&&hit(c.title).length),prs=S.pr.filter(p=>p.st!='Cancelled'&&(hit(p.client).length||hit(p.title).length)),exs=S.ex.filter(x=>hit(x.client).length||hit(x.project).length),gls=S.gl.filter(g=>hit(g.name).length),
  names=new Set();[...bills.map(c=>c.title),...prs.map(p=>p.client),...exs.map(x=>x.client),...gls.map(g=>g.name)].forEach(n=>hit(n).forEach(t=>names.add(t)));
 if(!names.size)return null;const nm=[...names][0];return{name:nm.charAt(0).toUpperCase()+nm.slice(1),bills,prs,exs,gls}}

function aCore(){const t=td(),Y=+t.slice(0,4),M=+t.slice(5,7),n=+t.slice(8),dm=dim(Y,M-1),dl=dm-n+1,s=sm(),end=ym0(0)+'-'+String(dm).padStart(2,'0'),
  due=S.cm.filter(c=>c.st=='pending'&&(!c.due||c.due<=end)).sort((a,b)=>(a.due||'0')<(b.due||'0')?-1:1);
 return{t,Y,M,n,dm,dl,s,end,due,raw:s.av-s.cm-s.gr,ad:avgDaily(45),m:mtot(ym0(0)),pm:mtot(ym0(-1)),
  inn:S.ex.filter(x=>x.dt&&x.dt>=t&&x.dt<=end).reduce((u,x)=>u+x.amt,0)+riOcc(Math.max(dl,1)).reduce((u,x)=>u+x.amt,0),
  exp:S.ex.filter(x=>x.dt&&x.dt>=t).sort((x,y)=>x.dt<y.dt?-1:1)[0]}}
const aAcc=a=>{const ok=S.acc.filter(x=>x.b>=a).sort((x,y)=>y.b-x.b)[0];return ok?` Pay it from ${ok.id} (${U(ok.b)}).`:S.acc.reduce((u,x)=>u+x.b,0)>=a?' No single account holds that much, so move money between accounts first.':''};
const aIncAvg=()=>{const v=[1,2,3].map(k=>mtot(ym0(-k)).i).filter(x=>x>0);return v.length?v.reduce((a,x)=>a+x,0)/v.length:mtot(ym0(0)).i};

/* one-off spend / send / pay */
function aBuy(A,a,ent){const{s,raw,dl,ad,inn,exp,due}=A,wait=exp?` ${U(exp.amt)} is expected on ${fm(exp.dt)}.`:'';
 if(ent&&ent.bills.length){const c=ent.bills[0],r=rem(c),left=r-a;
  if(a>s.av)return`No. ${U(a)} is more than the ${U(s.av)} you have in total right now.\n"${c.title}" still needs ${U(r)} (${dtx(c).toLowerCase()}).${wait}`;
  return`Yes. ${U(a)} to ${ent.name} goes toward "${c.title}".\nIt is already counted in your commitments, so safe-to-spend does not shrink. ${left>0?`You would still owe ${U(left)} on it (${dtx(c).toLowerCase()}).`:left==0?'That clears it completely.':`That is ${U(-left)} more than the ${U(r)} still owed on it.`}${aAcc(a)}`}
 const extra=ent&&ent.prs.length&&ent.prs.some(p=>p.amt>paid(p))?`\nNote: ${ent.name} also owes you ${U(ent.prs.filter(p=>p.amt>paid(p)).reduce((u,p)=>u+p.amt-paid(p),0))} on a project.`:ent?(ent.gls.length?`\n${ent.gls[0].name} is one of your goals: ${F(ent.gls[0].saved)} of ${F(ent.gls[0].target)} saved.`:''):'';
 if(a>s.av)return`No. ${U(a)} is more than the ${U(s.av)} you actually have right now.${wait?'\n'+wait.trim()+' Wait for that first.':''}${extra}`;
 const after=raw-a;
 if(after<0){const left=s.av-a;let cum=0,hit=null;for(const c of due){cum+=rem(c);if(cum>left){hit=c;break}}
  const head=raw<=0?`Not safely. Nothing is spare right now.\nBills and goals this month (${U(s.cm+s.gr)}) are already more than the ${U(s.av)} you have.`:`Not safely. ${U(a)} is ${U(a-raw)} more than your safe-to-spend of ${U(raw)}.`;
  return head+(hit?`\nAfter it you could not cover "${hit.title}" (${U(rem(hit))}, ${dtx(hit).toLowerCase()}).`:'')+(exp?`\n${U(exp.amt)} is expected on ${fm(exp.dt)}${exp.amt>=a-Math.max(raw,0)?'; waiting for it would make this comfortable.':'.'}`:`\nConsider moving it to next month.`)+extra}
 const share=raw?a/raw:1,per=dl>1?after/dl:after;
 return`${share>.6?'Yes, but it is tight.':'Yes.'} ${U(a)} is ${PCT(share)} of your safe-to-spend and leaves ${U(after)}, about ${U(per)} a day for the ${dl} day${dl>1?'s':''} left.`+(ad&&per<ad*.7&&share>.4?`\nThat is below your usual ${U(ad)} a day, so expect to cut back elsewhere.`:'')+extra+aAcc(a)}

/* repeating spend: "can I spend 50k every day" */
function aRec(A,a,per,dur,l){const{s,raw,dl,ad,inn}=A,perDay=a/PD[per],lab={d:'a day',w:'a week',m:'a month'}[per],days=dur||dl,total=perDay*days,monthly=perDay*30,ai=aIncAvg(),
  span=dur?`${days} day${days>1?'s':''}`:`the ${dl} day${dl>1?'s':''} left this month`;
 let head;
 if(raw>=total)head=`Yes. ${U(total)} over ${span} fits inside your ${U(raw)} safe-to-spend.`;
 else if(raw>0)head=`Not for the whole stretch. It lasts about ${Math.floor(raw/perDay)} day${Math.floor(raw/perDay)==1?'':'s'}.\n${U(a)} ${lab} for ${span} comes to ${U(total)}, but only ${U(raw)} is safe to spend.`;
 else head=`No. Nothing is spare right now.\n${U(a)} ${lab} for ${span} comes to ${U(total)}, but your bills and goals (${U(s.cm+s.gr)}) are already more than the ${U(s.av)} you have.`;
 const ln=[];if(ad)ln.push(`That is ${PCT(perDay/ad)} of your usual ${U(ad)} a day.`);if(ai)ln.push(`At that pace you would spend about ${U(monthly)} a month, ${PCT(monthly/ai)} of your typical monthly income of ${U(ai)}.`);
 if(raw<total){if(raw>0)ln.push(`A level you can sustain is about ${U(raw/days)} a day.`);if(inn)ln.push(raw+inn>0?`${U(inn)} is expected by month end, which would lift your room to ${U(raw+inn)}.`:`${U(inn)} is expected by month end, but bills and goals would still use it up.`)}
 return head+'\n'+ln.join(' ')}

/* when can I afford X */
function aWhen(A,a,label){const{s,t}=A,ev=[];S.cm.filter(c=>c.st=='pending'&&c.due&&c.due>A.end).forEach(c=>ev.push([c.due,-rem(c),c.title]));S.ex.filter(x=>x.dt&&x.dt>=t).forEach(x=>ev.push([x.dt,x.amt,x.project||x.client||'expected income']));riOcc(60).forEach(o=>ev.push([o.date<t?t:o.date,o.amt,o.title]));ev.sort((x,y)=>x[0]<y[0]?-1:1);
 if(A.raw>=a)return`You can already afford it. ${U(a)} fits inside your safe-to-spend of ${U(A.raw)}.`;
 let run=A.raw;for(const[d,v,w]of ev){run+=v;if(d>A.end||true){if(run>=a)return`Around ${fm(d)}, once "${w}" lands, if you spend nothing else in between. You would then have about ${U(run)} spare.`}}
 return`Not in the next 60 days with what is on record. You would need ${U(a-Math.max(A.raw,0))} more than you have spare today. Chasing what clients owe you (${U(s.pw)}) is the quickest way there.`}

/* month-end outlook */
function aEnd(A){const{s,dl,ad,inn,m}=A,proj=s.av+inn-s.cm-ad*dl,room=s.av+inn-s.cm,maxd=room/dl;
 if(proj>=0)return`Yes, you should make it. At about ${U(ad)} a day you would end the month with roughly ${U(proj)} after bills${inn?` and ${U(inn)} of expected income`:''}.\nTo stay level you could spend up to ${U(maxd)} a day.`;
 return room<0?`No. Even if you spent nothing, bills and goals due this month (${U(s.cm)}) are ${U(-room)} more than your money plus ${inn?U(inn)+' expected':'what is expected'}.\nCollect what you are owed or move the least urgent bills to next month.`
  :`Not at this pace. At about ${U(ad)} a day you would end ${U(-proj)} short.\nKeep spending under ${U(maxd)} a day to make it, or collect what you are owed.`}

function aWhy(A){const{s,raw,due}=A,top=due.slice(0,3).map(c=>`${c.title} ${U(rem(c))}`).join(', ');
 return`Safe-to-spend is what is left after everything promised this month.\nYou have ${U(s.av)} across your accounts. Bills and debts due by month end take ${U(s.cm)}${top?` (biggest: ${top})`:''}${s.gr?`, and savings goals set aside ${U(s.gr)}`:''}.\n${raw>0?`That leaves ${U(raw)}.`:raw==0?'That leaves exactly nothing.':`That is ${U(-raw)} past what you have, so safe-to-spend shows 0.`}`}

/* spending / income questions */
function aSpend(l,A){const[f,to,lab]=aPeriod(l,A);let cat=aCat(l);const d=cat?null:aDesc(l);if(!cat&&!d)cat=aCat(l,1);const ex=S.tx.filter(x=>x.type=='expense'&&x.date>=f&&x.date<=to&&(cat?x.cat==cat:d?(x.desc||'').toLowerCase().includes(d):true)),sum=ex.reduce((u,x)=>u+x.amt,0),name=cat||d||'';
 if(!ex.length)return`No ${name?name+' ':''}spending recorded ${lab}.`;
 const days=Math.max(1,Math.round((new Date(to)-new Date(f))/864e5)+1),ln=[`${ex.length} transaction${ex.length>1?'s':''}, about ${U(sum/ex.length)} each.`];
 if(lab=='this month'){if(cat){const b=bdOf(ym0(0))[cat];if(b)ln.push(`That is ${PCT(sum/b)} of your ${U(b)} ${cat} budget${sum>b?`, over by ${U(sum-b)}`:`, ${U(b-sum)} left`}.`);const pv=S.tx.filter(x=>x.type=='expense'&&x.cat==cat&&x.date.startsWith(ym0(-1))).reduce((u,x)=>u+x.amt,0);if(pv)ln.push(`Last month: ${U(pv)} (${SPCT((sum-pv)/pv)} so far; this month is not over yet).`)}
  else if(!d&&A.pm.e)ln.push(`Last month you spent ${U(A.pm.e)} in total.`)}
 else if(days>1)ln.push(`About ${U(sum/days)} a day.`);
 return`You spent ${U(sum)} ${name?'on '+name+' ':''}${lab}.\n`+ln.join(' ')}
function aIncome(l,A){const[f,to,lab]=aPeriod(l,A),L=S.tx.filter(x=>x.type=='income'&&x.date>=f&&x.date<=to),i=L.reduce((u,x)=>u+x.amt,0),e=S.tx.filter(x=>x.type=='expense'&&x.date>=f&&x.date<=to).reduce((u,x)=>u+x.amt,0);
 if(!L.length)return`No income recorded ${lab}.${A.s.aw?`\n${U(A.s.aw)} is expected.`:''}`;const by=gp(L,x=>x.cat||'Other').slice(0,3).map(([k,v])=>`${k} ${U(v)}`).join(', ');
 return`You received ${U(i)} ${lab}${by?` (${by})`:''}.\nYou spent ${U(e)}, which is ${PCT(e/i)} of it, so you ${i>=e?'kept '+U(i-e)+' ('+PCT((i-e)/i)+')':'are '+U(e-i)+' over ('+PCT((i-e)/i)+' savings rate)'}.`}
function aBudget(l,A){const B=Object.entries(bdOf(ym0(0)));if(!B.length)return'You have no budget for this month yet. Open Plan Month and tap Smart to build one from your income.';
 const sp=Object.fromEntries(gp(mtot(ym0(0)).t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),cat=aCat(l);
 if(cat&&bdOf(ym0(0))[cat]){const b=bdOf(ym0(0))[cat],u=sp[cat]||0;return`${cat}: ${U(u)} of ${U(b)} used, which is ${PCT(u/b)}.\n${u>b?`You are ${U(u-b)} over.`:`${U(b-u)} left, about ${U((b-u)/A.dl)} a day for the ${A.dl} day${A.dl>1?'s':''} left.`}`}
 const tl=B.reduce((u,[,v])=>u+v,0),tu=B.reduce((u,[k])=>u+(sp[k]||0),0),over=B.filter(([k,v])=>(sp[k]||0)>v).sort((a,b)=>((sp[b[0]]||0)/b[1])-((sp[a[0]]||0)/a[1]));
 const ask=/over|exceed|overspen/.test(l)&&!/within|under|inside/.test(l);
 return`${ask?(over.length?`Yes, in ${over.length} categor${over.length>1?'ies':'y'}.`:'No, nothing is over budget.'):(over.length?'Not quite.':'Yes.')} You have used ${U(tu)} of your ${U(tl)} budget (${PCT(tu/tl)}).\n`+(over.length?'Over budget: '+over.map(([k,v])=>`${k} at ${PCT((sp[k]||0)/v)} of its limit`).join(', ')+'.':(ask?'':'Nothing is over budget.'))}
function aTop(A){const sp=gp(A.m.t.filter(x=>x.type=='expense'&&!x.oo),x=>x.cat||'Others'),tot=sp.reduce((u,x)=>u+x[1],0);if(!sp.length)return'No spending recorded this month yet.';
 return`Your biggest spending this month is ${sp[0][0]} (${U(sp[0][1])}, ${PCT(sp[0][1]/tot)} of the total).\n`+sp.slice(1,4).map(([k,v])=>`${k} ${U(v)} (${PCT(v/tot)})`).join(', ')+(A.pm.e?`. Total so far ${U(tot)} against ${U(A.pm.e)} for all of last month.`:'.')}
function aOwedMe(l,ent){const L=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)&&(!ent||ent.prs.includes(p))).sort((x,y)=>(y.amt-paid(y))-(x.amt-paid(x))),ex=S.ex.filter(x=>!ent||ent.exs.includes(x));
 if(!L.length&&!ex.length)return ent?`${ent.name} does not owe you anything on record.`:'Nobody owes you anything right now.';
 const tot=L.reduce((u,p)=>u+p.amt-paid(p),0);return`${ent?ent.name+' owes':'Clients owe'} you ${U(tot)}.\n`+L.slice(0,5).map(p=>`${p.client} ${U(p.amt-paid(p))} (${p.title}${p.dl?', '+(dd(p.dl)<0?'late':'due '+fm(p.dl)):''})`).join('; ')+(ex.length?`${L.length?'. ':''}Also expected: ${ex.slice(0,3).map(x=>`${x.client||x.project} ${U(x.amt)}${x.dt?' on '+fm(x.dt):''}`).join('; ')}`:'')+'.'}
function aDue(l,A,ent){let L=S.cm.filter(c=>c.st=='pending').sort((x,y)=>(x.due||'9')<(y.due||'9')?-1:1);if(ent)L=L.filter(c=>ent.bills.includes(c));if(/overdue|late/.test(l))L=L.filter(c=>cst(c)=='od');else if(/this week|next 7|week/.test(l))L=L.filter(c=>c.due&&dd(c.due)<=7);
 if(!L.length)return/overdue|late/.test(l)?'Nothing is overdue.':'No bills pending.';const od=L.filter(c=>cst(c)=='od');
 return`${L.length} pending, ${U(L.reduce((u,c)=>u+rem(c),0))} in total${od.length?`, ${od.length} overdue (${U(od.reduce((u,c)=>u+rem(c),0))})`:''}.\n`+L.slice(0,5).map(c=>`${c.title} ${U(rem(c))} (${dtx(c).toLowerCase()})`).join('; ')+'.'}
function aBal(A){const tot=S.acc.reduce((u,x)=>u+x.b,0);return`You have ${U(tot)} in total.\n`+S.acc.map(x=>`${x.id} ${U(x.b)}`).join(', ')+`. After bills and goals due this month, ${A.raw>0?U(A.raw)+' is spare':'nothing is spare'}.`}
function aSave(A){const{s,m,pm}=A,sp=gp(m.t.filter(x=>x.type=='expense'&&!x.oo),x=>x.cat||'Others'),pv=Object.fromEntries(gp(pm.t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),up=sp.map(([k,v])=>[k,v,pv[k]||0]).filter(x=>x[2]&&x[1]>x[2]*1.2).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2]))[0],tips=[];
 if(sp[0])tips.push(`${sp[0][0]} is your biggest cost at ${U(sp[0][1])}. Trimming it by 10% saves ${U(sp[0][1]*.1)}.`);if(up)tips.push(`${up[0]} is up ${U(up[1]-up[2])} (${SPCT((up[1]-up[2])/up[2])}) on last month.`);
 if(s.pw)tips.push(`Collect the ${U(s.pw)} clients owe you; that is the quickest boost.`);const sub=S.cm.filter(c=>c.kind=='Subscription'&&c.st=='pending');if(sub.length>=2)tips.push(`You have ${sub.length} subscriptions (${U(sub.reduce((u,c)=>u+c.amt,0))} a cycle). Cancel what you did not use.`);
 if(m.i>m.e&&S.gl.find(g=>g.saved<g.target))tips.push('You are ahead this month. Move part of the surplus into a goal today.');return tips.length?'Here is where to look.\n'+tips.join(' '):'Add a few weeks of spending and I can point at where to save.'}
function aGoals(){if(!S.gl.length)return'No savings goals yet. Add one from Finances.';return S.gl.map(g=>`${g.name}: ${F(g.saved)} of ${F(g.target)} (${PCT(g.target?g.saved/g.target:0)})${g.saved<g.target&&goalTxt(g)?'. '+goalTxt(g):''}`).join('\n')}
function aWork(){const L=S.pr.filter(p=>!DONE.includes(p.st)&&p.dl).sort((x,y)=>x.dl<y.dl?-1:1).slice(0,4);return L.length?'Next deadlines:\n'+L.map(p=>`${p.title} ${dd(p.dl)<0?'(overdue)':dd(p.dl)==0?'(today)':'in '+dd(p.dl)+' days'}, ${p.pg}% done`).join('\n'):'No project deadlines coming up.'}
function aCmp(A){const{m,pm}=A;return`This month so far: income ${U(m.i)}, spent ${U(m.e)}.\nLast month: income ${U(pm.i)}, spent ${U(pm.e)}.${pm.e?` Spending is ${SPCT((m.e-pm.e)/pm.e)} so far (the month is not over yet).`:''}`}
function aEnt(ent,A){const ln=[],b=ent.bills.reduce((u,c)=>u+rem(c),0),p=ent.prs.filter(x=>x.amt>paid(x)).reduce((u,x)=>u+x.amt-paid(x),0);if(b)ln.push(`You owe ${ent.name} ${U(b)} (${ent.bills.map(c=>`${c.title}, ${dtx(c).toLowerCase()}`).join('; ')}).`);if(p)ln.push(`${ent.name} owes you ${U(p)} on projects.`);ent.exs.forEach(x=>ln.push(`${U(x.amt)} expected${x.dt?' on '+fm(x.dt):''}.`));ent.gls.forEach(g=>ln.push(`Goal ${g.name}: ${F(g.saved)} of ${F(g.target)}.`));return ln.length?ln.join('\n'):`I found ${ent.name} but nothing owed either way.`}
const HELP='I am Aris, your money assistant. I can check whether you can afford something (even a daily habit), why safe-to-spend is what it is, how the month will end, and answer spending, income, budget, bills, clients and goals questions.\nTry: "Can I afford 200k?", "If I send 20k to Mariam is it okay?", "Can I spend 50k every day?", "When can I afford 1m?", "How much did I spend on food this week?"';
let aCx={};
function ans(q){const l0=q.toLowerCase().replace(/[’`]/g,"'").trim(),l=typeof aFix=='function'?aFix(l0):l0,T=toks(l),A=aCore(),nums=aNums(l),ent=aFind(l);let rec=null,dur=0,m;
 {const st=typeof aSmall=='function'?aSmall(q,l):null;if(typeof st=='string')return st;if(st&&st.rest)return st.pre+ans(st.rest)}
 {const ex=typeof aExplain=='function'?aExplain(l):null;if(ex)return ex}
 {const ch=typeof aChart=='function'?aChart(l):null;if(ch)return ch}
 {const mo=typeof aMore=='function'?aMore(l):null;if(mo)return mo}
 {const tp=typeof aTopic=='function'?aTopic(l):null;if(tp)return tp}
 for(const[re,k]of REC)if(re.test(l)){rec=k;break}
 if((m=l.match(/\bfor (?:the next |next |another )?(\d{1,3}) (day|week|month)s?\b/)))dur=+m[1]*PD[m[2][0]];
 const has=(...w)=>w.some(x=>fz(T,x)),past=/\b(spent|did i spend|have i spent|how much (did|have) i|paid|did i pay|earned|received|did i (earn|make|get))\b/.test(l),
  say=(i,r,x)=>{aCx={i,a:x&&x.a,ent:x&&x.ent};return r};
 if(/^(hi|hello|hey|yo|good (morning|afternoon|evening)|thanks|thank you|thx)\b/.test(l)&&l.length<30)return/thank|thx/.test(l)?'You are welcome. Ask me anything about your money.':'Hi, I am Aris. Ask me about your money, for example "Can I afford 200k?".';
 {const x=ans57(l,A,nums,ent);if(x)return x}
 if(/^(help|what can you do|how do (i|you)|what do you do|commands?)/.test(l)||l=='?')return HELP;
 /* follow-ups: "what about 300k?" */
 if(nums.length&&/^(and|what about|how about|ok(ay)?,? (and|what about)|then|what if|and if)\b/.test(l)&&aCx.i){const a=nums[0];return aCx.i=='rec'?say('rec',aRec(A,a,aCx.per||'d',0,l),{a}):say('buy',aBuy(A,a,ent||aCx.ent),{a,ent:ent||aCx.ent})}
 if(/\bwhy\b|how (is|was|did) .*(calculated|worked|work)|explain|break ?down/.test(l)&&/safe|spend|zero|0|nothing|left|spare/.test(l))return say('why',aWhy(A));
 if(/\bwhen\b/.test(l)&&/afford|buy|get|have|can i|will i|reach|enough/.test(l)&&(nums.length||(ent&&ent.gls.length))&&!/\bgoal\b.*\bdone\b/.test(l)){const g=ent&&ent.gls[0],a=nums[0]||(g?Math.max(g.target-g.saved,0):0);if(a)return say('when',aWhen(A,a),{a})}
 if(/end of (the )?month|month.?end|run out|last (me )?(until|till|through)|make it|enough (money )?(until|till|for the (rest|month))|how long (will|can|do)|runway|forecast|projection|going broke|\bbroke\b/.test(l))return say('end',aEnd(A));
 const spendVerb=/afford|buy|purchase|spend|pay|send|give|lend|loan|transfer|donate|okay|\bok\b|alright|worth|can i|could i|should i|is it (ok|okay|fine|safe|alright|wise)|treat|top ?up|invest|splurge|withdraw|contribute|tip\b|fine\b|safe\b/.test(l)||has('afford','spend');
 if(!past&&spendVerb&&!/budget|allowance|safe to spend/.test(l)){
  const g=ent&&ent.gls[0],a=nums[0]||(g?Math.max(g.target-g.saved,0):0);
  if(a){if(rec)return say('rec',aRec(A,a,rec,dur,l),{a,per:rec});return say('buy',aBuy(A,a,ent),{a,ent})}
  if(/afford|buy|spend|send|pay|give|lend/.test(l)&&!/(how much|what|who|which)\b/.test(l.slice(0,10)))return'How much? Try "Can I afford 150k?" or "Can I spend 30k every day?".'}
 if(/safe to spend|safe-to-spend|allowance|per day|a day|daily|can i spend|how much (can|could|should) i (spend|use)|spare|left to spend|disposable/.test(l)&&!nums.length)return say('safe',A.s.safe>0?`About ${U(A.s.safe/A.dl)} a day for the ${A.dl} day${A.dl>1?'s':''} left (${U(A.s.safe)} in total).\nYour recent average is ${U(A.ad)} a day${A.ad?`, which is ${PCT(A.ad/(A.s.safe/A.dl))} of that allowance`:''}.`:'Nothing is safe to spend right now.\n'+aWhy(A).split('\n').slice(1).join('\n'));
 if(/budget|over budget|within|overspen/.test(l)&&!/how can|tips/.test(l))return say('budget',aBudget(l,A));
 if(/(who|what|how much).*(owe|owes|owed)(?!.*\bi\b).*\bme\b|owe me|owes me|owed to me|unpaid|collect|outstanding|invoice|clients?\b.*(owe|pay)|who owes/.test(l)&&!/\bi owe\b|do i owe/.test(l))return say('owed',aOwedMe(l,ent));
 if(/\bi owe\b|do i owe|what do i owe|\bdue\b|overdue|upcoming|bills?\b|debts?\b|\bowe\b/.test(l)&&!/budget/.test(l))return say('due',ent&&ent.bills.length&&!/\bdue\b|overdue/.test(l)?aEnt(ent,A):aDue(l,A,ent&&ent.bills.length?ent:null));
 if(/earn|income|made|revenue|received|salary|got paid|came in|paid me/.test(l)&&!/spen|expens/.test(l))return say('inc',aIncome(l,A));
 if(/biggest|most|top|where (is|does|did|do) my money|money (going|goes|went)|main expense|eating my|largest/.test(l)&&/spen|expens|money|categor|cost|going|goes|went/.test(l))return say('top',aTop(A));
 if(/compare|\bvs\b|versus|than last month|more than|less than/.test(l)&&!aCat(l))return say('cmp',aCmp(A));
 if(/how much.*(have|got)|balance|net worth|my accounts?|bank|mobile money|\bcash\b|wallet|how rich/.test(l)&&!/spen|spent/.test(l))return say('bal',aBal(A));
 if(aCat(l,1)||/spen|spent|cost|total|expens|how much/.test(l)||(aDesc(l)&&past))return say('spend',aSpend(l,A));
 if(/save|saving|tips|cut|reduce|advice|improve|better|budget less/.test(l)&&!/goal/.test(l))return say('save',aSave(A));
 if(/goal|target|when will i (reach|get|have)/.test(l)&&S.gl.length)return say('goal',aGoals());
 if(/deadline|projects?|work|tasks?|delivery|due this week/.test(l))return say('work',aWork());
 if(/subscription|netflix|spotify|recurring/.test(l)){const L=S.cm.filter(c=>c.kind=='Subscription'&&c.st=='pending');return L.length?`${L.length} subscription${L.length>1?'s':''}, ${U(L.reduce((u,c)=>u+c.amt,0))} a cycle: ${L.map(c=>`${c.title} ${U(c.amt)}`).join(', ')}.`:'No subscriptions pending.'}
 if(ent)return say('ent',aEnt(ent,A),{ent});
 if(nums.length&&l.length<28)return say('buy',aBuy(A,nums[0],null),{a:nums[0]});
 return`I did not quite catch that. ${HELP}`}
function AQ(q,a){const a0=xq(String(a).replace(/^\[\[chart\]\]\{.*?\}\n?/,'')),c=/^Yes, but|^Careful|^Not quite|^Around/.test(a0)?'amber':/^(Yes|You can already|You should|You are welcome|Hello)/.test(a0)?'green':/^(Not safely|No\b|Not for|Not at|Not in)/.test(a0)?'red':'blue',[b,i]=AT[c],t=HM?a0.replace(/UGX\s*-?[\d,]+(\.\d+)?[KMkm]?/g,'UGX ••••').replace(/\d{1,3}(,\d{3})+/g,'••••'):a0,[h,...r]=t.split('\n');
 return C(c,b,`<small>${E(q)}</small><div style="display:flex;gap:10px;margin-top:4px"><span style="color:var(--${c});font-weight:800;min-width:14px">${i}</span><div><b>${E(h)}</b>${r.length?`<div class=ans>${E(r.join('\n'))}</div>`:''}</div></div>`)}


$('#fab').onclick=fabMenu;

/* ===== v43: dialog layout, keyboard-safe sheets ===== */
function kbLayout(){const kb=document.querySelector('#dlg .kb');if(!kb)return;const L=[...kb.children].filter(l=>l.style.display!='none');L.forEach(l=>l.classList.remove('hf'));
 const ty=l=>l.classList.contains('am')?0:l.querySelector('input[type=date]')?'d':l.querySelector('select')?'s':0;
 for(let i=0;i<L.length-1;i++){const a=ty(L[i]),b=ty(L[i+1]);if(!a||!b)continue;if(a=='s'&&b=='d'&&L[i+2]&&ty(L[i+2])=='d')continue;L[i].classList.add('hf');L[i+1].classList.add('hf');i++}}

const KDK=[[/^(new|edit) project/i,'proj','▣'],[/^expected income|^payment received/i,'inc','⏳'],[/goal|^save toward/i,'goal','◎'],[/budget/i,'bud','🎯'],[/^new bill|^edit |^pay /i,'bill','🧾'],[/transaction/i,'exp','±'],[/^quick/i,'quick','⚡']];
function kColor(t,fm){const h=fm.querySelector('.kh h3');if(!h)return;const m=KDK.find(x=>x[0].test(t))||[0,'quick','✦'],w=document.createElement('div');fm.dataset.dc=m[1];w.className='kt';w.innerHTML='<span class=kic>'+m[2]+'</span>';h.replaceWith(w);w.append(h);
 const ty=fm.querySelector('select[name=type]');if(ty&&m[1]=='exp'){const sy=()=>{fm.dataset.dc=ty.value=='income'?'inc':'exp'};ty.addEventListener('change',sy);sy()}}
const ask9=ask;ask=function(t,f,ok){ask9(t,f,ok);kbLayout();const fm0=document.querySelector('#dlg form.kf');if(fm0)kColor(t,fm0);const a=document.activeElement;if(a&&a.blur&&!a.matches('input,select,textarea'))a.blur()};
const pf2=projForm;projForm=function(i){pf2(i);kbLayout()};
(()=>{const v=window.visualViewport,r=document.documentElement.style;if(!v)return;const up=()=>{r.setProperty('--vvh',v.height+'px');r.setProperty('--kb',Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px')};v.addEventListener('resize',up);v.addEventListener('scroll',up);up()})();
