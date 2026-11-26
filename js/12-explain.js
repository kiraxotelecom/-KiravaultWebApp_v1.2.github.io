/* KiraVault · js/12-explain.js
   1. "Safe to spend" breakdown: tap the tile to see exactly how the number is worked out.
   2. Extra answers for the offline assistant (clients, fees, weeks, all time, data checks, recurring bills, rate, how-tos).
   Loaded in order by index.html; all files share one global scope. Do not reorder. */

/* ---------- 1. Safe to spend, line by line (same rules as sm() and goalRes()) ---------- */
function safeRows(){const s=sm(),e=me(),ym=td().slice(0,7),P=S.cm.filter(c=>c.st=='pending'&&(!c.due||c.due<=e)&&rem(c)>0),
 grp=k=>P.filter(c=>(c.kind=='Debt'?'Debt':c.kind=='Savings'?'Savings':'Bills')==k).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),
 goals=S.gl.filter(g=>g.mo&&g.saved<g.target).map(g=>{const dn=S.tx.filter(t=>t.gid==g.id&&(t.date||'').slice(0,7)==ym).reduce((x,t)=>x+t.amt,0);return{g,v:Math.max(Math.min(g.mo,g.target-g.saved)-dn,0),dn}}).filter(x=>x.v>0);
 return{s,bills:grp('Bills'),debts:grp('Debt'),sav:grp('Savings'),goals}}
function safeOpen(){const{s,bills,debts,sav,goals}=safeRows(),e=me(),t=td(),[y,m]=t.split('-').map(Number),dl=dim(y,m-1)-+t.slice(8)+1,mon=new Date(t+'T00:00').toLocaleString('en',{month:'long'}),
 neg=s.short>0,line=(l,v,sub,c)=>`<div class=top style="margin-top:8px;gap:10px;align-items:baseline"><span style="min-width:0"><b>${l}</b>${sub?`<small style="display:block">${sub}</small>`:''}</span><b style="white-space:nowrap${c?';color:var(--'+c+')':''}">${v}</b></div>`,
 grp=(title,L,why)=>L.length?`<div style="margin-top:14px"><div class=top><small><b>− ${title}</b>${tip(why)}</small><small><b>${sh(L.reduce((u,c)=>u+rem(c),0))}</b></small></div>${L.map(c=>line(E(c.title),F(rem(c)),c.due?(dd(c.due)<0?`<span class=r>overdue since ${fm(c.due)}</span>`:'due '+fm(c.due)):'no due date')).join('')}</div>`:'';
 const d=$('#dlg');d.innerHTML=`<form class=kf onsubmit="return false"><div class=kh><h3>${neg?'Why you are short':'Why this is safe to spend'}</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><div class=kb style="display:block">
 <div style="padding:14px;border-radius:16px;background:color-mix(in srgb,var(--${neg?'red':'green'}) 13%,transparent)"><small>${neg?'Short by':'Safe to spend'}</small><b style="display:block;font-size:28px;letter-spacing:-.02em;color:var(--${neg?'red':'green'})">UGX ${F(neg?s.short:s.safe)}</b><small>${neg?`Your commitments for ${mon} are more than the money you have.`:`About <b>UGX ${sh(s.safe/dl)} a day</b> for the ${dl} day${dl>1?'s':''} left in ${mon}.`}</small></div>
 ${safeWF(s,bills,debts,sav,goals)}
 <small style="display:block;margin-top:14px"><b>How it is worked out</b></small>
 <div class=top style="margin-top:8px"><small><b>You have now</b></small><small><b>${sh(s.av)}</b></small></div>${S.acc.map(a=>line(E(a.id),F(a.b))).join('')}
 ${grp('Bills due by '+fm(e),bills,'Unpaid bills due this month (overdue ones included) are kept aside first, so you do not spend money that is already promised.')}
 ${grp('Debts due by '+fm(e),debts,'Debts you owe that are due this month.')}
 ${grp('Savings you committed to',sav,'Savings commitments due this month.')}
 ${goals.length?`<div style="margin-top:14px"><div class=top><small><b>− This month's goal saving</b>${tip('The part of each goal’s monthly target you have not saved yet this month. It is set aside so your goals stay on track.')}</small><small><b>${sh(s.gr)}</b></small></div>${goals.map(x=>line(E(x.g.name),F(x.v),`monthly target ${sh(x.g.mo)}${x.dn?` · ${sh(x.dn)} saved this month`:''}`)).join('')}</div>`:''}
 <div class=top style="margin-top:14px;padding-top:10px;border-top:2px solid var(--line)"><b>= ${neg?'Short by':'Safe to spend'}</b><b style="color:var(--${neg?'red':'green'})">UGX ${F(neg?s.short:s.safe)}</b></div>
 ${s.aw>0?`<small style="display:block;margin-top:12px">Not counted: <b>UGX ${sh(s.aw)}</b> you expect to receive${tip('Expected income (client balances, recurring income not yet received) only counts once it is in your account. That keeps the number honest.')}</small>`:''}
 ${neg?`<small style="display:block;margin-top:8px">To fix it: collect what clients owe, move a due date, or pay a smaller part now.</small>`:''}
 </div><div class=row><button type=button onclick="dlg.close();mv='b';go('money')">See bills</button><button type=button class=p onclick=dlg.close()>Done</button></div></form>`;if(!d.open)d.showModal()}
/* the assistant's "why" answer uses the same breakdown */
function safeText(){const{s,bills,debts,sav,goals}=safeRows(),U_=n=>'UGX '+F(n),sum=L=>L.reduce((u,c)=>u+rem(c),0),o=[`${s.short>0?'You are short by '+U_(s.short):'Safe to spend: '+U_(s.safe)}. Here is how:`,`You have ${U_(s.av)} across ${S.acc.map(a=>a.id).join(', ')}.`];
 if(bills.length)o.push(`− ${U_(sum(bills))} for bills due this month (${bills.slice(0,3).map(c=>c.title).join(', ')}${bills.length>3?'…':''}).`);
 if(debts.length)o.push(`− ${U_(sum(debts))} for debts (${debts.slice(0,3).map(c=>c.title).join(', ')}).`);
 if(sav.length)o.push(`− ${U_(sum(sav))} for savings commitments.`);
 if(goals.length)o.push(`− ${U_(s.gr)} still to save this month for ${goals.map(x=>x.g.name).join(', ')}.`);
 if(s.aw>0)o.push(`Expected income (${U_(s.aw)}) is not counted until it arrives.`);return o.join('\n')}

/* ---------- 2. Extra assistant answers ---------- */
function ans57(l,A,nums,ent){const U_=n=>'UGX '+F(n),S_=n=>'UGX '+sh(n),has=re=>re.test(l);
 /* introduce herself */
 if(has(/\b(who are you|what('| i)?s your name|your name|what are you|who is aris|are you (a bot|human|real))\b/))return`I am Aris, your money assistant in KiraVault${S.set.name?', '+S.set.name.split(' ')[0]:''}. I answer from your own records: what you can afford, where your money went, who owes you, how your week went and why your safe-to-spend is what it is.${aic().on&&localStorage.getItem(AIK)?' With online AI on, I can also take free-form questions.':' Turn on online AI in Settings for free-form questions.'}`;
 /* why is safe to spend X */
 if(has(/\bwhy\b|how (is|was) .*(calculated|worked)|explain|break ?down/)&&has(/safe|spend|short|left/))return safeText();
 /* nothing about money at all: say what I can help with instead of guessing */
 const money=/spen|spent|money|afford|buy|bought|pay|paid|owe|budget|sav|income|earn|made|salary|bill|debt|cost|price|cash|bank|momo|mobile|balance|client|project|work|task|deadline|goal|fee|charge|week|month|year|day|rate|dollar|usd|ugx|invoice|quote|receipt|statement|backup|categor|subscri|recurring|left|enough|broke|rich|worth|total|average|best|worst|top|most|why|how much|safe|allowance|transfer|send|lend|loan|rent|food|transport|data|wrong|fix|help|hello|hi\b|thank/;
 if(!money.test(l)&&!nums.length&&!ent&&!CATS.some(c=>l.includes(c.toLowerCase()))&&!Object.keys(cliEarn()).some(n=>l.includes(n.trim().toLowerCase())))return(typeof gUnknown=='function'&&gUnknown(l))||'I can only help with your money and work in KiraVault. Try: "Can I afford 200k?", "Who is my best client?", "How was my week?" or "Why is my safe to spend this amount?"';
 /* clients */
 const E_=cliEarn(),names=Object.keys(E_).filter(n=>n.trim().length>2),who=names.find(n=>{const f=n.trim().toLowerCase(),w=f.split(' ')[0];return l.includes(f)||(w.length>=5&&new RegExp('\\b'+w.replace(/[^a-z0-9]/g,'')+'\\b').test(l))});
 if(who&&has(/paid|earn|made|got|pay|owe|how fast|how long|statement|from/)){const c=E_[who],pc=pClients(S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>0))[who];
  return`${who}: ${S_(c.e)} received since ${c.first?new Date(c.first+'T00:00').toLocaleDateString('en',{month:'long',year:'numeric'}):'you started'}${c.n?` across ${c.n} project${c.n>1?'s':''}`:''}.`+(c.o?`\nStill owed: ${U_(c.o)}.`:'\nNothing is owed right now.')+(pc&&pc.avg!=null?`\nThey ${pSpeed(pc.avg).replace('usually pays','usually pay')}.`:'')+(stmHas(who)?`\nYou can send them a statement from Work › Cash Trail.`:'')}
 if(has(/best client|top client|biggest client|who pays (me )?(the )?most|most valuable|which client/)){const L=Object.entries(E_).filter(([,c])=>c.e>0).sort((a,b)=>b[1].e-a[1].e);if(!L.length)return'No client payments recorded yet.';const tot=L.reduce((u,[,c])=>u+c.e,0);
  return`Your top client is ${L[0][0]} with ${S_(L[0][1].e)} (${Math.round(L[0][1].e/tot*100)}% of everything clients paid you).\n`+L.slice(1,4).map(([n,c])=>`${n}: ${S_(c.e)}`).join('\n')}
 if(has(/slow(est)? pay|late pay|who pays late|pay(s)? (on time|fast|quick)|how fast|how long .*pay/)){const C_=Object.entries(pClients(S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>0))).filter(([,c])=>c.avg!=null).sort((a,b)=>b[1].avg-a[1].avg);
  return C_.length?`Slowest to pay: ${C_[0][0]} (${pSpeed(C_[0][1].avg)}).\nFastest: ${C_[C_.length-1][0]} (${pSpeed(C_[C_.length-1][1].avg)}).`:'Not enough client payments yet to tell who pays fast.'}
 /* fees */
 if(has(/\b(fee|fees|charge|charges)\b/)&&!has(/bill/)){const D=feeData(ym0(0)),all=D.sum(D.all),mo=D.sum(D.M);if(!all)return'No charges recorded yet.';const sm_=D.BK[0],bg=D.BK[2];
  return`Charges this month: ${U_(mo)} (${D.M.length} charge${D.M.length==1?'':'s'}). All time: ${U_(all)}.`+(sm_.pct&&bg.pct?`\nSmall payments cost you ${sm_.pct.toFixed(1)}% in fees, big ones ${bg.pct.toFixed(1)}%. Fewer, larger transfers save money.`:'')}
 /* this week / last week */
 if(has(/\b(this|last|past) week\b|my week|weekly/)&&has(/spen|spent|week|how|did|was/)){const last=has(/last week/),rd=last?addD(td(),-7):td(),a=addD(rd,-6),W=S.tx.filter(t=>t.date>=a&&t.date<=rd),sp=W.filter(t=>t.type=='expense'&&!t.oo).reduce((u,t)=>u+t.amt,0),
  pv=[1,2,3,4].map(k=>S.tx.filter(t=>t.date>=addD(a,-7*k)&&t.date<=addD(rd,-7*k)&&t.type=='expense'&&!t.oo).reduce((u,t)=>u+t.amt,0)).filter(Boolean),us=pv.length?pv.reduce((u,x)=>u+x,0)/pv.length:0,top=gp(W.filter(t=>t.type=='expense'&&!t.oo),t=>t.cat||'Others')[0];
  return`${last?'Last week':'The last 7 days'} you spent ${U_(sp)}`+(us?`, ${sp<=us?S_(us-sp)+' less':S_(sp-us)+' more'} than your usual week`:'')+'.'+(top?`\nMost went to ${top[0]} (${S_(top[1])}).`:'')}
 /* all time */
 if(has(/all time|since i (started|began)|ever\b|overall|in total|so far|average month|typical month|best month|worst month|toughest month/)){const D=atData();if(!D)return'Nothing recorded yet.';
  if(has(/best month/))return D.best?`Your best month was ${new Date(D.best.m+'-01T00:00').toLocaleString('en',{month:'long',year:'numeric'})}: you kept ${S_(D.best.n)}.`:'Not enough months yet.';
  if(has(/worst|toughest/))return D.worst?`Your toughest month was ${new Date(D.worst.m+'-01T00:00').toLocaleString('en',{month:'long',year:'numeric'})} (${D.worst.n>=0?'kept '+S_(D.worst.n):'short '+S_(-D.worst.n)}).`:'Not enough months yet.';
  if(has(/average|typical/))return`In a typical month you earn ${S_(D.avgI)}, spend ${S_(D.avgE)} and keep ${S_(D.avgN)}.`;
  return`Since ${new Date(D.first+'T00:00').toLocaleDateString('en',{month:'long',year:'numeric'})} you earned ${U_(D.inc)}, spent ${U_(D.exp)} and kept ${U_(D.inc-D.exp)} (${D.inc?Math.round((D.inc-D.exp)/D.inc*100):0}% of income).\nMore in Insights › All time.`}
 /* data health */
 if(has(/anything wrong|check my data|data check|mistakes?|errors?|what should i fix|clean ?up/)){const I=dcIss();return I.length?`${I.length} thing${I.length>1?'s':''} to review:\n`+I.slice(0,5).map(x=>'• '+x.t.replace(/<[^>]+>/g,'')).join('\n')+'\nOpen Finances › Overview to fix them in one tap.':'Your data looks clean. Nothing to fix.'}
 /* recurring bills / subscriptions */
 if(has(/subscription|recurring|monthly bills?|every month|repeat/)){const L=S.cm.filter(c=>c.st=='pending'&&(c.rec=='Monthly'||c.rec=='Weekly')),G=recSug();
  return(L.length?`Recurring bills: ${L.map(c=>`${c.title} ${S_(c.amt)} (${c.rec.toLowerCase()}, next ${fm(c.due)})`).join(', ')}.`:'No recurring bills set up yet.')+(G.length?`\nThese look recurring too: ${G.map(x=>x.t.desc||x.t.cat).join(', ')}. Make them monthly from the Data check.`:'')}
 /* completed goals */
 if(has(/complet\w* goals?|goals?\b.*\b(complet|finish|done|reach)|what have i bought/)){const L=S.gd||[];return L.length?`Completed goals: ${L.map(g=>`${g.name} (${g.kind=='bought'?'bought':'saved'} ${S_(g.saved)})`).join(', ')}.`:'No completed goals yet.'}
 /* exchange rate */
 if(has(/exchange rate|dollar rate|usd rate|rate today|how much is a dollar|ugx to usd|usd to ugx/)){const L=S.set.rl,r=+S.set.rate||0;return(L?`Today: 1 USD = UGX ${L.r.toLocaleString('en-US')}.`:'Today’s rate shows in Settings › Currency when you are online.')+(r?` Your saved rate is UGX ${r.toLocaleString('en-US')}.`:'')}
 /* how-tos */
 if(has(/how (do|can) i|where (do|can) i|how to/)){
  if(has(/invoice|quote|receipt/))return'Open a project in Work, then tap Documents. Set your logo, colours and numbering in Settings › Documents.';
  if(has(/statement/))return'Go to Work › Cash Trail, scroll to Clients · all time and tap Statement next to the client.';
  if(has(/back ?up|restore/))return'Settings › Backup & Export: Share backup or Save as file. On a computer you can pick a backup file that updates itself daily.';
  if(has(/categor/))return'Settings › Categories & sources: add, rename, hide or delete categories and income sources.';
  if(has(/budget/))return'Finances › Plan Month › ✨ Smart: answer two questions and apply.';
  if(has(/recurring|monthly/))return'Tap a transaction and choose 🔁 Make recurring.'}
 return null}
