/* KiraVault · js/18-aris-explain.js
   Aris explains things, offline: the app's own charts and labels, plus common money, economics,
   business and ecommerce terms. Ask "what is…", "what does … mean", "explain …", "define …".
   GLOSS rows: [group, [names it answers to], explanation]. App rows may add a live line from your data (fn).
   Edit the wording here; nothing else needs to change.
   Loaded in order by index.html; all files share one global scope. Do not reorder. */
const GA='app',GC='chart',GM='money',GB='business',GE='ecommerce';
function gLive(f){try{return f()||''}catch(e){return''}}
const GLOSS=[
 /* ---------- the app's own labels ---------- */
 [GA,['safe to spend','safe-to-spend','safe spend'],'Safe to spend is the money you can use freely this month. It starts with what you have and the income you expect, then takes away bills still to pay, debt payments and what you plan to save. Tap the Safe to spend tile on Home to see each step.',()=>{const s=sm();return s.safe>0?`Yours right now: UGX ${sh(s.safe)}.`:''}],
 [GA,['daily allowance','allowance','per day','spend per day','today you can spend'],'Daily allowance is your safe-to-spend split over the days left in the month. Spend about this much a day and you finish the month without running short. If you spend less today, tomorrow’s allowance goes up a little.',()=>{const s=sm(),t=td(),[y,m]=t.split('-').map(Number),dl=dim(y,m-1)-+t.slice(8)+1;return s.safe>0?`Today: about UGX ${sh(s.safe/dl)} for each of the ${dl} days left.`:''}],
 [GA,['not budgeted','unbudgeted'],'Not budgeted is money left after your category budgets are filled. It has no job yet, so you can save it, use it for a goal or keep it as a cushion.'],
 [GA,['fixed bills','locked costs','fixed costs','fixed cost','fixed vs flexible','fixed versus flexible','flexible spending','flexible'],'Fixed bills (locked costs) are things that cost about the same every month, like rent, internet and subscriptions. Flexible spending is what changes with your choices: food, transport, shopping. The Fixed vs flexible card shows how much of your spending you can actually cut.'],
 [GA,['everyday spending','everyday'],'Everyday spending is normal day-to-day buying, like food, transport and airtime. It is the part of your spending that is easiest to adjust.'],
 [GA,['one-offs','one-off','one off','one offs'],'One-offs are big or unusual purchases that do not happen every month, like equipment or a trip. They are shown apart so they do not make a normal month look bad.'],
 [GA,['kept','money kept'],'Kept is income you did not spend or save this month. It stays in your accounts and adds to your balance.'],
 [GA,['cash trail','pipeline','freelance pipeline'],'Cash Trail follows each freelance job from idea to money in your pocket: Lead (talking about it), Booked (agreed), Working (in progress), Delivered (done, waiting for payment) and Paid. It shows how much money is on its way and where it is stuck.'],
 [GA,['waiting for payment','awaiting payment','receivable','receivables','accounts receivable','who owes me'],'Waiting for payment (accounts receivable) is money clients owe you for work you have delivered. KiraVault marks it late once the payment date passes, so you know whom to remind.'],
 [GA,['overdue','late bill','late'],'Overdue means a bill or payment date has passed and it is still not paid. Overdue bills show in red on Home and in the bell.'],
 [GA,['completed goals','completed goal','savings goal','goal'],'A savings goal is money you put aside for something specific, like a laptop. When you buy it, the goal moves to Completed goals and the purchase counts as savings used, not as normal spending.'],
 [GA,['smart budget'],'Smart budget builds category budgets for you from money you can count on, like salary. You answer two questions, see the proposed split, and nothing changes until you apply it.'],
 [GA,['budget limit','80%','over budget'],'Each category budget is a monthly limit. KiraVault warns you at 80% and again at 100%, so you can slow down before you overspend.'],
 [GA,['data check'],'Data check looks for things that make your numbers wrong: duplicates, possible missed income, odd balances and transactions without a category. Each item explains what it found and how to fix it.'],
 [GA,['opening balance','opening balances'],'Opening balance is what an account held when you started using KiraVault. Every transaction after that is added or taken away from it to get today’s balance.'],
 [GA,['transfer','transfers'],'A transfer moves money between your own accounts, like bank to mobile money. It is not income or spending, so it does not change your totals. Only its fee counts as spending.'],
 [GA,['recurring bills','recurring bill','recurring','subscription','subscriptions'],'Recurring bills repeat on a schedule, like rent every month. KiraVault adds the next one automatically and reminds you before it is due, so it is counted before you spend.'],
 [GA,['backup','back up'],'A backup is a file copy of all your KiraVault data. Your data lives only on this device, so a backup is the only way to get it back if the phone is lost or the browser is cleared.'],
 [GA,['weekly recap','weekly review','your week'],'The weekly recap compares your last 7 days with your usual week: how much you spent, where most of it went, and one thing to fix next week.'],
 [GA,['statement','client statement','monthly statement'],'A statement lists everything for one client over a period: the work, what was invoiced, what was paid and what is still owed. Send it when a client has several jobs open.'],
 [GA,['invoice','invoices'],'An invoice is a bill you send a client after or during the work. It says what you did, how much they owe, when to pay and how (your payment details).'],
 [GA,['quote','quotation','estimate'],'A quote (quotation) tells a client what a job will cost before you start. Once they agree, it can become a booked job and later an invoice.'],
 [GA,['receipt','receipts'],'A receipt proves a client has paid. KiraVault makes one from a paid invoice, using the same number.'],
 [GA,['effective rate','hourly rate','rate per hour','work hours'],'Your effective rate is what a job really paid per hour: the money received divided by the hours you logged. A big job can still pay badly per hour if it took long.'],
 [GA,['best paying','best client','top client','client earnings'],'Best paying shows which client has paid you the most in total, and how much each client is worth to you over all time.'],
 [GA,['spending pace','your pace','pace'],'Spending pace compares how fast you are spending with how far you are into the month. If half the month is gone but you have used 70% of your money, you are ahead of pace and should slow down.'],
 [GA,['fee','fees','charges','transaction fee','withdrawal fee'],'Fees (charges) are what banks and mobile money take for sending, withdrawing or paying. KiraVault adds them up and shows them as a % of the payment, because many small payments usually cost more in fees than one big one.'],
 [GA,['exchange rate','rate','forex','usd mode'],'The exchange rate is how many shillings one US dollar costs. KiraVault saves everything in UGX and only shows USD using the latest rate, so changing the currency never changes your records.',()=>typeof xr=='function'&&xr()>1?`Rate used now: 1 USD = UGX ${F(xr())}.`:''],
 /* ---------- charts ---------- */
 [GC,['money flow','flow chart','sankey','where the money went','money flow chart'],'The money flow chart shows your income on the left splitting into where it went on the right: fixed bills, everyday spending, one-offs, fees, saved and kept. The thicker the band, the bigger the amount.'],
 [GC,['monthly chart','trend chart','trends','monthly trend','income vs spending'],'The monthly chart shows income and spending side by side for each month. Months where spending is taller than income are months you used savings or went short.'],
 [GC,['top places','places','where i spend'],'Top places groups your spending by shop, person or place (from the transaction names), so you can see who gets most of your money, not just which category.'],
 [GC,['income by source','income sources','where my money comes from'],'Income by source shows where your money comes from, like salary, freelance clients or allowances, and how much each one gave over time. Relying on one source is riskier than several.'],
 [GC,['unusual days','unusual day','spike'],'Unusual days are days you spent much more than your normal day. They help you spot one-off splurges or mistakes.'],
 [GC,['savings rate','saving rate'],'Savings rate is the share of your income you kept or saved in a month: (income − spending) ÷ income. 20% means you kept 20 of every 100 shillings you earned. 10–20% is a healthy target.'],
 [GC,['heatmap','heat map','calendar heatmap'],'The heatmap colours each day by how much you spent: darker means more. It shows patterns, like spending more at weekends or right after payday.'],
 [GC,['spending mix','stacked','stacked bar','category mix'],'The spending mix shows each month as one bar split by category, so you can see if a category is growing as a share of your spending.'],
 [GC,['compare months','month comparison'],'Compare months puts two months side by side, category by category, and shows what went up and what went down, with the biggest changes first.'],
 [GC,['calendar'],'The calendar shows each day with what you spent (or earned). Tap a day to see its transactions.'],
 [GC,['daily balance','balance chart'],'Daily balance shows how much you had at the end of each day. A line going down steadily means money is leaving faster than it comes in.'],
 /* ---------- money and economics ---------- */
 [GM,['budget','budgeting'],'A budget is a plan for your money: how much you expect to earn and how much you allow for each kind of spending, decided before you spend it.'],
 [GM,['income','revenue'],'Income is money coming in: salary, payments from clients, gifts, refunds. For a business it is called revenue.'],
 [GM,['expense','expenses','expenditure'],'An expense is money going out to pay for something.'],
 [GM,['cash flow','cashflow'],'Cash flow is the movement of money in and out over a period. Positive cash flow means more came in than went out.'],
 [GM,['net income','net pay','take home','take-home'],'Net income is what is left after costs (or for pay, after tax and deductions). It is the money you actually get to use.'],
 [GM,['gross income','gross pay','gross'],'Gross is the full amount before anything is taken off: tax, fees or costs. Net is what remains after.'],
 [GM,['savings','saving'],'Savings is money you set aside instead of spending, for emergencies or future goals.'],
 [GM,['emergency fund','rainy day fund','cushion'],'An emergency fund is savings kept only for surprises, like illness or losing income. A common target is 3 to 6 months of your basic costs.'],
 [GM,['sinking fund'],'A sinking fund is money you save bit by bit for a cost you know is coming, like school fees or a new laptop, so it does not hit you all at once.'],
 [GM,['inflation'],'Inflation is when prices rise over time, so the same money buys less. If inflation is 5%, something that cost UGX 100,000 costs about UGX 105,000 a year later.'],
 [GM,['interest','interest rate'],'Interest is the price of borrowing money. When you borrow you pay it; when you save or lend you earn it. It is usually shown as a % per year.'],
 [GM,['compound interest','compounding'],'Compound interest is interest earned on your interest. Over years it makes savings grow faster: 100,000 at 10% a year becomes about 259,000 after 10 years, not 200,000.'],
 [GM,['apr','annual percentage rate'],'APR (annual percentage rate) is the full yearly cost of a loan, including interest and fees. Use it to compare loans fairly.'],
 [GM,['debt'],'Debt is money you owe and must pay back, often with interest.'],
 [GM,['loan'],'A loan is money borrowed that you repay over time, usually with interest.'],
 [GM,['credit','credit score'],'Credit is the ability to borrow now and pay later. A good repayment history makes lenders trust you and offer better terms.'],
 [GM,['overdraft'],'An overdraft lets you spend more than is in your bank account, up to a limit. It is a short loan and usually costs high interest.'],
 [GM,['asset','assets'],'An asset is something you own that has value: cash, savings, a laptop, land, money people owe you.'],
 [GM,['liability','liabilities'],'A liability is something you owe: loans, unpaid bills, money borrowed from friends.'],
 [GM,['net worth'],'Net worth is everything you own minus everything you owe (assets − liabilities). It shows your real financial position, not just your bank balance.'],
 [GM,['liquidity','liquid'],'Liquidity is how quickly something can be turned into cash. Mobile money is very liquid; land is not.'],
 [GM,['depreciation','depreciate'],'Depreciation is the drop in value of things you own as they age, like a camera or a car.'],
 [GM,['investment','invest','investing'],'An investment is putting money into something you expect to grow or pay you back, like a business, shares, bonds or land. It carries risk: it can also lose value.'],
 [GM,['diversification','diversify'],'Diversification means spreading your money or income across different things, so one failure does not hurt you badly. “Do not put all your eggs in one basket.”'],
 [GM,['treasury bill','treasury bond','t-bill','bond','bonds'],'Treasury bills and bonds are loans you give to the government. It pays you back with interest. Bills are short (up to a year); bonds run for years.'],
 [GM,['unit trust','money market fund'],'A unit trust pools money from many people and a manager invests it. You own units that grow with the fund. Money market funds are the lower-risk kind.'],
 [GM,['sacco','savings group','vsla'],'A SACCO is a savings and credit cooperative: members save together and can borrow from the pooled money, usually at lower interest than banks.'],
 [GM,['dividend','dividends'],'A dividend is a share of a company’s profit paid to its owners (shareholders).'],
 [GM,['50/30/20','50 30 20','503020'],'The 50/30/20 rule splits income into 50% needs (rent, food, bills), 30% wants (fun, shopping) and 20% savings or debt repayment. It is a simple starting point, not a law.'],
 [GM,['opportunity cost'],'Opportunity cost is what you give up when you choose something. Spending 300,000 on a phone also means not saving or investing that 300,000.'],
 [GM,['mobile money','momo'],'Mobile money is a wallet on your phone number for sending, receiving and paying. Sending and withdrawing usually cost a fee.'],
 [GM,['variable cost','variable costs','variable expense'],'A variable cost changes with how much you use or do, like transport or data. A fixed cost stays the same, like rent.'],
 [GM,['tax','taxes','income tax','paye'],'Tax is money paid to the government from income, purchases or profits. PAYE is income tax taken straight from a salary.'],
 [GM,['vat','value added tax'],'VAT (value added tax) is a tax added to the price of goods and services. In Uganda it is 18% for registered businesses.'],
 [GM,['withholding tax','wht'],'Withholding tax is tax a client takes off your payment and pays to the tax authority on your behalf. It is why a client may pay you slightly less than the invoice.'],
 [GM,['deposit','down payment','advance'],'A deposit (advance) is part of the price paid before the work or purchase is finished. Freelancers often ask 30–50% up front.'],
 [GM,['recession'],'A recession is when the economy shrinks for a while: businesses earn less, jobs are cut and people spend less.'],
 [GM,['gdp','gross domestic product'],'GDP (gross domestic product) is the total value of everything a country produces in a year. It is the main measure of an economy’s size.'],
 [GM,['supply and demand','demand','supply'],'Supply and demand: when many people want something (high demand) and there is little of it (low supply), prices rise. When there is plenty and few buyers, prices fall.'],
 /* ---------- business and freelancing ---------- */
 [GB,['profit','net profit'],'Profit is what is left after all costs are taken from revenue. Revenue 1M minus costs 600k means 400k profit.'],
 [GB,['profit margin','margin','gross margin'],'Profit margin is profit as a % of revenue. 400k profit on 1M revenue is a 40% margin. Higher means more of each sale is yours.'],
 [GB,['markup'],'Markup is how much you add on top of cost to set your price. Buy at 10,000, sell at 15,000: a 50% markup (but a 33% margin).'],
 [GB,['overhead','overheads'],'Overheads are running costs not tied to one job, like rent, internet, software and equipment repairs. Your prices should cover them too.'],
 [GB,['roi','return on investment'],'ROI (return on investment) is how much you gained compared with what you spent. Spend 1M on a lens and earn 1.5M extra from it: 50% ROI.'],
 [GB,['break even','break-even','breakeven'],'Break-even is the point where earnings equal costs: no profit, no loss. After that, every sale is profit.'],
 [GB,['retainer'],'A retainer is a fixed amount a client pays regularly (usually monthly) to keep you available for their work.'],
 [GB,['net 30','net 15','payment terms','due date'],'Payment terms say when an invoice must be paid. “Net 30” means within 30 days of the invoice date.'],
 [GB,['accounts payable','payable','payables'],'Accounts payable is money you owe to others for things already received, like unpaid bills or supplier invoices.'],
 [GB,['kpi','key performance indicator'],'A KPI (key performance indicator) is a number you track to see if things are going well, like monthly income, savings rate or the number of paid jobs.'],
 [GB,['scope creep'],'Scope creep is when a client keeps adding work beyond what was agreed, without paying more. A clear quote helps prevent it.'],
 [GB,['upsell','upselling'],'Upselling is offering a customer a bigger or extra option, like adding drone shots to a video package.'],
 [GB,['churn','churn rate'],'Churn is the share of customers who stop buying or cancel in a period. Lower churn means people stay.'],
 [GB,['mrr','recurring revenue','arr'],'MRR (monthly recurring revenue) is income you can expect every month from subscriptions or retainers. ARR is the yearly version.'],
 /* ---------- ecommerce ---------- */
 [GE,['ecommerce','e-commerce','online shop','online store'],'Ecommerce is buying and selling online, through a website, an app, social media or a marketplace.'],
 [GE,['conversion rate','conversion'],'Conversion rate is the share of visitors who buy (or do what you want). 1,000 visitors and 20 orders is a 2% conversion rate.'],
 [GE,['average order value','aov'],'Average order value (AOV) is total sales divided by the number of orders: how much a customer spends per order on average.'],
 [GE,['cart abandonment','abandoned cart'],'Cart abandonment is when shoppers add items to the cart but leave without paying. Shops send reminders to win them back.'],
 [GE,['cac','customer acquisition cost'],'CAC (customer acquisition cost) is what you spend on ads and marketing to win one new customer.'],
 [GE,['ltv','clv','lifetime value','customer lifetime value'],'Lifetime value (LTV) is the total profit you expect from a customer over the whole time they buy from you. It should be well above what it cost to win them (CAC).'],
 [GE,['roas','return on ad spend'],'ROAS (return on ad spend) is sales from ads divided by the ad cost. Spend 100k and sell 400k: a ROAS of 4.'],
 [GE,['cogs','cost of goods sold','cost of sales'],'COGS (cost of goods sold) is what the products you sold cost you to buy or make. Revenue minus COGS is your gross profit.'],
 [GE,['dropshipping','drop shipping'],'Dropshipping is selling products you do not stock. When a customer orders, the supplier ships directly to them and you keep the difference.'],
 [GE,['inventory','stock'],'Inventory (stock) is the goods a business holds to sell. Too much ties up cash; too little loses sales.'],
 [GE,['sku'],'A SKU (stock keeping unit) is a code for one exact product version, like a T-shirt in size M, black.'],
 [GE,['payment gateway','gateway'],'A payment gateway is the service that takes card or mobile money payments for an online shop and sends the money to the seller, for a fee.'],
 [GE,['chargeback'],'A chargeback is when a customer asks their bank or provider to reverse a payment, for example for an order that never came. The seller loses the money and often pays a fee.'],
 [GE,['refund','refunds'],'A refund is money returned to a customer. In KiraVault a refund you receive is income in the Refund source.'],
 [GE,['fulfillment','fulfilment'],'Fulfilment is everything after an order is placed: packing, shipping and delivering it to the customer.'],
 [GE,['marketplace'],'A marketplace is a platform where many sellers list products, like Jumia or Amazon. It brings customers but takes a commission.'],
 [GE,['cash on delivery','cod'],'Cash on delivery (COD) means the customer pays when the order arrives, not online.'],
 [GE,['commission'],'A commission is a % of a sale paid to a platform, agent or salesperson.'],
];
const GL_GRP={app:'App terms',chart:'Charts',money:'Money and economics',business:'Business and freelancing',ecommerce:'Ecommerce'};
/* "what is X", "what does X mean", "explain X", "define X", "meaning of X", "tell me about X" */
const GL_ASK=/^(what('| i)?s (an? |the )?|what are (the )?|what does |what do |whats (an? |the )?|define |definition of |meaning of |explain( to me)?( what)?( the| an?)? |tell me about |what is meant by |describe |how does |how do |help me understand |i don'?t understand |what('| i)?s the meaning of )/;
function gTerm(l){let t=l.replace(/[?!.]+$/,'').trim();const m=t.match(GL_ASK);if(!m&&!/\b(mean|means|meaning|stand for|stands for)\b/.test(t))return null;
 if(m)t=t.slice(m[0].length);t=t.replace(/\b(mean|means|meaning|stand for|stands for|work|works|in (the |this )?app|in kiravault|on (the )?(home|insights|screen|card)|chart|card|graph|section|term|word|label|please|aris)\b/g,' ').replace(/^(the|an?)\s+/,'').replace(/\s+/g,' ').trim();return t}
function gFind(t){const s=' '+t.replace(/[^a-z0-9%/+ -]/g,' ').replace(/\s+/g,' ')+' ';let best=null,bl=0;
 for(const r of GLOSS)for(const n of r[1]){const re=new RegExp('(^|[^a-z0-9])'+n.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')+'([^a-z0-9]|$)');if(re.test(s)&&n.length>bl){best=r;bl=n.length}}return best}
function gList(){const by={};GLOSS.forEach(r=>(by[r[0]]=by[r[0]]||[]).push(r[1][0]));
 return'I can explain these, just ask “What is …?”:\n'+Object.keys(GL_GRP).map(g=>`${GL_GRP[g]}: ${by[g].slice(0,12).join(', ')}${by[g].length>12?'…':''}`).join('\n')}
function gCharts(){return'Which chart? I can explain: '+GLOSS.filter(r=>r[0]==GC).map(r=>r[1][0]).join(', ')+'. For example: “Explain the money flow chart”.'}
/* returns an explanation, or null to let other answers handle it */
function aExplain(l){const t0=l.replace(/[’`]/g,"'").trim();
 if(/\b(what (terms|words|things) (do you know|can you explain)|glossary|list (of )?terms|what can you explain)\b/.test(t0))return gList();
 if(/^(explain|what does|what do|what is|whats|what's) (this|the|these|that|my) (chart|graph|charts|graphs)( show| mean| on (the )?insights)?\??$/.test(t0)||/^explain (the )?charts?\??$/.test(t0))return gCharts();
 /* "what is my savings rate": the real number for this month and last */
 if(/\bmy (savings?|saving) rate\b/.test(t0)){const r=ym=>{const P=mParts(ym);return P.i?Math.round((P.i-P.out+P.s)/P.i*100):null},a=r(ym0(0)),b=r(ym0(-1));
  if(a===null)return'There is no income logged this month yet, so there is no savings rate. Savings rate is the share of your income you did not spend.';
  return`Your savings rate this month is ${a}%: you kept or saved ${a<0?'nothing, and spent more than you earned':a+' of every 100 shillings you earned'}.${b!==null?` Last month it was ${b}%.`:''} ${a>=20?'That is healthy. 10–20% is a good target.':a>=10?'That is within the 10–20% target.':'Aim for at least 10–20%.'}`}
 const t=gTerm(t0);if(t===null)return null;
 /* "what is my savings rate" asks for a number, not a definition: leave it to the money answers unless they say "mean" */
 if(/\bmy\b/.test(t)&&!/\b(mean|means|meaning)\b/.test(t0))return null;
 const r=gFind(t);if(!r)return null;const live=r[3]?gLive(r[3]):'';return r[2]+(live?'\n'+live:'')}
/* for a "what is X" Aris does not know */
function gUnknown(l){const t=gTerm(l.replace(/[’`]/g,"'").trim());if(!t||t.split(' ').length>5)return null;
 return`I do not know “${t}” yet. I can explain app terms like safe to spend, Cash Trail or savings rate, money terms like inflation or interest, and business and ecommerce terms like profit margin or conversion rate. Ask “What terms do you know?” for the full list.`}
