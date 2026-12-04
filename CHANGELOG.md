# KiraVault Changelog

Newest version first. Bump `APP_VER` in `index.html` and the cache name in `sw.js` together on every release, then add a block here.

## 2.4.2 · 5 Dec 2026

### Fixed
- Records damaged by an early merge are repaired from your transactions when the app opens: missing project payments (e.g. FAWE & Mastercard showing as still owed), goal savings (Canon R) and paid bills shown as unpaid. A note says when something was fixed.
- Merging an item changed on two devices now combines its payments, tasks and pending savings, and never lowers money already paid or saved.

## 2.4.1 · 3 Dec 2026

### Fixed
- iPhone: the transaction list could repeat rows and crash the page ("A problem repeatedly occurred"). Each row had its own graphics layer; now a row only gets one while you swipe it.
- First merge after updating: a new entry made on each device with the same number is now kept as two entries instead of one replacing the other.

## 2.4.0 · 3 Dec 2026

### New
- **Encrypted cloud copy.** In Settings › Cloud sync, choose a passphrase and your data is encrypted on the phone (AES-256, key from your passphrase) before upload, so Google only stores scrambled text. Other devices unlock it with the same passphrase. Forgetting it only loses the cloud copy, not the data on your devices.
- **Changes on two devices are merged.** If you edit on two devices (for example one was offline), KiraVault combines both instead of making you choose: each transaction, bill, project and goal is compared with the last synced copy, and when the same item was changed on both, the newer change is kept. A bar shows "Merged changes" with **Undo** for 12 seconds.

## 2.3.2 · 3 Dec 2026

### Improved
- Calendar "All" month view is calmer: one net amount per day, a thin purple bar for busy days, ★ for achievements and a dot for bills due. Tints and extra dots stay in the Income, Expenses and Work filters.
- Quick add without an amount: tap **Next** to finish in the form with your note and a guessed category.

### Repo
- Removed unused files (old zips, MindStrike audio, images and rules). Added `firestore.rules` for KiraVault (each user reads and writes only their own data).

## 2.3.1 · 2 Dec 2026

### Fixed
- Transactions no longer cover the bottom menu bar.
- Alerts show correct USD amounts in USD mode (they only swapped the label before). Rate alerts keep both currencies.
- Pasting a Mobile Money SMS no longer says "already logged" by mistake (the word "transaction" was read as a reference). A real duplicate now asks "Add it anyway?" instead of blocking.
- Calendar: Year / Month / Week views (Month by default). Busy days show a purple bar again, finished projects included. ★ marks achievements (goal reached, project finished or fully paid, bill or debt paid off) and + marks new projects.
- Calendar redesign: a Money card (net, in/out bar, bills due) and a Work card (open and late projects, next deadline, busy days), days tinted red (big spending) or green (money in), money in, out and bills due under each day, weekends muted, a clearer legend, and In / Out / Net chips for the chosen day.
- Safe-to-spend breakdown is grouped into colour-coded blocks that match the chart.
- Safe-to-spend chart stays inside its box when bills, debts and goals add up to more than you have, and shows the shortfall.

### Aris
- Answers a single topic: a category ("food", "bank charges"), a goal, a client, a bill, an account, an income source, "expected income" or any word in your notes ("airtime").
- Understands typos ("how much do i jave lefg in the bank").
- New answers: one account's balance, whether your money covers your bills, upcoming bills, debts, today's or yesterday's spending, goals, recent transactions and a quick overview.

## 2.3.0 · 26 Nov 2026

Built on 2.1.8. The app is now split into `css/app.css` and `js/01…20-*.js` (loaded in order by `index.html`). Bump `APP_VER` in `js/19-sync.js` and the cache name in `sw.js` together.

### New
- **Aris, the money assistant.** A sparkle button above + opens Aris on any screen. Offline she answers from your records (can I afford, how was my week, who owes me, why is safe to spend this), handles greetings and thanks (English, Luganda, Swahili, Islamic), says who developed the app, and explains app terms, charts and money, business and ecommerce terms. Answers show as cards with breakdowns.
- **Safe to spend explained** step by step (tap the tile).
- **Quick add redesign** with live preview, chips and recent entries; own line icons (no emoji).
- **Insights:** money flow, fixed vs flexible, trends, top places, income by source, unusual days, savings rate, heatmap, PDF report.
- **Cash Trail** freelance pipeline and earnings per client; client suggestions and several kinds of work per project.
- **Documents:** 4 invoice/quote/receipt/statement templates, accent colour, payment details; monthly client statements.
- **Recurring bills, completed goals, backup reminders, data check, categories editor, smart budget, first-run setup.**
- **USD mode:** live daily rate (closer to Google's), type in UGX or USD.

### Improved
- Redesigned dock menu, action sheets, daily allowance, compare months, weekly recap.
- Short labels with "?" for explanations throughout.

## 2.1.8 · 19 Nov 2026

### New
- **Swipe a transaction.** In Transactions, swipe a row right to **Edit** or left to **Delete**.
  - The row follows your finger and a coloured layer appears behind it (grey, then blue or red once you pass the commit point).
  - A short swipe springs back and does nothing. Only a full swipe commits.
  - Delete slides the row out and shows the normal **Undo** bar (8 seconds). Undo restores the row in its original place.
  - A light haptic fires when you cross the commit point (where the device supports it).
  - A one-time tip explains the gesture on touch devices.
- **Pull down to sync.** Pull down from the top of any screen. The indicator stretches with increasing resistance, spins while syncing, then confirms **Synced just now**. If Cloud sync is off or fails, it says so instead of failing silently.
- **Charts draw themselves in Insights.** Lines draw left to right, area fills fade in, end dots pop in. Forecast and spending-pace charts reveal left to right. Charts play when they first appear or when their data changes, not on every redraw.

### Improved
- Insights summary figures (Income, Expenses, Net) now count up like the Home cards.
- Native browser pull-to-refresh is disabled so it cannot fight the new gesture.
- All new motion is switched off when the device has "reduce motion" turned on.

### Notes
- Tapping a row still opens the Edit / Receipt / Delete menu, so nothing depends on swiping.
- Swipe and pull-to-sync work with finger, pen and mouse.
- Earlier versions are not documented here. Add them below as they are written up.
