/* KiraVault · js/17-aris-talk.js
   Aris small talk, offline: greetings (English, Luganda, Swahili, Islamic), how-are-you, thanks, goodbyes,
   short replies, compliments, apologies, "are you there", the user's name, and who developed the app.
   A greeting followed by a real question ("hi, can I afford 200k?") gets a greeting plus the real answer.
   ans() calls aSmall() first; it returns a reply string, {pre, rest} to answer the rest, or null.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
const ARIS_DEV='Kirabo Isa Bilal';
function aPick(L){return L[Math.floor(Math.random()*L.length)]}
function aName(){const n=(S.set.name||'').trim().split(/\s+/)[0];return n||''}
function aDayHi(){const h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
function aHelp(){return aPick(['I can tell you what you can afford, where your money went, how your week went, who owes you, or why your safe-to-spend is what it is.',
 'Ask me things like “Can I afford '+xa(1e5)+'?”, “How was my week?” or “Who owes me money?”.',
 'I can check if you can afford something, explain your safe-to-spend, show your biggest spending, or tell you which client pays best.'])}
/* a small useful nudge from the user's own numbers */
function aNudge(){try{const s=sm(),t=td(),[y,m]=t.split('-').map(Number),dl=dim(y,m-1)-+t.slice(8)+1;
 if(s.short>0)return`Heads up: your bills this month are UGX ${sh(s.short)} more than the money you have.`;
 const od=S.cm.filter(c=>c.st=='pending'&&cst(c)=='od');if(od.length)return`Quick reminder: ${od.length} bill${od.length>1?'s are':' is'} overdue (${od.slice(0,2).map(c=>c.title).join(', ')}${od.length>2?` and ${od.length-2} more`:''}).`;
 return s.safe>0?`Today you can spend about UGX ${sh(s.safe/dl)} and stay on track.`:''}catch(e){return''}}
const A_GREET=/^(hi+|hii+|hello+|hel+o|hallo|hey+|heya|hiya|howdy|yo+|sup|wassup|whats ?up|what's ?up|good (morning|afternoon|evening|day)|morning|afternoon|evening|greetings|salaam|salam|salaams|assalamu ?alaikum|assalam ?alaikum|as-?salaam(u)? ?alaikum|asalam ?aleikum|salam ?alaikum|jambo|hujambo|habari|mambo|niaje|sasa|oli otya|gyebale ?ko|wasuze otya|osiibye otya|ki kati|bonjour)\b/;
function aSmall(q,l){const t=l.replace(/[^a-z0-9'’\s-]/g,' ').replace(/\s+/g,' ').trim(),nm=aName(),N=nm?', '+nm:'',has=re=>re.test(t);if(!t)return null;
 /* who made the app */
 if(has(/\b(who (made|created|built|developed|designed|coded|programmed|owns|wrote|invented)( (you|u|this|this app|the app|kiravault|aris))?|(your|the|app'?s?|kiravault'?s?) (developer|creator|maker|founder|author|owner)|developer of|made (you|this|kiravault)|who is behind|built by|developed by|who'?s behind)\b/))
  return`KiraVault, and me, Aris, were developed by ${ARIS_DEV}. You can also see this in Settings › About KiraVault. ${aHelp()}`;
 /* the user's own name */
 if(has(/\b(what'?s my name|what is my name|who am i|do you know (me|my name))\b/))return nm?`You are ${S.set.name.trim()}. You can change it in Settings › Profile & preferences.`:'I do not know your name yet. Add it in Settings › Profile & preferences and I will use it.';
 /* greeting, maybe followed by a real question */
 const g=t.match(A_GREET);
 if(g){let rest=t.slice(g[0].length).replace(/^(there|aris|dear|friend|bro|sis|boss|my friend|everyone|all)\b/,'').replace(/^[\s,-]+/,'').trim();
  const how=/\b(how are you|how r u|how are u|how('?s| is) it going|how do you do|how have you been|you good|u good|how('?s| is) your day|how you doing|hope you'?re (well|good|fine))\b/.test(t)||/^(oli otya|wasuze otya|osiibye otya|habari|mambo|niaje|sasa|ki kati|hujambo)/.test(t);
  const restQ=rest.replace(/\b(how are you|how r u|how are u|how('?s| is) it going|how do you do|how have you been|you good|u good|how('?s| is) your day|how you doing|hope you'?re (well|good|fine))\b/g,'').replace(/^[\s,-]+|[\s,-]+$/g,'').trim();
  const w=g[0],local=/^(assalam|as-?salaam|asalam|salam|salaam)/.test(w)?'Wa alaikum assalam'+N+'!':/^oli otya/.test(w)?`Gyendi, webale${N}! (I am fine.)`:/^wasuze otya/.test(w)?`Bulungi${N}! (Good morning.)`:/^osiibye otya/.test(w)?`Bulungi${N}!`:/^gyebale/.test(w)?`Kale${N}, gyebale nawe!`:/^(habari|hujambo)/.test(w)?`Nzuri sana${N}!`:/^(mambo|niaje|sasa|ki kati)/.test(w)?`Poa${N}!`:/^jambo/.test(w)?`Jambo${N}!`:/^bonjour/.test(w)?`Bonjour${N}!`:/^good |^morning|^afternoon|^evening/.test(w)?`${aDayHi()}${N}!`:aPick([`Hi${N}!`,`Hello${N}!`,`Hey${N}!`,`${aDayHi()}${N}!`]);
  if(restQ.split(' ').filter(Boolean).length>=2)return{pre:local+' ',rest:restQ};
  const nd=aNudge();return`${local} ${how?aPick(['I am doing well, thank you for asking.','All good here, thanks for asking!','I am great, thank you.'])+' ':''}${nd?nd+' ':''}${aHelp()}`}
 /* how are you on its own */
 if(has(/^(how are you|how r u|how are u|how('?s| is) it going|how do you do|how have you been|you good|u good|how('?s| is) your day|how you doing|are you (ok|okay|well|fine))\b/))
  {const nd=aNudge();return`${aPick(['I am doing well, thank you for asking','All good here, thanks for asking','I am great, thank you'])}${N}! ${nd?nd+' ':''}What would you like to check today?`}
 /* thanks followed by a real question ("thanks, how was my week?") */
 {const m=t.match(/^(thank(s| you| u|s a lot| you so much)?|thx|asante( sana)?|webale( nyo| nnyo)?|ok(ay)?( thanks?)?|cool|great|nice)\b[\s,-]*(.*)$/);if(m&&m[m.length-1].split(' ').filter(Boolean).length>=3){const r=m[m.length-1];return{pre:/^(ok|cool|great|nice)/.test(m[1])?'':(/asante/.test(m[1])?'Karibu! ':/webale/.test(m[1])?'Kale! ':'You are welcome! '),rest:r}}}
 /* thanks (only when the message is mostly thanks) */
 if(has(/\b(thank(s| you| u|s a lot| you so much| you very much)?|thanx|thnx|thx|tnx|ty|tysm|appreciate (it|you|that)|asante( sana)?|webale( nyo| nnyo)?|mwebale|merci|jazakallah( khair)?|jazak allah)\b/)&&t.split(' ').length<=7){
  if(/jazak/.test(t))return`Wa iyyakum${N}! Anything else I can help with?`;if(/asante/.test(t))return`Karibu${N}! Anything else I can help with?`;if(/webale|mwebale/.test(t))return`Kale${N}, you are welcome! Anything else?`;
  return aPick([`You are welcome${N}! Anything else I can help with?`,`Happy to help${N}! Ask me anytime.`,`Anytime${N}! Is there anything else you want to check?`,`My pleasure${N}!`])}
 /* goodbyes */
 if(has(/^(bye+|bye bye|goodbye|good bye|good night|goodnight|gn|night|see you|see ya|cya|later|talk later|ttyl|take care|ciao|kwaheri|tutaonana|weeraba|sula bulungi|nkulabye|catch you later)\b/)){
  if(/night|gn|sula bulungi/.test(t))return aPick([`Good night${N}, sleep well!`,`Sleep well${N}. Your money will be right here tomorrow.`]);
  if(/kwaheri|tutaonana/.test(t))return`Kwaheri${N}! Tutaonana.`;if(/weeraba|nkulabye/.test(t))return`Weeraba${N}! Come back anytime.`;
  return aPick([`Goodbye${N}! Come back anytime.`,`See you soon${N}!`,`Take care${N}!`])}
 /* compliments */
 if(has(/\b(you('| a)?re (so )?(smart|good|great|amazing|awesome|the best|helpful|clever|brilliant|cool|nice)|good (job|work)|well done|nice work|love you|i like you|you rock|great job|you help(ed)? (me|a lot))\b/))
  return aPick([`Thank you${N}, that means a lot!`,`Aww, thank you${N}!`,`Thanks${N}! I am here whenever you need me.`])+' '+aPick(['Anything else you want to check?','What else can I look at for you?']);
 /* apologies */
 if(has(/^(sorry|my bad|oops|apologies|pardon)\b/))return`No worries at all${N}! ${aHelp()}`;
 /* are you there */
 if(has(/\b(are you there|you there|anyone there|are you awake|wake up|ping)\b/))return`I am here${N}! ${aHelp()}`;
 /* short acknowledgements */
 if(has(/^(ok+|okay|okey|k|kk|cool|nice|great|awesome|alright|aight|good|perfect|sure|noted|got it|i see|understood|wow|lol|haha+|hehe+|hmm+|yes|yeah|yep|no|nope|nah|fine|sawa|poa|kale|nkwagala)$/))
  return aPick(['Glad that helps!','Great!','Noted!','Okay!'])+' '+aPick(['Anything else you would like to check?','Ask me anything else about your money.','Want me to check something else?']);
 return null}
