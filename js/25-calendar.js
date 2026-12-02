/* KiraVault · js/25-calendar.js
   Calendar views: Year / Month / Week (Month is the default and opens on the current month).
   - Workload counts finished projects too, so you can see when you were busy in the past (purple bar under each day).
   - Markers: ★ achievements (goal reached, project finished, project fully paid, bill or debt paid off), + new project started.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
let calV='m';
/* workload per day, including finished projects (they keep their real dates) */
let clCache=null,clKey='';
function calLoad(){const key=S.pr.length+'|'+S.pr.map(p=>p.st+p.s0+p.dl+(p.cd||'')).join();if(clCache&&clKey==key)return clCache;
 const t=td(),o={},W={High:.6,Medium:.4,Low:.25};S.pr.forEach(p=>{if(p.st=='Cancelled')return;let a=p.s0||p.dl,b=p.dl||p.s0;if(!a||!b)return;if(a>b)[a,b]=[b,a];
  const done=DONE.includes(p.st);if(!done&&b<t)b=t;const n=Math.round((new Date(b)-new Date(a))/864e5)+1;if(n>120)return;const w=p.est?Math.min(p.est/n,1):W[p.pri]||.4;
  for(let d=a;d<=b;d=addD(d,1)){const x=o[d]||(o[d]={s:0,p:[]});x.s+=w;x.p.push(p)}});clKey=key;return clCache=o}
const calWL=k=>(calLoad()[k]||{s:0,p:[]});
/* achievements and new projects by date */
function calAch(){const o={},add=(d,x)=>{if(d)(o[d]=o[d]||[]).push(x)};
 S.pr.forEach(p=>{if(p.st=='Cancelled')return;if(p.s0)add(p.s0,{k:'new',t:'New project: '+p.title.trim()});
  if(p.st=='Completed')add(p.cd||p.dl,{k:'ach',t:'Finished: '+p.title.trim()});
  if(p.src!='Job'&&p.amt>0&&paid(p)>=p.amt){const L=(p.pay||[]).map(x=>x.date).sort();if(L.length)add(L[L.length-1],{k:'ach',t:'Fully paid: '+p.title.trim()})}});
 S.cm.filter(c=>c.st=='paid').forEach(c=>{const L=S.tx.filter(t=>t.cid==c.id).map(t=>t.date).sort();if(L.length)add(L[L.length-1],{k:'ach',t:(c.kind=='Debt'?'Debt cleared: ':'Bill paid: ')+c.title})});
 (S.gl||[]).filter(g=>g.target>0&&g.saved>=g.target).forEach(g=>{const L=S.tx.filter(t=>t.gid==g.id).map(t=>t.date).sort();if(L.length)add(L[L.length-1],{k:'ach',t:'Goal reached: '+g.name})});
 (S.gd||[]).forEach(g=>add(g.date||g.dt||g.d,{k:'ach',t:'Goal completed: '+(g.name||g.title||'')}));
 return o}
let caCache=null,caKey='';const calA=k=>{const key=S.tx.length+'|'+S.pr.length+'|'+S.cm.length+'|'+(S.gl||[]).map(g=>g.saved).join();if(!caCache||caKey!=key){caCache=calAch();caKey=key}return caCache[k]||[]};
/* marks inside a month cell */
function calMarks(k){const w=calWL(k).s,A=calA(k),ach=A.some(x=>x.k=='ach'),nw=A.some(x=>x.k=='new');
 return`${w>0&&cf!='Income'&&cf!='Expenses'?`<i class=dwl style="width:${w<.5?30:w<1?45:60}%;opacity:${w<.5?.55:w<1?.8:1}"></i>`:''}${ach?'<em class=dach>★</em>':''}${nw&&!ach&&cf!='All'?'<em class=dnew>+</em>':''}`}
/* header with the view switch */
function calNav(d){if(calV=='y')cd=new Date(cd.getFullYear()+d,cd.getMonth(),1);else if(calV=='w'){sd=addD(sd,7*d);const x=new Date(sd+'T00:00');cd=new Date(x.getFullYear(),x.getMonth(),1)}else cd=new Date(cd.getFullYear(),cd.getMonth()+d,1);render()}
function calTop(){return`<div class=pg><div><h1>Calendar</h1></div><div style="display:flex;gap:6px;align-items:center"><button class=s aria-label=Previous onclick="calNav(-1)">‹</button><button class=s aria-label=Next onclick="calNav(1)">›</button><button class="s p" onclick="cd=new Date();sd=td();render()">Today</button></div></div>
 <div class=cvw>${[['y','Year'],['m','Month'],['w','Week']].map(([k,l])=>`<button class="${calV==k?'on':''}" onclick="calV='${k}';render()">${l}</button>`).join('')}</div>`}
/* year view: 12 small months, coloured like the month view */
function calYear(){const y=cd.getFullYear(),t=td(),wk=cf=='Work'||cf=='Bills';let h='';
 for(let m=0;m<12;m++){const ym=`${y}-${String(m+1).padStart(2,'0')}`,f=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),M=calMonth(ym);let c='';for(let i=0;i<f;i++)c+='<span></span>';
  for(let d=1;d<=n;d++){const k=`${ym}-${String(d).padStart(2,'0')}`,s=calWL(k).s,bg=wk?(s>0?`color-mix(in srgb,var(--pu) ${s<.5?18:s<1?32:48}%,transparent)`:''):calHeat(k,M),A=calA(k);
   c+=`<span class="${k==t?'yt':''}" style="${bg?'background:'+bg+';':''}${!wk&&s>0&&cf!='Income'&&cf!='Expenses'?'box-shadow:inset 0 -2px 0 var(--pu)':''}" onclick="sd='${k}';cd=new Date(${y},${m},1);calV='m';render()">${d}${A.some(x=>x.k=='ach')?'<i></i>':''}</span>`}
  const net=M.i-M.out;h+=`<div class=ym><button class=ymh onclick="cd=new Date(${y},${m},1);calV='m';render()"><b class="${ym==t.slice(0,7)?'cur':''}">${new Date(y,m,1).toLocaleString('en',{month:'short'})}</b>${M.i||M.out?`<small class="${net<0?'r':'g'}">${net<0?'−':'+'}${sh(Math.abs(net))}</small>`:''}</button><div class=ymg>${c}</div></div>`}
 const yi=Object.keys(calLoad()).filter(k=>k.startsWith(y+'')).length,ach=Object.entries(caCache||calAch()).filter(([k])=>k.startsWith(y+'')).reduce((a,[,L])=>a+L.filter(x=>x.k=='ach').length,0);
 return`<div class=card><div class=top style="margin-bottom:12px"><b style="font-size:20px">${y}</b><small>${ach?`★ ${ach} achievement${ach>1?'s':''} · `:''}${yi} working day${yi==1?'':'s'}</small></div><div class=yg>${h}</div>${calLegend()}</div>`}
/* week view: one row per day */
function calWeek(){const x=new Date(sd+'T00:00'),mon=addD(sd,-((x.getDay()+6)%7)),t=td();let h='';
 for(let i=0;i<7;i++){const k=addD(mon,i),D=S.tx.filter(z=>z.date==k),inn=D.filter(z=>z.type=='income').reduce((a,z)=>a+z.amt,0),out=D.filter(z=>z.type=='expense'&&!z.oo).reduce((a,z)=>a+z.amt,0),
   W=calWL(k),B=S.cm.filter(c=>c.st=='pending'&&c.due==k),A=calA(k),dt=new Date(k+'T00:00');
  const chips=[...A.map(a=>`<span class="wch ${a.k}">${a.k=='ach'?'★':'+'} ${E(a.t)}</span>`),...W.p.slice(0,3).map(p=>`<span class="wch pu">${E(p.title.trim())}</span>`),...B.map(c=>`<span class="wch am">${E(c.title)} · ${sh(rem(c))}</span>`)].join('');
  h+=`<div class="wkd${k==t?' tdy':''}${k==sd?' sel':''}" onclick="sd='${k}';calV='m';cd=new Date(${dt.getFullYear()},${dt.getMonth()},1);render()"><div class=wkl><b>${dt.toLocaleString('en',{weekday:'short'})}</b><span>${dt.getDate()}</span></div>
   <div class=wkb><div class=wkm>${inn?`<span class=g>+${sh(inn)}</span>`:''}${out?`<span class=r>−${sh(out)}</span>`:''}${!inn&&!out?'<small>No money moved</small>':''}${W.s>0?`<i class=wkbar style="--w:${Math.min(100,Math.round(W.s*100))}%"></i>`:''}</div>${chips?`<div class=wcs>${chips}</div>`:''}</div></div>`}
 const e=addD(mon,6),f=d=>new Date(d+'T00:00').toLocaleString('en',{day:'numeric',month:'short'});
 return`<div class=card><div class=top style="margin-bottom:6px"><b style="font-size:17px">${f(mon)} – ${f(e)}</b><small>Tap a day to open it</small></div>${h}${calLegend()}</div>`}
function calLegend(){return`<div class=clg><small><i style="background:var(--green)"></i>Money in</small><small><i style="background:var(--red)"></i>Money out</small><small><i class=wkl2></i>Busy with work</small><small><em class=dach style="position:static">★</em>Achievement</small><small><em class=dnew style="position:static">+</em>New project</small></div>`}
{const vc0=V.cal;V.cal=()=>{if(calV=='y'||calV=='w')return calTop()+`<div class=mt>${CFS.map(x=>`<button class="s ${cf==x?'p':''}" onclick="cf='${x}';render()">${x}</button>`).join('')}</div>`+(calV=='y'?calYear():calWeek());
 let h=vc0();h=h.replace(/^<div class=pg>[\s\S]*?Today<\/button><\/div><\/div>/,calTop());
 /* achievements for the chosen day go at the top of the day panel */
 const A=calA(sd);if(A.length)h=h.replace(/(<div class=card><b style="font-size:16px">[^<]*<\/b><br><small>Workload:[\s\S]*?<\/small>)/,`$1<div class=dachl>${A.map(a=>`<div class="${a.k}">${a.k=='ach'?ic('trophy'):ic('plus')}<span>${E(a.t)}</span></div>`).join('')}</div>`);
 if(cf=='All')return h.replace(/<div class=clg>[\s\S]*?<\/div><\/div>/,'<div class=clg><small><b style="color:var(--green)">+</b>/<b style="color:var(--red)">−</b> Net for the day</small><small><i style="background:var(--amber)"></i>Bill due</small><small><i class=wkl2></i>Busy with work</small><small><em class=dach style="position:static">★</em>Achievement</small></div></div>');
 return h.replace(/<div class=clg>[\s\S]*?<\/div><\/div>/,m=>m.replace(/<\/div><\/div>$/,'<small><em class=dach style="position:static">★</em>Achievement</small><small><i class=wkl2></i>Busy with work</small></div></div>'))}}
