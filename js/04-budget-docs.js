/* KiraVault · js/04-budget-docs.js
   smart budget engine, invoice / quote / receipt PDFs
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
/* ===== v34: smart budget generator ===== */
const BS=()=>(S.bs=S.bs||{pct:30,mode:'cap',base:'rel',fig:'',mon:'',gig:0,buf:5,trim:0}),
 BESS=['Food','Transport','Internet','Bills','Work','Rent'],
 BDEF={Food:35,Transport:20,Work:10,Shopping:10,Entertainment:8,Others:12,Internet:5,Bills:8},
 BLK=['Rent','Internet','Electricity','Debt','Subscription'],
 bgR=v=>v>=50000?Math.floor(v/5000)*5000:Math.floor(v/1000)*1000;
const BGP={kam:{n:'Kampala / Wakiso',base:1500000,cap:90,a:{Rent:350000,Food:350000,Transport:200000,Bills:80000,Internet:60000,Shopping:130000,Others:110000,Entertainment:70000}},
 nbh:{n:'Kisaasi, Kiwatule, Ntinda, Kyanja',base:1500000,cap:89,a:{Rent:400000,Food:300000,Transport:180000,Bills:60000,Internet:50000,Shopping:120000,Others:160000,Entertainment:60000}},
 lean:{n:'Lean, low rent',base:1500000,cap:73,a:{Rent:300000,Food:250000,Transport:150000,Bills:50000,Internet:50000,Shopping:110000,Others:110000,Entertainment:80000}}};
function bgProf(v){const B=BS();B.prof=v;if(BGP[v]){B.mode='cap';B.pct=BGP[v].cap;B.buf=0}bgE={};bgSv();bgUI()}
function bgPU(B){const pk=B.prof==='off'?'off':(BGP[B.prof]?B.prof:'kam'),g=BGP[pk];return`<label>Typical split<select onchange="bgProf(this.value)">${Object.keys(BGP).map(k=>`<option value=${k}${pk==k?' selected':''}>${BGP[k].n}</option>`).join('')}<option value=off${pk=='off'?' selected':''}>Classic (generic)</option></select></label><small>${g?'Based on a Kampala budget guide, scaled to your income. Used until you have spending history. Choosing it sets the cap to '+g.cap+'% (saves '+(100-g.cap)+'%).':'Generic proportions.'}</small>`}
let bgE={};
function bgSv(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function bgMo(n){return[...Array(n)].map((_,i)=>ym0(-(i+1)))}
function bgInc(){const B=BS(),rel=S.ri.filter(r=>r.on!==false).reduce((a,r)=>a+r.amt,0),
 gm=bgMo(3).map(m=>S.tx.filter(t=>t.type=='income'&&!t.ri&&t.date.startsWith(m)).reduce((a,t)=>a+t.amt,0)),floor=Math.min(...gm)/2,
 all=m=>S.tx.filter(t=>t.type=='income'&&t.date.startsWith(m)).reduce((a,t)=>a+t.amt,0);
 let inc=0,lab='',note='';
 if(B.base=='fig'){inc=pa(B.fig);lab='the figure you typed'}
 else if(B.base=='mon'){const m=B.mon||bgMo(1)[0];inc=all(m);lab='income in '+m;if(rel&&inc>rel*1.3)note='That month was '+Math.round((inc/rel-1)*100)+'% above your reliable income, so this budget may be too generous.'}
 else{inc=rel+(B.gig?floor:0);lab=B.gig?'reliable income + a small gig floor':'reliable income (salary and monthly income)';if(!rel)note='No monthly income is set up yet. Add your salary under Income > Every month, or choose "A figure I type" above.'}
 return{inc,lab,note,rel,floor}}
function bgLock(){const ym=ym0(0),cat={},items=[];let debt=0;
 S.cm.filter(c=>c.st=='pending'&&BLK.includes(c.kind)).forEach(c=>{const mo=c.rec=='Monthly'?c.amt:c.rec=='Weekly'?c.amt*52/12:((c.due||'').startsWith(ym)?rem(c):0);if(!mo)return;
  if(c.kind=='Debt')debt+=mo;else{const k=K2C[c.kind]||'Others';cat[k]=(cat[k]||0)+mo}items.push({id:c.id,t:c.title,k:c.kind,a:mo})});
 return{cat,debt,items,tot:Object.values(cat).reduce((a,x)=>a+x,0)+debt}}
function bgHist(){const ms=bgMo(3),h={};let n=0;ms.forEach(m=>{const t=S.tx.filter(x=>x.type=='expense'&&x.date.startsWith(m));if(t.length)n++;t.forEach(x=>{const k=x.cat||'Others';h[k]=(h[k]||0)+x.amt})});
 n=Math.max(n,1);Object.keys(h).forEach(k=>h[k]/=n);return h}
function bgGen(){const B=BS(),I=bgInc(),L=bgLock(),H=bgHist(),r={I,L,H,warn:[]};if(!I.inc){r.err=I.note||'Enter an income figure to start.';return r}
 const cp=B.mode=='sav'?100-B.pct:B.pct,cap=I.inc*cp/100,buf=cap*B.buf/100,room=cap-L.tot-buf;r.cap=cap;r.buf=buf;r.room=room;
 r.needPct=Math.min(95,Math.ceil(L.tot/(1-B.buf/100)/I.inc*20)*5);
 const cs=[...new Set([...CATS,...Object.keys(bdOf(BY())||{})])].filter(c=>c!='Debt'&&c!='Savings'),flex={},need={},ess=c=>BESS.includes(c);
 cs.forEach(c=>{const lk=L.cat[c]||0;let n=Math.max(0,(H[c]||0)-lk);if(!ess(c))n*=1-B.trim/100;need[c]=n});
 let tn=Object.values(need).reduce((a,x)=>a+x,0);r.noHist=tn==0;
 if(r.noHist){const pk=B.prof==='off'?'':(BGP[B.prof]?B.prof:'kam');r.prof=pk;if(pk){cs.forEach(c=>{const g=BGP[pk].a[c];if(g)need[c]=Math.max(0,I.inc*g/BGP[pk].base-(L.cat[c]||0))})}else{const ks=cs.filter(c=>BDEF[c]),w=ks.reduce((a,c)=>a+BDEF[c],0);ks.forEach(c=>{if(!L.cat[c]||c=='Entertainment')need[c]=Math.max(room,0)*BDEF[c]/w*.9})}tn=Object.values(need).reduce((a,x)=>a+x,0)}
 const eN=cs.filter(ess).reduce((a,c)=>a+need[c],0),wN=tn-eN,rr=Math.max(room,0);
 if(rr>=tn){cs.forEach(c=>flex[c]=need[c]*Math.min(r.prof?1:1.05,tn?rr/tn:1))}
 else if(rr>=eN){const left=rr-eN;cs.forEach(c=>flex[c]=ess(c)?need[c]:(wN?need[c]/wN*left:0))}
 else{cs.forEach(c=>flex[c]=ess(c)&&eN?need[c]/eN*rr:0);if(eN>0)r.warn.push(['a','Even essentials like food and transport had to be trimmed to fit this cap. Consider a higher cap.'])}
 const lines=[];cs.forEach(c=>{const lk=L.cat[c]||0,fx=bgR(flex[c]||0),tot=lk+fx;if(tot>0)lines.push({c,lk,fx,tot,h:H[c]||0,need:need[c]||0})});
 lines.sort((a,b)=>b.tot-a.tot);r.lines=lines;
 if(L.tot>cap){r.bad=1;r.warn.unshift(['r','Your fixed costs alone (UGX '+F(L.tot)+') are '+Math.round(L.tot/I.inc*100)+'% of this income, more than the '+cp+'% cap. This target is not reachable unless a fixed cost like rent changes, or you raise the cap to about '+r.needPct+'%.'])}
 {const rn=L.cat.Rent||0,rs=I.inc?rn/I.inc:0;if(rn){if(rs>.4)r.warn.push(['r','Rent is '+Math.round(rs*100)+'% of this income, leaving only UGX '+F(I.inc-rn)+' for food, transport, bills and savings. Around 25-30% is a safer limit. Consider sharing, a smaller unit or a cheaper area.']);else if(rs>.3)r.warn.push(['a','Rent is '+Math.round(rs*100)+'% of this income. Around 25-30% is comfortable; above that, food, transport and savings get squeezed.']);else if(rn+(H.Transport||0)>I.inc*.45)r.warn.push(['a','Rent plus transport is '+Math.round((rn+(H.Transport||0))/I.inc*100)+'% of income. A cheaper home can cost more overall if the commute is long.'])}}
 return r}
function bgTot(r){return r.lines.reduce((a,l)=>a+(l.c in bgE?bgE[l.c]:l.tot),0)}
function bgOpen(){bgE={};bgUI();const d=$('#dlg');if(!d.open)d.showModal()}
function bgSet(k,v){const B=BS();if(k=='pct')B.pct=Math.min(95,Math.max(5,Math.round(+v)||30));else if(k=='buf'||k=='trim'||k=='gig')B[k]=+v;else B[k]=v;bgE={};bgSv();bgUI()}
function bgEd(el){bgE[el.dataset.k]=pa(el.value);bgUI()}
function bgGo(id){if(!confirm('This is a locked cost. Only change it if it really changed (for example you are moving house). Your old budgets stay in the history. Continue?'))return;dlg.close();editC(id)}
let bgMore=0,bgDet=0;
function bgUI(){const B=BS(),r=bgGen(),d=$('#dlg'),mo=bgMo(6),lm=mtot(bgMo(1)[0]),baseL={rel:'reliable income',fig:'typed figure',mon:'past month'}[B.base]||'';
 let h=`<h3 style="margin:0">✨ Smart budget</h3><small>Builds category budgets from money you can count on. Nothing changes until you press Apply.</small>
 <div class=bgs><div class=bg2><label>Percent<input inputmode=numeric value="${B.pct}" onchange="bgSet('pct',this.value)"></label><label>This percent is your<select onchange="bgSet('mode',this.value)"><option value=cap${B.mode=='cap'?' selected':''}>Spending cap</option><option value=sav${B.mode=='sav'?' selected':''}>Savings target</option></select></label></div>
 ${bgPU(B)}<details class=bgd ${bgMore?'open':''} ontoggle="bgMore=this.open?1:0"><summary>More options <small>· ${baseL}, ${B.buf}% buffer${+B.trim?', trim wants '+B.trim+'%':''}</small></summary><div class=bgs style="margin:0">
 <label>Income to base it on<select onchange="bgSet('base',this.value)"><option value=rel${B.base=='rel'?' selected':''}>Reliable income (recommended)</option><option value=fig${B.base=='fig'?' selected':''}>A figure I type</option><option value=mon${B.base=='mon'?' selected':''}>A past month's income</option></select></label>
 ${B.base=='fig'?`<label>Monthly income (UGX)<input inputmode=decimal value="${E(B.fig||'')}" placeholder="e.g. 2.5m" onchange="bgSet('fig',this.value)"></label>`:''}
 ${B.base=='mon'?`<label>Which month<select onchange="bgSet('mon',this.value)">${mo.map(m=>`<option${m==(B.mon||mo[0])?' selected':''}>${m}</option>`).join('')}</select></label>`:''}
 ${B.base=='rel'?`<label style="display:flex;gap:8px;align-items:center"><input type=checkbox style="width:auto;margin:0" ${B.gig?'checked':''} onchange="bgSet('gig',this.checked?1:0)"> Add a small gig floor (half of your lowest non-monthly income month: UGX ${sh(r.I.floor)})</label>`:''}
 <div class=bg2><label>Safety buffer<select onchange="bgSet('buf',this.value)">${[0,5,10].map(v=>`<option value=${v}${B.buf==v?' selected':''}>${v}% of the cap</option>`).join('')}</select></label><label>Trim wants by<select onchange="bgSet('trim',this.value)">${[0,5,10].map(v=>`<option value=${v}${B.trim==v?' selected':''}>${v}%</option>`).join('')}</select></label></div></div></details></div>`;
 if(r.err){d.innerHTML=h+`<div class="bgw a">${E(r.err)}</div><div class=bgf><button type=button onclick=dlg.close()>Close</button></div>`;return}
 const cp=B.mode=='sav'?100-B.pct:B.pct,sub=bgTot(r),tt=sub+r.L.debt,left=r.I.inc-tt,np=B.mode=='sav'?100-r.needPct:r.needPct,over=tt>r.cap+.5;
 h+=`<div class=bgk><div class=top style="align-items:baseline"><small>This budget totals${r.L.debt?' (with debts)':''}</small><b style="font-size:22px;color:var(--${over?'red':'green'})"><span class=cu>UGX</span> ${F(tt)}</b></div><div class=bar style="height:8px;margin:8px 0 4px"><i style="width:${Math.min(tt/r.cap*100,100)}%;background:var(--${over?'red':'green'})"></i></div><small>of UGX ${F(r.cap)} cap (${cp}% of ${E(r.I.lab)})</small>
 <div class=bg3><div><small>Income base</small><b>${sh(r.I.inc)}</b></div><div><small>Locked costs</small><b>${sh(r.L.tot)}</b></div><div><small>Left to save</small><b style="color:var(--${left<0?'red':'green'})">${left<0?'−':''}${sh(Math.abs(left))}</b></div></div></div>`;
 if(left>0)h+=`<small style="display:block;margin-top:8px">Saving UGX ${sh(left)} a month adds up to about UGX ${sh(left*12)} in a year, ${sh(left*36)} in 3 years and ${sh(left*60)} in 5 (before interest and inflation).</small>`;
 {const lb=(S.bh||[]).slice(-1)[0],dd=lb?Math.round((new Date(td())-new Date(lb.on))/864e5):0;if(dd>=90)h+=`<div class="bgw a">Your last smart budget was applied ${dd} days ago. Food, transport and rent prices move, so check these limits against your real spending.</div>`}
 if(r.I.note)h+=`<div class="bgw a">${E(r.I.note)}</div>`;
 r.warn.forEach(([c,t])=>h+=`<div class="bgw ${c}">${E(t)}</div>`);
 if(r.bad)h+=`<div class=row style="justify-content:flex-start;margin:0 0 8px"><button type=button class=s onclick="bgSet('pct',${np})">Use ${np}% instead</button></div>`;
 if(r.noHist)h+=`<div class="bgw a">Not enough spending history yet, so the split uses typical proportions. It gets smarter as you log expenses.</div>`;
 h+=`<div class=top style="margin-top:12px"><b>Proposed budget</b><small>avg = 3-month average</small></div><div class=bgl>${r.lines.map(l=>{const v=l.c in bgE?bgE[l.c]:l.tot;return`<div class=bmr><div><b>${l.lk?'🔒 ':''}${E(l.c)}</b><small>${l.lk?sh(l.lk)+' locked'+(l.fx?' + '+sh(l.fx)+' flexible':''):(l.need&&l.fx<l.need*.97?'Trimmed '+Math.round((1-l.fx/l.need)*100)+'%':'Flexible')} · avg ${sh(l.h)}</small></div><input inputmode=decimal value="${F(v)}" data-k="${E(l.c)}" onchange="bgEd(this)" aria-label="${E(l.c)} budget"></div>`}).join('')||'<small>Nothing to budget yet.</small>'}</div>`;
 if(r.L.debt)h+=`<small>Debt repayments of UGX ${F(r.L.debt)} a month count against the cap but are not a budget line.</small>`;
 if(lm.e)h+=`<small style="display:block;margin-top:8px">Last month you earned UGX ${sh(lm.i)} and spent UGX ${sh(lm.e)}. This budget is ${tt<lm.e?Math.round((1-tt/lm.e)*100)+'% below':tt>lm.e?Math.round((tt/lm.e-1)*100)+'% above':'equal to'} that.</small>`;
 const hs=(S.bh||[]).slice(-3).reverse();
 h+=`<details class=bgd ${bgDet?'open':''} ontoggle="bgDet=this.open?1:0"><summary>Locked costs, history and tips</summary>`
  +(r.L.items.length?`<small><b>Locked costs</b> (change only if they really changed)</small>${r.L.items.map(i=>`<div class=bmr><div><b>${E(i.t)}</b><small>${E(i.k)} · UGX ${F(i.a)} a month</small></div><button type=button class=s onclick="bgGo(${i.id})">Change</button></div>`).join('')}`:'')
  +(hs.length?`<small style="display:block;margin-top:10px"><b>Budget history</b></small>${hs.map(v=>`<small style="display:block;margin-top:4px">${E(v.on)} · ${v.pct}% ${v.mode=='sav'?'savings target':'cap'} of UGX ${sh(v.inc)} · total UGX ${sh(v.tot)}</small>`).join('')}`:'')
  +`<small style="display:block;margin-top:10px"><b>Tip</b> When gig money arrives, send about half to savings or debt first. It is not part of this budget, so a good gig month becomes a savings month.</small></details>`;
 h+=`<div class=bgf><button type=button onclick=dlg.close()>Cancel</button><button type=button class=p ${r.lines.length?'':'disabled'} onclick=bgApply()>Apply budget</button></div>`;
 d.innerHTML=h}
function bgApply(){const r=bgGen(),B=BS();if(r.err||!r.lines.length)return;const nb={};r.lines.forEach(l=>{const v=l.c in bgE?bgE[l.c]:l.tot;if(v>0)nb[l.c]=v});
 const tot=Object.values(nb).reduce((a,x)=>a+x,0),cc=[...new Set([...(S.set.cc||[]),...Object.keys(nb).filter(k=>!BASEC.includes(k))])];
 UD('New budget applied to '+bdLab(BY()),()=>{S.bh=S.bh||[];S.bh.push({on:td(),ym:BY(),bd:{...nb},pct:B.pct,mode:B.mode,base:B.base,inc:r.I.inc,tot});S.bh=S.bh.slice(-12);bdSet(BY(),nb);S.set.cc=cc});syncCats();dlg.close()}


/* ===== v38: invoice/quote PDF, repeat project, receipts, pace, goal date, Sunday review, install hint ===== */
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const pdfTx=s=>String(cx(s==null?'':s)).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/[^\x20-\x7E\xA0-\xFF]/g,'?'),
 pdW=(s,z,b)=>{let w=0;for(const c of String(s)){const k=c.charCodeAt(0);w+=(k>=32&&k<=126?HW[k-32]:556)}return w*z/1000*(b?1.07:1)};
function mkPdf(draw){
 const pages=[],IM=[];let cur=null;
 const esc=s=>pdfTx(s).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)'),
 P={
  page(){cur=[];pages.push(cur)},
  rect(x,y,w,h,c){cur.push(`${c[0]} ${c[1]} ${c[2]} rg ${x} ${y} ${w} ${h} re f`)},
  line(x1,y1,x2,y2,c,w){cur.push(`${c[0]} ${c[1]} ${c[2]} RG ${w||.6} w ${x1} ${y1} m ${x2} ${y2} l S`)},
  text(s,x,y,z,o){o=o||{};const t=pdfTx(s),w=pdW(t,z,o.b);if(o.r)x-=w;else if(o.c)x-=w/2;const c=o.col||[.1,.12,.16];cur.push(`BT /${o.b?'F2':'F1'} ${z} Tf ${c[0]} ${c[1]} ${c[2]} rg ${x.toFixed(2)} ${y} Td (${esc(t)}) Tj ET`);return w},
  img(L,x,y,w,h){if(!L||!L.d)return;let n=IM.indexOf(L);if(n<0){IM.push(L);n=IM.length-1}cur.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${n+1} Do Q`)},
  wrap(s,w,z,b){const out=[];String(s||'').split(/\r?\n/).forEach(par=>{let ln='';par.split(/\s+/).filter(Boolean).forEach(wd=>{const t=ln?ln+' '+wd:wd;if(ln&&pdW(pdfTx(t),z,b)>w){out.push(ln);ln=wd}else ln=t});out.push(ln)});return out}
 };
 draw(P);
 const objs=[];
 objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
 objs[2]=`<< /Type /Pages /Kids [${pages.map((_,i)=>`${5+2*i} 0 R`).join(' ')}] /Count ${pages.length} >>`;
 objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
 objs[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
 const i0=5+2*pages.length,XO=IM.length?` /XObject << ${IM.map((_,j)=>`/Im${j+1} ${i0+j} 0 R`).join(' ')} >>`:'';
 pages.forEach((c,i)=>{const st=c.join('\n');objs[5+2*i]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${XO} >> /Contents ${6+2*i} 0 R >>`;objs[6+2*i]=`<< /Length ${st.length} >>\nstream\n${st}\nendstream`});
 IM.forEach((L,j)=>{const b=atob(L.d);objs[i0+j]=`<< /Type /XObject /Subtype /Image /Width ${L.w} /Height ${L.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n${b}\nendstream`});
 let out='%PDF-1.4\n';const off=[];
 for(let i=1;i<objs.length;i++){off[i]=out.length;out+=`${i} 0 obj\n${objs[i]}\nendobj\n`}
 const xr=out.length;
 out+=`xref\n0 ${objs.length}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
 return Uint8Array.from(out,c=>c.charCodeAt(0)&255)}
function pdfDl(b,name){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}
function pdfOut(bytes,name){const b=new Blob([bytes],{type:'application/pdf'});
 try{const f=new File([b],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(e=>{if(!e||e.name!='AbortError')pdfDl(b,name)});return}}catch(e){}
 pdfDl(b,name)}
const fmL=d=>new Date(d+'T00:00').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'});
function invDraw(P,o){
 const K=o.kind,TT={Invoice:'INVOICE',Quote:'QUOTATION',Receipt:'RECEIPT'}[K],
 TH={Invoice:{h:[.067,.094,.153],a:[.8,.1,.1],t:[1,.89,.89],th:[.94,.95,.98]},Quote:{h:[.118,.227,.373],a:[.118,.227,.373],t:[.9,.92,.96],th:[.94,.95,.98]},Receipt:{h:[.063,.725,.506],a:[.02,.55,.38],t:[.82,.98,.9],th:[.92,.99,.95]}}[K],
 MU=[.45,.48,.55],LN=[.86,.88,.91],GR=[.05,.62,.4],WH=[1,1,1],DK=[.1,.12,.16],PG=[.98,.985,.995],mx=40,rx=555;let y;
 const head=()=>{docHead(P,o,TT,TH.h);y=700};
 head();
 P.text(K=='Invoice'?'BILLED TO':K=='Quote'?'PREPARED FOR':'RECEIVED FROM',mx,y,8,{b:1,col:MU});P.text(o.cl||'-',mx,y-16,12,{b:1});
 const meta=[[K=='Invoice'?'Invoice No:':K=='Quote'?'Quotation No:':'Receipt No:',o.no],...(K=='Receipt'&&o.ref?[['Reference Invoice:',o.ref]]:[]),['Date:',o.dtL]];
 meta.forEach(([a,b],i)=>{P.text(a,455,y-i*14,9,{r:1,col:MU});P.text(b,rx,y-i*14,9,{r:1,b:1})});
 y=636;const ex=K=='Quote'?300:395,dw=K=='Quote'?240:320;
 P.rect(mx,y-14,515,36,docTint(K,TH.th));P.line(mx,y-14,rx,y-14,LN);P.line(mx,y+22,rx,y+22,LN);
 P.text('DESCRIPTION',mx+10,y+2,8,{b:1});P.text('EVENT DATE',ex,y+2,8,{b:1});if(K=='Quote')P.text('DURATION',410,y+2,8,{b:1});P.text('AMOUNT',rx-10,y+8,8,{b:1,r:1});P.text('(UGX)',rx-10,y-3,8,{b:1,r:1});
 y-=42;
 o.items.forEach(it=>{const ls=P.wrap(it.d,dw,10,0),sb=it.sub||[],h=ls.length*13+sb.length*11+(o.status?14:0)+14;if(y-h<200)head();
  ls.forEach((l,k)=>P.text(l,mx+10,y-k*13,10));let yy=y-ls.length*13;if(o.status){P.rect(mx+10,yy+1,4,4,GR);P.text(o.status,mx+19,yy,8,{b:1,col:GR});yy-=12}
  P.text(o.evL||'-',ex,y,10);if(K=='Quote')P.text(o.dur||'-',410,y,10);P.text(F(it.a),rx-10,y,10,{r:1});
  sb.forEach(t=>{P.text('- '+t,mx+18,yy+2,9,{col:MU});yy-=11});y-=h;P.line(mx,y+6,rx,y+6,LN)});
 y-=14;if(y<260)head();
 const tl=(l,v,col)=>{P.text(l,448,y,10,{r:1,col:MU});P.text(v,rx-8,y,10,{r:1,b:1,col:col||DK});y-=20};
 const box=(label,val,tint,acc,bar)=>{P.rect(370,y-32,185,46,tint);if(bar)P.rect(370,y-32,3,46,acc);P.text(label,rx-10,y+2,8,{b:1,r:1,col:acc});P.text(val,rx-10,y-22,16,{b:1,r:1,col:acc});y-=64};
 if(K=='Invoice'){tl('Total Amount:','UGX '+F(o.total));if(o.paidT>0)tl('Amount Received:','UGX '+F(o.paidT),GR);y-=4;
  o.bal>0?box('BALANCE DUE','UGX '+F(o.bal),TH.t,TH.a,1):box('PAID IN FULL','UGX 0',[.82,.98,.9],[.02,.55,.38],1)}
 else if(K=='Receipt'){tl('Total Invoice Amount:','UGX '+F(o.total));if(o.prev>0)tl('Previous Payment:','UGX '+F(o.prev));tl(o.bal>0?'Payment Received:':'Final Payment Received:','UGX '+F(o.thisPay),GR);y-=4;
  o.bal>0?box('BALANCE DUE','UGX '+F(o.bal),[1,.89,.89],[.8,.1,.1],1):box('BALANCE DUE','UGX 0',TH.t,TH.a,1)}
 else{y-=4;P.rect(390,y-32,165,46,docTint(K,TH.t));P.text('TOTAL AMOUNT',rx-10,y+2,8,{b:1,r:1,col:MU});P.text('UGX '+F(o.total),rx-10,y-22,16,{b:1,r:1,col:DK});y-=64}
 if(y<230)head();
 const yT=y;let yL=y;
 P.text(K=='Invoice'?'PAYMENT TERMS':K=='Quote'?'TERMS & CONDITIONS':'ACKNOWLEDGEMENT',mx,yL,10,{b:1,col:K=='Receipt'?TH.a:DK});yL-=17;
 if(K=='Receipt'){P.wrap(o.ack,250,9).forEach(l=>{P.text(l,mx,yL,9,{col:[.25,.28,.34]});yL-=13})}
 else(o.terms||[]).forEach(t=>{P.wrap(t,235,9).forEach((l,k)=>{if(!k)P.rect(mx,yL+2,3,3,MU);P.text(l,mx+10,yL,9,{col:[.25,.28,.34]});yL-=13});yL-=3});
 if(K=='Invoice'&&o.pay){const ls=P.wrap(String(o.pay).replace(/ \| /g,'\n'),225,9),bh=30+ls.length*12;yL-=4;P.rect(mx,yL-bh+8,250,bh,[.93,.95,.98]);P.text('PAYMENT INFORMATION',mx+10,yL-8,8,{b:1});ls.forEach((l,k)=>P.text(l,mx+10,yL-23-k*12,9));yL-=bh}
 const parts=(o.ct||'').split(/[,;|·\n]+/).map(t=>t.trim()).filter(Boolean),hh=48+parts.length*14;
 if(K=='Receipt')P.rect(330,yT-hh+14,225,hh,[.96,.97,.99]);else P.rect(330,yT-hh+14,2.5,hh,DK);
 P.text('ISSUED BY',345,yT,11,{b:1});P.text(o.biz||'-',345,yT-19,10,{b:1});
 parts.forEach((t,i)=>{const e=/@/.test(t),lb=e?'Email:':'Phone:';P.text(lb,345,yT-37-i*14,9,{b:1});P.text(t,345+(e?34:36),yT-37-i*14,9)})}
function invForm(i){const p=p_(i);if(!p)return;const fmL=d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
 ask('Invoice · Quote · Receipt',[{k:'kind',l:'Document',o:['Invoice','Quote','Receipt']},{k:'biz',l:'Your name or business',v:S.set.bizn||S.set.name||''},{k:'loc',l:'Location (shown under your name)',v:S.set.bizl||''},{k:'ct',l:'Your phone and email, separated by a comma',v:S.set.bizc||''},{k:'cl',l:'Client',v:p.client=='No client'?'':p.client},{k:'dt',l:'Date (receipts use the payment date)',t:'date',v:td()},{k:'ev',l:'Event or service date',t:'date',v:p.dl||p.s0||''},{k:'dur',l:'Duration (quotes only, e.g. 2 Hours)'},{k:'terms',l:'Payment terms (quote: valid for)',o:['Due in 14 days','Due in 7 days','Due in 30 days','Due on receipt','Pick a date'],v:docS().terms||'Due in 14 days'},{k:'due',l:'Custom date (only for Pick a date)',t:'date',v:''},{k:'pay',l:'Payment details (e.g. MTN MoMo number and name)',v:S.set.payd||''},{k:'tk',l:'List project tasks on it?',o:['No','Yes']},{k:'nt',l:'Note (optional)'}],f=>{
  if(!p.amt)return'This project has no amount yet. Edit the project and add the quoted amount first.';
  const base=f.dt||td();let dueD='';
  if(f.terms=='Pick a date'){if(!f.due)return'Pick the custom date, or choose one of the payment terms.';if(f.due<base)return'The due date cannot be before the document date.';dueD=f.due}
  else{const n={'Due in 7 days':7,'Due in 14 days':14,'Due in 30 days':30,'Due on receipt':0}[f.terms]||0;dueD=addD(base,f.kind=='Quote'&&!n?30:n)}
  if(f.kind=='Receipt'&&!p.pay.length)return'Record a payment first, then create the receipt.';
  const yr=new Date().getFullYear(),pad=n=>String(n).padStart(3,'0');let no;
  if(f.kind=='Invoice'||f.kind=='Receipt'){if(!p.inv){S.set.invn=(S.set.invn||0)+1;p.inv=(docS().ip||'INV')+'-'+yr+'-'+pad(S.set.invn)}}
  if(f.kind=='Invoice')no=p.inv;
  else if(f.kind=='Receipt'){if(!p.rec)p.rec=(docS().rp||'REC')+'-'+p.inv.replace(/^[^-]*-/,'');no=p.rec}
  else{if(!p.quo){S.set.quon=(S.set.quon||0)+1;p.quo=(docS().qp||'QT')+'-'+yr+'-'+pad(S.set.quon)}no=p.quo}
  const pd=paid(p),last=p.pay[p.pay.length-1]||{amt:0,date:td()},bal=Math.max(p.amt-pd,0),K=f.kind,dueTxt=K=='Invoice'&&f.terms=='Due on receipt'?' upon receipt of this invoice':' by '+fmL(dueD),
  o={kind:K,no,biz:f.biz,loc:f.loc,ct:f.ct,cl:f.cl,dtL:fmL(K=='Receipt'?last.date:(f.dt||td())),dueL:fmL(dueD),evL:f.ev?fmL(f.ev):'',dur:f.dur,title:p.title,
   items:[{d:p.title+(p.wt?' ('+p.wt+')':''),a:p.amt,sub:f.tk=='Yes'?p.tk.slice(0,10).map(t=>t.t):null}],total:p.amt,paidT:pd,prev:pd-last.amt,thisPay:last.amt,bal,pay:f.pay,ref:p.inv,
   status:K=='Invoice'?(p.st=='Completed'?'Service Completed':p.st):K=='Receipt'?(bal>0?'Payment Received':'Payment Completed in Full'):'',
   terms:K=='Invoice'?[docS().footer||'Thank you for your business.',bal>0?`Please remit the remaining balance of UGX ${F(bal)}${dueTxt}.`:'',f.nt].filter(Boolean):[...(docS().qt?docS().qt.split('\n').map(x=>x.trim()).filter(Boolean):['100% payment due upon completion of the service unless otherwise agreed.','Any additional requirements outside the scope of this quotation may attract additional charges.']),'This quotation is valid until '+fmL(dueD)+'.',f.nt].filter(Boolean),
   ack:bal>0?`Thank you for your payment of UGX ${F(last.amt)}. This receipt confirms that we received it for invoice ${p.inv}. The remaining balance is UGX ${F(bal)}.${f.nt?' '+f.nt:''}`:`Thank you for your final payment. This receipt confirms that your account for invoice ${p.inv} is now settled in full. We appreciate your business and look forward to working with you again.${f.nt?' '+f.nt:''}`};
  let bytes;try{bytes=mkPdf(P=>invDraw(P,o))}catch(e){return'Could not build the PDF on this device.'}
  if(!S.set.name&&f.biz)S.set.name=f.biz;if(f.biz)S.set.bizn=f.biz;S.set.bizc=f.ct||'';S.set.bizl=f.loc||'';S.set.payd=(f.pay||'').trim();save();
  pdfOut(bytes,no+'-'+(f.cl||'client').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.pdf')});const sb=document.querySelector('#dlg form button.p');if(sb)sb.textContent='Create PDF'}

function repP(i){const p=p_(i);if(!p)return;const len=p.s0&&p.dl?Math.max(0,dd(p.dl)-dd(p.s0)):null;
 ask('Repeat project',[{k:'title',l:'Project',v:p.title},{k:'amt',l:'Amount quoted (UGX)',m:1,v:p.amt},{k:'s0',l:'Start date',t:'date',v:td()},{k:'dl',l:'Deadline',t:'date',v:len!=null?addD(td(),len):''}],f=>{
  if(!f.title)return'Give the project a name';
  const n={id:id(),title:f.title,client:p.client,amt:pa(f.amt),src:p.src,pri:p.pri,wt:p.wt||'',s0:f.s0,dl:f.dl,est:p.est||0,st:'Pending',pg:0,pay:[],tk:p.tk.map(t=>({id:id(),t:t.t,d:false}))};
  S.pr.push(n);pj=n.id;save()});const sb=document.querySelector('#dlg form button.p');if(sb)sb.textContent='Create copy'}

/* receipts: photos live in IndexedDB so backups and undo stay small */
const rcDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('kvr',1);r.onupgradeneeded=()=>r.result.createObjectStore('rc');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}),
 rcRun=async(m,fn)=>{const d=await rcDB();return new Promise((ok,no)=>{const t=d.transaction('rc',m),q=fn(t.objectStore('rc'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})},
 rcPut=(i,b)=>rcRun('readwrite',s=>s.put(b,i)),rcGet=i=>rcRun('readonly',s=>s.get(i)),rcDel=i=>rcRun('readwrite',s=>s.delete(i));
async function rcShrink(file){const bm=await createImageBitmap(file),k=Math.min(1,1280/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/jpeg',.72))}
function rcOpen(i){const t=S.tx.find(x=>x.id==i);if(!t)return;const d=$('#dlg');
 d.innerHTML=`<h3 style="margin:0">Receipt</h3><small>${E(t.desc||t.cat||'')} · ${t.date} · UGX ${F(t.amt)}</small>${t.rc?'<img id=rci alt="Receipt" style="width:100%;border-radius:12px;margin-top:10px;display:none"><small id=rcm style="display:block;margin-top:10px">Loading photo...</small>':'<small style="display:block;margin-top:10px">No photo yet. Photos stay on this device and are not included in backups.</small>'}
 <input type=file accept="image/*" capture=environment id=rcc hidden onchange="rcPick(${i},this)"><input type=file accept="image/*" id=rcg hidden onchange="rcPick(${i},this)">
 <div class=row style="justify-content:flex-start;flex-wrap:wrap"><button class=p onclick="$('#rcc').click()">📷 ${t.rc?'Retake':'Take photo'}</button><button onclick="$('#rcg').click()">🖼 Choose</button>${t.rc?`<button onclick="rcRm(${i})">Remove</button>`:''}<button onclick=dlg.close()>Close</button></div>`;
 if(!d.open)d.showModal();
 if(t.rc)rcGet(i).then(b=>{const im=$('#rci'),m=$('#rcm');if(!im)return;if(!b){m.textContent='The photo is not on this device any more.';return}im.src=URL.createObjectURL(b);im.style.display='block';m.remove()}).catch(()=>{const m=$('#rcm');if(m)m.textContent='Could not load the photo.'})}
async function rcPick(i,el){const f=el.files[0];if(!f)return;try{const b=await rcShrink(f);await rcPut(i,b);const t=S.tx.find(x=>x.id==i);if(t)t.rc=1;save();rcOpen(i)}catch(e){alert('Could not save the photo on this device.')}}
async function rcRm(i){try{await rcDel(i)}catch(e){}const t=S.tx.find(x=>x.id==i);if(t)delete t.rc;save();$('#dlg').close()}

/* pace marker */
const paceF=()=>{const d=new Date(),n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return d.getDate()/n},
 pcT=pc=>pc==null?'':`<b class=pt style="left:${Math.min(pc,1)*100}%"></b>`,
 pcC=(f,pc)=>f>=1?'red':(f>=.8||(pc!=null&&f>=.3&&f>pc+.15))?'amber':'green';

/* savings goal: date target */
const ge0=goalEta;
goalEta=function(g){const h=ge0(g);if(!g.by||!g.target)return h;const left=Math.max(g.target-g.saved,0);if(!left)return h;
 const n=dd(g.by),lab=new Date(g.by+'T00:00').toLocaleDateString('en',{month:'short',year:'numeric'});
 if(n<0)return h+`<br><small class=r><b>The target date (${lab}) has passed.</b> UGX ${sh(left)} still to go.</small>`;
 const m=Math.max(1,Math.ceil(n/30.4)),need=Math.ceil(left/m/1000)*1000;
 let r=g.mo;if(!r){const from=addD(td(),-90);r=S.tx.filter(x=>x.gid==g.id&&x.date>=from).reduce((a,x)=>a+x.amt,0)/3}
 const gap=need-r;
 return h+`<br><small><b>To reach it by ${lab}:</b> save UGX ${sh(need)} a month${r?(gap<=0?' <span class=g>· you are on pace</span>':` <span class=a>· UGX ${sh(gap)} more than your pace</span>`):''}</small>`+(g.mo==need?'':`<div class=row style="justify-content:flex-start;margin:4px 0 0"><button class=s onclick="goMo(${g.id},${need})">Use ${sh(need)} as monthly target</button></div>`)};
function goMo(i,v){UD('Monthly target set',()=>{g_(i).mo=v})}

/* track when projects move, for the weekly review */
const tg0=tg;tg=function(i,t){const p=p_(i),k=p&&p.tk.find(x=>x.id==t);if(k){p.up=td();if(!k.d)k.dt=td();else delete k.dt}tg0(i,t)};
const stS0=stS;stS=function(i,s){const p=p_(i);if(p){p.up=td();if(s=='Completed')p.cd=td()}stS0(i,s)};

/* Sunday weekly review */
function weekReview(){const t=td();if(new Date(t+'T00:00').getDay()!=0)return'';
 const a=addD(t,-6),W=S.tx.filter(x=>x.date>=a&&x.date<=t),sum=(L,k)=>L.filter(x=>x.type==k).reduce((u,x)=>u+x.amt,0),
  sp=sum(W,'expense'),inc=sum(W,'income'),pays=W.filter(x=>x.type=='income'&&x.pid),got=pays.reduce((u,x)=>u+x.amt,0),
  CV=['Rent','Bills','Internet'],spc=Object.fromEntries(gp(mtot(ym0(0)).t.filter(x=>x.type=='expense'),x=>x.cat||'Others')),
  bk=Object.entries(bdOf(ym0(0))).filter(([k])=>!CV.includes(k)),tl=bk.reduce((u,[,l])=>u+l,0),tu=bk.reduce((u,[k])=>u+(spc[k]||0),0),
  over=bk.filter(([k,l])=>(spc[k]||0)>l).sort((x,y)=>(spc[y[0]]-y[1])-(spc[x[0]]-x[1])),
  mv=S.pr.filter(p=>p.up&&p.up>=a),tdn=S.pr.reduce((u,p)=>u+p.tk.filter(k=>k.d&&k.dt&&k.dt>=a).length,0),
  od=S.cm.filter(c=>c.st=='pending'&&cst(c)=='od'),owed=S.pr.filter(p=>p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)).sort((x,y)=>(x.dl||'9')<(y.dl||'9')?-1:1),
  lp=S.pr.filter(p=>late(p)),soon=S.pr.filter(p=>!DONE.includes(p.st)&&p.dl&&dd(p.dl)>=0&&dd(p.dl)<=7),
  nosv=S.gl.find(g=>g.saved<g.target)&&!W.some(x=>x.type=='saving');
 if(!W.length&&!mv.length)return'';
 let fx;
 if(od.length)fx=['red',`Pay ${od.length} overdue bill${od.length>1?'s':''}`,`UGX ${F(od.reduce((u,c)=>u+rem(c),0))} is past due.`,'Open bills',"mv='b';go('money')"];
 else if(over.length){const k=over[0][0];fx=['amber',`Cut back on ${E(k)}`,`Over its budget by UGX ${F(spc[k]-bdOf(ym0(0))[k])} this month.`,'Open Plan Month','pmGo()']}
 else if(owed.length){const q=owed[0];fx=['teal',`Follow up with ${E(q.client||'your client')}`,`UGX ${F(q.amt-paid(q))} is still unpaid for ${E(q.title)}.`,'Send reminder',`remind(${q.id})`]}
 else if(lp.length)fx=['red',`Finish or reschedule ${E(lp[0].title)}`,'Its deadline has passed.','Open project',`pj=${lp[0].id};go('work')`];
 else if(soon.length)fx=['blue',`Plan time for ${E(soon[0].title)}`,`Due in ${dd(soon[0].dl)} day${dd(soon[0].dl)==1?'':'s'}.`,'Open project',`pj=${soon[0].id};go('work')`];
 else if(nosv){const g=S.gl.find(g=>g.saved<g.target);fx=['green',`Move something into ${E(g.name)}`,'Nothing went to savings this week.','Add savings',`saveG(${g.id})`]}
 else fx=['green','Nothing urgent','Pick the one project you most want to finish next week.',''];
 const r=(c,g,l,v,sub)=>`<div class=mer style="--c:var(--${c})"><span class=mec>${g}</span><div><small>${l}</small><b>${v}</b></div><small class=mes>${sub||''}</small></div>`,
  pct=tl?Math.round(tu/tl*100):0;
 return C('accent','',`<div class=ath><div><b>Weekly review</b><small>${fm(a)} to ${fm(t)}</small></div></div>`
  +r(pct>=100?'red':'blue','↓','Spent','UGX '+sh(sp),tl?`${pct}% of budgets used`:'No budgets set')
  +r('green','↑','Client payments','UGX '+sh(got),pays.length?`${pays.length} payment${pays.length>1?'s':''}`:(inc?'Other income UGX '+sh(inc):'None this week'))
  +r('pu','▲','Projects moved',mv.length==1?E(mv[0].title)+' '+mv[0].pg+'%':mv.length?mv.length+' updated':'None',tdn?tdn+' task'+(tdn>1?'s':'')+' done':'')
  +`<div style="margin-top:12px;padding:12px;border-radius:14px;background:color-mix(in srgb,var(--${fx[0]}) 14%,transparent)"><small><b>One thing to fix next week</b></small><div style="margin-top:4px"><b>${fx[1]}</b></div><small>${fx[2]}</small>${fx[4]?`<div class=row style="justify-content:flex-start;margin-top:8px"><button class="s p" onclick="${fx[4]}">${fx[3]}</button></div>`:''}</div>`)}

/* install and offline hint */
let ipE=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ipE=e;if(tab=='home')render()});
addEventListener('appinstalled',()=>{S.set.ih=1;save()});
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,isIos=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
function instCard(){if(S.set.ih||isApp())return'';
 const how=ipE?'':isIos()?'In Safari, tap Share, then <b>Add to Home Screen</b>.':'In your browser menu, choose <b>Install app</b> or <b>Add to Home screen</b>.';
 return C('accent','',`<div class=top><b style="font-size:16px">Install KiraVault</b><button class=s onclick="ihGo()">Got it</button></div><small style="display:block;margin-top:6px" data-tp=1>Works offline, data stays on this device.${tip('Install it to open like an app. '+how.replace(/<[^>]+>/g,''))}</small>${ipE?'<div class=row style="justify-content:flex-start"><button class="s p" onclick="ihInst()">Install</button></div>':''}`)}
function ihGo(){S.set.ih=1;save()}
async function ihInst(){if(!ipE)return;ipE.prompt();try{await ipE.userChoice}catch(e){}ipE=null;S.set.ih=1;save()}


/* ===== v39 ===== */
function goalRes(){const ym=td().slice(0,7);return S.gl.filter(g=>g.mo&&g.saved<g.target).reduce((a,g)=>{const dn=S.tx.filter(t=>t.gid==g.id&&(t.date||'').slice(0,7)==ym).reduce((x,t)=>x+t.amt,0);return a+Math.max(Math.min(g.mo,g.target-g.saved)-dn,0)},0)}
const CATI={Food:'🍴',Rent:'🏠',Bills:'🧾',Internet:'📶',Transport:'🚌',Shopping:'🛍️',Entertainment:'🎬',Work:'💼',Others:'•'};
function pjHTML(){const arch=p=>DONE.includes(p.st)&&(p.src=='Job'||p.amt<=paid(p)),q=wq.trim().toLowerCase(),L=S.pr.filter(p=>(wf=='Completed'?arch(p):!arch(p)&&(wf=='All'||p.src==wf))&&(!q||(p.title+' '+p.client+' '+(p.wt||'')).toLowerCase().includes(q))).sort(wsort);
 return L.length?L.map(p=>{const c=pcol(p),o=Math.max(p.amt-paid(p),0),n=p.dl?dd(p.dl):null;
  return`<div class=k9pt style="--c:var(--${c})" onclick="pj=${p.id};render()"><div class=k9ptb><div class=k9ptt><div style="min-width:0"><b class=k9ptn>${E(p.title)}</b><small>${E([p.client,p.wt].filter(Boolean).join(' · ')||'No client')}</small></div><span class=chip style="color:var(--${c});background:color-mix(in srgb,var(--${c}) 16%,transparent)">${late(p)?'Overdue':p.st}</span></div><div class=k9ptp><div class=bar><i style="width:${p.pg}%;background:${pgc(p)}"></i></div><b>${p.pg}%</b></div><div class=k9ptm><div><b class="${late(p)?'r':''}">${p.dl?fm(p.dl):'No deadline'}</b>${n===null||DONE.includes(p.st)?'':`<small class="${n<0?'r':''}">${n<0?-n+' days late':n==0?'Today':'in '+n+' days'}</small>`}</div><div class=k9pa>${p.src=='Job'?'<small>Covered by salary</small>':`<b>UGX ${sh(p.amt)}</b><small class="${o?'a':'g'}">${o?sh(o)+' outstanding':'Paid in full'}</small>`}</div></div></div></div>`}).join(''):'<div class=card><small>No projects yet.</small></div>'}
function hlHTML(){const L0=hfl(),inn=L0.filter(t=>t.type=='income').reduce((s,t)=>s+t.amt,0),out=L0.filter(t=>t.type=='expense'||t.type=='saving').reduce((s,t)=>s+t.amt,0);
 /* v57: grouped by day, charges shown with the payment they belong to, transfers named by route */
 const ids=new Set(L0.map(t=>t.id)),fee={};L0.forEach(t=>{if(t.fo&&ids.has(t.fo))fee[t.fo]=(fee[t.fo]||0)+t.amt});
 const L=L0.filter(t=>!(t.fo&&ids.has(t.fo))).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id),T=td(),Y=addD(T,-1),
  dl=d=>d==T?'Today':d==Y?'Yesterday':new Date(d+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',...(d.slice(0,4)!=T.slice(0,4)?{year:'numeric'}:{})}),
  tr=t=>{const inc=t.type=='income',tf=t.type=='transfer',sv=t.type=='saving',c=inc?'green':tf?'blue':sv?'teal':'red',icn=inc?ic('in'):tf?ic('transfer'):sv?ic('target'):(CATI[t.cat]||ic('tag')),
   nm=tf&&(!t.desc||t.desc==t.cat||/^(transfer|cash withdrawal)$/i.test(t.desc))?`${t.acc} → ${t.to}`:(t.desc||t.cat||t.type),fe=fee[t.id];
   return`<div class=k9txr onclick="txMenu(${t.id})"><span class=k9txi style="--c:var(--${c})">${icn}</span><div class=k9txm><b>${E(nm)}</b><small>${E([tf?(t.desc&&!/^(transfer|cash withdrawal)$/i.test(t.desc)?`${t.acc} → ${t.to}`:'Transfer'):t.cat,tf?'':t.acc,t.oo?'one-off':'',t.rc?'📎':''].filter(Boolean).join(' · '))}</small></div><div class=k9txa><b class="${inc?'g':tf?'':'r'}">${inc?'+':tf?'':'−'}${F(t.amt)}</b>${fe?`<small>fee ${F(fe)}</small>`:''}</div></div>`};
 let h='',last='',n=0;
 for(const t of L){if(n>=hn)break;if(t.date!=last){last=t.date;const D=L.filter(x=>x.date==t.date),o=D.filter(x=>x.type=='expense'||x.type=='saving').reduce((u,x)=>u+x.amt+(fee[x.id]||0),0)+D.filter(x=>x.type=='transfer').reduce((u,x)=>u+(fee[x.id]||0),0),i=D.filter(x=>x.type=='income').reduce((u,x)=>u+x.amt,0);
  h+=`<div class=k9dh><b>${dl(t.date)}</b><small>${i?`<span class=g>+${sh(i)}</span> `:''}${o?`<span class=r>−${sh(o)}</span>`:''}</small></div>`}h+=tr(t);n++}
 return`<small>${L0.length} transaction${L0.length==1?'':'s'}${L0.length?` · in <span class=g>+${F(inn)}</span> · out <span class=r>−${F(out)}</span>`:''}</small><div class="card k9txl k9g" style="margin-top:6px">${h||'<small>No transactions match.</small>'}</div>${L.length>hn?`<button style="width:100%" onclick="hn+=100;hl()">Show more (${L.length-hn})</button>`:''}`}
function budgetCard(bn,cat){const pc=im==0?paceF():null,L=bn.slice().sort((a,b)=>(cat[b[0]]||0)/b[1]-(cat[a[0]]||0)/a[1]),vis=budAll?L:L.slice(0,4),tl=bn.reduce((a,[,l])=>a+l,0),tu=bn.reduce((a,[k])=>a+(cat[k]||0),0),tf=tl?tu/tl:0,tc=tf>=1?'red':tf>=.8?'amber':'green';
 return C('amber','',`<div class=top><b style="font-size:16px">Budget</b><button class=s onclick="pmGo(im)">Edit in Plan Month ›</button></div>`+(bn.length?`<div class=k9bsum><div><small>Total budget</small><b><span class=cu>UGX</span> ${sh(tl)}</b></div><div><small>Spent</small><b style="color:var(--${tc})"><span class=cu>UGX</span> ${sh(tu)}</b></div></div><div class=k9ptp><div class=bar style="height:10px"><i class="${tf>1?'ovf':''}" style="width:${Math.min(tf,1)*100}%;background:var(--${tc})"></i></div><b>${Math.round(tf*100)}%</b></div>`
 +vis.map(([k,l])=>{const u=cat[k]||0,fr=u/l,c=pcC(fr,pc);return`<div class=k9bgr style="--c:var(--${c})"><span class=k9txi>${CATI[k]||E(k[0].toUpperCase())}</span><div class=k9txm><div class=top><b>${E(k)}</b><span class=k9bgp>${Math.round(fr*100)}%</span></div><div class=bar style="margin:6px 0 3px"><i class="${fr>1?'ovf':''}" style="width:${Math.min(fr,1)*100}%;background:var(--${c})"></i>${pcT(pc)}</div><small>${fr>=1?(u>l?'Over by '+sh(u-l):'Fully used'):sh(l-u)+' left'}${pc!=null&&fr<1&&fr>pc+.15?' · ahead of pace':''}</small></div><div class=k9txa><b style="color:var(--${c})">${sh(u)}</b><small>of ${sh(l)}</small></div></div>`}).join('')
 +(L.length>4?`<button class=s style="width:100%;margin-top:12px" onclick="budAll=${budAll?0:1};render()">${budAll?'Show less':'Show all '+L.length+' budgets'}</button>`:''):'<br><small>No budgets yet. Set them up in Plan Month and track them here.</small>'))}
function todayCard3(){const s=sm(),t=td(),n=+t.slice(8),[y,mo]=t.split('-').map(Number),dl=dim(y,mo-1)-n+1,al=s.safe>0?s.safe/dl:0,sp=S.tx.filter(x=>x.type=='expense'&&x.date==t).reduce((a,x)=>a+x.amt,0),
 nx=[...S.ex.filter(x=>x.dt).map(x=>({d:x.dt,l:x.project||x.client||x.src,a:x.amt})),...riOcc(60).map(o=>({d:o.date,l:o.title,a:o.amt})),...S.pr.filter(p=>p.dl&&p.src!='Job'&&p.st!='Cancelled'&&p.amt>paid(p)).map(p=>({d:p.dl,l:p.title,a:p.amt-paid(p)}))].sort((a,b)=>a.d<b.d?-1:1)[0],
 f=al?sp/al:sp?1:0,c=!al&&sp?'red':f>1?'red':f>.8?'amber':al?'green':'teal',nd=nx?dd(nx.d):0,K=2*Math.PI*34,left=al-sp,
 l=(a,b,x)=>`<div class=k9tdl><small>${a}</small><b${x?` style="color:var(--${x})"`:''}>${b}</b></div>`;
 return C('teal','tb',H('Today','teal')+`<div class=tdb><div class=tdw><svg viewBox="0 0 80 80"><circle cx=40 cy=40 r=34 fill=none stroke="var(--line)" stroke-width=8 /><circle cx=40 cy=40 r=34 fill=none stroke="var(--${c})" stroke-width=8 stroke-linecap=round stroke-dasharray="${Math.min(f,1)*K} ${K}" transform="rotate(-90 40 40)" /></svg><div class=tdc><b style="color:var(--${c})">${!al?'–':!sp?'✓':sh(Math.abs(left))}</b><small>${!al?'no allowance':!sp?'nothing spent':left>=0?'left today':'over'}</small></div></div><div class=k9tdr2>${l('Daily allowance',al?'UGX '+sh(al):'None')}${l('Spent today','UGX '+sh(sp),sp?c:'')}</div></div>`
 +(nx?`<div class=tdn><span class=tdi>↓</span><div><small>Next money</small><b>${E(nx.l)}</b></div><div class=mes><b class=g>+${sh(nx.a)}</b><small>${nd<0?'overdue':nd==0?'today':'in '+nd+' day'+(nd>1?'s':'')}</small></div></div>`:'<small>No money expected yet.</small>'))}
