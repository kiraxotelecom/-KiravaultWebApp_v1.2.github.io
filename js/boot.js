/* KiraVault · js/boot.js
   startup: lock check, first render, service worker, alerts timer. Runs after every other file.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
if(lkS&&sessionStorage.s)lockNow();
if(sessionStorage.s)sp.remove();
render();
if(sessionStorage.s&&!lkS)obMaybe();
persist(1);
matchMedia('(prefers-color-scheme:dark)').onchange=theme;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
setInterval(()=>{if(!document.body.classList.contains('locked')&&ntScan())ntBadge()},6e4);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ntScan())ntBadge()});
render();
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.nt)ntDeep(e.data.nt)});
{const hm=/#nt=(.+)$/.exec(location.hash);if(hm){try{history.replaceState(null,'',location.pathname)}catch(e){}ntDeep(decodeURIComponent(hm[1]))}}
