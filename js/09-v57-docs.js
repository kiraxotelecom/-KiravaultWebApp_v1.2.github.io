/* KiraVault · js/09-v57-docs.js
   v57: Documents settings
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ---------- v57: Documents settings ---------- */
const DCOL={navy:['Navy',[.067,.094,.153]],orange:['Orange',[.96,.49,0]],green:['Green',[.05,.47,.31]],purple:['Purple',[.36,.24,.75]],blue:['Blue',[.12,.3,.75]],charcoal:['Charcoal',[.22,.22,.25]]};
function docS(){return S.set.doc||(S.set.doc={})}
SI2.d='<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>';
/* page header used by every document: Bold = coloured band, Clean = white with a colour strip */
function docHead(P,o,title,def){const k=o.kind||'Statement',C_=docCfg(k),col=docCol(C_.c,def),st=C_.s||'bold',L=S.set.logo,WH=[1,1,1],DK=[.1,.12,.16],MU=[.45,.48,.55];P.page();
 let x=40;const biz=(o.biz||'').toUpperCase(),logo=(h,y)=>{if(!L)return;const w=Math.min(L.w/L.h*h,140);P.img(L,x,y,w,h);x+=w+14};
 if(st=='bold'){P.rect(0,0,595,842,[.98,.985,.995]);P.rect(0,742,595,100,col);if(L){const h=52,w=Math.min(L.w/L.h*h,140);P.rect(36,764,w+8,h+8,WH);P.img(L,40,768,w,h);x+=w+18}
  P.text(biz,x,796,20,{b:1,col:WH});if(o.loc)P.text(o.loc,x,776,9,{col:WH});P.text(title,555,790,26,{r:1,col:WH})}
 else if(st=='clean'){P.rect(0,0,595,842,[.98,.985,.995]);P.rect(0,836,595,6,col);P.rect(0,742,595,94,WH);logo(50,768);
  P.text(biz,x,800,18,{b:1,col:DK});if(o.loc)P.text(o.loc,x,782,9,{col:MU});P.text(title,555,792,24,{r:1,b:1,col:col});P.line(40,748,555,748,[.86,.88,.91],1)}
 else if(st=='minimal'){P.rect(0,0,595,842,WH);logo(40,778);P.text(biz,x,804,15,{b:1,col:DK});if(o.loc)P.text(o.loc,x,788,9,{col:MU});
  P.text(title,555,796,30,{r:1,col:col});P.line(40,756,555,756,col,2)}
 else{/* side band */P.rect(0,0,595,842,WH);P.rect(0,0,16,842,col);P.rect(16,0,4,842,docMix(col,.35));x=44;logo(48,770);
  P.text(biz,x,802,18,{b:1,col:DK});if(o.loc)P.text(o.loc,x,784,9,{col:MU});P.text(title,555,794,24,{r:1,b:1,col:col});P.line(44,750,555,750,docMix(col,.3),1)}}
/* templates and colours: S.set.doc.tpl = {all:{s,c}, Invoice:{s,c}, ...}; a document without its own entry follows "all" */
const DTPL={bold:'Bold',clean:'Clean',minimal:'Minimal',side:'Side band'},DKIND=['Invoice','Quote','Receipt','Statement'],DDEF={Invoice:[.067,.094,.153],Quote:[.118,.227,.373],Receipt:[.063,.725,.506],Statement:[.067,.094,.153]};
function docT(){const D=docS();if(!D.tpl)D.tpl={all:{s:D.style||'bold',c:D.color||''}};return D.tpl}
function docCfg(k){const T=docT();return T[k]||T.all}
function docCol(c,def){if(c&&DCOL[c])return DCOL[c][1];if(c&&/^#[0-9a-f]{6}$/i.test(c))return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);return def}
function docMix(c,f){return c.map(v=>v*f+(1-f))}
/* light accent for table headings; default documents keep the original grey */
function docTint(k,def){const c=docCfg(k).c;return c?docMix(docCol(c,def),.13):def}
/* logo: scaled to 300px tall at most, flattened onto white, saved as JPEG (PDFs embed it directly) */
function docLogo(inp){const f=inp.files&&inp.files[0];if(!f)return;const im=new Image();im.onload=()=>{const sc=Math.min(1,300/im.height,600/im.width),w=Math.max(1,Math.round(im.width*sc)),h=Math.max(1,Math.round(im.height*sc)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
 S.set.logo={d:c.toDataURL('image/jpeg',.88).split(',')[1],w,h};URL.revokeObjectURL(im.src);save();showOk('Logo added to your documents.')};im.onerror=()=>alert('That image could not be read. Try a PNG or JPG.');im.src=URL.createObjectURL(f)}
function docSet(k,v){docS()[k]=v;save()}
function docPg(){const D=docS(),L=S.set.logo,inp=(l,v,js,ph)=>`<label>${l}<input value="${E(v||'')}" ${ph?`placeholder="${E(ph)}"`:''} onchange="${js}"></label>`;
 return`<div class=card><small style="display:block"><b>Your details</b></small><small>Shown on invoices, quotes, receipts and statements.</small>
 ${inp('Business or name',S.set.bizn||S.set.name,"S.set.bizn=this.value.trim();save()",'e.g. Lamara Images')}${inp('Location',S.set.bizl,"S.set.bizl=this.value.trim();save()",'e.g. Kisaasi, Kampala')}${inp('Phone and email, separated by a comma',S.set.bizc,"S.set.bizc=this.value.trim();save()")}${payHTML()}
 <div style="margin-top:10px"><small style="display:block"><b>Logo</b></small>${L?`<img src="data:image/jpeg;base64,${L.d}" style="max-height:56px;max-width:180px;border-radius:8px;border:1px solid var(--line);margin:6px 0;background:#fff">`:'<small style="display:block;margin:4px 0">No logo yet.</small>'}<div class=row style="justify-content:flex-start;flex-wrap:wrap"><label class="s p" style="display:inline-block;padding:6px 12px;border-radius:10px;cursor:pointer;margin:0">${L?'Change logo':'Add logo'}<input type=file accept="image/*" hidden onchange="docLogo(this)"></label>${L?`<button class=s onclick="delete S.set.logo;save()">Remove</button>`:''}</div></div></div>
 ${docDesign()}
 <div class=card><small style="display:block"><b>Numbering</b></small>
 <div class=row style="gap:8px">${inp('Invoice prefix',D.ip||'INV',"docSet('ip',this.value.trim().toUpperCase()||'INV')")}${inp('Next invoice no.',(S.set.invn||0)+1,"S.set.invn=Math.max(0,(parseInt(this.value)||1)-1);save()")}</div>
 <div class=row style="gap:8px">${inp('Quote prefix',D.qp||'QT',"docSet('qp',this.value.trim().toUpperCase()||'QT')")}${inp('Next quote no.',(S.set.quon||0)+1,"S.set.quon=Math.max(0,(parseInt(this.value)||1)-1);save()")}</div>
 ${inp('Receipt prefix',D.rp||'REC',"docSet('rp',this.value.trim().toUpperCase()||'REC')")}<small>Example: ${E(D.ip||'INV')}-${new Date().getFullYear()}-${String((S.set.invn||0)+1).padStart(3,'0')}. Receipts reuse the invoice number.</small></div>
 <div class=card><small style="display:block"><b>Wording</b></small>
 <label>Default payment terms<select onchange="docSet('terms',this.value)">${['Due in 14 days','Due in 7 days','Due in 30 days','Due on receipt'].map(t=>`<option${(D.terms||'Due in 14 days')==t?' selected':''}>${t}</option>`).join('')}</select></label>
 <label>Quote terms (one per line)<textarea rows=3 onchange="docSet('qt',this.value)" placeholder="100% payment due upon completion of the service unless otherwise agreed.">${E(D.qt||'')}</textarea></label>
 ${inp('Closing message',D.footer,"docSet('footer',this.value.trim())",'Thank you for your business.')}</div>
`}
function docPrev(k){const f=d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),t=td(),biz=S.set.bizn||S.set.name||'Your Business',D=docS(),yr=new Date().getFullYear();
 const bytes=k=='Statement'?mkPdf(P=>stmDraw(P,{biz,loc:S.set.bizl||'',ct:S.set.bizc||'',pay:S.set.payd||'',cl:'Sample Client Ltd',per:'All time',dt:f(t),fl:d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),open:0,billed:900000,rec:600000,close:300000,
   rows:[{d:addD(t,-40),t:'Event coverage',inv:(D.ip||'INV')+'-'+yr+'-001',amt:500000,pd:500000,bal:0},{d:addD(t,-10),t:'Promo video edit',inv:'',amt:400000,pd:100000,bal:300000}],got:[{date:addD(t,-30),amt:500000,p:{title:'Event coverage'}},{date:addD(t,-5),amt:100000,p:{title:'Promo video edit'}}]}))
  :mkPdf(P=>invDraw(P,{kind:k,no:(k=='Quote'?(D.qp||'QT'):k=='Receipt'?(D.rp||'REC'):(D.ip||'INV'))+'-'+yr+'-001',ref:(D.ip||'INV')+'-'+yr+'-001',ack:'Thank you for your final payment. This receipt confirms that your account is settled in full.',biz,loc:S.set.bizl||'',ct:S.set.bizc||'',cl:'Sample Client Ltd',dtL:f(t),dueL:f(addD(t,14)),evL:f(t),dur:'1 Day',title:'Promo video',
   items:[{d:'Promo video: shooting and editing',a:600000,sub:['2-minute edit','Colour grading']}],total:600000,paidT:k=='Invoice'?200000:0,prev:k=='Receipt'?200000:0,thisPay:k=='Receipt'?400000:0,bal:k=='Invoice'?400000:k=='Receipt'?0:600000,pay:S.set.payd||'',
   status:k=='Invoice'?'In Progress':k=='Receipt'?'Payment Completed in Full':'',terms:k=='Invoice'?[D.footer||'Thank you for your business.','Please remit the remaining balance of UGX 400,000 by '+f(addD(t,14))+'.']:[...(D.qt?D.qt.split('\n').filter(Boolean):['100% payment due upon completion of the service unless otherwise agreed.']),'This quotation is valid until '+f(addD(t,30))+'.']}));
 pdfOut(bytes,'Sample-'+k+'.pdf')}
STG.docs=['Documents',()=>docPg()];


/* ---------- v57: template picker ---------- */
let docK='all';
function docTSet(k,f,v){const T=docT();if(k!='all'&&!T[k])T[k]={...T.all};T[k][f]=v;save()}
function docOwn(k,on){const T=docT();if(on)T[k]={...T.all};else delete T[k];save()}
/* small live mock of each template, in the chosen colour */
function docMock(st,c){const bg=st=='bold'?c:'#fff',ink=st=='bold'?'#fff':'#1b2030',ttl=st=='bold'?'#fff':c;
 return`<div style="position:relative;height:74px;border-radius:8px;overflow:hidden;background:#f7f8fb;border:1px solid var(--line)">${st=='side'?`<i style="position:absolute;left:0;top:0;bottom:0;width:7px;background:${c}"></i>`:''}${st=='clean'?`<i style="position:absolute;left:0;right:0;top:0;height:4px;background:${c}"></i>`:''}
 <div style="height:24px;background:${bg};display:flex;align-items:center;justify-content:space-between;padding:0 7px 0 ${st=='side'?13:7}px;${st=='minimal'?`border-bottom:2px solid ${c}`:st!='bold'?'border-bottom:1px solid #e3e6ee':''}"><i style="width:26px;height:5px;border-radius:3px;background:${ink};opacity:.85"></i><b style="font:800 7px system-ui;color:${ttl};letter-spacing:.04em">INVOICE</b></div>
 <div style="padding:6px 7px 0 ${st=='side'?13:7}px"><i style="display:block;height:6px;border-radius:2px;background:${st=='bold'?'#e9ecf3':c+'22'};margin-bottom:4px"></i><i style="display:block;width:70%;height:4px;border-radius:2px;background:#dde1ea;margin-bottom:3px"></i><i style="display:block;width:55%;height:4px;border-radius:2px;background:#dde1ea"></i><i style="position:absolute;right:7px;bottom:7px;width:30px;height:10px;border-radius:3px;background:#fde3e3"></i></div></div>`}
function docDesign(){const T=docT(),k=docK,own=k=='all'||!!T[k],C_=docCfg(k),hx=c=>'#'+c.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''),cur=hx(docCol(C_.c,DDEF[k=='all'?'Invoice':k]));
 const kinds=[['all','All'],...DKIND.map(x=>[x,x])],used=kinds.slice(1).filter(([x])=>T[x]).map(([x])=>x);
 return`<div class=card><small style="display:block"><b>Templates &amp; colour</b></small>
 <div class=tabs style="margin:8px 0 4px;flex-wrap:wrap">${kinds.map(([x,l])=>`<button type=button class="${k==x?'on':''}" onclick="docK='${x}';render()">${l}${x!='all'&&T[x]?' •':''}</button>`).join('')}</div>
 <small style="display:block">${k=='all'?(used.length?`Used by every document except ${used.join(', ')}.`:'Used by every document.'):own?`${k}s use their own design.`:`${k}s follow the “All” design.`}</small>
 ${k!='all'?`<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type=checkbox style="width:auto" ${own?'checked':''} onchange="docOwn('${k}',this.checked)">Give ${k.toLowerCase()}s their own design</label>`:''}
 ${own?`<small style="display:block;margin-top:12px"><b>Template</b></small><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">${Object.entries(DTPL).map(([st,l])=>`<button type=button onclick="docTSet('${k}','s','${st}')" style="padding:6px;border-radius:12px;text-align:left;border:2px solid ${(C_.s||'bold')==st?'var(--accent)':'transparent'};background:var(--bg)">${docMock(st,cur)}<b style="display:block;font-size:13px;margin:5px 2px 1px">${l}</b></button>`).join('')}</div>
 <small style="display:block;margin-top:12px"><b>Accent colour</b>${tip('Colours the header, the title and the table headings. Balance due stays red and paid stays green so they are easy to read.')}</small>
 <div class=row style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin-top:6px">${k=='all'?`<button type=button class="s${!C_.c?' p':''}" onclick="docTSet('all','c','')">Default</button>`:''}${Object.entries(DCOL).map(([key,[l,c]])=>`<button type=button class="s${C_.c==key?' p':''}" onclick="docTSet('${k}','c','${key}')"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${hx(c)};margin-right:5px;vertical-align:-1px"></span>${l}</button>`).join('')}<label style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;cursor:pointer;margin:0;font-size:14px;font-weight:600;background:var(--bg);border:2px solid ${/^#/.test(C_.c||'')?'var(--accent)':'transparent'}"><input type=color value="${cur}" style="width:22px;height:22px;padding:0;border:0;background:none" onchange="docTSet('${k}','c',this.value)">Custom</label></div>`:''}
 <div class=row style="justify-content:flex-start;flex-wrap:wrap;margin-top:12px">${(k=='all'?DKIND:[k]).map((x,i)=>`<button class="s${i?'':' p'}" onclick="docPrev('${x}')">Preview ${x.toLowerCase()}</button>`).join('')}</div></div>`}

/* ---------- v57: payment methods (bank accounts and mobile money) ----------
   Stored in S.set.payM; S.set.payd (used by invoices, statements and reminders) is built from them,
   one method per line (" | " between them, turned into new lines on PDFs and in messages). */
const PNET=['MTN Mobile Money','Airtel Money','Other'],PBANK=['Stanbic Bank','Centenary Bank','Absa Bank','dfcu Bank','Equity Bank','Standard Chartered','Bank of Africa','Housing Finance Bank','KCB Bank','PostBank Uganda','Diamond Trust Bank','Other'];
function payFmt(m){return m.k=='bank'?`${m.bank}: ${m.no}${m.nm?' · '+m.nm:''}${m.br?' · '+m.br+' branch':''}${m.sw?' · SWIFT '+m.sw:''}`:`${m.net}: ${m.no}${m.nm?' · '+m.nm:''}`}
function paySync(){const L=S.set.payM||[];if(L.length)S.set.payd=L.map(payFmt).join(' | ')}
function payHTML(){const L=S.set.payM||[];
 return`<div style="margin-top:12px"><small style="display:block"><b>Payment methods</b>${tip('Shown in the Payment information box on invoices and statements, and added to payment reminders. Add as many as you like; they appear in this order.')}</small>
 ${L.length?L.map((m,i)=>`<div class=top style="margin-top:8px;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--bg)"><span class=shi>${ic(m.k=='bank'?'bank':'phone')}</span><div style="flex:1;min-width:0"><b style="display:block">${E(m.k=='bank'?m.bank:m.net)}</b><small>${E(m.no)}${m.nm?' · '+E(m.nm):''}${m.br?' · '+E(m.br):''}</small></div><button class=s onclick="payForm('${m.k}',${i})">Edit</button><button class=s onclick="payDel(${i})">✕</button></div>`).join('')
  :(S.set.payd?`<small style="display:block;margin-top:6px">Current text: ${E(S.set.payd)}. Add your methods below to replace it with a neat list.</small>`:'<small style="display:block;margin-top:6px">No payment methods yet.</small>')}
 <div class=row style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px"><button class="s p" onclick="payForm('mm')">＋ Mobile money</button><button class=s onclick="payForm('bank')">＋ Bank account</button></div></div>`}
function payForm(k,i){const L=S.set.payM||[],m=i!=null?L[i]:{},nm0=S.set.bizn||S.set.name||'';
 if(k=='bank'){const known=PBANK.includes(m.bank);
  ask(i!=null?'Edit bank account':'Add bank account',[{k:'bank',l:'Bank',o:PBANK,v:m.bank?(known?m.bank:'Other'):'Stanbic Bank'},{k:'other',l:'Bank name (if Other)',v:known?'':(m.bank||'')},{k:'nm',l:'Account name',v:m.nm||nm0},{k:'no',l:'Account number',v:m.no||''},{k:'br',l:'Branch (optional)',v:m.br||''},{k:'sw',l:'SWIFT code (optional, for international clients)',v:m.sw||''}],f=>{
   const bank=f.bank=='Other'?(f.other||'').trim():f.bank;if(!bank)return'Type the bank name';if(!(f.no||'').trim())return'Enter the account number';
   paySave(i,{k:'bank',bank,nm:f.nm.trim(),no:f.no.trim(),br:f.br.trim(),sw:f.sw.trim().toUpperCase()})})}
 else{const known=PNET.includes(m.net);
  ask(i!=null?'Edit mobile money':'Add mobile money',[{k:'net',l:'Network',o:PNET,v:m.net?(known?m.net:'Other'):'MTN Mobile Money'},{k:'other',l:'Provider name (if Other)',v:known?'':(m.net||'')},{k:'no',l:'Number or merchant code',v:m.no||'',t:'tel'},{k:'nm',l:'Registered name',v:m.nm||nm0}],f=>{
   const net=f.net=='Other'?(f.other||'').trim():f.net;if(!net)return'Type the provider name';if(!(f.no||'').trim())return'Enter the number';
   paySave(i,{k:'mm',net,no:f.no.trim(),nm:f.nm.trim()})})}}
function paySave(i,m){UD(i!=null?'Payment method updated':'Payment method added',()=>{const L=[...(S.set.payM||[])];if(i!=null)L[i]=m;else L.push(m);S.set.payM=L;paySync()})}
function payDel(i){UD('Payment method removed',()=>{const L=[...(S.set.payM||[])];L.splice(i,1);S.set.payM=L;if(L.length)paySync();else S.set.payd=''})}
