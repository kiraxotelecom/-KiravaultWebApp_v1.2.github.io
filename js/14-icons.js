/* KiraVault · js/14-icons.js
   1. ic(name): the app's own line icons from icons.svg (they take the text colour, so they follow the theme).
   2. Category icons (CATI) use them; custom categories get a matching icon by name, or a tag.
   3. Quick add, redesigned: live preview of what will be added, example chips, recent entries, shortcuts.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
function ic(n,c){return`<svg class="ic${c?' '+c:''}" aria-hidden="true"><use href="icons.svg?v=241a#${n}"/></svg>`}
Object.assign(CATI,{Food:ic('food'),Rent:ic('home'),Bills:ic('bill'),Internet:ic('wifi'),Transport:ic('moto'),Shopping:ic('bag'),Entertainment:ic('film'),Work:ic('brief'),
 Equipment:ic('camera'),Health:ic('health'),Education:ic('school'),Family:ic('family'),Subscription:ic('repeat'),Charges:ic('bank'),Others:ic('dots'),Savings:ic('vault'),Debt:ic('debt'),Business:ic('store'),Gift:ic('gift'),
 Salary:ic('brief'),Freelance:ic('camera'),Allowance:ic('wallet'),'Per Diem':ic('travel'),Refund:ic('repeat'),Other:ic('dots')});
const ICW=[[/accom|hotel|lodg|room|stay/,'bed'],[/travel|trip|flight|bus|journey/,'travel'],[/pet|dog|cat\b/,'health'],[/gift|wedding|party|church|tithe|give/,'gift'],[/business|shop|stock/,'store'],[/data|airtime|phone/,'phone'],[/saving/,'vault'],[/loan|debt/,'debt'],[/school|fees|course/,'school'],[/food|lunch|grocer/,'food']];
function catIcFill(){[...CATS,...INCS].forEach(c=>{if(!CATI[c]){const l=c.toLowerCase(),m=ICW.find(([re])=>re.test(l));CATI[c]=ic(m?m[1]:'tag')}})}
catIcFill();

/* ---------- Quick add ---------- */
function qaRecent(){const seen=new Set(),o=[];for(const t of S.tx){if(t.type!='expense'||t.fo||t.cid||!t.desc)continue;const k=t.desc.trim().toLowerCase();if(seen.has(k))continue;seen.add(k);o.push(t);if(o.length>=4)break}return o}
function qaFill(v){const ta=$('#qa-t');ta.value=v;ta.focus();qaPrev()}
async function qaPaste(){try{const t=await navigator.clipboard.readText();if(t)qaFill(t.trim())}catch(e){const ta=$('#qa-t');ta.focus();ta.placeholder='Long-press here and choose Paste'}}
function qaPrev(){const t=($('#qa-t')||{}).value||'',el=$('#qa-p'),btn=$('#qa-add');if(!el)return;const v=t.trim();
 const card=(icn,col,title,meta,amt,note)=>`<div style="display:flex;gap:12px;align-items:center"><span class=shbig style="--c:var(--${col})">${icn}</span><div style="flex:1;min-width:0"><b style="display:block;font-size:15px;overflow-wrap:anywhere">${title}</b><small>${meta}</small></div><b style="font-size:16px;white-space:nowrap;color:var(--${col=='green'?'green':col=='blue'?'text':'red'})">${amt}</b></div>${note?`<small style="display:block;margin-top:8px">${note}</small>`:''}`;
 if(!v){el.innerHTML=`<small>Type it like a text: <b>what</b>, <b>how much</b> and <b>how you paid</b>. You will check the details before it is saved.</small>`;btn.disabled=true;return}
 const day=d=>d==td()?'Today':d==addD(td(),-1)?'Yesterday':fm(d);
 if(smsLike(v)){const p=smsParse(v);btn.disabled=!p.amt;el.innerHTML=p.amt?card(ic(p.type=='income'?'in':p.type=='transfer'?'transfer':'sms'),p.type=='income'?'green':p.type=='transfer'?'blue':'red',E(p.desc||'Mobile money message'),`${E(p.type)} · ${E(p.acc||'Mobile Money')}${p.date?' · '+day(p.date):''}`,`${p.type=='income'?'+':p.type=='transfer'?'':'−'}${F(p.amt)}`,`Mobile money message${p.fee?` · fee ${F(p.fee)}`:''}${p.ref&&S.tx.some(x=>x.ref==p.ref)?' · <b class=r>already logged</b>':''}`):`<small class=a>That looks like a mobile money message, but there is no amount in it.</small>`;return}
 const P=qkP(v);if(!P){const G=qkP(v+' 1')||{};el.innerHTML=`<small>No amount yet. Type it (like <b>${xa(15e3)}</b>), or tap <b>Next</b> to finish in the form${G.cat?` as <b>${E(G.cat)}</b>`:''}.</small>`;btn.disabled=false;btn.textContent='Next';return}btn.disabled=false;btn.textContent='Add';
 const inc=P.type=='income';el.innerHTML=card(inc?ic('in'):(CATI[P.cat]||ic('tag')),inc?'green':'red',E(P.desc||P.cat),`${E(P.cat||'')} · ${E(P.acc||'Cash')} · ${day(P.date)}`,`${inc?'+':'−'}${F(P.amt)}`,P.acc?'':'No account mentioned, so Cash is used. Add “momo” or “bank” to change it.')}
function quickAdd(){const d=$('#dlg'),R=qaRecent(),EX=[`lunch ${xa(15e3)} cash`,`boda ${xa(5e3)}`,`airtime ${xa(2e3)} momo`,`salary ${xa(15e5)} bank`];
 const chip=(l,js,ico)=>`<button type=button class=qac onclick="${js}">${ico?ic(ico):''}${l}</button>`;
 d.innerHTML=`<form class=kf><div class=kh><h3>Quick add</h3><button type=button class=kx aria-label=Close onclick=dlg.close()>✕</button></div><div class=kb style="display:block">
 <textarea id=qa-t rows=2 placeholder="e.g. lunch ${xa(15e3)} cash" style="font-size:17px;min-height:64px" oninput="qaPrev()"></textarea>
 <div class=qap id=qa-p></div>
 <div class=qacs>${chip('Paste SMS','qaPaste()','sms')}${EX.map(x=>chip(E(x),`qaFill('${x.replace(/'/g,"\\'")}')`)).join('')}</div>
 ${R.length?`<small style="display:block;margin:14px 0 6px"><b>Again</b></small><div class=qacs>${R.map(t=>chip(`${E(t.desc)} · ${sh(t.amt)}`,`qaFill('${(t.desc+' '+sh(t.amt).toLowerCase()+(t.acc=='Mobile Money'?' momo':' '+t.acc.toLowerCase())).replace(/'/g,"\\'").replace(/"/g,'')}')`,null)).join('')}</div>`:''}
 <small style="display:block;margin:14px 0 6px"><b>Or open a form</b></small><div class=qas>${[['plusminus','Expense / income','txForm()'],['transfer','Transfer','xfer()'],['bill','Bill','addC()'],['folder','Project','projForm()']].map(([i,l,j])=>`<button type=button onclick="dlg.close();${j}">${ic(i)}<span>${l}</span></button>`).join('')}</div>
 </div><div class=row><button type=button onclick=dlg.close()>Cancel</button><button class=p id=qa-add disabled>Add</button></div></form>`;
 const fm_=d.querySelector('form'),ta=$('#qa-t');fm_.onsubmit=e=>{e.preventDefault();const t=ta.value.trim();if(!t)return;d.close();if(smsLike(t))return smsFlow(t);if(!qkP(t)){const G=qkP(t+' 1')||{};return txForm({type:G.type=='income'?'income':'expense',acc:G.acc||'Cash',cat:G.cat,desc:t.replace(/^(when|went|i went)\s+/i,'').replace(/^\w/,c=>c.toUpperCase())})}qk({t:{value:t}})};
 qaPrev();d.showModal();setTimeout(()=>ta.focus(),60)}
