/* KiraVault · js/16-assistant.js
   Aris everywhere: the sparkle button above + opens a chat sheet over any screen.
   It shares the conversation with Insights › Aris (the `chat` list, newest first) and answers through askQ
   (offline answers, or Claude when online AI is on).
   asFmt() turns Aris's plain-text answers into a readable card: a headline (big amount when there is one),
   breakdown rows (lines starting with − or +), "name: amount" rows, and notes. The words stay the same.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
function asIsOpen(){const d=$('#dlg');return d.open&&d.dataset.as=='1'}
/* askQ calls this after each answer so the sheet updates too (online answers arrive later) */
function asRef(){render();if(asIsOpen())asDraw()}
function asText(t){return E(String(t)).replace(/\n/g,'<br>')}
/* on phones, open without the keyboard so the whole sheet (and its close button) stays visible */
const asFine=()=>matchMedia('(pointer:fine)').matches;
function asOpen(){const d=$('#dlg');d.dataset.as='1';asDraw();if(!d.open)d.showModal();if(asFine())setTimeout(()=>{const i=$('#as-q');if(i)i.focus()},80)}
function asClose(e){if(e){e.preventDefault();e.stopPropagation()}const i=$('#as-q');if(i)i.blur();$('#dlg').close()}

/* ---------- answer formatting ---------- */
const AS_AMT=/((?:UGX|USD)\s?-?\d+(?:,\d{3})*(?:\.\d+)?(?:\s?[KMkm]\b)?|\$\s?[\d,]+(?:\.\d+)?[KMkm]?|-?\d+(?:\.\d+)?%)/;
const asMask=s=>HM?s.replace(/(UGX|USD)\s*-?[\d,]+(\.\d+)?[KMkm]?/g,'$1 ••••').replace(/\d{1,3}(,\d{3})+/g,'••••'):s;
const asB=s=>E(s).replace(new RegExp(AS_AMT.source,'g'),'<b>$1</b>');
const asCap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function asTone(t){return/^(Yes, but|Careful|Not quite|Around|Heads up)/.test(t)?'amber':/^(Yes|You can already|You should be fine|You are on track)/.test(t)?'green':/^(Not safely|No\b|Not for|Not at|Not in|You are short)/.test(t)?'red':''}
function asFmt(r0){const r=asMask(xq(String(r0))),L=r.split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return'';
 let h='',head=null,rows=[],out=[];const flush=()=>{if(rows.length){out.push(`<div class=arg>${rows.join('')}</div>`);rows=[]}};
 const row=(sign,label,amt,cls)=>{const m=label.match(/^(.*?)\s*\((.+)\)$/);return`<div class="arr${cls?' '+cls:''}"><i>${sign}</i><span>${asB(m?m[1]:label)}${m?`<small>${asB(m[2])}</small>`:''}</span><b>${E(amt.replace(/\.$/,''))}</b></div>`};
 L.forEach((ln,ix)=>{let m;
  if(ix==0&&(m=ln.match(/^([^:]{2,40}):\s*((?:UGX|USD)\s?-?\d+(?:,\d{3})*(?:\.\d+)?(?:\s?[KM]\b)?|\$[\d,.]+[KM]?)\.?\s*(.*)$/))){head=[m[1],m[2]];h=`<div class=arh><span>${E(m[1])}</span><b>${E(m[2])}</b>${m[3]&&!/^here is how:?$/i.test(m[3])?`<p>${asB(m[3])}</p>`:''}</div>`;return}
  if(ix==0&&L.length>1&&ln.length<140){h=`<p class=arl>${asB(ln)}</p>`;return}
  /* breakdown lines: "− UGX 20,000 for bills…" / "+ UGX …" */
  if((m=ln.match(/^([−–+-])\s*(.+)$/))&&AS_AMT.test(m[2])){const a=m[2].match(AS_AMT)[0],lab=asCap(m[2].replace(a,'').replace(/^\s*(for|on|to|from)\s+/i,'').replace(/\s+/g,' ').replace(/[.\s]+$/,'').trim()||'Other');rows.push(row(m[1]=='+'?'+':'−',lab,a,m[1]=='+'?'pos':'neg'));return}
  /* "You have UGX X across Bank, Mobile Money, Cash." starts a breakdown */
  if((m=ln.match(/^You have ((?:UGX|USD)\s?\d+(?:,\d{3})*(?:\.\d+)?) (?:in total )?across (.+?)\.?$/))){flush();rows.push(row('','You have ('+m[2]+')',m[1],'top'));return}
  /* "Name: UGX X (note)" or "Name UGX X (note)." */
  if((m=ln.match(/^([^:]{2,40}?):?\s+((?:UGX|USD)\s?\d+(?:,\d{3})*(?:\.\d+)?(?:\s?[KM]\b)?)\s*(\(.*\))?\.?$/))&&!/^(you|your|it|this|that|about|last|total)\b/i.test(m[1])){rows.push(row('•',m[1]+(m[3]?' '+m[3]:''),m[2]));return}
  flush();
  if(/^(💡|Heads up|Tip|Note|Turn on|\(Add your API key)|not counted|until it arrives/i.test(ln))out.push(`<div class=arn>${ic('sparkle')}<span>${asB(ln.replace(/^💡\s*/,''))}</span></div>`);
  else out.push(`<p>${asB(ln)}</p>`)});
 flush();
 /* a waterfall ending in the headline amount gets a total line */
 if(head&&out.length&&/class=arg/.test(out[0])&&/arr neg/.test(out[0]))out[0]=out[0].replace(/<\/div>$/,row('=',head[0],head[1],'tot')+'</div>');
 return h+out.join('')}

/* ---------- the sheet ---------- */
const AS_SUG=[['wallet','Can I afford '+xa(1e5)+'?'],['calendar','How was my week?'],['target','Why is my safe to spend this?'],['clock','Who owes me money?'],['chart','Show my spending as a chart'],['star','Who is my best client?'],['trend-down','Will I make it to month end?']];
function asClear(){chat.length=0;asRef()}
function asDraw(){const d=$('#dlg'),a=aic(),on=a.on&&localStorage.getItem(AIK)&&navigator.onLine,L=[...chat].reverse(),nm=S.set.name?E(S.set.name.split(' ')[0]):'',
 last=L.length?L[L.length-1][0]:'',sug=AS_SUG.filter(([,q])=>q!=last),
 btn=(i,q)=>`<button type=button class=qac onclick="asSend('${q.replace(/'/g,"\\'")}')">${ic(i)}${E(q)}</button>`;
 d.innerHTML=`<div class=ash><span class=asav>${ic('sparkle')}</span><div style="flex:1;min-width:0"><b class=asn>Aris</b><span class=ass><i class="asd${on?' on':''}"></i>${on?'Online · Claude':'Offline · from your records'}</span></div>
 ${L.length?`<button type=button class=asx aria-label="New chat" title="New chat" onclick="asClear()">${ic('edit')}</button>`:''}<button type=button class=asx aria-label=Close onclick="asClose(event)">✕</button></div>
 <div class=asl id=as-l>${L.length?L.map(([q,r])=>{const w=r=='Thinking…',t=w?'':asTone(xq(String(r)));return`<div class="asb me">${asText(q)}</div><div class=asr><span class=asm>${ic('sparkle')}</span><div class="asb ai${t?' t-'+t:''}">${w?'<span class=asw><i></i><i></i><i></i></span>':asFmt(r)}</div></div>`}).join('')
  :`<div class=ase><span class=asav style="width:56px;height:56px;border-radius:18px">${ic('sparkle')}</span><h3>Hi${nm?' '+nm:''}, I am Aris</h3><p>Ask about your money or work, or what a word in the app means.</p><div class=asg>${sug.slice(0,4).map(([i,q])=>btn(i,q)).join('')}</div></div>`}</div>
 ${L.length?`<div class="qacs asc">${sug.map(([i,q])=>btn(i,q)).join('')}</div>`:''}
 <form class=asf onsubmit="const i=this.q;asSend(i.value);i.value='';return false"><input id=as-q name=q placeholder="Ask Aris…" autocomplete=off enterkeyhint=send><button class=p aria-label="Send">${ic('out')}</button></form>`;
 const l=$('#as-l');if(l){l.scrollTop=l.scrollHeight;requestAnimationFrame(()=>{l.scrollTop=l.scrollHeight})}}
function asSend(q){q=String(q||'').trim();if(!q)return;askQ(q);if(asIsOpen()){asDraw();if(asFine())setTimeout(()=>{const i=$('#as-q');if(i)i.focus()},30)}}
/* forget the "assistant" marker when the sheet closes, so other pop-ups are not mistaken for it */
$('#dlg').addEventListener('close',()=>{delete $('#dlg').dataset.as});
{const b=$('#afab');if(b)b.innerHTML=ic('sparkle')}
/* tap outside the sheet closes it; keep the sheet above the on-screen keyboard */
$('#dlg').addEventListener('click',e=>{if(asIsOpen()&&e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)asClose()}});
if(window.visualViewport){const vv=()=>document.documentElement.style.setProperty('--vvh',visualViewport.height+'px');visualViewport.addEventListener('resize',vv);vv()}
