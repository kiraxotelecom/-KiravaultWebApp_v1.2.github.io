/* KiraVault · js/11-alltime.js
   Insights › All time: the big picture across everything recorded, not just one month.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
let atM='e',atCats=0;
function atData(){const T=S.tx,first=T.map(t=>t.date).filter(Boolean).sort()[0];if(!first)return null;
 const t=td(),ms=[];for(let m=first.slice(0,7);m<=t.slice(0,7);m=addM(m+'-01',1).slice(0,7))ms.push(m);
 const inc=T.filter(x=>x.type=='income'),exp=T.filter(x=>x.type=='expense'),sum=L=>L.reduce((u,x)=>u+x.amt,0),
  M=ms.map(m=>{const v=mtot(m);return{m,i:v.i,e:v.e,n:v.i-v.e,k:v.t.length}}),done=M.filter(x=>x.m<t.slice(0,7)&&x.k),avgOf=k=>{const L=(done.length?done:M);return L.reduce((u,x)=>u+x[k],0)/L.length};
 /* total balance at the end of each month: opening balances + everything up to that day (money paid from a goal was already set aside) */
 const ob=S.acc.reduce((u,a)=>u+(a.ob||0),0),bal=ms.map(m=>{const end=m==t.slice(0,7)?t:addD(addM(m+'-01',1),-1);return[m,ob+T.filter(x=>x.date<=end&&!x.fg).reduce((u,x)=>u+(x.type=='income'?x.amt:x.type=='transfer'?0:-x.amt),0)]});
 const gp_=(L,f)=>{const o={};L.forEach(x=>{const k=f(x);o[k]=(o[k]||0)+x.amt});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 const wd=[0,0,0,0,0,0,0];exp.filter(x=>!x.oo).forEach(x=>wd[new Date(x.date+'T00:00').getDay()]+=x.amt);
 return{first,ms,M,inc:sum(inc),exp:sum(exp),avgI:avgOf('i'),avgE:avgOf('e'),avgN:avgOf('n'),full:done.length,bal,
  cats:gp_(exp,x=>x.cat||'Others'),srcs:gp_(inc,x=>x.cat||'Other'),wd,big:[...exp].sort((a,b)=>b.amt-a.amt)[0],bigI:[...inc].sort((a,b)=>b.amt-a.amt)[0],
  fees:sum(exp.filter(x=>x.cat=='Charges')),n:T.length,best:[...(done.length?done:M)].sort((a,b)=>b.n-a.n)[0],worst:[...(done.length?done:M)].sort((a,b)=>a.n-b.n)[0]}}
function allV(){const D=atData();if(!D)return C('accent','','<small>Nothing recorded yet. Your all-time picture builds up as you add income and spending.</small>');
 const LS=m=>new Date(m+'-01T00:00').toLocaleString('en',{month:'short'}),LL=m=>new Date(m+'-01T00:00').toLocaleString('en',{month:'short',year:'numeric'}),since=new Date(D.first+'T00:00').toLocaleDateString('en',{month:'long',year:'numeric'}),
  kept=D.inc-D.exp,rate=D.inc?Math.round(kept/D.inc*100):0,bar=(v,mx,c)=>`<div class=bar style="height:7px;margin:3px 0 0"><i style="width:${Math.max(v/Math.max(mx,1)*100,1)}%;background:var(--${c})"></i></div>`,tile=(l,v,s,c)=>`<div style="background:var(--bg);border-radius:14px;padding:10px 12px"><small style="display:block">${l}</small><b style="display:block;font-size:19px;margin:2px 0${c?';color:var(--'+c+')':''}">${v}</b>${s?`<small>${s}</small>`:''}</div>`;
 let h='';
 /* 1. headline */
 h+=C('accent','',H('All time','accent')+`<small style="display:block">Since ${since} · ${D.ms.length} month${D.ms.length==1?'':'s'} · ${D.n} records</small>`+
  `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px">${tile('Earned',sh(D.inc))}${tile('Spent',sh(D.exp))}${tile('Kept',sh(kept),rate+'% of income',kept>=0?'green':'red')}</div>`);
 /* 2. a typical month */
 h+=C('blue','',H('A typical month','blue')+`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:6px">${tile('Income',sh(D.avgI))}${tile('Spending',sh(D.avgE))}${tile('Kept',sh(D.avgN),'',D.avgN>=0?'green':'red')}</div>`+
  `<small style="display:block;margin-top:8px">Average of ${D.full||D.ms.length} month${(D.full||D.ms.length)==1?'':'s'}${tip(`The average of ${D.full?'your full months, not counting this month':'the months recorded so far'}. Months with nothing recorded are skipped.`)}</small>`+
  (D.best&&D.full>1?`<div class=top style="margin-top:8px"><small>${ic('trophy')} Best month</small><small><b>${LL(D.best.m)}</b> · kept ${sh(D.best.n)}</small></div><div class=top style="margin-top:4px"><small>${ic('trend-down')} Toughest month</small><small><b>${LL(D.worst.m)}</b> · ${D.worst.n>=0?'kept '+sh(D.worst.n):'short '+sh(-D.worst.n)}</small></div>`:''));
 /* 3. every month, income vs spending (or kept) */
 const mx=Math.max(1,...D.M.map(x=>Math.max(x.i,x.e,Math.abs(x.n))));
 h+=C('accent','',H('Month by month','accent')+`<div class=row style="gap:4px;margin:4px 0 0">${[['e','Income vs spending'],['n','Kept']].map(([k,l])=>`<button class="s ${atM==k?'p':''}" style="padding:4px 10px" onclick="atM='${k}';render()">${l}</button>`).join('')}</div>`+
  `<div style="overflow-x:auto;margin-top:10px"><div style="display:flex;align-items:flex-end;gap:10px;height:120px;min-width:${D.M.length*44}px">${D.M.map(x=>`<div title="${LL(x.m)}: in UGX ${F(x.i)}, out UGX ${F(x.e)}" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><div style="display:flex;align-items:flex-end;gap:3px;height:96px;width:100%;justify-content:center">${atM=='e'?`<div style="width:42%;border-radius:4px 4px 1px 1px;height:${Math.max(x.i/mx*96,2)}px;background:var(--green)"></div><div style="width:42%;border-radius:4px 4px 1px 1px;height:${Math.max(x.e/mx*96,2)}px;background:var(--red)"></div>`:`<div style="width:60%;border-radius:4px 4px 1px 1px;height:${Math.max(Math.abs(x.n)/mx*96,2)}px;background:var(--${x.n>=0?'green':'red'})"></div>`}</div><small style="font-size:11px;margin-top:3px">${LS(x.m)}</small></div>`).join('')}</div></div>`+
  (atM=='e'?`<small style="display:block;margin-top:6px"><b style="color:var(--green)">●</b> Income <b style="color:var(--red);margin-left:8px">●</b> Spending</small>`:`<small style="display:block;margin-top:6px"><b style="color:var(--green)">●</b> Kept <b style="color:var(--red);margin-left:8px">●</b> Overspent</small>`));
 /* 4. total balance over time */
 const bm=Math.max(1,...D.bal.map(b=>Math.abs(b[1]))),now=D.bal[D.bal.length-1][1],start=D.bal[0][1];
 h+=C('teal','',H('Your money over time','teal')+`<div class=top style="align-items:baseline;margin-top:4px"><b style="font-size:20px">UGX ${sh(now)}</b><small>${now>=start?'▲':'▼'} ${sh(Math.abs(now-start))} since ${LS(D.ms[0])}</small></div>`+
  `<div style="display:flex;align-items:flex-end;gap:6px;height:70px;margin-top:8px">${D.bal.map(([m,v],i)=>`<div title="${LL(m)}: UGX ${F(v)}" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><div style="width:100%;border-radius:5px 5px 1px 1px;height:${Math.max(Math.abs(v)/bm*52,2)}px;background:var(--${v<0?'red':i==D.bal.length-1?'teal':'line'})"></div><small style="font-size:11px;margin-top:3px">${LS(m)}</small></div>`).join('')}</div><small style="display:block;margin-top:6px">End-of-month balances${tip('Bank, Mobile Money and Cash together at the end of each month. Money set aside in savings goals is not included.')}</small>`);
 /* 5. where it goes / where it comes from */
 const cm=D.cats[0]?D.cats[0][1]:1,sm_=D.srcs[0]?D.srcs[0][1]:1;
 h+=C('red','',H('Where your money went','red')+D.cats.slice(0,atCats?99:6).map(([k,v])=>`<div style="margin-top:7px;cursor:pointer" role=button onclick="catOpen('${E(k).replace(/'/g,'&#39;')}')"><div class=top><small>${CATI[k]||'•'} ${E(k)}</small><small><b>${sh(v)}</b> · ${Math.round(v/Math.max(D.exp,1)*100)}%</small></div>${bar(v,cm,'red')}</div>`).join('')+(D.cats.length>6?`<button type=button class=s style="margin-top:10px" onclick="atCats=!atCats;render()">${atCats?'Show fewer':`Show all ${D.cats.length} categories`}</button>`:''));
 h+=C('green','',H('Where your money came from','green')+D.srcs.slice(0,6).map(([k,v])=>`<div style="margin-top:7px"><div class=top><small>${E(k)}</small><small><b>${sh(v)}</b> · ${Math.round(v/Math.max(D.inc,1)*100)}%</small></div>${bar(v,sm_,'green')}</div>`).join(''));
 /* 6. clients */
 const CE=Object.entries(cliEarn()).filter(([,c])=>c.e>0).sort((a,b)=>b[1].e-a[1].e).slice(0,5),ce=CE[0]?CE[0][1].e:1;
 if(CE.length)h+=C('pu','',H('Top clients','pu')+CE.map(([n,c])=>`<div style="margin-top:7px"><div class=top><small>${E(n)}</small><small><b>${sh(c.e)}</b></small></div>${bar(c.e,ce,'pu')}</div>`).join('')+`<small style="display:block;margin-top:6px">All payments${tip('Everything each client has paid you since you started. Details are in Work › Cash Trail.')}</small>`);
 /* 7. habits and records */
 const WD_=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'],wi=D.wd.indexOf(Math.max(...D.wd)),gd=(S.gd||[]).length;
 const rows=[[ic('calendar')+' You spend most on',WD_[wi]],D.big&&[ic('out')+' Biggest expense',`${E(D.big.desc||D.big.cat)} · ${sh(D.big.amt)}`],D.bigI&&[ic('in')+' Biggest income',`${E(D.bigI.desc||D.bigI.cat)} · ${sh(D.bigI.amt)}`],D.fees&&[ic('bank')+' Fees paid',sh(D.fees)],[ic('target')+' Saved in goals',sh(S.gl.reduce((u,g)=>u+g.saved,0)+(S.gd||[]).reduce((u,g)=>u+g.saved,0))],gd&&[ic('party')+' Goals completed',String(gd)]].filter(Boolean);
 h+=C('amber','',H('Habits & records','amber')+rows.map(([a,b])=>`<div class=top style="margin-top:7px;gap:10px"><small>${a}</small><small style="text-align:right"><b>${b}</b></small></div>`).join(''));
 return h+atExtra(D)}
