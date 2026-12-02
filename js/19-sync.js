/* KiraVault · js/19-sync.js
   Cloud sync and accounts (from v2.1.8): Firebase Auth (email + password) and Firestore, free Spark plan.
   Your data is kept in one document per user (users/<uid>). Changes upload 4 s after a save; other devices pull every 90 s,
   when the app comes back to the front, and when you pull down to sync. Conflicts ask which copy to keep.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
const APP_VER='2.3.2'; /* bump on every release, together with the cache name in sw.js */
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
 syM.base=cl.ts;syM.dirty=0;syM.last=Date.now();syM.h=syHash(JSON.stringify(S));syMeta();clM=null;render()}
async function syPush(f,ref,force){
 const lt=syM.lt||0,data=JSON.stringify(S);
 if(data.length>900000)throw{code:'kv/big',kb:Math.round(data.length/1024)};
 const ts=Date.now();
 await f.Fs.runTransaction(f.db,async t=>{const s=await t.get(ref);if(!force&&s.exists()&&s.data().ts!==(syM.base||0))throw{code:'kv/conflict'};t.set(ref,{data,ts,dev:syDev()})});
 syM.base=ts;syM.last=ts;syM.h=syHash(data);if((syM.lt||0)===lt)syM.dirty=0;else syQ();syMeta()}
async function syRun(manual){
 if(syBusy||!syOn())return;
 if(!navigator.onLine){if(manual){syMsg='You are offline. KiraVault will sync when you are back online.';syUi()}return}
 syBusy=true;if(manual){syMsg='Syncing…';syUi()}
 let again=false;
 try{
  const f=await syLoad();await f.auth.authStateReady();
  if(!f.auth.currentUser||f.auth.currentUser.uid!==syM.uid){syM.uid=0;syMeta();syMsg='Your session ended. Please sign in again to keep syncing.';syUi();return}
  const ref=f.Fs.doc(f.db,'users',syM.uid),snap=await f.Fs.getDoc(ref),cl=snap.exists()?snap.data():null,base=syM.base||0,empty=!hasData();
  if(!cl){if(!empty)await syPush(f,ref,1);else{syM.last=Date.now();syMeta()}}
  else if(cl.ts===base){if(syM.dirty)await syPush(f,ref);else{syM.last=Date.now();syMeta()}}
  else if(!syM.dirty&&(base||empty)){if(!manual&&syEdit())return;syApply(cl)}
  else{
   if(!manual&&syEdit())return;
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
  note='<small style="display:block;margin-top:10px">Your data is stored in your own Firebase project on Google servers (not end-to-end encrypted). Receipt photos stay on the device they were taken on. KiraVault still works offline and syncs when you are back online.</small>';
 if(!c)return`<div class=card><small><b>One-time setup.</b> In the Firebase console (free Spark plan): create a project, add a Web app, switch on Email/Password under Authentication, create a Firestore database, then paste the Web app's <b>firebaseConfig</b> here.</small><label>firebaseConfig<textarea id=syc rows=6 style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:inherit;margin-top:4px" placeholder="apiKey: &quot;...&quot;, authDomain: &quot;...&quot;, projectId: &quot;...&quot;, appId: &quot;...&quot;"></textarea></label><button class=p onclick="syCfgSave()">Save</button>${m}${note}</div>`;
 if(!syOn())return`<div class=card><small>Sign in with the same account on every device to keep your data in step.</small><label>Email<input id=sye type=email autocomplete=email value="${E(syEm||syM.email||'')}"></label><label>Password<input id=syp type=password autocomplete=current-password></label><div class=row style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><button class=p onclick="syAuth('in')">Sign in</button><button onclick="syAuth('up')">Create account</button><button class=s onclick="syForgot()">Forgot password</button></div>${m}${note}</div>`;
 return`<div class=card><b>${E(syM.email||'')}</b><br><small>${syBusy?'Syncing…':syM.dirty?'Changes waiting to sync':'Up to date'}${syM.last?' · last synced '+E(new Date(syM.last).toLocaleString()):''}</small><div class=row style="justify-content:flex-start;gap:8px;margin-top:10px"><button class=p onclick="syRun(1)">Sync now</button><button onclick="syOut()">Sign out</button></div>${m}${note}</div>`+(localStorage.getItem(SYB)?`<div class=card><small>The last time the cloud copy replaced this device's data, the old copy was kept.</small><div style="margin-top:8px"><button onclick="syUndo()">Put back previous data</button></div></div>`:'')}
function sgOpen(){
 if($('#sgo'))return;
 const d=document.createElement('div');d.id='sgo';
 d.style.cssText='position:fixed;inset:0;z-index:10;background:var(--bg,#F4F6FC);color:var(--text,#161D35);overflow:auto;padding:max(24px,env(safe-area-inset-top)) 18px 24px';
 d.innerHTML=`<div style="max-width:420px;margin:5vh auto 0"><h1>Sign in</h1><small>Use the same account on every device to keep your data in step. New here? Choose Create account.</small><div class=card style="margin-top:14px"><label>Email<input id=sge type=email autocomplete=email value="${E(syEm||syM.email||'')}"></label><label>Password<input id=sgp type=password autocomplete=current-password></label><div class=row style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><button class=p onclick="syAuth('in','sg')">Sign in</button><button onclick="syAuth('up','sg')">Create account</button><button class=s onclick="syForgot('sg')">Forgot password</button></div><small id=sgm style="display:block;margin-top:10px;font-weight:700"></small></div><button class=s onclick="sgClose()">‹ Back</button><small style="display:block;margin-top:14px">Signing in is optional. Your data is stored in your own Firebase project on Google servers (not end-to-end encrypted). Receipt photos stay on this device.</small></div>`;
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
