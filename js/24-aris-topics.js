/* KiraVault · js/24-aris-topics.js
   Aris answers a single topic: type just "food", "bank charges", "Canon R", "Lantern Media", "expected income",
   "salary", "rent", "airtime", "mobile money"… (or "tell me about …", "… summary") and she gives a short summary.
   Order: client, goal, bill, account, category, income source, expected income, then a search of transaction notes.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
const TALIAS={charges:'Charges','bank charges':'Charges',fees:'Charges',fee:'Charges','mobile money charges':'Charges',boda:'Transport',taxi:'Transport',fuel:'Transport',transport:'Transport',
 lunch:'Food',groceries:'Food',supermarket:'Food',meals:'Food',data:'Internet',wifi:'Internet',internet:'Internet',subscriptions:'Subscription',savings:'Savings',saving:'Savings'};
const tU=n=>'UGX '+F(n),tS=n=>'UGX '+sh(n),tD=d=>fm(d).replace(/,?\s*\d{4}$/,'');
function tMon(ym){const[y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleString('en',{month:'long'})}
function tStrip(l){return l.replace(/[?!.]+$/,'').replace(/^(tell me (about|more about)|what about|how about|how is|how are|show( me)?|details (of|on|about)|info (on|about)|summary of|give me|status of|my|the)\s+/g,'').replace(/^(my|the)\s+/,'').replace(/\s+(summary|details|info|status|overview|please|this month|so far|goal|client|bill|debt|account|category|spending|expenses)$/g,'').trim()}
function aTopic(l0){if(/\d/.test(l0))return null;const l=tStrip(tStrip(l0)),w=l.split(/\s+/).filter(Boolean);
 if(!l||w.length>5)return null;if(/\b(can i|should i|will i|how much (did|do|have) i|why|when|who|afford|chart|graph)\b/.test(l0)&&!/\b(summary|tell me about|what about)\b/.test(l0))return null;
 const ym=ym0(0),pym=ym0(-1),eq=(a,b)=>a.toLowerCase().trim()==b,inc=(a)=>{const x=a.toLowerCase().trim();return x&&(x==l||(l.length>=4&&(x.includes(l)||l.includes(x))))};
 /* client */
 const CE=cliEarn(),cn=Object.keys(CE).find(n=>inc(n));
 if(cn){const c=CE[cn],P=S.pr.filter(p=>(p.client||'').trim().toLowerCase()==cn.trim().toLowerCase()&&p.st!='Cancelled'),pays=P.flatMap(p=>(p.pay||[]).map(x=>x.date)).sort(),
   owe=P.map(p=>[p,Math.max(p.amt-paid(p),0)]).filter(x=>x[1]>0&&p_src(x[0])),rank=Object.entries(CE).sort((a,b)=>b[1].e-a[1].e).findIndex(x=>x[0]==cn)+1,nm=cn.trim();
  let t=`${nm} has paid you ${tU(c.e)} in total${P.length?` across ${P.length} project${P.length>1?'s':''}`:''}${c.sal?`, including ${tS(c.sal)} salary`:''}. They are your number ${rank} client.`;
  t+=owe.length?`\nThey still owe ${tU(owe.reduce((a,x)=>a+x[1],0))}: ${owe.map(([p,v])=>`${p.title.trim()} ${tU(v)}${p.dl&&p.dl<td()?' (late)':''}`).join(', ')}.`:'\nThey owe you nothing right now.';
  if(pays.length)t+=`\nFirst job ${tD(c.first||pays[0])}, last payment ${tD(pays[pays.length-1])}.`;return t}
 /* goal */
 const g=(S.gl||[]).find(x=>inc(x.name));
 if(g){const left=Math.max(g.target-g.saved,0),pc=g.target?Math.round(g.saved/g.target*100):0,mo=S.tx.filter(t=>t.gid==g.id&&(t.date||'').startsWith(ym)).reduce((a,t)=>a+t.amt,0),eta=g.mo&&left?Math.ceil(left/g.mo):0;
  return left?`${g.name}: you have saved ${tU(g.saved)} of ${tU(g.target)} (${pc}%). ${tU(left)} to go.`+(g.mo?`\nMonthly target ${tS(g.mo)}${mo?`, ${tS(mo)} saved this month`:', nothing saved yet this month'}. At that pace you finish in about ${eta} month${eta>1?'s':''}.`:'')
   :`${g.name} is fully saved: ${tU(g.saved)} of ${tU(g.target)}. 🎉`}
 /* bill or debt */
 const B=S.cm.filter(c=>inc(c.title)).sort((a,b)=>(a.st=='pending'?0:1)-(b.st=='pending'?0:1)||((b.due||'')>(a.due||'')?1:-1));
 if(B.length&&!TALIAS[l]&&!CATS.some(c=>eq(c,l))){const c=B[0],r=rem(c),k=c.kind=='Debt'?'debt':c.kind=='Savings'?'saving':'bill';
  return(c.st=='pending'?`${c.title} is a ${k} of ${tU(c.amt)}${c.paid?`, ${tS(c.paid)} paid`:''}. ${tU(r)} is left${c.due?`, ${c.due<td()?'overdue since':'due'} ${tD(c.due)}`:''}.`:`${c.title} (${tU(c.amt)}) is paid${c.due?` for ${tD(c.due)}`:''}.`)
   +(c.rec&&!/^(none|no|once)$/i.test(c.rec)?` It repeats ${String(c.rec).toLowerCase()}.`:'')+(c.acc?` Paid from ${c.acc}.`:'')}
 /* account */
 const A=S.acc.find(a=>eq(a.id,l)||(l=='momo'&&a.id=='Mobile Money'));
 if(A){const T=S.tx.filter(t=>t.acc==A.id&&(t.date||'').startsWith(ym)),i=T.filter(t=>t.type=='income').reduce((a,t)=>a+t.amt,0),o=T.filter(t=>t.type=='expense').reduce((a,t)=>a+t.amt,0);
  return`You have ${tU(A.b)} on ${A.id}.`+(i||o?`\nThis month: ${tS(i)} in and ${tS(o)} out.`:'')}
 /* category (spending) */
 const cat=TALIAS[l]||CATS.find(c=>eq(c,l));
 if(cat){const sum=y=>mtot(y).t.filter(t=>t.type=='expense'&&(t.cat||'Others')==cat),T=sum(ym),P=sum(pym),a=T.reduce((s,t)=>s+t.amt,0),b=P.reduce((s,t)=>s+t.amt,0),
   all=S.tx.filter(t=>t.type=='expense'&&t.cat==cat),tot=all.reduce((s,t)=>s+t.amt,0),lim=(bdOf(ym)||{})[cat]||0,top={};
  (T.length?T:P).forEach(t=>{const k=(t.desc||cat).trim();top[k]=(top[k]||0)+t.amt});const tp=Object.entries(top).sort((x,y)=>y[1]-x[1]).slice(0,4);
  if(!all.length)return`You have no ${cat} spending recorded yet.`;
  let t=a?`${cat} this month: ${tU(a)} across ${T.length} payment${T.length>1?'s':''}.`:`No ${cat} spending this month yet.`;
  if(b)t+=` Last month (${tMon(pym)}) it was ${tU(b)}.`;if(lim)t+=a>lim?` That is over your ${tS(lim)} budget by ${tS(a-lim)}.`:a?` That is ${Math.round(a/lim*100)}% of your ${tS(lim)} budget.`:` Your budget is ${tS(lim)}.`;
  if(cat=='Charges'){const n=all.length;t+=`\nAll time you have paid ${tU(tot)} in charges (${n} charge${n>1?'s':''}).`}else t+=`\nAll time: ${tU(tot)}.`;
  if(tp.length>=2)t+=`\nBiggest ${T.length?'this month':'last month'}: ${tp.map(([k,v])=>`${k} ${tS(v)}`).join(', ')}.`;return t}
 /* expected income */
 if(/^(expected( income| money)?|money (coming|expected)|incoming|upcoming income|what is coming in)$/.test(l)){const s=sm(),R=(typeof riOcc=='function'?riOcc(30):[]),PR=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled').map(p=>[p,Math.max(p.amt-paid(p),0)]).filter(x=>x[1]>0);
  const items=[...R.map(o=>`${o.title} ${tU(o.amt)} (${tD(o.date)})`),...PR.map(([p,v])=>`${(p.client||p.title).trim()} ${tU(v)} (${p.title.trim()})`),...(S.ex||[]).map(x=>`${x.desc||x.title||'Expected'} ${tU(x.amt)}`)];
  if(!items.length)return'Nothing is expected right now. Add expected income or a project to see it here.';
  return`You expect ${tU(s.aw+s.pw)} in the next 30 days. It is not counted in safe to spend until it arrives.\nExpected: ${items.slice(0,6).join(', ')}.`}
 /* income source */
 const src=INCS.find(c=>eq(c,l));
 if(src){const sum=y=>mtot(y).t.filter(t=>t.type=='income'&&t.cat==src).reduce((s,t)=>s+t.amt,0),a=sum(ym),b=sum(pym),all=S.tx.filter(t=>t.type=='income'&&t.cat==src),last=all.slice().sort((x,y)=>x.date<y.date?1:-1)[0],nx=(typeof riOcc=='function'?riOcc(40):[]).find(o=>o.r.src==src);
  if(!all.length&&!nx)return`No ${src} income recorded yet.`;
  return`${src} this month: ${a?tU(a):'nothing yet'}.${b?` Last month: ${tU(b)}.`:''}`+(last?`\nLast received ${tD(last.date)}: ${tU(last.amt)}${last.desc?` (${last.desc})`:''}.`:'')+(nx?`\nNext expected ${tD(nx.date)}: ${tU(nx.amt)}.`:'')}
 /* search transaction notes ("airtime", "ecomart") */
 if(l.length>=3&&w.length<=3){const M=S.tx.filter(t=>t.type!='transfer'&&(t.desc||'').toLowerCase().includes(l));
  if(M.length){const o=M.filter(t=>t.type=='expense'),i=M.filter(t=>t.type=='income'),mo=M.filter(t=>(t.date||'').startsWith(ym)),last=M.slice().sort((a,b)=>a.date<b.date?1:-1)[0],lab=l.charAt(0).toUpperCase()+l.slice(1);
   return`${lab}: ${M.length} transaction${M.length>1?'s':''}${o.length?`, ${tU(o.reduce((a,t)=>a+t.amt,0))} spent`:''}${i.length?`, ${tU(i.reduce((a,t)=>a+t.amt,0))} received`:''} in total.`+(mo.length?` This month: ${tU(mo.reduce((a,t)=>a+t.amt,0))}.`:' None this month.')+`\nLast one ${tD(last.date)}: ${last.desc} ${tU(last.amt)}.`}}
 return null}
const p_src=p=>p.src!='Job';
