# Invoice Naija 🧾

Free invoice & receipt maker for Nigerian small businesses.
Static site (GitHub Pages), PWA, no account, no server — **all data stays
in localStorage on the user's device**.

## Features
- Business profile: name, logo upload (downscaled client-side, size-guarded),
  address, phone/WhatsApp, email, bank name + account number + account name
  for transfer payments.
- Invoice editor: auto-incrementing number (editable), issue/due dates,
  client details, line items, discount (% or ₦), optional VAT toggle
  (7.5% default, editable, never forced), delivery fee, amount paid +
  balance due, Unpaid/Part-paid/Paid stamp, notes.
- Amount in words (naira + kobo) auto-generated.
- Receipt mode: same document marked RECEIPT + PAID stamp.
- 5 templates (Modern / Classic / Minimal / Bold / Elegant) with visual thumbnail previews + accent colour picker.
- Custom SVG icon system (site/icons.js, Bangees 24px/1.8-stroke style) — zero emoji UI, WhatsApp brand mark included.
- Print / Save-as-PDF via print CSS (A4, document only).
- Share via Web Share API where available; WhatsApp button sends a text
  summary via wa.me (labelled honestly — wa.me cannot attach files).
- History: saved invoices, search, duplicate, edit, delete, mark paid,
  outstanding vs paid-this-month summary.
- Preloaded editable sample: "Bangees — Websites for Businesses" Launch
  package ₦75,000 with 50% deposit paid.

## Structure
- `site/` — the deployable site (`index.html`, `style.css`, `app.js`,
  `helpers.js` UMD pure functions, `sw.js`, manifest, icons)
- `test-unit.js` — Node tests for helpers (totals, VAT, words, summary…)
- `test-browser.js` — headless Chrome end-to-end (needs puppeteer from
  `~/workspace/demo-video/node_modules`)

## Run tests
```
node test-unit.js
node test-browser.js
```

## Deploy
Push `main`, then `git subtree push --prefix site origin gh-pages`.
Live URL pattern: https://iambangees.github.io/invoice-naija/
