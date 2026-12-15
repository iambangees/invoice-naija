const H = require("./site/helpers.js");
const IC = require("./site/icons.js");
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log("PASS —", name); }
  else { fail++; console.log("FAIL —", name); }
}
function eq(name, a, b) { ok(name + " (" + a + " === " + b + ")", a === b); }

/* formatting */
eq("fmtNGN commas", H.fmtNGN(1234567.89), "₦1,234,567.89");
eq("fmtNGN zero", H.fmtNGN(0), "₦0.00");
eq("fmtNGN rounds", H.fmtNGN(99.999), "₦100.00");
eq("fmtNGNShort drops .00", H.fmtNGNShort(75000), "₦75,000");
eq("fmtNGNShort keeps kobo", H.fmtNGNShort(75000.5), "₦75,000.50");
eq("fmtNGN negative", H.fmtNGN(-1500), "-₦1,500.00");

/* totals */
let t = H.calcTotals({ items: [{ qty: 1, price: 75000 }], amountPaid: 37500 });
eq("sample subtotal", t.subtotal, 75000);
eq("sample total", t.total, 75000);
eq("sample balance", t.balance, 37500);
eq("sample status", t.status, "Part-paid");

t = H.calcTotals({ items: [{ qty: 2, price: 1500 }, { qty: 3, price: 333.33 }] });
eq("multi line amounts", t.lines.join(","), "3000,999.99");
eq("multi subtotal", t.subtotal, 3999.99);
eq("unpaid status", t.status, "Unpaid");

t = H.calcTotals({ items: [{ qty: 1, price: 10000 }], discountType: "%", discount: 10 });
eq("percent discount", t.discount, 1000);
eq("percent discount total", t.total, 9000);

t = H.calcTotals({ items: [{ qty: 1, price: 10000 }], discountType: "₦", discount: 2500 });
eq("naira discount total", t.total, 7500);

t = H.calcTotals({ items: [{ qty: 1, price: 5000 }], discountType: "₦", discount: 99999 });
eq("discount capped at subtotal", t.total, 0);

t = H.calcTotals({ items: [{ qty: 1, price: 100000 }], vatOn: true, vatRate: 7.5 });
eq("VAT 7.5%", t.vat, 7500);
eq("VAT total", t.total, 107500);

t = H.calcTotals({ items: [{ qty: 1, price: 100000 }], vatOn: false, vatRate: 7.5 });
eq("VAT off means no VAT", t.vat, 0);

t = H.calcTotals({ items: [{ qty: 1, price: 10000 }], discountType: "%", discount: 10, vatOn: true, vatRate: 10, delivery: 1500 });
eq("VAT after discount", t.vat, 900);
eq("discount+VAT+delivery total", t.total, 11400);

t = H.calcTotals({ items: [{ qty: 1, price: 5000 }], amountPaid: 5000 });
eq("paid status", t.status, "Paid");
eq("paid balance", t.balance, 0);
t = H.calcTotals({ items: [{ qty: 1, price: 5000 }], amountPaid: 6000 });
eq("overpaid still Paid", t.status, "Paid");
eq("overpaid balance negative", t.balance, -1000);
t = H.calcTotals({ items: [] });
eq("empty invoice total", t.total, 0);
eq("empty invoice status", t.status, "Unpaid");

/* amount in words */
eq("words zero", H.amountInWords(0), "Zero Naira Only");
eq("words 75k", H.amountInWords(75000), "Seventy-Five Thousand Naira Only");
eq("words kobo", H.amountInWords(1234.56),
  "One Thousand Two Hundred Thirty-Four Naira, Fifty-Six Kobo Only");
eq("words million", H.amountInWords(1500000), "One Million Five Hundred Thousand Naira Only");
eq("words 100", H.amountInWords(100), "One Hundred Naira Only");
eq("words 101", H.amountInWords(101), "One Hundred One Naira Only");
eq("words 19", H.amountInWords(19), "Nineteen Naira Only");
eq("words billion", H.amountInWords(2000000000), "Two Billion Naira Only");
eq("words kobo only", H.amountInWords(0.5), "Zero Naira, Fifty Kobo Only");
eq("words rounding kobo", H.amountInWords(10.999), "Eleven Naira Only");

/* invoice numbers */
eq("next number empty", H.nextInvoiceNumber([]), "INV-0001");
eq("next number increments", H.nextInvoiceNumber(["INV-0001", "INV-0007"]), "INV-0008");
eq("next number ignores junk", H.nextInvoiceNumber(["abc", null, "INV-0003"]), "INV-0004");

/* dates */
eq("addDays", H.addDaysISO("2026-12-15", 7), "2026-12-22");
eq("prettyDate", H.prettyDate("2026-12-15"), "15 Dec 2026");

/* summary */
const s = H.summarise([
  { items: [{ qty: 1, price: 75000 }], amountPaid: 37500, issueDate: "2026-12-10" },
  { items: [{ qty: 1, price: 20000 }], amountPaid: 20000, issueDate: "2026-12-02" },
  { items: [{ qty: 1, price: 50000 }], amountPaid: 50000, issueDate: "2026-11-20" },
  { items: [{ qty: 1, price: 10000 }], amountPaid: 0, issueDate: "2026-12-12" }
], "2026-12-15");
eq("summary outstanding", s.outstanding, 47500);
eq("summary unpaid count", s.unpaidCount, 2);
eq("summary paid this month", s.paidThisMonth, 57500);

/* share */
const biz = { name: "Bangees", bankName: "GTBank", accountNumber: "0123456789", accountName: "Bangees" };
const inv = { mode: "invoice", number: "INV-0001", clientName: "Ada", dueDate: "2026-12-22" };
const txt = H.shareSummary(biz, inv, H.calcTotals({ items: [{ qty: 1, price: 75000 }], amountPaid: 37500 }));
ok("share has balance", txt.includes("Balance: ₦37,500.00"));
ok("share has bank", txt.includes("GTBank · 0123456789"));
eq("wa link 0-prefix", H.waLink("0803 000 0000", "hi"), "https://wa.me/2348030000000?text=hi");
eq("wa link intl", H.waLink("+234 803 000 0000", "hi"), "https://wa.me/2348030000000?text=hi");

/* icon registry: designed SVG, zero emoji */
const iconNames = Object.keys(IC.ICONS);
ok("icon registry 25+ icons", iconNames.length >= 25);
ok("whatsapp brand icon present", !!IC.ICONS.whatsapp);
ok("every icon is svg path markup", iconNames.every(n => IC.ICONS[n].includes("<path") || IC.ICONS[n].includes("<rect") || IC.ICONS[n].includes("<circle")));
ok("no emoji in icon markup", !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(JSON.stringify(IC.ICONS)));
ok("icon() renders svg", IC.icon("receipt", 20).startsWith("<svg") && IC.icon("receipt", 20).includes('viewBox="0 0 24 24"'));
ok("icon() fallback", IC.icon("nope", 20).includes("<svg"));

console.log("\n" + pass + "/" + (pass + fail) + " unit tests passed");
process.exit(fail ? 1 : 0);
