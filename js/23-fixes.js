/* KiraVault · js/23-fixes.js
   1. Cleans references wrongly read from SMS (the word "transaction" was read as a reference "action").
   2. Aris understands typos ("how much do i jave lefg") by correcting words close to ones she knows.
   3. More things Aris can answer: one account's balance, whether your money covers your bills, upcoming bills,
      debts, today's/yesterday's spending, goals, recent transactions, and a quick overview.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */

/* 1. bad SMS references (no digit) are removed, so real duplicates are the only ones flagged */
{let n=0;(S.tx||[]).forEach(t=>{if(t.ref&&!/\d/.test(t.ref)){delete t.ref;n++}});if(n)save()}

/* 2. typo correction */
const AVOC=['have','left','bank','balance','total','bills','bill','pay','paid','cover','enough','money','spend','spent','much','afford','owe','owed','mobile','cash','salary','income','budget','savings','saving','goal','goals','debt','debts','rent','week','month','today','yesterday','remaining','account','accounts','expenses','expense','transactions','transaction','client','clients','earned','earn','food','transport','how','what','does','with','after','before','left','all','my','can','will','where','going','much','many','last','recent','latest','upcoming','due','next','this','chart','overview','summary','doing','broke','afford','rich','safe'];
function aLev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]==b[j-1]?0:1));p=t}}return d[b.length]}
function aFix(l){const V=new Set([...AVOC,'sent','send','fee','fees','food','lunch','data','rent','cost','costs','most','best','worst','week','weeks','when','who','why','which','show','tell','give','list','need','want','buy','bought',
 ...[...CATS,...INCS,...S.acc.map(a=>a.id),...Object.keys(cliEarn())].flatMap(x=>String(x).toLowerCase().split(/\W+/))]);
 return l.replace(/[a-z]{4,}/g,w=>{if(V.has(w))return w;let best=w,bd=w.length>=7?2:1;for(const v of AVOC){if(Math.abs(v.length-w.length)>bd)continue;const d=aLev(w,v);if(d<=bd&&(best==w||d<bd)){best=v;bd=d}}return best})}

/* 3. more answers */
const aAccOf=l=>/\bbank\b/.test(l)?'Bank':/\b(momo|mobile( money)?|mtn|airtel)\b/.test(l)?'Mobile Money':/\b(cash|wallet|pocket|hand)\b/.test(l)?'Cash':(S.acc.find(a=>l.includes(a.id.toLowerCase()))||{}).id;
const aU=n=>'UGX '+F(n),aD=d=>fm(d).replace(/,?\s*\d{4}$/,'');
function aMore(l){const has=re=>re.test(l),tot=S.acc.reduce((a,x)=>a+x.b,0),e=me(),P=S.cm.filter(c=>c.st=='pending'),
 dueBy=k=>P.filter(c=>(k=='Bills'?c.kind!='Debt'&&c.kind!='Savings':c.kind==k)&&(!c.due||c.due<=e)),sum=L=>L.reduce((a,c)=>a+rem(c),0),eom=aD(e);
 /* does my money cover my bills? */
 if(has(/\b(pay|cover|clear|settle|enough|handle|afford)\b.*\b(bills?|debts?|commitments|rent|everything)\b|\bbills?\b.*\b(pay|paid|cover|covered|enough)\b/)&&!has(/\bhow do i\b/)){
  const B=dueBy('Bills'),D=dueBy('Debt'),b=sum(B),d=sum(D),gr=goalRes(),left=tot-b;
  if(!B.length&&!D.length)return`You have no bills or debts due by ${eom}. Your ${aU(tot)} is all yours${gr?`, apart from ${aU(gr)} set aside for goals`:''}.`;
  const list=B.length?`Bills due by ${eom}: ${B.slice(0,6).map(c=>`${c.title} ${aU(rem(c))} (${!c.due?'no date':c.due<td()?'overdue':aD(c.due)})`).join(', ')}.`:'';
  if(left>=0){let t=`Yes. You have ${aU(tot)} and your bills due by ${eom} add up to ${aU(b)}, so ${aU(left)} is left.`;
   if(d)t+=left>=d?` After your debts (${aU(d)}) you still have ${aU(left-d)}.`:` Your debts (${aU(d)}) need ${aU(d-left)} more.`;
   if(gr)t+=left-d>=gr?` Your goal savings (${aU(gr)}) are covered too.`:` Your goal savings (${aU(gr)}) are not fully covered.`;
   return t+(list?'\n'+list:'')}
  return`Not quite. Your bills due by ${eom} add up to ${aU(b)}, but you have ${aU(tot)}. You are short ${aU(-left)}${d?`, plus ${aU(d)} in debts`:''}.`+(list?'\n'+list:'')}
 /* one account's balance */
 const ac=aAccOf(l);
 if(ac&&has(/\b(how much|balance|left|have|remaining|remain|what'?s in|whats in|in my)\b/)&&!has(/\b(spent|spend|paid|pay|sent|send|withdr|transfer|move)\b/)){const A=S.acc.find(a=>a.id==ac);if(A)return`You have ${aU(A.b)} in ${A.id}.${S.acc.length>1?` Across all your accounts you have ${aU(tot)}.`:''}`}
 /* upcoming bills */
 if(has(/\b(what|which|any|list|show|upcoming|next|coming)\b.*\b(bills?|payments?)\b|\bbills?\b.*\b(due|coming|upcoming|this month|next)\b|\bwhat (do|must) i pay\b/)){const L=P.filter(c=>c.kind!='Savings').sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).slice(0,6);
  if(!L.length)return'You have no bills or debts waiting to be paid.';return`You have ${P.filter(c=>c.kind!='Savings').length} bill${L.length>1?'s':''} and debts waiting, ${aU(sum(L))} for the next ${L.length}.\nComing up: ${L.map(c=>`${c.title} ${aU(rem(c))} (${c.due?(c.due<td()?'overdue':aD(c.due)):'no date'})`).join(', ')}.`}
 /* debts */
 if(has(/\b(who do i owe|how much do i owe|what do i owe|my debts?|i owe)\b/)){const D=P.filter(c=>c.kind=='Debt');if(!D.length)return'You do not owe anyone right now. Nice.';
  return`You owe ${aU(sum(D))} in total.\nDebts: ${D.map(c=>`${c.title} ${aU(rem(c))}${c.due?` (${c.due<td()?'overdue':'due '+aD(c.due)})`:''}`).join(', ')}.`}
 /* spending today / yesterday */
 const day=has(/\btoday\b/)?td():has(/\byesterday\b/)?addD(td(),-1):null;
 if(day&&has(/\b(spent|spend|spending|expenses?|paid|used)\b/)){const L=S.tx.filter(t=>t.type=='expense'&&t.date==day),s_=L.reduce((a,t)=>a+t.amt,0),w=day==td()?'today':'yesterday';
  if(!L.length)return`You have not spent anything ${w}.`;return`You spent ${aU(s_)} ${w}${L.length>1?` across ${L.length} payments`:''}.`+(L.length>1&&L.length<=8?`\n${L.map(t=>`${t.desc||t.cat} ${aU(t.amt)}`).join(', ')}.`:'')}
 /* goals */
 if(has(/\b(goals?|saving for)\b/)&&!has(/\bwhat is\b/)&&!(S.gl||[]).some(g=>l.includes(g.name.toLowerCase()))){const G=(S.gl||[]).filter(g=>g.target>0);if(!G.length)return'You have no savings goals yet. Add one in Finances › Savings goals.';
  return`You are saving towards ${G.length} goal${G.length>1?'s':''}.\nGoals: ${G.map(g=>`${g.name} ${aU(g.saved)} (${Math.min(100,Math.round(g.saved/g.target*100))}% of ${aU(g.target)})`).join(', ')}.`}
 /* recent transactions */
 if(has(/\b(last|recent|latest)\b.*\b(transactions?|expenses?|payments?|spending|purchases?)\b/)){const L=S.tx.filter(t=>!t.fo).slice(0,5);if(!L.length)return'There are no transactions yet.';
  return`Your last ${L.length} transactions: ${L.map(t=>`${t.desc||t.cat} ${t.type=='income'?'+':t.type=='transfer'?'':'−'}${aU(t.amt)} (${aD(t.date)})`).join(', ')}.`}
 /* overview */
 if(has(/\b(how am i doing|how are my finances|how is my money|money summary|financial summary|^summary$|^overview$|am i (ok|okay|fine|doing well|broke)|my finances|financial status)\b/)){const s=sm(),m=mtot(ym0(0)).t,i=m.filter(t=>t.type=='income').reduce((a,t)=>a+t.amt,0),o=m.filter(t=>t.type=='expense').reduce((a,t)=>a+t.amt,0);
  return`${s.safe>0?'You are doing okay.':'Things are tight right now.'} You have ${aU(tot)} across your accounts and ${aU(s.safe)} is safe to spend.\n`+(i||o?`This month you received ${aU(i)} and spent ${aU(o)}${i?`, keeping ${Math.max(0,Math.round((i-o)/i*100))}% of it`:''}.`:'Nothing is logged for this month yet.')+(s.short>0?` Your bills are ${aU(s.short)} more than your money, so hold off on extra spending.`:'')}
 return null}

/* 2.4.2: repair records damaged by an early merge (payments, goal savings, paid bills) from the transactions */
{try{if(typeof syRepair=='function'&&syRepair(S)){save();setTimeout(()=>{try{showOk('Fixed some records using your transactions')}catch(e){}},1500)}}catch(e){}}
