/* KiraVault · js/03-work-insights.js
   work, insights cards, forecast, home cards, budgets manager
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ===== v9: kind of work + finances graphs ===== */
const WKS=['Video Editing','Motion Graphics','Photography','Graphic Design','Web Design','Social Media','Voice Over','Other'];
function setWk(v){S.set.wk=v.split(',').map(x=>x.trim()).filter(Boolean);save()}
const mo1=V.more;V.more=()=>mo1().replace('<h3>Opening balances</h3>',`<h3>Kind of work (optional)</h3><div class=card><small>If you do a certain kind of work, list it here and projects get a "Kind of work" choice. Insights then shows which kind pays best. Leave it empty to hide this everywhere.</small><label>Your list, separated by commas<input value="${E((S.set.wk||[]).join(', '))}" onchange="setWk(this.value)"></label><div class=row style="justify-content:flex-start"><button class="s p" onclick="setWk(WKS.join(','))">Use suggested list</button>${(S.set.wk||[]).length?'<button class=s onclick="setWk(\'\')">Clear</button>':''}</div></div><h3>Opening balances</h3>`);
const pf1=projForm;
/* project form: client suggestions from past clients, and one or more kinds of work (saved as "Video editing, Motion graphics") */
function wkList(p){return(p&&p.wt?String(p.wt).split(/\s*,\s*/):[]).filter(Boolean)}
function cliNames(){const m=new Map();[...S.pr].reverse().forEach(p=>{const c=(p.client||'').trim();if(c&&c!='No client'&&!m.has(c.toLowerCase()))m.set(c.toLowerCase(),c)});return[...m.values()]}
projForm=function(i){pf1(i);const f=$('#dlg form'),p=i?p_(i):{},n0=S.pr.length;
 const ci=f.querySelector('[name=client]'),CL=cliNames();
 if(ci&&CL.length){ci.autocomplete='off';const box=document.createElement('div');box.className='qacs cls';
  const draw=()=>{const q=ci.value.trim().toLowerCase(),L=CL.filter(c=>!q||(c.toLowerCase().includes(q)&&c.toLowerCase()!=q)).slice(0,8);box.style.display=L.length?'':'none';
   box.innerHTML=L.map(c=>`<button type=button class=qac>${ic('brief')}${E(c)}</button>`).join('');box.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{ci.value=L[k];draw()})};
  ci.addEventListener('input',draw);ci.closest('label').append(box);draw()}
 const sel=new Set(wkList(p)),all=()=>[...new Set([...(S.set.wk||[]),...sel])],l=document.createElement('div');l.className='wkp';
 const add=v=>{v=(v||'').trim();if(!v)return;S.set.wk=[...new Set([...(S.set.wk||[]),v])];sel.add(v);draw2()};
 const draw2=()=>{l.innerHTML=`<span class=wkl>Kind of work · choose one or more</span><div class=wkc>${all().map(x=>`<button type=button class="qac${sel.has(x)?' on':''}" data-k="${E(x)}">${sel.has(x)?ic('check'):''}${E(x)}</button>`).join('')}<button type=button class="qac wka">${ic('plus')}Add kind</button></div>`;
  l.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);draw2()});
  l.querySelector('.wka').onclick=e=>{const w=document.createElement('input');w.className='wki';w.placeholder='e.g. Motion graphics';e.currentTarget.replaceWith(w);w.focus();
   w.onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();add(w.value)}else if(ev.key=='Escape'){ev.preventDefault();draw2()}};w.onblur=()=>{if(w.value.trim())add(w.value)}}};
 draw2();(f.querySelector('[name=client]')||f.querySelector('[name=src]')).closest('label').after(l);
 f.addEventListener('submit',()=>{if($('#dlg').open)return;const t=i?p_(i):S.pr.length>n0?S.pr[S.pr.length-1]:null;if(t){t.wt=[...sel].join(', ');save()}})};
function wkCard(){const g={};S.pr.filter(p=>p.wt&&p.src!='Job'&&p.st!='Cancelled').forEach(p=>{const K=wkList(p),sh_=1/K.length;K.forEach(k=>{const x=g[k]||(g[k]={n:0,w:0,b:0,c:0});x.n++;x.w+=sh_;x.b+=p.amt*sh_;x.c+=paid(p)*sh_})});const e=Object.entries(g).sort((a,b)=>b[1].c-a[1].c);if(!e.length)return'';const av=x=>x.b/x.w,best=e.slice().sort((a,b)=>av(b[1])-av(a[1]))[0],mx=Math.max(1,...e.map(([,x])=>x.c));
 return C('pu','pb',H('Kind of work','pu')+e.map(([k,x])=>`<div style="margin-top:10px"><div class=top><b>${E(k)}</b><small>${sh(x.c)} collected · avg ${sh(av(x))} · ${x.n} project${x.n>1?'s':''}</small></div><div class=bar><i style="width:${x.c/mx*100}%;background:var(--pu)"></i></div></div>`).join('')+`<p style="margin:10px 0 0"><small>Best paying: <b>${E(best[0])}</b> at UGX ${sh(av(best[1]))} per project</small></p>`)}
const ins1=V.ins;V.ins=()=>insHead()+insFlow()+insFixed()+ins1()+wkCard()+feeCard()+insTrends()+insPlaces()+insIncome()+insUnusual();
function monthCard(){const ym=ym0(0),pm=ym0(-1),m=mtot(ym),n=+td().slice(8),cy=+ym.slice(0,4),cm=+ym.slice(5),py=+pm.slice(0,4),pmn=+pm.slice(5),pl=dim(py,pmn-1),cl=dim(cy,cm-1),N=Math.max(pl,cl),
 dp=(y,l)=>{const a=Array(l).fill(0);S.tx.filter(t=>t.type=='expense'&&t.date.startsWith(y)).forEach(t=>a[+t.date.slice(8)-1]+=t.amt);let c=0;return a.map(x=>c+=x)},cur=dp(ym,n),prv=dp(pm,pl),mx=Math.max(1,cur[n-1],prv[pl-1]),
 pt=a=>a.map((v,i)=>`${i?'L':'M'}${i/(N-1)*300},${96-v/mx*90}`).join(''),pv=prv[Math.min(n,pl)-1],pc=pv?Math.round((cur[n-1]-pv)/pv*100):null,
 f=(l,v,c)=>`<div><small>${l}</small><b style="display:block;font-size:17px;color:var(--${c})">${sh(v)}</b></div>`;
 return C('green','',H('This month','green')+`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0 12px">${f('Income',m.i,'green')}${f('Spent',m.e,'red')}${f('Net',m.i-m.e,m.i>=m.e?'green':'red')}</div>
 <small><b>Spending pace</b> · this month vs last</small><svg class=kvd viewBox="0 0 300 100" width=100% height=100 preserveAspectRatio=none style="margin-top:6px"><path d="${pt(prv)}" fill=none stroke="var(--muted)" stroke-width=2 stroke-dasharray="5 4" vector-effect=non-scaling-stroke opacity=.7 /><path d="${pt(cur)}" fill=none stroke="var(--accent)" stroke-width=3 vector-effect=non-scaling-stroke /></svg>
 <small><span style="color:var(--accent)">━</span> this month · <span>╌</span> last month</small>${pc===null?'':`<p style="margin:8px 0 0"><b class="${pc<=0?'g':'r'}">${pc<=0?'▼':'▲'} ${Math.abs(pc)}%</b> <small>${pc<=0?'less':'more'} than this point last month</small></p>`}`)}
function catCard(){const ym=ym0(0),pm=ym0(-1),ex=y=>gp(mtot(y).t.filter(x=>x.type=='expense'),x=>x.cat||'Others'),c=ex(ym),p=Object.fromEntries(ex(pm));if(!c.length)return'';const t=c.slice(0,5),mx=Math.max(1,...t.map(([k,v])=>Math.max(v,p[k]||0)));
 return C('blue','',H('Spending by category','blue')+'<br><small>This month vs last month</small>'+t.map(([k,v])=>{const o=p[k]||0,d=o?Math.round((v-o)/o*100):null;return`<div style="margin-top:12px;cursor:pointer" data-c="${E(k)}" onclick="catGo(this.dataset.c,'${ym}')"><div class=top><b>${E(k)}</b><small>${sh(v)}${d===null?'':` · <span class="${d<=0?'g':'r'}">${d<=0?'▼':'▲'} ${Math.abs(d)}%</span>`}</small></div><div class=bar style="margin:6px 0 3px"><i style="width:${v/mx*100}%;background:var(--accent)"></i></div><div class=bar style="margin:0;height:5px"><i style="width:${o/mx*100}%;background:var(--muted);opacity:.5"></i></div></div>`}).join('')+'<small><span style="color:var(--accent)">━</span> this month · <span style="color:var(--muted)">━</span> last month</small>')}
const ov1=V.ov;V.ov=()=>ov1().split('<div class=card ').map((s,i)=>i==0?s:s.includes('>This month<')?allowCard2()+monthCard()+catCard():s.includes('>Expected income (not yet available)<')?inCard():(s.includes('>Recurring income<')||s.includes('>Billed to clients, not yet received<'))?'':'<div class=card '+s).join('');
let chat=[],iv='a';
function adv_old(){const s=sm(),ym=td().slice(0,7),m=mtot(ym),pm=mtot(ym0(-1)),o=[],dl=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate()-new Date().getDate()+1;
 o.push([s.short?`You are short by UGX ${F(s.short)} for this month's commitments.`:s.safe<=0?`Nothing is spare to spend right now: bills and goals due this month use up all UGX ${F(s.av)} you have.`:`You can safely spend UGX ${F(s.safe)}, about UGX ${F(s.safe/dl)} a day for the ${dl} days left.`,s.short?'red':s.safe<=0?'amber':'green']);
 S.cm.filter(c=>c.st=='pending'&&dd(c.due)!==null&&dd(c.due)<=7).forEach(c=>o.push([`${c.title}: ${dtx(c).toLowerCase()} (UGX ${F(rem(c))}).`,cst(c)=='od'?'red':'amber']));
 const c1=Object.fromEntries(gp(m.t.filter(t=>t.type=='expense'),t=>t.cat||'Others')),c0=Object.fromEntries(gp(pm.t.filter(t=>t.type=='expense'),t=>t.cat||'Others'));Object.entries(c1).forEach(([k,v])=>{if(c0[k]&&v>c0[k]*1.3&&v>20000)o.push([`${k} spending is up ${Math.round((v/c0[k]-1)*100)}% on last month.`,'amber'])});
 Object.entries(bdOf(ym)).forEach(([k,l])=>{const u=c1[k]||0;if(u>=l)o.push([`You are over your ${k} budget by UGX ${F(u-l)} (${Math.round(u/l*100)}% of the limit).`,'red']);else if(u>=l*.8)o.push([`${k} budget is ${Math.round(u/l*100)}% used.`,'amber'])});
 S.gl.forEach(g=>{if(g.mo&&g.saved<g.target){const d=m.t.filter(t=>t.gid==g.id).reduce((a,t)=>a+t.amt,0);o.push([d>=g.mo?`${g.name}: this month's target is met.`:`${g.name}: UGX ${F(g.mo-d)} more to hit this month's target.`,d>=g.mo?'green':'blue'])}if((g.pd||[]).length)o.push([`${g.name} has ${g.pd.length} pending saving${g.pd.length>1?'s':''} waiting to be marked saved.`,'blue'])});
 S.pr.filter(p=>!DONE.includes(p.st)&&p.dl&&dd(p.dl)<=7).forEach(p=>o.push([`${p.title}: ${dd(p.dl)<0?'deadline passed':'deadline in '+dd(p.dl)+' days'}.`,dd(p.dl)<0?'red':'amber']));
 if(s.pw)o.push([`Clients still owe you UGX ${F(s.pw)}. Follow up on the oldest one.`,'teal']);
 if(m.i>m.e&&m.i)o.push([`You are UGX ${F(m.i-m.e)} ahead this month.`,'green']);else if(m.e>m.i&&m.e)o.push(['You have spent more than you earned this month.','amber']);
 return o}
V.asst=()=>`<form class=q onsubmit="const v=this.q.value.trim();if(v){chat.unshift([v,ans(v)]);render()}return false"><input name=q placeholder="Ask: can I afford ${xa(2e5)}?"><button class=p>Ask</button></form><div class=tabs style="flex-wrap:wrap">${['Can I afford '+xa(1e5)+'?','Will I make it to month end?','Where is my money going?','Am I within budget?','Who owes me money?','Who is my best client?','How was my week?','What did fees cost me?','How can I save more?'].map(q=>`<button class=s onclick="chat.unshift(['${q}',ans('${q}')]);render()">${q}</button>`).join('')}</div>`
 +chat.slice(0,4).map(([q,a])=>AQ(q,a)).join('')+`<h3>Smart insights</h3>`+adv().map(([t,c])=>AB(c,t)).join('');

let mqAll=0;
/* v57: Compare months, redesigned: pick any two months, a plain-language summary, side-by-side figures,
   the categories that changed most, and a 6-month trend */
let cmo=-1;
function cmpCard(){const A=ym0(im),B=ym0(im+cmo),LS=y=>new Date(y+'-01T00:00').toLocaleString('en',{month:'short'}),LL=y=>new Date(y+'-01T00:00').toLocaleString('en',{month:'short',year:'numeric'}),
 a=cmv(A),b=cmv(B),f0=[...S.tx.map(t=>t.date),...S.pr.map(p=>p.s0||'')].filter(Boolean).sort()[0]||td(),nM=Math.min(25,Math.max(2,(+td().slice(0,4)-+f0.slice(0,4))*12+(+td().slice(5,7)-+f0.slice(5,7))+1)),
 opt=cur=>[...Array(Math.max(nM,1-Math.min(cur,0)))].map((_,k)=>{const o=-k;return`<option value="${o}"${o==cur?' selected':''}>${LL(ym0(o))}</option>`}).join('');
 /* one tile per figure: this month big, change in %, the other month once */
 const tile=(l,k,up)=>{const x=a[k],y=b[k],d=x-y,good=up?d>0:d<0,pc=y?Math.round(Math.abs(d)/Math.abs(y)*100):null;
  return`<div style="background:var(--bg);border-radius:14px;padding:10px 12px"><small style="display:block">${l}</small><b style="display:block;font-size:20px;margin:2px 0">${sh(x)}</b><small>${d==0?'no change':`<b class="${good?'g':'r'}">${d>0?'▲':'▼'} ${pc===null?'new':pc+'%'}</b>`} · ${LS(B)} ${sh(y)}</small></div>`};
 /* categories that changed most (one-off purchases left out) */
 const cat=y=>{const o={};mtot(y).t.filter(t=>t.type=='expense'&&!t.oo).forEach(t=>o[t.cat||'Others']=(o[t.cat||'Others']||0)+t.amt);return o},ca=cat(A),cb=cat(B),
  dif=[...new Set([...Object.keys(ca),...Object.keys(cb)])].map(k=>[k,(ca[k]||0)-(cb[k]||0)]).filter(x=>x[1]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,4),mxd=Math.max(1,...dif.map(x=>Math.abs(x[1]))),
  oo=mtot(A).t.filter(t=>t.type=='expense'&&t.oo).reduce((u,t)=>u+t.amt,0);
 /* the story in words, no numbers (the tiles carry them) */
 const ups=dif.filter(x=>x[1]>0).slice(0,2).map(x=>x[0]),dns=dif.filter(x=>x[1]<0).slice(0,2).map(x=>x[0]),j=L=>L.join(' and ');
 const story=!(b.i||b.e)?`Nothing is recorded for ${LS(B)} yet, so there is nothing to compare with.`:
  (a.e>b.e?`You spent more than in ${LS(B)}${ups.length?`, mostly on ${j(ups)}`:''}.`:a.e<b.e?`You spent less than in ${LS(B)}${dns.length?`, mainly on ${j(dns)}`:''}.`:`Your spending matched ${LS(B)}.`)+' '+
  (a.n>=0&&b.n>=0?(a.n>=b.n?'You kept more of your income.':'You kept a bit less of your income.'):a.n<0?'You spent more than you earned this month.':'You are back to spending less than you earn.');
 /* 6-month trend: bars only, the selected months highlighted */
 const tk=['i','e','n'].includes(cmk)?cmk:'e',T=[...Array(6)].map((_,k)=>{const y=ym0(im-5+k);return[y,cmv(y)[tk]]}),mt=Math.max(1,...T.map(x=>Math.abs(x[1])));
 return C('accent','',H('Compare months','accent')+
  `<div class=row style="gap:6px;align-items:center;margin:6px 0 0;flex-wrap:nowrap"><select onchange="im=+this.value;render()" style="flex:1;margin:0;font-weight:700">${opt(im)}</select><small>vs</small><select onchange="cmo=+this.value-im;render()" style="flex:1;margin:0">${opt(im+cmo)}</select></div>`+
  `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">${tile('Income','i',1)}${tile('Spent','e',0)}${tile('Kept','n',1)}${tile('From clients','c',1)}</div>`+
  `<p style="margin:10px 2px 0;line-height:1.45"><small style="font-size:13px;color:var(--text)">${story}</small></p>`+
  (dif.length?`<small style="display:block;margin-top:12px"><b>Biggest changes in spending</b></small>`+dif.map(([k,d])=>`<div style="margin-top:7px;cursor:pointer" role=button onclick="catOpen('${E(k).replace(/'/g,'&#39;')}')"><div class=top><small>${CATI[k]||'•'} ${E(k)}</small><b class="${d>0?'r':'g'}" style="font-size:13px">${d>0?'+':'−'}${sh(Math.abs(d))}</b></div><div class=bar style="height:6px;margin:3px 0 0"><i style="width:${Math.abs(d)/mxd*100}%;background:var(--${d>0?'red':'green'})"></i></div></div>`).join('')+(oo?`<small style="display:block;margin-top:6px">One-off purchases are left out of this list.</small>`:''):'')+
  `<div class=top style="margin-top:14px;align-items:center"><small><b>6-month trend</b></small><div class=row style="gap:4px;margin:0">${[['i','Income'],['e','Spent'],['n','Kept']].map(([k,l])=>`<button class="s ${tk==k?'p':''}" style="padding:4px 10px" onclick="cmk='${k}';render()">${l}</button>`).join('')}</div></div>`+
  `<div style="display:flex;align-items:flex-end;gap:6px;height:76px;margin-top:8px">${T.map(([y,v],i)=>{const on=y==A||y==B;return`<div title="${LL(y)}: UGX ${F(v)}" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;cursor:pointer" onclick="im=${im-5+i};render()"><div style="width:100%;border-radius:6px 6px 2px 2px;height:${Math.max(Math.abs(v)/mt*58,3)}px;background:var(--${v<0?'red':y==A?'accent':on?'blue':'line'})"></div><small style="font-size:11px;margin-top:3px;${y==A?'font-weight:800;color:var(--text)':''}">${LS(y)}</small></div>`}).join('')}</div>`+
  `<small style="display:block;margin-top:6px"><a href="#" onclick="cmpOpen(${cmo});return false">Full table</a>${tip('Tap a bar to compare that month. The full table adds billed work and new projects.')}</small>`)}
function cmpOpen(o){const d=$('#dlg'),L=y=>new Date(y+'-01T00:00').toLocaleString('en',{month:'short',year:'numeric'}),a=ym0(im),b=ym0(im+o),A=cmv(a),B=cmv(b),R=[['i','Income'],['e','Spent'],['s','Saved'],['n','Net'],['b','Billed'],['c','Collected'],['p','Projects']],
 opts=[...Array(24)].map((_,k)=>{const f=-(k+1);return`<option value="${f}"${f==o?' selected':''}>${L(ym0(im+f))}</option>`}).join('');
 d.innerHTML=`<h3>Compare months</h3><small>${L(a)} against</small><select onchange="cmpOpen(+this.value)" style="margin:6px 0 10px">${opts}</select><table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="color:var(--muted);text-align:right"><th></th><th>${L(a).split(' ')[0]}</th><th>${L(b).split(' ')[0]}</th><th>Change</th></tr>${R.map(([k,l])=>{const x=A[k],y=B[k],c=y?Math.round((x-y)/Math.abs(y)*100):null;return`<tr style="text-align:right;border-top:1px solid var(--line)"><td align=left style="padding:7px 0"><b>${l}</b></td><td>${k=='p'?x:sh(x)}</td><td>${k=='p'?y:sh(y)}</td><td class="${c===null||x==y?'':(x>y)==(k!='e')?'g':'r'}">${c===null?'–':(x>=y?'▲ ':'▼ ')+Math.abs(c)+'%'}</td></tr>`}).join('')}</table><div class=row><button onclick=dlg.close()>Close</button></div>`;if(!d.open)d.showModal()}
const insB=V.ins;V.ins=()=>`<div class=tabs style="margin-bottom:12px">${[['a','This month'],['o','All time'],['s','Aris']].map(([k,l])=>`<button class="${iv==k?'on':''}" onclick="iv='${k}';render()">${l}</button>`).join('')}</div>`+(iv=='s'?V.asst():iv=='o'?allV():lay('ins',insB()));
let inAll=0;
function inCard(){const t=td(),it=[...riOcc(30).map(o=>({k:'Monthly',c:'teal',d:o.date,t:o.title,s:'',a:o.amt,b:`riRecv(${o.r.id},'${o.ym}')`,m:o.r.id})),...S.ex.map(x=>({k:'Expected',c:'amber',d:x.dt,t:x.project||x.client||x.src,s:x.client&&x.project?x.client:x.src,a:x.amt,b:`recv(${x.id})`,x:x.id})),...S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)).map(p=>({k:'Client',c:'pu',d:p.dl,t:p.title,s:p.client,a:p.amt-paid(p),b:`payP(p_(${p.id}))`}))].sort((a,b)=>(a.d||'9')<(b.d||'9')?-1:1),tot=it.reduce((s,x)=>s+x.a,0),sm_=k=>it.filter(x=>x.k==k).reduce((s,x)=>s+x.a,0),K=[['Monthly','teal'],['Expected','amber'],['Client','pu']].filter(([k])=>sm_(k)),L=inAll?it:it.slice(0,5);
 return C('teal','tb',H('Money coming in','teal')+BG('teal','UGX '+F(tot),26)+'<small>Not counted until it is received</small>'+(tot?`<div style="display:flex;gap:3px;height:10px;border-radius:8px;overflow:hidden;margin:12px 0 6px">${K.map(([k,c])=>`<i style="width:${sm_(k)/tot*100}%;background:var(--${c})"></i>`).join('')}</div><div style="display:flex;gap:12px;flex-wrap:wrap">${K.map(([k,c])=>`<small><span style="color:var(--${c})">●</span> ${k} ${sh(sm_(k))}</small>`).join('')}</div>`:'')
 +(L.map(x=>`<div class=row2><div><b>${E(x.t)}</b><small><span style="color:var(--${x.c})">●</span> ${x.k}${x.s?' · '+E(x.s):''} · <span class="${x.d&&x.d<t?'r':''}">${x.d?(x.d<t?'overdue ':'')+fm(x.d):'no date'}</span></small></div><div class=rt><b class=g>${F(x.a)}</b><br><button class="s p" onclick="${x.b}">Received</button>${x.m?` <button class=s onclick="riMenu(${x.m})">⋯</button>`:''}${x.x?` <button class=s onclick="UD('Expected income removed',()=>{S.ex=S.ex.filter(e=>e.id!=${x.x})})">✕</button>`:''}</div></div>`).join('')||'<br><small>Nothing coming in yet.</small>')
 +(it.length>5?`<div class=row style="justify-content:flex-start;margin-top:4px"><button class=s onclick="inAll=!inAll;render()">${inAll?'Show less':'Show all ('+it.length+')'}</button></div>`:'')
 +`<div class=row style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px"><button class="s p" onclick=addX()>+ Expected income</button></div>`)}
const AT={red:['rb','⚠'],amber:['ab','!'],green:['gb','✓'],teal:['tb','↗'],blue:['','ℹ'],pu:['pb','ℹ'],accent:['','ℹ']};
function AB(c,t){const[b,i]=AT[c]||['','•'];return C(c,b,`<div style="display:flex;gap:10px;align-items:flex-start"><span style="color:var(--${c});font-weight:800;min-width:14px">${i}</span><b>${E(t)}</b></div>`)}
function addX(){ask('Expected income',[{k:'client',l:'From (client or employer)'},{k:'project',l:'Note (project or what for)'},{k:'amt',l:'Amount',m:1},{k:'src',l:'Type',o:['Freelance','Salary','Business','Gift','Other']},{k:'acc',l:'Will arrive in',o:AN(),v:'Mobile Money'},{k:'dt',l:'Expected date',t:'date'},{k:'rep',l:'Repeats',o:['Does not repeat','Every month']}],f=>{const a=pa(f.amt);if(!a)return'Enter a valid amount';
 if(f.rep=='Every month'){if(!f.dt)return'Pick the date it first arrives';S.ri.push({id:id(),title:f.project||f.client||f.src,from:f.project&&f.client?f.client:'',amt:a,day:+f.dt.slice(8),src:f.src,acc:f.acc,on:true,skip:f.dt.slice(0,7)>ym0(0)?[ym0(0)]:[]})}
 else S.ex.push({id:id(),client:f.client,project:f.project,amt:a,dt:f.dt,src:f.src,acc:f.acc});save()})}
function spark(){const p=hist(30),mn=Math.min(...p),mx=Math.max(...p),rg=mx-mn||1,d=p.map((v,i)=>`${i?'L':'M'}${i/29*100},${22-(v-mn)/rg*20}`).join('');return`<svg viewBox="0 0 100 24" preserveAspectRatio=none style="width:100%;height:28px;margin-top:8px"><path d="${d}L100,24L0,24Z" fill="#fff" opacity=.16 /><path d="${d}" fill=none stroke="#fff" stroke-width=2 vector-effect=non-scaling-stroke /></svg>`}
const th0=theme;theme=function(){th0();const r=document.documentElement.style;r.setProperty('--teal','var(--accent)');r.setProperty('--tb','color-mix(in srgb,var(--accent) 14%,var(--card))')};
function sk(){const s=sm(),o=[];for(let k=29;k>=0;k--){const d=addD(td(),-k),af=S.tx.filter(x=>x.date>d),bal=s.av-af.reduce((a,x)=>a+(x.type=='income'?x.amt:x.type=='transfer'?0:-x.amt),0),cm=s.cm+af.filter(x=>x.cid||x.gid).reduce((a,x)=>a+x.amt,0);o.push(Math.max(bal-cm,0))}
 const mn=Math.min(...o),mx=Math.max(...o),rg=mx-mn||1,d=o.map((v,i)=>`${i?'L':'M'}${i/29*100},${22-(v-mn)/rg*20}`).join('');return`<svg viewBox="0 0 100 24" preserveAspectRatio=none style="width:100%;height:28px;margin-top:8px"><path d="${d}L100,24L0,24Z" fill="#fff" opacity=.16 /><path d="${d}" fill=none stroke="#fff" stroke-width=2 vector-effect=non-scaling-stroke /></svg>`}
function tr(a,b,up){if(!b)return'';const c=(a>=b)==up?'green':'red';return`<div style="display:flex;align-items:center;gap:6px;margin-top:2px"><span style="display:inline-flex;gap:3px;padding:2px 8px;border-radius:20px;font-size:12px;font-weight:700;white-space:nowrap;color:var(--${c});background:color-mix(in srgb,var(--${c}) 16%,transparent)">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a-b)/Math.abs(b)*100))}%</span><small style="white-space:nowrap">vs ${new Date(ym0(-1)+'-01T00:00').toLocaleString('en',{month:'short'})}</small></div>`}
const CIC={Work:'brief',Bills:'bill',Income:'in',Expenses:'out'};
let cf='All';const CFS=['All','Work','Bills','Income','Expenses'],CI={Work:'▣',Bills:'▤',Income:'↓',Expenses:'↑'},DCL={pu:'pu',amber:'amber',green:'green',teal:'green',red:'red'};
V.cal=()=>{const y=cd.getFullYear(),m=cd.getMonth(),f=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),L=ld(),t=td(),ym=`${y}-${String(m+1).padStart(2,'0')}`,
 ev=k=>{const o=[],A=cf=='All';
  if(A||cf=='Work')L(k)[1].forEach(p=>o.push({c:'pu',ty:'Work',t:p.title,s:p.st+(p.dl==k?' · deadline':''),a:`pj=${p.id};go('work')`}));
  if(A||cf=='Bills')S.cm.filter(c=>c.st=='pending'&&c.due==k).forEach(c=>o.push({c:'amber',ty:'Bills',t:c.title,s:'Bill due',r:'UGX '+F(rem(c)),a:`mv='b';go('money')`}));
  if(A||cf=='Income'){S.tx.filter(x=>x.date==k&&x.type=='income').forEach(x=>o.push({c:'green',ty:'Income',t:x.desc||x.cat||'Income',s:'Received',r:'+'+F(x.amt)}));S.ex.filter(x=>x.dt==k).forEach(x=>o.push({c:'teal',ty:'Income',t:x.project||x.client||x.src,s:'Expected',r:'+'+F(x.amt),a:`recv(${x.id})`}));riOcc(62).filter(x=>x.date==k).forEach(x=>o.push({c:'teal',ty:'Income',t:x.title,s:'Expected, monthly',r:'+'+F(x.amt),a:`riRecv(${x.r.id},'${x.ym}')`}))}
  if(A||cf=='Expenses')S.tx.filter(x=>x.date==k&&(x.type=='expense'||x.type=='saving')).forEach(x=>o.push({c:'red',ty:'Expenses',t:x.desc||x.cat||'Expense',s:x.cat||x.acc,r:'−'+F(x.amt)}));return o};
 let c='';for(let i=0;i<f;i++)c+='<div></div>';const MT=calMonth(ym),wk=cf=='Work'||cf=='Bills';
 for(let d=1;d<=n;d++){const k=`${ym}-${String(d).padStart(2,'0')}`,s=typeof calWL=='function'?calWL(k).s:L(k)[0],dots=cf=='All'?(S.cm.some(c=>c.st=='pending'&&c.due==k)?['amber']:[]):[...new Set(ev(k).map(x=>DCL[x.c]))].slice(0,4),hv=cf=='All'?'':calHeat(k,MT),bg=k==sd?'var(--accent)':wk?(s<=0?'':`color-mix(in srgb,var(--accent) ${s<.5?8:s<1?16:26}%,transparent)`):hv;
  const da=calAmt(k),we=(f+d-1)%7>=5;c+=`<div class="dy${we?' we':''}${k==t?' tdy':''}" onclick="sd='${k}';render()" style="${bg?'background:'+bg+';':''}${k==sd?'color:#fff;':''}${k==t&&k!=sd?'border-color:var(--accent);':''}"><b>${d}</b>${da?da.map(a=>`<small class=dam style="color:${k==sd?'#fff':a[1]}">${a[0]}</small>`).join(''):''}<span class=dd>${dots.map(x=>`<i style="background:${k==sd?'#fff':'var(--'+x+')'}"></i>`).join('')}</span>${typeof calMarks=='function'?calMarks(k):''}</div>`}
 const[s0_,ps]=L(sd),s=typeof calWL=='function'?calWL(sd).s:s0_,lv=s<=0?'Free':s<.5?'Light':s<1?'Moderate':s<1.5?'Heavy':'Overloaded',es=ev(sd),lab=new Date(sd+'T00:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long'});
 return`<div class=pg><div><h1>Calendar</h1></div><div style="display:flex;gap:6px;align-items:center"><button class=s onclick="cd=new Date(${y},${m-1},1);render()">‹</button><button class=s onclick="cd=new Date(${y},${m+1},1);render()">›</button><button class="s p" onclick="cd=new Date();sd=td();render()">Today</button></div></div>
 <div class=mt>${CFS.map(x=>`<button class="s ${cf==x?'p':''}" onclick="cf='${x}';render()">${x}</button>`).join('')}</div>${calTiles(ym,MT)}
 <div class=ccols><div class=card><div class=top style="margin-bottom:10px"><b style="font-size:17px">${cd.toLocaleString('en',{month:'long',year:'numeric'})}</b><small>${calHead(ym)}${tip(wk?'Shading shows how busy each day is with project work. Dots: purple work, amber bills.':'Under each day: money in (+), money out (−) and bills due. Red days are big spending days, green days are when money came in. Dots: purple work, amber bills, green income, red expenses.')}</small></div><div class=cg>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<small>${x}</small>`).join('')}${c}</div>
 <div class=clg>${[['pu','Work','Work'],['amber','Bills','Bills'],['green','Income','Income'],['red','Expenses','Expenses']].filter(x=>cf=='All'||cf==x[1]).map(x=>`<small><i style="background:var(--${x[0]})"></i>${x[2]}</small>`).join('')}${wk?'<small><i class=wkl></i>Busy day</small>':'<small><i class=hvl></i>Big spending day</small>'}</div></div>
 <div class=card><b style="font-size:16px">${lab}</b><br><small>Workload: <b>${lv}</b>${s>0?` (${Math.round(s*100)}% of a full day)`:''}</small>${calDay(sd)}${es.map(x=>`<div class=row2 ${x.a?`onclick="${x.a}" style="cursor:pointer"`:''}><div style="display:flex;gap:10px;align-items:center;min-width:0"><span style="flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-weight:800;background:color-mix(in srgb,var(--${x.c}) 16%,transparent);color:var(--${x.c})">${ic(CIC[x.ty])}</span><div style="min-width:0"><b>${E(x.t)}</b><small>${E(x.s)}</small></div></div><div class=rt><b style="color:var(--${DCL[x.c]=='red'?'red':DCL[x.c]=='green'?'green':'text'})">${x.r||''}</b></div></div>`).join('')||'<br><small>Nothing scheduled.</small>'}</div></div>`};
let budAll=0;
let wq='';
function pjl(){const e=$('#pjl');if(e)e.innerHTML=pjHTML()}
V.work=()=>{const o=pj&&p_(pj);if(o)return pdet(o);const P=S.pr,act=P.filter(p=>!DONE.includes(p.st)),soon=act.filter(p=>p.dl&&dd(p.dl)<=7).length,s=sm();let b;
 if(wt=='Pipeline')wt='Cash Trail';if(wt=='Cash Trail')b=pipeV();
 else if(wt=='Clients'){const cl={};P.filter(p=>p.st!='Cancelled').forEach(p=>{const c=cl[p.client]||(cl[p.client]={b:0,p:0,n:0});c.b+=p.amt;c.p+=paid(p);c.n++});
  b=Object.entries(cl).sort((x,y)=>(y[1].b-y[1].p)-(x[1].b-x[1].p)).map(([n,c])=>{const o=Math.max(c.b-c.p,0),pc=c.b?Math.round(c.p/c.b*100):0,col=o?'amber':'green';return`<div class=k9pt style="--c:var(--${col})"><div class=k9pti>${E(((n||'?').trim()[0]||'?').toUpperCase())}</div><div class=k9ptb><div class=k9ptt><div style="min-width:0"><b class=k9ptn>${E(n||'No client')}</b><small>${c.n} project${c.n>1?'s':''} · ${cliLine(n)}</small></div><div class=k9clo>${o?`<b>UGX ${sh(o)}</b><small>outstanding</small>`:c.b?'<b>Paid up</b><small>all collected</small>':'<b>–</b><small>no invoices</small>'}</div></div><div class=k9ptp><div class=bar><i style="width:${pc}%;background:var(--${col})"></i></div><b>${pc}%</b></div></div></div>`}).join('')||'<small>Clients are added automatically with projects.</small>'}
 else b=`<input type=search placeholder="Search projects or clients…" value="${E(wq)}" oninput="wq=this.value;pjl()"><div class=mt>${['All','Freelance','Job','Completed'].map(f=>`<button class="s ${wf==f?'p':''}" onclick="wf='${f}';render()">${f}</button>`).join('')}</div><div id=pjl>${pjHTML()}</div>`;
 return`<div class=pg><div><h1>Work</h1></div><button class=p onclick=projForm()>+ Project</button></div><div class=ig><div class="sc b wc${ws=='active'?' on':''}" role=button tabindex=0 onclick="wsel('active')"><small>Active</small><b>${act.length}</b></div><div class="sc a wc${ws=='soon'?' on':''}" role=button tabindex=0 onclick="wsel('soon')"><small>Due soon</small><b>${soon}</b></div><div class="sc p wc${ws=='unpaid'?' on':''}" role=button tabindex=0 onclick="wsel('unpaid')"><small>Unpaid</small><b><span class=cu>UGX</span> ${sh(s.pw)}</b></div></div><div class=tabs style="margin-bottom:12px">${['Projects','Cash Trail','Clients'].map(t=>`<button class="${wt==t?'on':''}" onclick="wt='${t}';render()">${t}</button>`).join('')}</div>`+b};

/* ===== v22 ===== */
const GEAR="<svg viewBox='0 0 24 24' width=20 height=20 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><circle cx=12 cy=12 r=3 /><path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' /></svg>";
const MN=()=>new Date().toLocaleDateString('en',{month:'long'});
let ws='';
const wk=p=>ws=='soon'?(!DONE.includes(p.st)&&p.dl&&dd(p.dl)<=7?0:1):ws=='unpaid'?(p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)?0:1):ws=='active'?(DONE.includes(p.st)?1:0):0;
const wsort=(a,b)=>wk(a)-wk(b)||((a.dl||'9')<(b.dl||'9')?-1:(a.dl||'9')>(b.dl||'9')?1:0);
function wsel(k){ws=ws==k?'':k;wt='Projects';wf='All';wq='';render();setTimeout(()=>{const e=$('#pjl');e&&e.scrollIntoView({behavior:'smooth',block:'nearest'})},60)}
function fcCard(fe,av){
 let r=av,lo=av,ld=0,neg=null;const pts=[[0,av]],ev=fe.map(([d,l,v])=>{r+=v;const n=Math.min(30,Math.max(0,dd(d)));if(r<lo){lo=r;ld=n}if(r<0&&neg===null)neg=d;pts.push([n,r]);return{d,l,v,r}}),
 mn=Math.min(0,...pts.map(q=>q[1])),mx=Math.max(1,...pts.map(q=>q[1])),rg=(mx-mn)||1,X=n=>n/30*300,Y=v=>8+(mx-v)/rg*94,col=lo<0?'red':'teal',
 pd=d=>new Date(d+'T00:00').toLocaleDateString('en',{day:'numeric',month:'short'});
 let path='M0,'+Y(av),cur=av;pts.slice(1).forEach(([n,v])=>{path+='L'+X(n)+','+Y(cur)+'L'+X(n)+','+Y(v);cur=v});path+='L300,'+Y(cur);
 const t=(l,v,k,sub)=>`<div class=ft><small>${l}</small><b style="color:var(--${k})">${sh(v)}</b>${sub?`<small>${sub}</small>`:''}</div>`,
 li=e=>`<div class=fr><i style="background:var(--${e.v<0?'red':'green'})"></i><div><b>${E(e.l.replace(' (monthly)','').replace(' (expected)','').replace(' (client)',''))}</b><small>${pd(e.d)}${/\(monthly\)/.test(e.l)?' · monthly':/\(expected\)|\(client\)/.test(e.l)?' · incoming':' · due'}</small></div><div class=fa><b class="${e.v<0?'r':'g'}">${e.v<0?'−':'+'}${sh(Math.abs(e.v))}</b><small class="${e.r<0?'r':''}">bal ${sh(e.r)}</small></div></div>`;
 return C(col,col=='red'?'rb':'tb',H('Cash-flow forecast',col)+'<small style="display:block;margin-top:2px">Projected balance, next 30 days</small>'
 +`<div class=fg>${t('Today',av,'text')}${t('Lowest',lo,lo<0?'red':'text',ev.length?pd(addD(td(),ld)):'')}${t('In 30 days',r,r<0?'red':'green')}</div>`
 +`<div class=fch><svg viewBox="0 0 300 110" preserveAspectRatio=none><defs><linearGradient id=fcg x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="var(--${col})" stop-opacity=.35 /><stop offset=1 stop-color="var(--${col})" stop-opacity=0 /></linearGradient></defs><path d="${path}L300,${Y(0)}L0,${Y(0)}Z" fill=url(#fcg) /><line x1=0 x2=300 y1=${Y(0)} y2=${Y(0)} stroke="var(--muted)" stroke-dasharray="4 4" vector-effect=non-scaling-stroke opacity=.6 /><path d="${path}" fill=none stroke="var(--${col})" stroke-width=3 stroke-linejoin=round vector-effect=non-scaling-stroke /></svg>${ev.length?`<span class=fmk style="left:${X(ld)/3}%;top:${Y(lo)/1.1}%;background:var(--${col})"></span>`:''}<div class=fx><small>Today</small><small>+15 days</small><small>+30 days</small></div></div>`
 +(ev.length?`<div class=fl>${ev.slice(0,6).map(li).join('')}${ev.length>6?`<details><summary>${ev.length-6} more</summary>${ev.slice(6).map(li).join('')}</details>`:''}</div>`:'<small>Nothing due or expected in the next 30 days.</small>')
 +`<div class="fs ${neg?'bad':'ok'}">${neg?`Balance drops below zero on <b>${pd(neg)}</b>. Lowest point: UGX ${sh(lo)}.`:'You stay above zero for the next 30 days.'}</div><button class="s p" style="width:100%;margin-top:12px" onclick="fv=1;fr=30;ff='all';fl=0;fsel=-1;render()">View full forecast</button>`)}


/* ===== v23: full forecast ===== */
let fv=0,fr=30,ff='all',fl=0,fsel=-1;
const go0=go;go=function(k){if(k!='ins')fv=0;return go0.apply(this,arguments)};
function fcEv(days,L){const t=td(),o=[],cl=d=>d<t?t:d;
 S.cm.filter(c=>c.st=='pending'&&c.due&&dd(c.due)<=days).forEach(c=>o.push({d:cl(c.due),l:c.title,v:-rem(c),k:'bill',id:c.id}));
 const inc=(d,l,v,k,id)=>{const e=addD(cl(d),L);if(dd(e)<=days)o.push({d:e,l,v,k,id})};
 S.ex.filter(x=>x.dt).forEach(x=>inc(x.dt,x.project||x.client||x.src,x.amt,'ex',x.id));
 S.pr.filter(p=>p.dl&&p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)).forEach(p=>inc(p.dl,p.title,p.amt-paid(p),'pj',p.id));
 riOcc(days).forEach(r=>inc(r.date,r.title,r.amt,'ri',r.r.id));
 return o.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.v-b.v)}
function fcBal(ev,days,av){const dl=Array(days+1).fill(0);ev.forEach(e=>dl[Math.min(days,Math.max(0,dd(e.d)))]+=e.v);let c=av;return dl.map(v=>c+=v)}
function fcFull(){const av=sm().av,ev=fcEv(fr,fl),bal=fcBal(ev,fr,av),b0=fcBal(fcEv(fr,0),fr,av),lo=Math.min(...bal),ld=bal.indexOf(lo),nd=bal.filter(v=>v<0).length,fn=bal.findIndex(v=>v<0),col=lo<0?'red':'teal',
 pd=d=>new Date(d+'T00:00').toLocaleDateString('en',{day:'numeric',month:'short'}),pdl=d=>new Date(d+'T00:00').toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short'}),
 mn=Math.min(0,lo),mx=Math.max(1,...bal),rg=(mx-mn)||1,X=n=>n/fr*300,Y=v=>8+(mx-v)/rg*94;
 let path='M0,'+Y(bal[0]);for(let n=1;n<=fr;n++)path+='L'+X(n)+','+Y(bal[n-1])+'L'+X(n)+','+Y(bal[n]);
 let r=av;const rows=ev.map((e,i)=>{r+=e.v;return{...e,i,r}}).filter(e=>ff=='all'||(ff=='bills'?e.v<0:e.v>0));
 const t=(l,v,k,sub)=>`<div class=ft><small>${l}</small><b style="color:var(--${k})">${sh(v)}</b>${sub?`<small>${sub}</small>`:''}</div>`,
 chips=(arr,cur,fn)=>arr.map(([k,l])=>`<button class="s ${cur==k?'p':''}" onclick="${fn(k)}">${l}</button>`).join(''),
 act=e=>e.k=='bill'?['Edit bill',`editC(${e.id})`]:e.k=='ri'?['Manage',`riMenu(${e.id})`]:e.k=='ex'?['Mark received',`recv(${e.id})`]:['Open project',`fv=0;pj=${e.id};go('work')`],
 li=e=>{const n=dd(e.d),a=act(e),on=fsel==e.i;return`<div class=fr onclick="fsel=${on?-1:e.i};render()" style="cursor:pointer;flex-wrap:wrap"><i style="background:var(--${e.v<0?'red':'green'})"></i><div><b>${E(e.l)}</b><small>${pd(e.d)} · ${e.k=='bill'?'bill':e.k=='ri'?'monthly income':e.k=='ex'?'expected income':'client payment'}</small></div><div class=fa><b class="${e.v<0?'r':'g'}">${e.v<0?'−':'+'}${sh(Math.abs(e.v))}</b><small class="${e.r<0?'r':''}">bal ${sh(e.r)}</small></div>${on?`<div style="flex-basis:100%;padding:8px 0 0 21px"><small>${pdl(e.d)} · ${n<=0?'today or overdue':'in '+n+' day'+(n>1?'s':'')} · balance after: <b class="${e.r<0?'r':''}">UGX ${F(e.r)}</b></small><br><button class="s p" style="margin-top:8px" onclick="event.stopPropagation();${a[1]}">${a[0]}</button></div>`:''}</div>`};
 return`<div class=pg><div><h1>Cash-flow forecast</h1><small>Projected balance, next ${fr} days</small></div><button onclick="fv=0;render()">← Back</button></div>`
 +C(col,col=='red'?'rb':'tb','<div class=mt>'+chips([[30,'30 days'],[60,'60 days'],[90,'90 days']],fr,k=>`fr=${k};fsel=-1;render()`)+'</div>'
 +`<div class=fg>${t('Today',av,'text')}${t('Lowest',lo,lo<0?'red':'text',pd(addD(td(),ld)))}${t('In '+fr+' days',bal[fr],bal[fr]<0?'red':'green')}</div>`
 +`<div class=fch><svg viewBox="0 0 300 110" preserveAspectRatio=none><defs><linearGradient id=fcg2 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="var(--${col})" stop-opacity=.35 /><stop offset=1 stop-color="var(--${col})" stop-opacity=0 /></linearGradient></defs><path d="${path}L300,${Y(0)}L0,${Y(0)}Z" fill=url(#fcg2) /><line x1=0 x2=300 y1=${Y(0)} y2=${Y(0)} stroke="var(--muted)" stroke-dasharray="4 4" vector-effect=non-scaling-stroke opacity=.6 /><path d="${path}" fill=none stroke="var(--${col})" stroke-width=3 stroke-linejoin=round vector-effect=non-scaling-stroke /></svg><span class=fmk style="left:${X(ld)/3}%;top:${Y(lo)/1.1}%;background:var(--${col})"></span><div class=fx><small>Today</small><small>+${Math.round(fr/2)} days</small><small>+${fr} days</small></div></div>`
 +`<div class="fs ${nd?'bad':'ok'}">${nd?`Below zero on <b>${nd}</b> day${nd>1?'s':''}, first on <b>${pd(addD(td(),fn))}</b>. Lowest: UGX ${sh(lo)}.`:`You stay above zero for all ${fr} days.`}</div>`)
 +C('amber','','<b>What if money arrives late?</b><br><small>Delays all incoming money (clients, expected, monthly income).</small><div class=mt style="margin-top:8px">'+chips([[0,'On time'],[7,'7 days late'],[14,'14 days late']],fl,k=>`fl=${k};fsel=-1;render()`)+'</div>'
 +(fl?`<div class="fs ${lo<Math.min(...b0)||lo<0?'bad':'ok'}" style="margin-top:10px">Lowest balance <b>UGX ${sh(lo)}</b> vs <b>UGX ${sh(Math.min(...b0))}</b> if on time (${lo>=Math.min(...b0)?'no change':'UGX '+sh(Math.min(...b0)-lo)+' lower'}).</div>`:''))
 +C('accent','','<div class=top><b>Events</b><span class=mt style="margin:0">'+chips([['all','All'],['bills','Bills'],['in','Income']],ff,k=>`ff='${k}';fsel=-1;render()`)+'</span></div><small>Tap an event for details and actions. Balances include all events.</small>'+(rows.length?`<div class=fl>${rows.map(li).join('')}</div>`:'<br><small>Nothing in this range.</small>'))
 +C('blue','','<details><summary style="cursor:pointer"><b>Daily balance</b> <small>· all '+(fr+1)+' days</small></summary>'+bal.map((v,n)=>`<div class=top style="padding:6px 0;border-top:1px solid var(--line)"><small>${pdl(addD(td(),n))}</small><b class="${v<0?'r':''}">${sh(v)}</b></div>`).join('')+'</details>')}
const ins4=V.ins;V.ins=()=>fv?fcFull():ins4();


/* ===== v24 ===== */
let HP={};
const HN={at:'Needs attention',bal:'Balance cards',wsum:'Weekly summary',today:'Today',me:'Month-end summary',up:'Upcoming',wk:'Work progress',bud:'Top budget categories'},HD=['at','bal','wsum','today','me','up','wk','bud'];
const homeOrder=()=>{const o=(S.set.ho||[]).filter(k=>HD.includes(k));HD.forEach((k,i)=>{if(!o.includes(k)){const j=i?o.indexOf(HD[i-1]):-1;o.splice(j+1,0,k)}});return o};
function hMove(k,d){const o=homeOrder(),i=o.indexOf(k),j=i+d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];S.set.ho=o;save()}
function hTop(k){S.set.ho=[k,...homeOrder().filter(x=>x!=k)];save()}
function hHide(k){const h=S.set.hh||[];S.set.hh=h.includes(k)?h.filter(x=>x!=k):[...h,k];save()}
function catGo(c,ym){const[y,m]=ym.split('-').map(Number);hf={q:'',cat:c,acc:'All',type:'All',from:ym+'-01',to:ym+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0')};hn=100;mv='t';go('money')}
const home1=V.home;V.home=()=>{HP={};const pre=bkNudge()+instCard()+home1();HP.today=todayCard3();HP.me=meCard2();HP.wsum=weekReview()||weekCard();const h=S.set.hh||[];return pre+'<div class=hcs>'+homeOrder().filter(k=>!h.includes(k)&&HP[k]).map(k=>`<div class="hx${k=='at'||k=='bal'?' full':''}">${HP[k]}</div>`).join('')+'</div>'};
function homeCfg(){const o=homeOrder(),h=S.set.hh||[];return`<h3>Home layout</h3><div class=card><small>Move cards up or down, or send one straight to the top. Hidden cards stay off Home.</small>${o.map((k,i)=>`<div class=top style="padding:8px 0;border-top:1px solid var(--line);margin-top:6px;opacity:${h.includes(k)?.5:1}"><b>${HN[k]}</b><span><button class=s onclick="hTop('${k}')"${i?'':' disabled'}>Top</button> <button class=s onclick="hMove('${k}',-1)"${i?'':' disabled'}>▲</button> <button class=s onclick="hMove('${k}',1)"${i<o.length-1?'':' disabled'}>▼</button> <button class=s onclick="hHide('${k}')">${h.includes(k)?'Show':'Hide'}</button></span></div>`).join('')}<div class=row style="justify-content:flex-start;margin-top:8px"><button class=s onclick="S.set.ho=null;S.set.hh=[];save()">Reset order</button></div></div>`+lCfg('ov','Finance Overview layout')+lCfg('ins','Insights layout')}
const mo2=V.more;V.more=()=>mo2().replace('<h3>Opening balances</h3>',homeCfg()+'<h3>Opening balances</h3>');


/* ===== v25: needs attention ===== */
let attAll=0;
function attCard(at){if(!at.length)return'';
 const sv={r:0,a:1,g:2},L=at.map(([t,k,a])=>({t,k:k=='r'?'r':k=='a'?'a':'g',a})).sort((x,y)=>sv[x.k]-sv[y.k]),n=k=>L.filter(x=>x.k==k).length,
 col=n('r')?'red':n('a')?'amber':'green',bg=col=='red'?'rb':col=='amber'?'ab':'gb',
 tag=a=>/pmGo/.test(a||'')?'Budget':/work/.test(a||'')?'Project':/money/.test(a||'')?'Bill':/recv/.test(a||'')?'Income':'Reminder',
 chip=(c,l,v)=>v?`<span class=atc style="--c:var(--${c})">${v} ${l}</span>`:'',vis=attAll?L:L.slice(0,4);
 return C(col,bg,`<div class=ath><div><b>Heads up</b><small>${L.length} thing${L.length>1?'s':''} worth a look</small></div><span class=atn style="background:var(--${col})">${L.length}</span></div>`
 +`<div class=atch>${chip('red','urgent',n('r'))}${chip('amber','soon',n('a'))}${chip('green','to collect',n('g'))}</div>`
 +vis.map(x=>`<div class="ati sv-${x.k}"${x.a?` onclick="${x.a}"`:''} role=button><i></i><div><b>${E(x.t)}</b><small>${tag(x.a)}</small></div>${x.a?'<span class=ata>›</span>':''}</div>`).join('')
 +(L.length>4?`<button class=s style="width:100%;margin-top:8px" onclick="attAll=${attAll?0:1};render()">${attAll?'Show less':'Show all '+L.length}</button>`:''))}


/* ===== v26: Today + wrap-up redesign ===== */
function meCard2(){const t=td(),[y,mo]=t.split('-').map(Number),n=+t.slice(8),L=dim(y,mo-1);if(n<L-2)return'';const ym=ym0(0),m=mtot(ym),pm=mtot(ym0(-1)),sv=m.t.filter(x=>x.type=='saving').reduce((a,x)=>a+x.amt,0),
 sp=Object.fromEntries(gp(m.t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),pp=Object.fromEntries(gp(pm.t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),bd=Object.entries(bdOf(ym0(0))).filter(([,l])=>l>0),
 ov=bd.map(([k,l])=>[k,(sp[k]||0)-l]).filter(([,d])=>d>0),ot=ov.reduce((a,[,d])=>a+d,0);
 let best=null;if(bd.length){const b=bd.filter(([k])=>sp[k]>0).map(([k,l])=>[k,sp[k]/l]).sort((a,b)=>a[1]-b[1])[0];if(b)best=[b[0],Math.round(b[1]*100)+'% of budget used']}
 else{const d=Object.keys(pp).map(k=>[k,(sp[k]||0)-pp[k]]).filter(([,v])=>v<0).sort((a,b)=>a[1]-b[1])[0];if(d)best=[d[0],'UGX '+sh(-d[1])+' less than last month']}
 const left=L-n,net=m.i-m.e,fr=m.i?Math.min(m.e/m.i,1):m.e?1:0,
 r=(c,g,l,v,sub)=>`<div class=mer style="--c:var(--${c})"><span class=mec>${g}</span><div><small>${l}</small><b>${v}</b></div><small class=mes>${sub||''}</small></div>`;
 return C('green','gb',`<div class=ath><div><b>${MN()} wrap-up</b><small>${left?left+' day'+(left>1?'s':'')+' left':'Last day'} of the month</small></div><span class=atc style="--c:var(--${net>=0?'green':'red'})">${net>=0?'+':'−'}${sh(Math.abs(net))} net</span></div>`
 +r(sv?'green':'muted','↑','Saved','UGX '+sh(sv),sv?'':'Nothing saved')
 +r(ot?'red':'green',ot?'!':'✓','Overspent',ot?'UGX '+sh(ot):'Within budget',ot?ov.slice(0,2).map(([k])=>E(k)).join(', '):'')
 +r(best?'blue':'muted','★','Best category',best?E(best[0]):'No data yet',best?best[1]:'')
 +`<div style="margin-top:12px"><div class=top><small>Spent <b class=r>${sh(m.e)}</b></small><small>Income <b class=g>${sh(m.i)}</b></small></div><div class=bar style="margin-top:6px"><i style="width:${fr*100}%;background:var(--${m.e>m.i?'red':'green'})"></i></div></div>`,'data-t=1 onclick="cgo(event,\'ins\')"')}


/* ===== v29: tappable home cards ===== */
function hGo(type,day){const ym=ym0(0),[y,m]=ym.split('-').map(Number);hf={q:'',cat:'All',acc:'All',type,from:day||ym+'-01',to:day||ym+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0')};hn=100;mv='t';go('money')}
function cgo(e,k){if(e.target.closest('button,.pw,.cr'))return;if(k=='bills'){mv='b';go('money')}else if(k=='work'){pj=null;go('work')}else if(k=='today')hGo('All',td());else go('ins')}
function negFx(){document.querySelectorAll('#m b,#m span').forEach(e=>{if(e.children.length||e.closest('.sc.t,.sc.b,.sc.x,.sc.p,.sc.ua'))return;if(/^[-−–]\s*(UGX\s*)?[\d,.]+\s*[KM]?(\s+net)?$/.test(e.textContent.trim()))e.style.color='var(--red)'})}

/* ===== v33: client reminder, goal ETA, lock timer, weekly summary, one-off ===== */
function remind(i){const p=p_(i),o=Math.max(p.amt-paid(p),0);S.set.cp=S.set.cp||{};
 ask('Remind '+E(p.client||'client'),[{k:'ph',l:'Their WhatsApp or phone number (optional, e.g. 256700123456)',v:S.set.cp[p.client]||'',t:'tel'},{k:'pay',l:'Your payment details (added to the message)',v:S.set.payd||''},{k:'how',l:'Send with',o:['WhatsApp','SMS','Copy message']}],f=>{
  let ph=(f.ph||'').replace(/\D/g,'');if(ph.startsWith('00'))ph=ph.slice(2);else if(ph.startsWith('0'))ph='256'+ph.slice(1);const nm=S.set.name||'',pd=(f.pay||'').trim();
  if(ph)S.set.cp[p.client]=f.ph.trim();S.set.payd=pd;
  let msg=`Hello ${p.client||'there'}, I hope you're well. This is a friendly reminder that UGX ${F(o)} is still outstanding for "${p.title.trim()}"${p.inv?' (invoice '+p.inv+')':''}`+(paid(p)?` (UGX ${F(paid(p))} received so far of UGX ${F(p.amt)})`:'')+'.'+(pd?`\n\nPayment details:\n${pd.replace(/ \| /g,'\n')}`:'')+`\n\nThank you!${nm?'\n'+nm:''}`;msg=cx(msg);
  save();
  if(f.how=='Copy message'){(navigator.clipboard?navigator.clipboard.writeText(msg):Promise.reject()).then(()=>alert('Message copied. Paste it into any chat.'),()=>prompt('Copy this message',msg));return}
  const u=f.how=='SMS'?`sms:${ph}?body=${encodeURIComponent(msg)}`:`https://wa.me/${ph}?text=${encodeURIComponent(msg)}`;
  if(!window.open(u,'_blank'))location.href=u})}
function goalEta(g){if(!g.target)return'';const left=Math.max(g.target-g.saved,0);if(!left)return'<br><small class=g><b>Goal reached 🎉</b></small>';
 let r=g.mo,w='a month';if(!r){const from=addD(td(),-90);r=S.tx.filter(x=>x.gid==g.id&&x.date>=from).reduce((a,x)=>a+x.amt,0)/3;w='a month lately'}
 if(!r)return'';const mo=Math.ceil(left/r),d=new Date(td()+'T00:00');d.setMonth(d.getMonth()+mo);
 return`<br><small class=g><b>🎯 On track for ${d.toLocaleDateString('en',{month:'short',year:'numeric'})}</b></small>`}
const ltv=()=>lkS&&lkS.t!=null?lkS.t:30,
 ltx=()=>ltv()==0?'as soon as you leave the app':'after '+({30:'30 seconds',300:'5 minutes',900:'15 minutes'}[ltv()]||ltv()+' seconds')+' away',
 ltRow=()=>`<small style="display:block;margin-top:10px">Ask for the PIN again after being away</small><div class=tabs style="margin:6px 0 10px">${[[0,'Right away'],[30,'30 sec'],[300,'5 min'],[900,'15 min']].map(([v,l])=>`<button class="${ltv()==v?'on':''}" onclick="setLt(${v})">${l}</button>`).join('')}</div>`;
function setLt(v){lkS.t=v;lkSave();save()}
function ooTog(i){const t=S.tx.find(x=>x.id==i);if(!t)return;if(t.oo){delete t.oo;t.oo0=1}else{t.oo=1;delete t.oo0}save()}
function wkGo(a,z){hf={q:'',cat:'All',acc:'All',type:'All',from:a,to:z};hn=100;mv='t';go('money')}
function weekCard(){const t=td(),dw=(new Date(t+'T00:00').getDay()+6)%7;if(dw>1)return'';
 const mon=addD(t,-dw),a=addD(mon,-7),z=addD(mon,-1),b=addD(a,-7),y=addD(a,-1),
  W=(x,q)=>S.tx.filter(r=>r.date>=x&&r.date<=q),sm_=(L,k)=>L.filter(r=>r.type==k&&!(k=='expense'&&r.oo)).reduce((u,r)=>u+r.amt,0),
  L=W(a,z),inc=sm_(L,'income'),sp=sm_(L,'expense'),ps=sm_(W(b,y),'expense'),ex=L.filter(r=>r.type=='expense'&&!r.oo),
  cs=gp(ex.filter(r=>!r.oo),r=>r.cat||'Others'),nsd=[...Array(7)].map((_,k)=>addD(a,k)).filter(d=>!ex.some(r=>r.date==d)).length,net=inc-sp,
  dl=d=>new Date(d+'T00:00').toLocaleDateString('en',{day:'numeric',month:'short'}),
  ch=ps?Math.round((sp-ps)/ps*100):null,
  r=(c,g,l,v,sub)=>`<div class=mer style="--c:var(--${c})"><span class=mec>${g}</span><div><small>${l}</small><b>${v}</b></div><small class=mes>${sub||''}</small></div>`;
 if(!L.length)return'';
 return C('blue','',`<div class=ath><div><b>Last week</b><small>${dl(a)} to ${dl(z)}</small></div><span class=atc style="--c:var(--${net>=0?'green':'red'})">${net>=0?'+':'−'}${sh(Math.abs(net))} net</span></div>`
 +r('red','↓','Spent','UGX '+sh(sp),ch===null?'':`<span style="color:var(--${ch>0?'red':'green'})">${ch>0?'▲':'▼'} ${Math.abs(ch)}% vs week before</span>`)
 +r('green','↑','Income','UGX '+sh(inc),'')
 +r(cs[0]?'blue':'muted','★','Biggest category',cs[0]?E(cs[0][0]):'None',cs[0]?'UGX '+sh(cs[0][1]):'')
 +r('teal','✓','No-spend days',nsd+' of 7',''),`data-t=1 onclick="wkGo('${a}','${z}')"`)}

/* ===== v27: allowance card, budget manager, custom categories ===== */
const BASEC=[...CATS];
function syncCats(){[...(S.set.cc||[]),...Object.keys(S.bd||{}),...Object.values(S.bm||{}).flatMap(o=>Object.keys(o))].forEach(c=>{if(!CATS.some(x=>x.toLowerCase()==c.toLowerCase()))CATS.splice(Math.max(CATS.indexOf('Others'),0),0,c)})}
syncCats();
let bm={};
function budMgr(){bm={...bdOf(BY())};budUI();$('#dlg').showModal()}
function budUI(){const d=$('#dlg'),ks=Object.keys(bm),free=CATS.filter(c=>!(c in bm)),tot=ks.reduce((a,k)=>a+bm[k],0);
 d.innerHTML=`<div class=kh><h3>Manage budget</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><small class=kh2>${bdLab(BY())} · limit for each category${ks.length?` · total UGX ${sh(tot)}`:''}. Only ${bdLab(BY())} changes.</small><div class=k43q><button type=button onclick=sbOpen()>✨ Smart budget</button><button type=button onclick=lmOpen()>↻ Copy from ${bdLab(ym0(pmo-1))}</button></div>
 <div class=bml>${ks.map(k=>`<div class=bmr><b>${E(k)}</b><input inputmode=decimal value="${F(bm[k])}" data-k="${E(k)}" onchange="bmSet(this)" aria-label="${E(k)} limit"><button type=button class=s onclick="bmDel(this.parentNode.querySelector('input').dataset.k)" aria-label="Remove">✕</button></div>`).join('')||'<small>No budgets yet. Add one below.</small>'}</div>
 <div class=bma><small><b>Add a budget</b></small><div class=bmr><select id=bmc onchange="bmSel()">${free.map(c=>`<option>${E(c)}</option>`).join('')}<option value="__new">+ Custom category…</option></select></div><input id=bmn maxlength=24 placeholder="Category name, e.g. Pets" hidden><div class=bmr><input id=bma inputmode=decimal placeholder="Limit, e.g. 200k"><button type=button class="s p" onclick="bmAdd()">Add</button></div><small id=bme class=r></small></div>
 <div class=row style="margin-top:14px"><button type=button onclick="dlg.close()">Cancel</button><button type=button class=p onclick="bmSave()">Save</button></div>`;bmSel()}
function bmSel(){const c=$('#bmc'),n=$('#bmn');if(!c||!n)return;n.hidden=c.value!='__new'}
function bmSet(el){const v=pa(el.value);if(v)bm[el.dataset.k]=v;else delete bm[el.dataset.k];budUI()}
function bmDel(k){delete bm[k];budUI()}
function bmAdd(){const c=$('#bmc').value,nm=c=='__new'?$('#bmn').value.trim().replace(/\s+/g,' '):c,v=pa($('#bma').value),e=$('#bme');
 if(!nm){e.textContent='Type a category name';return}const ex=Object.keys(bm).find(k=>k.toLowerCase()==nm.toLowerCase());if(ex){e.textContent=ex+' already has a budget';return}
 if(!v){e.textContent='Enter a limit, like 200k';return}bm[nm]=v;budUI()}
function bmSave(){const cc=[...new Set([...(S.set.cc||[]),...Object.keys(bm).filter(k=>!BASEC.includes(k))])];UD('Budget saved for '+bdLab(BY()),()=>{bdSet(BY(),bm);S.set.cc=cc});syncCats();dlg.close()}
function allowCard2(){const s=sm(),t=td(),n=+t.slice(8),[y,mo]=t.split('-').map(Number),dl=dim(y,mo-1)-n+1,al=s.safe>0?s.safe/dl:0,
 /* v57 redesign: everyday spending only (one-offs left out), today's progress, your pace, and an honest 7-day chart */
 ev=d=>S.tx.filter(x=>x.type=='expense'&&!x.oo&&x.date==d).reduce((a,x)=>a+x.amt,0),mtdE=S.tx.filter(x=>x.type=='expense'&&!x.oo&&x.date.startsWith(t.slice(0,7))&&x.date<=t).reduce((a,x)=>a+x.amt,0),avg=mtdE/n,today=ev(t),
 st=!al?['No allowance','red','Your bills, debts and goal saving for this month take all the money you have, so there is nothing left to spread over the days.']:today>al?['Over today','red','You spent more today than your daily allowance. Spending less in the next days brings you back.']:avg>al?['Spending fast','amber','Your daily average this month is above what you can afford each day for the rest of the month.']:['On track','green','At your current pace you stay within what is safe to spend until the end of the month.'],
 lim=addD(t,7),out=S.cm.filter(x=>x.st=='pending'&&x.due&&x.due<=lim).reduce((a,x)=>a+rem(x),0),inn=S.ex.filter(x=>x.dt&&x.dt<=lim).reduce((a,x)=>a+x.amt,0)+riOcc(7).reduce((a,o)=>a+o.amt,0),af=s.av+inn-out,
 days=[...Array(7)].map((_,i)=>{const d=addD(t,i-6);return[d,ev(d)]}),ms=Math.max(1,...days.map(x=>x[1])),far=al>ms*3,mx=far?ms*1.15:Math.max(ms,al||0,1)*1.22,
 q=(l,v,k)=>`<div class=ft><small>${l}</small><b style="color:var(--${v?k:'muted'})">${v?sh(v):'–'}</b></div>`,DW=d=>new Date(d+'T00:00');
 let h=`<div class=ath><div>${H('Daily allowance','teal')}<small style="display:block;margin-top:2px">${dl} day${dl>1?'s':''} left in ${DW(t).toLocaleString('en',{month:'long'})}</small></div><span class=atc style="--c:var(--${st[1]})">${st[0]}</span></div>`;
 if(!al)return C('teal','tb',h+`<b class=dab1 style="font-size:20px">Nothing safe to spend</b><small style="display:block">Tap Safe to spend on Home to see why${tip(st[2])}</small>`);
 const tp=Math.min(today/al,1),ap=Math.min(avg/al,1.5);
 h+=`<div class=top style="align-items:baseline;margin-top:6px"><b class=dab1 style="margin:0"><span class=cu>UGX</span> ${sh(al)}<small> a day</small></b>${tip(st[2]+' Your allowance is what is safe to spend, divided by the days left.')}</div>`
  /* today */
  +`<div style="margin-top:10px"><div class=top><small><b>Today</b></small><small>${today?`<b style="color:var(--${today>al?'red':'text'})">${sh(today)}</b> used · ${today>al?`<span class=r>${sh(today-al)} over</span>`:sh(al-today)+' left'}`:'Nothing spent yet'}</small></div><div class=bar style="height:10px;margin:5px 0 0"><i style="width:${Math.max(tp*100,today?3:0)}%;background:var(--${today>al?'red':today>al*.8?'amber':'green'})"></i></div></div>`
  /* pace */
  +`<div style="margin-top:12px"><div class=top><small><b>Your pace</b> this month</small><small><b style="color:var(--${avg>al?'red':'text'})">${sh(avg)}</b> a day · ${Math.round(avg/al*100)}% of allowance</small></div><div class=bar style="height:10px;margin:5px 0 0;position:relative"><i style="width:${Math.min(ap/1.5*100,100)}%;background:var(--${avg>al?'red':'teal'})"></i><span style="position:absolute;left:${100/1.5}%;top:-3px;bottom:-3px;width:2px;background:var(--text);opacity:.5"></span></div><small style="display:block;font-size:11px;margin-top:2px;text-align:right;padding-right:${100-100/1.5}%">allowance</small></div>`
  /* 7 days */
  +`<small style="display:block;margin-top:12px"><b>Last 7 days</b>${far?' · all well under your allowance':''}</small><div style="position:relative;display:flex;gap:6px;align-items:flex-end;height:84px;margin-top:8px">${far?'':`<span style="position:absolute;left:0;right:0;bottom:${18+al/mx*58}px;border-top:2px dashed var(--muted);opacity:.6"></span>`}${days.map(([d,v],i)=>`<div title="${DW(d).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})}: UGX ${F(v)}" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0">${(()=>{const bh=Math.max(v/mx*58,v?4:2),inn=bh>=18;return`<small style="font-size:9.5px;height:12px;line-height:12px">${v&&!inn?sh(v):''}</small><i style="display:flex;justify-content:center;align-items:flex-start;width:100%;border-radius:6px 6px 2px 2px;height:${bh}px;background:var(--${!v?'line':v>al?'red':'green'});color:#fff;font:700 9.5px/1 system-ui,sans-serif;padding-top:3px;box-sizing:border-box;${i==6?'outline:2px solid var(--text);outline-offset:1px;':''}">${inn?sh(v):''}</i>`})()}<small style="font-size:10px;line-height:1.1;margin-top:4px;text-align:center;${i==6?'font-weight:800;color:var(--text)':''}">${i==6?'Today':DW(d).toLocaleDateString('en-GB',{weekday:'short'})}<br>${+d.slice(8)}</small></div>`).join('')}</div>`
  +`<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px"><small><b>Next 7 days</b></small><div class=fg style="margin:6px 0 0">${q('Bills due',out?-out:0,'red')}${q('Money expected',inn,'green')}${q('Balance after',af,af<0?'red':'text')}</div></div>`;
 return C('teal','tb',h)}


/* ===== v28: new category from the transaction form ===== */
const ask2=ask;ask=function(t,f,ok){ask2(t,f,ok);const sl=document.querySelector('#dlg select[name=cat]');if(!sl)return;
 const o=document.createElement('option');o.value='__new';o.textContent='+ New category…';sl.appendChild(o);
 const inp=document.createElement('input');inp.placeholder='New category name';inp.maxLength=24;inp.hidden=true;sl.after(inp);
 sl.addEventListener('change',()=>{inp.hidden=sl.value!='__new';if(!inp.hidden)inp.focus()});
 const fm=sl.closest('form');fm&&fm.addEventListener('submit',e=>{if(sl.value!='__new')return;const nm=inp.value.trim().replace(/\s+/g,' ');
  if(!nm){e.preventDefault();e.stopImmediatePropagation();inp.focus();inp.style.outline='2px solid var(--red)';return}
  const ty=fm.querySelector('[name=type]'),inc=ty&&ty.value=='income',ex=CATS.find(c=>c.toLowerCase()==nm.toLowerCase()),val=ex||nm;
  if(!inc&&!ex){S.set.cc=[...(S.set.cc||[]),nm];syncCats()}
  const op=document.createElement('option');op.value=op.textContent=val;sl.insertBefore(op,sl.querySelector('option[value=__new]'));sl.value=val},true)};

/* v57: calendar amounts: spending per day (income when the Income filter is on); one-offs left out */
function calAmt(k){const D=S.tx.filter(x=>x.date==k),inn=D.filter(x=>x.type=='income').reduce((u,x)=>u+x.amt,0),out=D.filter(x=>x.type=='expense'&&!x.oo).reduce((u,x)=>u+x.amt,0),
 bil=S.cm.filter(c=>c.st=='pending'&&c.due==k).reduce((u,c)=>u+rem(c),0),o=[];
 if(cf=='All'){const n=inn-out;return n?[[(n>0?'+':'−')+sh(Math.abs(n)),n>0?'var(--green)':'var(--red)']]:null}
 if(cf=='Income'&&inn)o.push(['+'+sh(inn),'var(--green)']);
 if((cf=='All'||cf=='Expenses')&&out)o.push(['−'+sh(out),'var(--red)']);
 if((cf=='All'||cf=='Bills')&&bil&&o.length<2)o.push([sh(bil)+' due','#D97706']);
 return o.length?o:null}
function calHead(ym){return cf=='Work'||cf=='Bills'?'Shading = workload':''}
/* month totals for tiles and day colours */
function calMonth(ym){const o={};S.tx.forEach(x=>{if(!x.date.startsWith(ym))return;const d=o[x.date]||(o[x.date]={i:0,o:0});if(x.type=='income')d.i+=x.amt;else if(x.type=='expense'&&!x.oo)d.o+=x.amt});
 const V=Object.values(o);return{d:o,mo:Math.max(1,...V.map(v=>v.o)),mi:Math.max(1,...V.map(v=>v.i)),i:V.reduce((a,v)=>a+v.i,0),out:V.reduce((a,v)=>a+v.o,0)}}
function calHeat(k,M){const v=M.d[k];if(!v)return'';if(cf=='Income')return v.i?`color-mix(in srgb,var(--green) ${8+Math.round(v.i/M.mi*22)}%,transparent)`:'';
 if(cf=='All'&&v.i>v.o)return`color-mix(in srgb,var(--green) ${8+Math.round(v.i/M.mi*14)}%,transparent)`;return v.o?`color-mix(in srgb,var(--red) ${5+Math.round(v.o/M.mo*20)}%,transparent)`:''}
function calTiles(ym,M){const B=S.cm.filter(c=>c.st=='pending'&&c.due&&c.due.startsWith(ym)),bt=B.reduce((a,c)=>a+rem(c),0),net=M.i-M.out,tot=Math.max(1,M.i+M.out),
 P=S.pr.filter(p=>p.dl&&p.dl.startsWith(ym)&&p.st!='Cancelled'),open=P.filter(p=>!DONE.includes(p.st)),late=open.filter(p=>p.dl<td()),next=open.filter(p=>p.dl>=td()).sort((a,b)=>a.dl<b.dl?-1:1)[0],
 L=ld(),dm=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();let busy=0;for(let d=1;d<=dm;d++)if(L(`${ym}-${String(d).padStart(2,'0')}`)[0]>=1)busy++;
 const money=`<div class="cs csm" onclick="go('money')"><div class=csh>${ic('wallet')}<b>Money</b><span class="csn ${net<0?'r':'g'}">${net<0?'−':'+'}${sh(Math.abs(net))} net</span></div>
  <div class=csbar><i class=g style="width:${(M.i/tot*100).toFixed(1)}%"></i><i class=r style="width:${(M.out/tot*100).toFixed(1)}%"></i></div>
  <div class=csrow><span><i class=g></i>In <b>${sh(M.i)}</b></span><span><i class=r></i>Out <b>${sh(M.out)}</b></span></div>
  <div class=csft>${B.length?`${ic('bill')} ${B.length} bill${B.length>1?'s':''} due · <b>${sh(bt)}</b>`:`${ic('check')} No bills left this month`}</div></div>`;
 const work=`<div class="cs csw" onclick="go('work')"><div class=csh>${ic('brief')}<b>Work</b><span class=csn>${P.length} due</span></div>
  <div class=csbig>${open.length}<small> open${late.length?` · <em>${late.length} late</em>`:''}</small></div>
  <div class=csft>${next?`${ic('clock')} <b>${E(next.title.trim())}</b> · ${fm(next.dl).replace(/,?\s*\d{4}$/,'')}`:P.length?`${ic("check")} All done`:`${ic('calendar')} No deadlines this month`}</div>
  ${busy?`<div class=csft>${ic('hourglass')} ${busy} busy day${busy>1?'s':''}</div>`:''}</div>`;
 return`<div class="css${cf=='Income'||cf=='Expenses'?' one':cf=='Work'?' one':''}">${cf=='Work'?work:cf=='Income'||cf=='Expenses'?money:money+work}</div>`}
function calDay(k){const D=S.tx.filter(x=>x.date==k),i=D.filter(x=>x.type=='income').reduce((a,x)=>a+x.amt,0),o=D.filter(x=>x.type=='expense').reduce((a,x)=>a+x.amt,0);if(!i&&!o)return'';
 return`<div class=cdy>${i?`<span style="--c:var(--green)">In <b>+${sh(i)}</b></span>`:''}${o?`<span style="--c:var(--red)">Out <b>−${sh(o)}</b></span>`:''}${i&&o?`<span style="--c:var(--${i-o<0?'red':'green'})">Net <b>${i-o<0?'−':'+'}${sh(Math.abs(i-o))}</b></span>`:''}</div>`}
