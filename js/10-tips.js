/* KiraVault · js/10-tips.js
   Short labels with a "?" that opens the longer explanation.
   tip(text) makes a "?" button. TIPS below shortens long built-in explanations wherever they appear:
   each row is [how the long text starts, the short label shown instead]. The long text moves into the "?".
   Edit the wording here; nothing else needs to change.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
function tip(t){return`<button type=button class=qi aria-label="More info" data-tip="${E(t)}" onclick="qiOpen(this,event)">?</button>`}
let qiEl=null;
function qiClose(){if(qiEl){qiEl.b.classList.remove('on');qiEl.p.remove();qiEl=null}}
function qiOpen(b,e){if(e){e.stopPropagation();e.preventDefault()}const same=qiEl&&qiEl.b===b;qiClose();if(same)return;
 const p=document.createElement('div');p.className='qpop';p.setAttribute('role','tooltip');p.textContent=b.dataset.tip;(b.closest('dialog')||document.body).append(p);
 const r=b.getBoundingClientRect(),w=Math.min(280,innerWidth-24),x=Math.max(12,Math.min(r.left+r.width/2-w/2,innerWidth-w-12));p.style.width=w+'px';p.style.left=x+'px';
 let y=r.bottom+8;const ph=p.offsetHeight;if(y+ph>innerHeight-12){y=r.top-ph-8;p.style.setProperty('--ax','-99px')}else p.style.setProperty('--ax',(r.left+r.width/2-x-6)+'px');p.style.top=y+'px';
 b.classList.add('on');qiEl={b,p}}
document.addEventListener('click',e=>{if(qiEl&&!e.target.closest('.qpop'))qiClose()},true);
addEventListener('scroll',qiClose,true);

const TIPS=[
 ['Install it to open like an app','Works offline, data stays here.'],
 ['Planned income minus bills, debts and savings','After bills, debts and savings.'],
 ['Rent, Bills and Internet are already counted','About these numbers'],
 [/^Safe to spend \((.+?)\) spread over the days left\. (.+)$/,m=>m[2]],
 ['Everything is saved on this device','Saved on this device only.'],
 ['If you do a certain kind of work','Optional: the kinds of work you do.'],
 ['KiraVault remembers the category you pick','Categories it has learned.'],
 ['When you pick a category after a quick add','Categories it has learned.'],
 ['If your rate drifts more than 2%','Alerts when the rate drifts 2%.'],
 ['You get an alert when the rate changes','Alerts when the rate changes.'],
 ['Your data is always saved in UGX','Data is always saved in UGX.'],
 ['Amounts show in USD, but you type and paste in UGX','You type in UGX.'],
 ['You type in USD. Write UGX next to a number','You type in USD.'],
 ['Move cards up or down','Reorder or hide cards.'],
 ['Ask for a PIN when KiraVault opens','Ask for a PIN when the app opens.'],
 ['This is a screen lock. It does not encrypt','Screen lock only, not encryption.'],
 ['Restore accepts backups','Restore from a backup file.'],
 ['Not protected yet. The browser may clear','Not protected yet.'],
 ['This browser has marked KiraVault data as persistent','Protected from automatic clearing.'],
 ["You'll also be reminded sooner once you log",'Also after 25 new transactions.'],
 ['Reminders are off. Remember to back up yourself','Reminders are off.'],
 ['Pick a file once, for example in Google Drive','Keep a backup file up to date.'],
 ['Open your data in Excel or Google Sheets','Export to Excel or your calendar.'],
 ['KiraVault has no server, so phone notifications','How phone alerts work'],
 ['Adds answers from Claude in Insights','Answers from Claude in the Assistant.'],
 ['Turn it on to ask free-form questions','Ask anything about your money.'],
 ['Your key is kept only in this browser','Stored in this browser only.'],
 ['Used for expenses, budgets and charts','For expenses, budgets and charts.'],
 ['Where your money comes from. Used for income','Where your money comes from.'],
 ['Shown on invoices, quotes, receipts and statements','Used on all your documents.'],
 ['White header with a colour strip','Best with a logo.'],
 ['Coloured header band with your name in white','Coloured header band.'],
 ['Builds a sample with made-up figures','Check the look with sample figures.'],
 ['Two choices, then KiraVault splits your money','Nothing changes until you apply.'],
 ['Not budgeted is money left after everyday spending','What is "Not budgeted"?'],
 ['Based on what you usually spend in each category','Based on your usual spending.'],
 ['Salary and other money that comes every month','The safest choice.'],
 ['Saved-up purchases are kept out of your weekly','Why we ask'],
 ['Pasted mobile money messages are always read in UGX','Pasted SMS are read in UGX.'],
 ['In your browser menu, choose Install app','How to install'],
 ['Last 7 days of spending · dashed line','Last 7 days'],
 ['This month so far · change vs the same days','This month so far'],
 [/^(Spending is \d+% of income) · tap the chart for exact figures$/,m=>m[1]],
 ['Fee as % of the payment (all your history)','Fee as % of payment'],
 ['Set what you hold in each account right now','Your current balances'],
 ['Show a bell with bills, deadlines and expected income','Bell with your alerts'],
 [/^Also send alerts as notifications\. (.+)$/,m=>m[1]],
 ['When a category reaches 80% and 100% of its budget','At 80% and 100%'],
 ['When a backup is due','When a backup is due'],
 ['Invoices dark, quotes blue, receipts green','Default colours'],
 ['All documents use this colour','One colour for all'],
 [/^Example: (\S+)\. Receipts reuse the invoice number\.$/,m=>'Next: '+m[1]],
 ['Type it like a text, e.g.','Type it, or paste an SMS.'],
 ['Builds category budgets from money you can count on','Nothing changes until you apply.'],
 ['Based on a Kampala budget guide','About this split'],
 [/^(Saving UGX \S+ a month) adds up to.+$/,m=>m[1]],
 [/^Debt repayments of (UGX [\d,]+) a month count against the cap.+$/,m=>'Debts: '+m[1]+' a month'],
 ['You get a reminder before this date','Reminder before it is due.'],
 [/^.+ · limit for each category · total (UGX \S+)\. Only .+ changes\.$/,m=>'Total '+m[1]],
 ['Based on what you really spent. One-off spending','Based on what you really spent.'],
 ['Applying updates these categories for this month only','Only this month changes.'],
 ['Everything lives on this device only. Last backup',null],
 [/^(💡 Small payments cost you [\d.]+% in fees against [\d.]+% for big ones)\. .+$/,m=>m[1]],
 [/^💡 (On .+?) you withdrew cash (\d+) times \(.+?\) and paid (UGX \S+) in fees\. .+$/,m=>`💡 ${m[2]} cash withdrawals ${m[1].replace(/^On/,'on')} cost ${m[3]}`],
 [/^(💡 Cash withdrawals cost you [\d.]+%) this month .+$/,m=>m[1]],
];
/* replace long explanations (outside the About page) with the short label + "?" */
function tipify(root){root.querySelectorAll('small:not([data-tp])').forEach(el=>{if(el.closest('.qpop'))return;const t=el.innerText.replace(/\s+/g,' ').trim();if(t.length<25)return;
 for(const [k,v] of TIPS){let m=null;if(typeof k=='string'?t.startsWith(k):(m=t.match(k))){if(v===null){el.dataset.tp=1;return}const sh_=typeof v=='function'?v(m):v,full=typeof k=='string'?t:t;el.dataset.tp=1;el.innerHTML=E(sh_)+tip(full);return}}})}
let tipQ=0;new MutationObserver(()=>{if(tipQ)return;tipQ=1;requestAnimationFrame(()=>{tipQ=0;tipify(document.body)})}).observe(document.body,{childList:true,subtree:true});
