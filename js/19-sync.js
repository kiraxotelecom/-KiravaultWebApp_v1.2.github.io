/* KiraVault · js/19-sync.js
   Cloud sync and accounts (from v2.1.8): Firebase Auth (email + password) and Firestore, free Spark plan.
   Your data is kept in one document per user (users/<uid>). Changes upload 4 s after a save; other devices pull every 90 s,
   when the app comes back to the front, and when you pull down to sync. Conflicts ask which copy to keep.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
const APP_VER='2.4.2'; /* bump on every release, together with the cache name in sw.js */
/* ===== v57: Cloud sync (Firebase Auth + Firestore, free Spark plan) ===== */
const KV_FB={apiKey:'AIzaSyBAr0oInyy_a3tltNVBKAyTu7Laiv7Fjdk',authDomain:'kiravaultwebapp.firebaseapp.com',projectId:'kiravaultwebapp',appId:'1:421723327110:web:62caecadd2daf20cf99f07'}, /* paste your Firebase web app config here once, then re-publish */
 SYM='kiravault.sync.meta',SYC='kiravault.sync.cfg',SYB='kiravault.web.before-sync',FBV='10.14.1';
let syM=(()=>{try{return JSON.parse(localStorage.getItem(SYM))||{}}catch{return{}}})(),syFb=null,syApp=false,syT=null,syBusy=false,syMsg='',syEm='',syTry=0;
const syCfg=()=>{if(KV_FB.apiKey&&KV_FB.projectId)return KV_FB;try{const c=JSON.parse(localStorage.getItem(SYC));return c&&c.apiKey&&c.projectId?c:null}catch{return null}},
 syMeta=()=>{try{localStorage.setItem(SYM,JSON.stringify(syM))}catch{}},
 syOn=()=>!!(syM.uid&&syCfg()),
 syDev=()=>{const u=navigator.userAgent||'';return/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iPhone/iPad':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'Browser'},
 syHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h+':'+s.length},
 syQ=()=>{if(!syOn())return;clearTimeout(syT);syT=setTimeout(()=>syRun(),4000)},
 syEdit=()=>!!(document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')),
 syUi=()=>{const o=$('#sgm');if(o)o.textContent=syMsg;if(tab=='more'&&stg=='sync')render()},
 syNote=()=>{const o=$('#sgm');if(o)o.textContent=syMsg;else render()},
 syErr=e=>{const c=(e&&e.code)||'',M={'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'Wrong email or password.','auth/email-already-in-use':'That email already has an account. Tap Sign in instead.','auth/weak-password':'Use a password of at least 6 characters.','auth/invalid-email':'That email address does not look right.','auth/network-request-failed':'No connection. Try again when you are online.','unavailable':'No connection. KiraVault will try again later.','auth/too-many-requests':'Too many tries. Wait a few minutes and try again.','auth/operation-not-allowed':'Email/password sign-in is not switched on in Firebase yet.','permission-denied':'Firestore is refusing access. Check the security rules in the Firebase console.','not-found':'The Firestore database has not been created in Firebase yet.','kv/big':'Your data is too big to sync ('+(e&&e.kb)+' KB). Export a backup and ask the developer.'};return M[c]||'Sync problem: '+((e&&e.message)||c||String(e))};
Storage.prototype.setItem=(o=>function(k,v){o.call(this,k,v);if(this===localStorage&&k===K&&!syApp&&syM.acct){const h=syHash(String(v));if(h===syM.h)return;syM.dirty=1;syM.lt=Date.now();syMeta();syQ()}})(Storage.prototype.setItem);
/* in-app confirm (the browser's confirm() is blocked in some views): resolves true (first choice), false (second choice) or null (Cancel or closed) */
function kvAsk(title,sub,a,b){return new Promise(res=>{const d=$('#dlg');let done=false;const fin=v=>{if(done)return;done=true;res(v)};
 d.innerHTML=`<div class=shh><div style="min-width:0;flex:1"><b class=shtitle>${E(title)}</b>${sub?`<small style="display:block">${E(sub)}</small>`:''}</div></div><div class=shl><button type=button class=shr id=kva><span class=sht><b>${E(a[0])}</b>${a[1]?`<small>${E(a[1])}</small>`:''}</span><em>›</em></button>${b?`<button type=button class=shr id=kvb><span class=sht><b>${E(b[0])}</b>${b[1]?`<small>${E(b[1])}</small>`:''}</span><em>›</em></button>`:''}</div>${b?'':'<button type=button class=shc id=kvc>Cancel</button>'}`;
 d.querySelector('#kva').onclick=()=>{fin(true);d.close()};const bb=d.querySelector('#kvb');if(bb)bb.onclick=()=>{fin(false);d.close()};const cc=d.querySelector('#kvc');if(cc)cc.onclick=()=>{fin(null);d.close()};
 d.addEventListener('close',()=>fin(null),{once:true});if(!d.open)d.showModal()})}
async function syLoad(){
 if(syFb)return syFb;
 const c=syCfg();if(!c)throw new Error('Cloud sync is not set up yet.');
 const b='https://www.gstatic.com/firebasejs/'+FBV+'/',[A,Au,Fs]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js'),import(b+'firebase-firestore.js')]),
  app=A.getApps().length?A.getApp():A.initializeApp(c);
 return syFb={A,Au,Fs,app,auth:Au.getAuth(app),db:Fs.getFirestore(app)}}
function syApply(cl){
 try{localStorage.setItem(SYB,JSON.stringify(S))}catch{}
 const d=JSON.parse(cl.data);if(!d||!d.acc)throw new Error('The cloud copy is not valid KiraVault data.');
 const s=JSON.stringify(d);
 syApp=true;try{S=d;mig();localStorage.setItem(K,JSON.stringify(S))}finally{syApp=false}
 syM.base=cl.ts;syM.dirty=0;syM.last=Date.now();syM.h=syHash(JSON.stringify(S));syMeta();syBaseSave(JSON.stringify(S));clM=null;render()}
async function syPush(f,ref,force){
 const lt=syM.lt||0,data=JSON.stringify(S),body=await syEnc(data),size=(body.data||body.enc.ct).length;
 if(size>900000)throw{code:'kv/big',kb:Math.round(size/1024)};
 const ts=Date.now();
 await f.Fs.runTransaction(f.db,async t=>{const s=await t.get(ref);if(!force&&s.exists()&&s.data().ts!==(syM.base||0))throw{code:'kv/conflict'};t.set(ref,{...body,ts,dev:syDev()})});
 syM.base=ts;syM.last=ts;syM.h=syHash(data);syBaseSave(data);if((syM.lt||0)===lt)syM.dirty=0;else syQ();syMeta()}
async function syRun(manual){
 if(syBusy||!syOn())return;
 if(!navigator.onLine){if(manual){syMsg='You are offline. KiraVault will sync when you are back online.';syUi()}return}
 syBusy=true;if(manual){syMsg='Syncing…';syUi()}
 let again=false;
 try{
  const f=await syLoad();await f.auth.authStateReady();
  if(!f.auth.currentUser||f.auth.currentUser.uid!==syM.uid){syM.uid=0;syMeta();syMsg='Your session ended. Please sign in again to keep syncing.';syUi();return}
  const ref=f.Fs.doc(f.db,'users',syM.uid),snap=await f.Fs.getDoc(ref);let cl=snap.exists()?snap.data():null;const base=syM.base||0,empty=!hasData();
  /* encrypted cloud copy: unlock with the passphrase key kept on this device */
  if(cl&&cl.enc){const k=syKeyGet();if(!k||k.salt!==cl.enc.salt){syM.lock=cl.enc.salt;syMeta();syMsg='Your cloud copy is encrypted. Enter your passphrase in Settings › Cloud sync to unlock it.';syUi();return}
   try{cl={...cl,data:await syDec(cl.enc,k)}}catch(x){syM.lock=cl.enc.salt;syMeta();syMsg='The passphrase on this device does not open the cloud copy. Enter it again in Settings › Cloud sync.';syUi();return}}
  if(syM.lock){syM.lock=0;syMeta()}
  if(cl&&!cl.enc&&syKeyGet()&&cl.ts===base&&!syM.dirty){syM.dirty=1}
  if(!cl){if(!empty)await syPush(f,ref,1);else{syM.last=Date.now();syMeta()}}
  else if(cl.ts===base){if(syM.dirty)await syPush(f,ref);else{syM.last=Date.now();syMeta()}}
  else if(!syM.dirty&&(base||empty)){if(!manual&&syEdit())return;syApply(cl)}
  else{
   if(!manual&&syEdit())return;
   let mg=null;try{mg=syMerge(JSON.parse(cl.data),cl.ts)}catch(x){mg=null}
   if(mg){const before=JSON.stringify(S);try{localStorage.setItem(SYB,before)}catch{}syApp=true;try{S=mg.S;mig();fix57();localStorage.setItem(K,JSON.stringify(S))}finally{syApp=false}
    syM.base=cl.ts;syMeta();await syPush(f,ref);render();
    showT(`Merged changes from ${cl.dev||'another device'}${mg.n?` · ${mg.n} edited on both, the newer kept`:''}`,()=>{S=JSON.parse(before);mig();syM.dirty=1;syMeta();save()},12000);
    syTry=0;syMsg=manual?'Synced ✓ (merged)':'';syUi();return}
   const when=new Date(cl.ts).toLocaleString();
   const ch=await kvAsk('Which data should KiraVault keep?','The cloud copy ('+when+', from '+(cl.dev||'another device')+') is different from this device.',['Use the cloud copy','Replaces this device. The old copy is kept so you can put it back.'],['Keep this device','Overwrites the cloud copy with this device.']);if(ch===true)syApply(cl);else if(ch===false)await syPush(f,ref,1);else{syMsg='Sync paused until you choose which data to keep.';syUi();return}}
  syTry=0;syMsg=manual?'Synced ✓':'';syUi()
 }catch(e){
  if(e&&e.code=='kv/conflict'&&syTry<2){syTry++;again=true}
  else{syTry=0;syMsg=syErr(e);syUi()}
 }finally{syBusy=false}
 if(again)return syRun(manual)}
async function syAuth(mode,pre){
 pre=pre||'sy';
 const e=(($('#'+pre+'e')||{}).value||'').trim(),p=($('#'+pre+'p')||{}).value||'';syEm=e;
 if(!e||!p){syMsg='Enter your email and password.';return syNote()}
 if(!navigator.onLine){syMsg='You need to be online to sign in.';return syNote()}
 syMsg=mode=='up'?'Creating account…':'Signing in…';syNote();
 try{
  const f=await syLoad(),u=(mode=='up'?await f.Au.createUserWithEmailAndPassword(f.auth,e,p):await f.Au.signInWithEmailAndPassword(f.auth,e,p)).user;
  if(syM.acct!==u.uid){syM.base=0;syM.dirty=0;syM.h=''}
  syM.uid=syM.acct=u.uid;syM.email=u.email;syMeta();syMsg='';syEm='';
  await syRun(1);
  if(pre=='sg'&&syOn()&&syMsg=='Synced ✓')sgDone()
 }catch(x){syMsg=syErr(x);syNote()}}
async function syForgot(pre){
 pre=pre||'sy';
 const e=(($('#'+pre+'e')||{}).value||'').trim();syEm=e;
 if(!e){syMsg='Type your email first, then tap Forgot password.';return syNote()}
 try{const f=await syLoad();await f.Au.sendPasswordResetEmail(f.auth,e);syMsg='If that email has an account, a reset link is on its way.'}catch(x){syMsg=syErr(x)}syNote()}
async function syOut(){
 if(await kvAsk('Sign out of cloud sync?','Your data stays on this device.',['Sign out','Stop syncing on this device.'])!==true)return;
 if(syM.dirty)await syRun(1);
 try{const f=await syLoad();await f.Au.signOut(f.auth)}catch{}
 syM.uid=0;syMeta();syMsg='Signed out.';render()}
function syCfgSave(){
 const t=($('#syc')||{}).value||'',c={};
 t.replace(/["']?(\w+)["']?\s*:\s*["']([^"']+)["']/g,(m,k,v)=>{c[k]=v});
 if(!c.apiKey||!c.projectId){syMsg='Could not find apiKey and projectId in that text. Paste the whole firebaseConfig block.';return render()}
 try{localStorage.setItem(SYC,JSON.stringify(c))}catch{}
 syFb=null;syMsg='Saved. Now create your account or sign in.';render()}
function syUndo(){
 const b=localStorage.getItem(SYB);
 if(!b)return;kvAsk('Put back the old data?','The data this device had before the last cloud update. This also replaces the cloud copy.',['Put it back','']).then(y=>{if(y!==true)return;
 try{S=JSON.parse(b);mig();localStorage.removeItem(SYB);syM.dirty=1;syMeta();clM=null;save()}catch{syMsg='Could not put the old data back.';render()}})}
const syTxt=()=>!syCfg()?'Set up':syOn()?(syBusy?'Syncing…':syM.dirty?'Waiting':'On'):'Off';
function syPg(){
 const c=syCfg(),m=syMsg?`<small style="display:block;margin-top:10px"><b>${E(syMsg)}</b></small>`:'',
  note='<small style="display:block;margin-top:10px">Your data is stored in your own Firebase project on Google servers. You can encrypt it with a passphrase in Settings › Cloud sync. Receipt photos stay on the device they were taken on. KiraVault still works offline and syncs when you are back online.</small>';
 if(!c)return`<div class=card><small><b>One-time setup.</b> In the Firebase console (free Spark plan): create a project, add a Web app, switch on Email/Password under Authentication, create a Firestore database, then paste the Web app's <b>firebaseConfig</b> here.</small><label>firebaseConfig<textarea id=syc rows=6 style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:inherit;margin-top:4px" placeholder="apiKey: &quot;...&quot;, authDomain: &quot;...&quot;, projectId: &quot;...&quot;, appId: &quot;...&quot;"></textarea></label><button class=p onclick="syCfgSave()">Save</button>${m}${note}</div>`;
 if(!syOn())return`<div class=card><small>Sign in with the same account on every device to keep your data in step.</small><label>Email<input id=sye type=email autocomplete=email value="${E(syEm||syM.email||'')}"></label><label>Password<input id=syp type=password autocomplete=current-password></label><div class=row style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><button class=p onclick="syAuth('in')">Sign in</button><button onclick="syAuth('up')">Create account</button><button class=s onclick="syForgot()">Forgot password</button></div>${m}${note}</div>`;
 return`<div class=card><b>${E(syM.email||'')}</b><br><small>${syBusy?'Syncing…':syM.dirty?'Changes waiting to sync':'Up to date'}${syM.last?' · last synced '+E(new Date(syM.last).toLocaleString()):''}</small><div class=row style="justify-content:flex-start;gap:8px;margin-top:10px"><button class=p onclick="syRun(1)">Sync now</button><button onclick="syOut()">Sign out</button></div>${m}${note}</div>`+(localStorage.getItem(SYB)?`<div class=card><small>The last time the cloud copy replaced this device's data, the old copy was kept.</small><div style="margin-top:8px"><button onclick="syUndo()">Put back previous data</button></div></div>`:'')}
function sgOpen(){
 if($('#sgo'))return;
 const d=document.createElement('div');d.id='sgo';
 d.style.cssText='position:fixed;inset:0;z-index:10;background:var(--bg,#F4F6FC);color:var(--text,#161D35);overflow:auto;padding:max(24px,env(safe-area-inset-top)) 18px 24px';
 d.innerHTML=`<div style="max-width:420px;margin:5vh auto 0"><h1>Sign in</h1><small>Use the same account on every device to keep your data in step. New here? Choose Create account.</small><div class=card style="margin-top:14px"><label>Email<input id=sge type=email autocomplete=email value="${E(syEm||syM.email||'')}"></label><label>Password<input id=sgp type=password autocomplete=current-password></label><div class=row style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><button class=p onclick="syAuth('in','sg')">Sign in</button><button onclick="syAuth('up','sg')">Create account</button><button class=s onclick="syForgot('sg')">Forgot password</button></div><small id=sgm style="display:block;margin-top:10px;font-weight:700"></small></div><button class=s onclick="sgClose()">‹ Back</button><small style="display:block;margin-top:14px">Signing in is optional. Your data is stored in your own Firebase project on Google servers. You can encrypt it with a passphrase in Settings › Cloud sync. Receipt photos stay on this device.</small></div>`;
 document.body.appendChild(d)}
const sgClose=()=>{const o=$('#sgo');if(o)o.remove()};
function sgDone(){sgClose();const s=$('#sp');if(s){s.remove();try{sessionStorage.s=1}catch{}try{persist(1)}catch{}}render();try{mvAnim()}catch{}}
const syHide=()=>{try{localStorage.setItem('kiravault.sync.hide','1')}catch{}render()},
 syCard=()=>{
  if(!syCfg())return'';
  const go="tab='more';stg='sync';render()";
  if(syOn())return`<small class=syl onclick="${go}"><i class="asd${syBusy?' busy':syM.dirty?' wait':' on'}"></i>${syBusy?'Syncing…':syM.dirty?'Waiting to sync':'Synced'}${syM.last&&!syBusy&&!syM.dirty?' · '+E(new Date(syM.last).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})):''}</small>`;
  if(localStorage.getItem('kiravault.sync.hide'))return'';
  return`<div class=card style="border-left:5px solid var(--blue);cursor:pointer" onclick="${go}"><b>☁ Sync across devices</b><br><small>Sign in to keep your data on all your devices.</small><div style="margin-top:8px"><button class=s onclick="event.stopPropagation();syHide()">Not now</button></div></div>`};
const syHome=V.home;
V.home=()=>{const x=syHome(),c=syCard();if(!c)return x;const a=x.indexOf('<div class=pg>'),b=a<0?-1:x.indexOf('</small></div></div>',a);return b<0?c+x:x.slice(0,b+20)+c+x.slice(b+20)};
STG.sync=['Cloud sync',()=>syPg()];
addEventListener('online',()=>syRun());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syRun()});
setInterval(()=>{if(!document.hidden)syRun()},90000);
if(syOn())setTimeout(()=>syRun(),1500);
(()=>{const l=$('#sgl');if(l&&(lkS||syOn()||!syCfg()))l.remove()})();

/* ===== 2.4: end-to-end encryption of the cloud copy =====
   Your passphrase turns into a key on this device (PBKDF2-SHA256, 310,000 rounds, random salt), and the data is
   encrypted with AES-GCM 256 before upload. Google only stores scrambled text. The passphrase never leaves the device;
   the key is kept on this device so you are not asked every time. Forgetting the passphrase only loses the cloud copy. */
const SYK='kiravault.sync.key',sy64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),syUn64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function syKeyGet(){try{return JSON.parse(localStorage.getItem(SYK))}catch{return null}}
async function syDerive(pass,salt){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:syUn64(salt),iterations:310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},true,['encrypt','decrypt']);return sy64(await crypto.subtle.exportKey('raw',k))}
const syImp=k=>crypto.subtle.importKey('raw',syUn64(k.k),'AES-GCM',false,['encrypt','decrypt']);
async function syEnc(data){const k=syKeyGet();if(!k)return{data,enc:null};
 /* compress first when the browser can, so encrypted backups stay small */
 let bytes=new TextEncoder().encode(data),z=0;if(window.CompressionStream){bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());z=1}
 const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await syImp(k),bytes);
 return{data:'',enc:{v:1,salt:k.salt,iv:sy64(iv),ct:sy64(ct),z}}}
async function syDec(e,k){let b=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:syUn64(e.iv)},await syImp(k),syUn64(e.ct)));
 if(e.z)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return new TextDecoder().decode(b)}
/* turn on (new salt) or unlock (salt from the cloud copy) */
async function syEncSet(){const p=($('#sxp')||{}).value||'',p2=($('#sxp2')||{}).value,unlock=!!syM.lock;
 if(p.length<8){syMsg='Use a passphrase of at least 8 characters.';return syNote()}
 if(!unlock&&p!==p2){syMsg='The two passphrases do not match.';return syNote()}
 syMsg=unlock?'Unlocking…':'Encrypting…';syNote();
 try{const salt=unlock?syM.lock:sy64(crypto.getRandomValues(new Uint8Array(16))),k=await syDerive(p,salt);localStorage.setItem(SYK,JSON.stringify({salt,k}));
  if(unlock){syM.lock=0;syMeta();syMsg='';await syRun(1);if(syM.lock){localStorage.removeItem(SYK);syMsg='That passphrase does not open your cloud copy.';return render()}syMsg='Unlocked ✓';render();return}
  syM.dirty=1;syMeta();syMsg='';await syRun(1);syMsg=/^Synced/.test(syMsg)||!syMsg?'Your cloud copy is now encrypted ✓':syMsg;render()}catch(x){syMsg='Could not set the passphrase: '+(x&&x.message||x);render()}}
async function syEncOff(){if(await kvAsk('Stop encrypting the cloud copy?','Your next sync uploads readable data again. Other devices will not need the passphrase.',['Stop encrypting',''])!==true)return;
 localStorage.removeItem(SYK);syM.dirty=1;syMeta();await syRun(1);render()}
function syEncCard(){if(!syOn())return'';const k=syKeyGet();
 if(syM.lock)return`<div class="card sxc lock"><b>${ic('check')} Unlock your cloud copy</b><small>Your data in the cloud is encrypted. Enter the passphrase you chose on your other device.</small><label>Passphrase<input id=sxp type=password autocomplete=current-password></label><button class=p onclick="syEncSet()">Unlock</button></div>`;
 if(k)return`<div class="card sxc on"><b>🔒 End-to-end encrypted</b><small>Your cloud copy is encrypted on this device with your passphrase before it is uploaded. Nobody else, not even Google, can read it. Use the same passphrase on your other devices.</small><button class=s onclick="syEncOff()">Stop encrypting</button></div>`;
 return`<div class="card sxc"><b>Encrypt your cloud copy</b><small>Right now your synced data is stored readable on Google's servers. Choose a passphrase to encrypt it on this phone before upload. If you forget it, the cloud copy cannot be recovered (the data on your devices is not affected).</small><label>Passphrase<input id=sxp type=password autocomplete=new-password minlength=8></label><label>Type it again<input id=sxp2 type=password autocomplete=new-password></label><button class=p onclick="syEncSet()">Encrypt</button></div>`}
{const pg0=syPg;syPg=function(){const h=pg0();return syOn()?h+syEncCard():h}}

/* ===== 2.4: merge changes made on two devices =====
   The state at the last successful sync is kept on this device (the "base"). When both this device and the cloud copy
   changed since then, each record (transaction, bill, project, goal…) is compared with the base:
   changed only here → keep this device's; changed only in the cloud → take the cloud's; changed on both → keep the newer side;
   deleted on one side and untouched on the other → deleted; added on either side → kept (clashing new ids are renumbered).
   Settings merge key by key the same way. Balances are recalculated from the merged transactions. */
const SYBASE='kiravault.sync.base';
function syBaseSave(s){try{localStorage.setItem(SYBASE,s)}catch{}}
function syMerge(C,cts){const B0=(()=>{try{return JSON.parse(localStorage.getItem(SYBASE))}catch{return null}})(),hasB=!!B0,B=B0||{},L=JSON.parse(JSON.stringify(S)),newer=(cts||0)>(syM.lt||0)?'c':'l';
 const J=x=>JSON.stringify(x),out={...L},stats={n:0};let next=Math.max(L.n||0,C.n||0,B.n||0)+1;
 const remap={};/* local new ids that clash with cloud new ids */
 const merge=(key)=>{const b=new Map((B[key]||[]).map(x=>[x.id,x])),l=new Map((L[key]||[]).map(x=>[x.id,x])),c=new Map((C[key]||[]).map(x=>[x.id,x])),o=[],seen=new Set();
  for(const [id,lx] of l){const cx=c.get(id),bx=b.get(id);
   if(!bx&&cx&&J(cx)!==J(lx)&&(hasB||(key=='tx'?(lx.amt!==cx.amt||lx.date!==cx.date||lx.type!==cx.type):(lx.title||lx.name)!==(cx.title||cx.name)))){const nid=next++;(remap[key]=remap[key]||{})[id]=nid;o.push({...lx,id:nid});o.push(cx);seen.add(id);continue}/* both added the same id */
   if(!cx){if(bx&&J(bx)===J(lx))continue;o.push(lx);seen.add(id);continue}/* no base yet: same id = same record *//* cloud deleted it: drop unless changed here */
   seen.add(id);const lc=bx?J(lx)!==J(bx):true,cc=bx?J(cx)!==J(bx):true;
   if(lc&&cc&&J(lx)!==J(cx)){stats.n++;o.push(syJoin(key,newer=='c'?cx:lx,newer=='c'?lx:cx))}else o.push(lc?lx:cx)}
  for(const [id,cx] of c){if(seen.has(id))continue;const bx=b.get(id);if(bx&&!l.has(id)&&J(bx)===J(cx))continue;/* deleted here, untouched in cloud */o.push(cx)}
  return o};
 ['tx','cm','pr','gl','gd','ri','ex','adj'].forEach(k=>{if(L[k]||C[k])out[k]=merge(k)});
 /* references from renumbered local items */
 const R=(k,v)=>remap[k]&&remap[k][v]!=null?remap[k][v]:v;
 if(Object.keys(remap).length){(out.tx||[]).forEach(t=>{if(t.fo!=null)t.fo=R('tx',t.fo);if(t.cid!=null)t.cid=R('cm',t.cid);if(t.gid!=null)t.gid=R('gl',t.gid);if(t.pid!=null)t.pid=R('pr',t.pid);if(t.gd!=null)t.gd=R('gd',t.gd)})}
 /* accounts: by id, opening balance merged three ways */
 const ba=new Map((B.acc||[]).map(a=>[a.id,a]));const am=new Map();(C.acc||[]).forEach(a=>am.set(a.id,{...a}));(L.acc||[]).forEach(a=>{const c=am.get(a.id),b=ba.get(a.id);if(!c){if(!b)am.set(a.id,{...a});return}if(b&&a.ob!==b.ob)c.ob=a.ob});out.acc=[...am.values()];
 /* settings: key by key */
 const bs=B.set||{},ls=L.set||{},cs=C.set||{},set={...cs};Object.keys(ls).forEach(k=>{if(J(ls[k])!==J(bs[k]))set[k]=ls[k]});out.set=set;
 /* other top-level values: take the side that changed */
 Object.keys(C).forEach(k=>{if(['tx','cm','pr','gl','gd','ri','ex','adj','acc','set','n'].includes(k))return;if(J(L[k])===J(B[k]))out[k]=C[k]});
 out.n=next;syRepair(out);return{S:out,n:stats.n}}

/* ===== 2.4.2: combine an item changed on both devices, and repair records from transactions =====
   Payments, tasks and pending savings are combined by id; money already paid or saved never goes down. */
function syJoin(key,a,b){const o=JSON.parse(JSON.stringify(a)),U=(x,y)=>{const m=new Map((x||[]).map(i=>[i.id,i]));(y||[]).forEach(i=>{if(!m.has(i.id))m.set(i.id,i);else if(i.d&&!m.get(i.id).d)m.set(i.id,i)});return[...m.values()]};
 if(key=='pr'){o.pay=U(a.pay,b.pay);o.tk=U(a.tk,b.tk);o.pg=Math.max(a.pg||0,b.pg||0);if(DONE.includes(b.st)&&!DONE.includes(a.st)){o.st=b.st;if(b.cd)o.cd=b.cd}}
 if(key=='gl'){o.saved=Math.max(a.saved||0,b.saved||0);o.pd=U(a.pd,b.pd)}
 if(key=='cm'){o.paid=Math.max(a.paid||0,b.paid||0);if(a.st=='paid'||b.st=='paid')o.st='paid'}
 return o}
/* transactions are the record of what happened: make projects, goals and bills agree with them (only ever adds) */
function syRepair(D){let n=0;const T=D.tx||[];
 T.forEach(t=>{if(t.type=='income'&&t.pid!=null&&t.pp!=null){const p=(D.pr||[]).find(x=>x.id==t.pid);if(p&&!(p.pay||[]).some(x=>x.id==t.pp)){(p.pay=p.pay||[]).push({id:t.pp,amt:t.amt,date:t.date});p.pay.sort((x,y)=>x.date<y.date?-1:1);n++}}});
 (D.gl||[]).forEach(g=>{const s=T.filter(t=>t.gid==g.id&&t.type=='saving').reduce((a,t)=>a+t.amt,0);if(s>(g.saved||0)+.5){g.saved=s;n++}});
 (D.cm||[]).forEach(c=>{const s=T.filter(t=>t.cid==c.id&&(t.type=='expense'||t.type=='saving')).reduce((a,t)=>a+t.amt,0);if(s>(c.paid||0)+.5){c.paid=s;n++}if(c.st!='paid'&&c.amt>0&&(c.paid||0)>=c.amt-.5){c.st='paid';n++}});
 return n}
