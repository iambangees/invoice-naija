const http = require("http"), fs = require("fs"), path = require("path");
const puppeteer = require("/home/hatch/workspace/demo-video/node_modules/puppeteer");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".webmanifest": "application/manifest+json" };
const siteDir = path.join(__dirname, "site");
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
  fs.readFile(path.join(siteDir, p), (err, data) => {
    if (err) { res.writeHead(404); res.end("nf"); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    res.end(data);
  });
});
let pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log("PASS —", n); } else { fail++; console.log("FAIL —", n); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(String(e)));
  page.on("dialog", d => d.accept());

  await page.setViewport({ width: 412, height: 915 });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0", timeout: 30000 });
  await sleep(500);

  ok("title", (await page.title()).includes("Invoice Naija"));
  const docText = await page.$eval("#doc", e => e.textContent);
  ok("sample business", docText.includes("Bangees — Websites for Businesses"));
  ok("sample total ₦75,000", docText.includes("₦75,000.00"));
  ok("sample balance ₦37,500", docText.includes("₦37,500.00"));
  ok("amount in words", docText.includes("Seventy-Five Thousand Naira Only"));
  ok("part-paid stamp", await page.$eval("#doc .stamp", e => e.textContent) === "PART-PAID");
  ok("hub footer link", await page.$eval("footer a", e => e.href) ===
    "https://iambangees.github.io/bangees-hub/");

  /* create invoice: new, fill client + items, VAT + discount */
  await page.click("#newBtn"); await sleep(200);
  ok("auto number INV-0002", await page.$eval("#f-number", e => e.value) === "INV-0002");
  await page.type("#f-client", "Adaeze Fabrics");
  await page.type("#items .it-desc", "Ankara fabric (6 yards)");
  await page.$eval("#items .it-qty", e => { e.value = "4"; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.$eval("#items .it-price", e => { e.value = "12500"; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.click("#addItem"); await sleep(150);
  const descs = await page.$$("#items .it-desc");
  ok("second item added", descs.length === 2);
  await descs[1].type("Delivery to Lekki");
  const prices = await page.$$("#items .it-price");
  await prices[1].evaluate(e => { e.value = "3000"; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await sleep(200);
  let txt = await page.$eval("#doc", e => e.textContent);
  ok("subtotal 53,000", txt.includes("₦53,000.00"));

  await page.$eval("#f-discount", e => { e.value = "10"; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.click("#f-vatOn"); await sleep(200);
  txt = await page.$eval("#doc", e => e.textContent);
  /* 53000 -10% = 47700; VAT 7.5% = 3577.50; total 51277.50 */
  ok("discount+VAT total", txt.includes("₦51,277.50"));
  ok("VAT line labelled", txt.includes("VAT (7.5%)"));
  ok("words for new total", txt.includes("Fifty-One Thousand Two Hundred Seventy-Seven Naira, Fifty Kobo Only"));

  /* business bank details flow into doc */
  await page.click('.tab[data-tab="business"]'); await sleep(200);
  await page.type("#b-bank", "GTBank");
  await page.type("#b-acct", "0123456789");
  await page.type("#b-acctName", "Bangees");
  await page.click("#bizSave"); await sleep(150);
  await page.click('.tab[data-tab="editor"]'); await sleep(200);
  txt = await page.$eval("#doc", e => e.textContent);
  ok("bank block on invoice", txt.includes("0123456789") && txt.includes("GTBank"));

  /* templates */
  await page.evaluate(() => document.querySelector('[data-tpl="classic"]').click());
  await sleep(150);
  ok("classic template", await page.$eval("#doc", e => e.className.includes("tpl-classic")));
  await page.evaluate(() => document.querySelector('[data-tpl="minimal"]').click());
  await sleep(150);
  ok("minimal template", await page.$eval("#doc", e => e.className.includes("tpl-minimal")));
  await page.evaluate(() => document.querySelector('[data-tpl="bold"]').click());
  await sleep(150);
  ok("bold template", await page.$eval("#doc", e => e.className.includes("tpl-bold")));
  await page.evaluate(() => document.querySelector('[data-tpl="elegant"]').click());
  await sleep(150);
  ok("elegant template", await page.$eval("#doc", e => e.className.includes("tpl-elegant")));
  ok("five templates offered", (await page.$$(".tpl-btn")).length === 5);
  await page.evaluate(() => document.querySelector('[data-tpl="modern"]').click());
  await sleep(150);

  /* icon system: designed SVG everywhere, zero emoji UI */
  const iconState = await page.evaluate(() => ({
    svgs: document.querySelectorAll("svg.ic").length,
    wa: !!document.querySelector("#waBtn svg.ic"),
    brand: !!document.querySelector(".brand-mark svg.ic"),
    tabs: [...document.querySelectorAll(".tab")].every(t => t.querySelector("svg.ic")),
    actions: [...document.querySelectorAll(".actions .btn")].every(b => b.querySelector("svg.ic"))
  }));
  ok("svg icons rendered 25+", iconState.svgs >= 25);
  ok("whatsapp brand icon in button", iconState.wa);
  ok("brand/tabs/actions all iconed", iconState.brand && iconState.tabs && iconState.actions);
  const emojiFound = await page.evaluate(() => {
    const re = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u;
    const text = document.body.innerText;
    const ph = [...document.querySelectorAll("[placeholder]")].map(e => e.placeholder).join(" ");
    return re.test(text) || re.test(ph);
  });
  ok("zero emoji in rendered UI", !emojiFound);

  /* receipt mode marks paid */
  await page.click("#modeReceipt"); await sleep(200);
  txt = await page.$eval("#doc", e => e.textContent);
  ok("receipt title", txt.includes("RECEIPT"));
  ok("paid stamp", await page.$eval("#doc .stamp", e => e.textContent) === "PAID");
  await page.click("#modeInvoice"); await sleep(200);

  /* save → history */
  await page.click("#saveBtn"); await sleep(200);
  ok("saved note", (await page.$eval("#savedNote", e => e.textContent)).includes("Saved INV-0002"));
  await page.click('.tab[data-tab="history"]'); await sleep(250);
  const hist = await page.$eval("#histList", e => e.textContent);
  ok("history lists invoice", hist.includes("Adaeze Fabrics") && hist.includes("INV-0002"));
  ok("outstanding summary", (await page.$eval("#sumOutstanding", e => e.textContent)).includes("₦0"));
  /* receipt-mode paid it in full, so outstanding 0; mark-paid button absent */
  ok("no mark-paid when settled", !hist.includes("Mark paid"));

  /* duplicate → new number, unpaid */
  await page.evaluate(() => document.querySelector('[data-act="dup"]').click());
  await sleep(250);
  ok("duplicate number INV-0003", await page.$eval("#f-number", e => e.value) === "INV-0003");
  await page.click("#saveBtn"); await sleep(150);
  await page.click('.tab[data-tab="history"]'); await sleep(250);
  ok("two invoices in history", (await page.$$("#histList .hist-item")).length === 2);
  ok("outstanding now 51,277.50", (await page.$eval("#sumOutstanding", e => e.textContent)).includes("51,277.50"));
  /* search */
  await page.type("#histSearch", "INV-0002"); await sleep(200);
  ok("search filters", (await page.$$("#histList .hist-item")).length === 1);
  await page.$eval("#histSearch", e => { e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await sleep(200);
  /* mark paid */
  await page.evaluate(() => document.querySelector('[data-act="paid"]').click());
  await sleep(250);
  ok("mark paid clears outstanding",
    (await page.$eval("#sumOutstanding", e => e.textContent)).includes("₦0"));

  /* persistence across reload */
  await page.reload({ waitUntil: "networkidle0" }); await sleep(400);
  ok("history persists", await page.$eval("#histCount", e => e.textContent) === "2");

  /* print CSS: only doc visible */
  await page.emulateMediaType("print");
  const printState = await page.evaluate(() => ({
    topbar: getComputedStyle(document.querySelector(".topbar")).display,
    form: getComputedStyle(document.querySelector(".form-col")).display,
    doc: getComputedStyle(document.querySelector("#doc")).display
  }));
  ok("print hides chrome", printState.topbar === "none" && printState.form === "none");
  ok("print shows doc", printState.doc !== "none");
  await page.emulateMediaType("screen");

  /* mobile 360 overflow + tap targets */
  await page.setViewport({ width: 360, height: 740 }); await sleep(300);
  ok("no horizontal overflow 360px",
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  const smallTargets = await page.evaluate(() =>
    [...document.querySelectorAll(".tab,.btn,.seg-btn,.tpl-btn")]
      .filter(el => el.offsetParent !== null && el.getBoundingClientRect().height < 40).length);
  ok("tap targets ≥40px", smallTargets === 0);
  await page.screenshot({ path: path.join(__dirname, "test-screenshot-mobile.png") });

  await page.setViewport({ width: 1280, height: 900 }); await sleep(400);
  await page.screenshot({ path: path.join(__dirname, "test-screenshot-desktop.png") });

  ok("zero console errors", errors.length === 0);
  if (errors.length) console.log(errors);
  await browser.close(); server.close();
  console.log(`\n${pass}/${pass + fail} browser tests passed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
