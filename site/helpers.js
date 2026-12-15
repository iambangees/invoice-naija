/* Invoice Naija — pure helpers (UMD: browser + Node tests) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.InvoiceHelpers = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function num(v) {
    var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, ""));
    return isFinite(n) ? n : 0;
  }
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  /* ₦1,234,567.89 — always 2dp; fmtNGNShort drops .00 */
  function fmtNGN(n) {
    n = round2(num(n));
    var neg = n < 0; n = Math.abs(n);
    var parts = n.toFixed(2).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-₦" : "₦") + parts.join(".");
  }
  function fmtNGNShort(n) {
    var s = fmtNGN(n);
    return s.endsWith(".00") ? s.slice(0, -3) : s;
  }

  /* Totals.
     inv: { items:[{qty,price}], discountType:'%'|'₦', discount, vatOn, vatRate,
            delivery, amountPaid }
     Order: subtotal → discount → VAT on (subtotal-discount) → + delivery. */
  function calcTotals(inv) {
    inv = inv || {};
    var items = Array.isArray(inv.items) ? inv.items : [];
    var subtotal = 0;
    var lines = items.map(function (it) {
      var amt = round2(num(it.qty) * num(it.price));
      subtotal += amt;
      return amt;
    });
    subtotal = round2(subtotal);
    var discount = 0;
    if (inv.discountType === "%") discount = round2(subtotal * num(inv.discount) / 100);
    else discount = round2(num(inv.discount));
    if (discount < 0) discount = 0;
    if (discount > subtotal) discount = subtotal;
    var taxable = round2(subtotal - discount);
    var vatRate = inv.vatOn ? num(inv.vatRate) : 0;
    var vat = round2(taxable * vatRate / 100);
    var delivery = round2(Math.max(0, num(inv.delivery)));
    var total = round2(taxable + vat + delivery);
    var paid = round2(Math.max(0, num(inv.amountPaid)));
    var balance = round2(total - paid);
    var status = total > 0 && paid >= total ? "Paid"
      : paid > 0 ? "Part-paid" : "Unpaid";
    return {
      lines: lines, subtotal: subtotal, discount: discount, taxable: taxable,
      vatRate: vatRate, vat: vat, delivery: delivery, total: total,
      paid: paid, balance: balance, status: status
    };
  }

  /* ---- Number to words (naira + kobo) ---- */
  var ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight",
    "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
    "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  var TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  var SCALES = ["", "Thousand", "Million", "Billion", "Trillion"];

  function under1000(n) {
    var out = [];
    var h = Math.floor(n / 100), r = n % 100;
    if (h) out.push(ONES[h] + " Hundred");
    if (r) {
      if (r < 20) out.push(ONES[r]);
      else {
        var t = TENS[Math.floor(r / 10)];
        var o = r % 10;
        out.push(o ? t + "-" + ONES[o] : t);
      }
    }
    return out.join(" ");
  }
  function intToWords(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return "Zero";
    var groups = [];
    while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
    var parts = [];
    for (var i = groups.length - 1; i >= 0; i--) {
      if (!groups[i]) continue;
      var w = under1000(groups[i]);
      if (SCALES[i]) w += " " + SCALES[i];
      parts.push(w);
    }
    return parts.join(" ");
  }
  /* 75000 → "Seventy-Five Thousand Naira Only"
     1234.56 → "One Thousand Two Hundred Thirty-Four Naira, Fifty-Six Kobo Only" */
  function amountInWords(amount) {
    var total = round2(Math.abs(num(amount)));
    var naira = Math.floor(total);
    var kobo = Math.round((total - naira) * 100);
    if (kobo === 100) { naira += 1; kobo = 0; }
    var s = intToWords(naira) + " Naira";
    if (kobo > 0) s += ", " + intToWords(kobo) + " Kobo";
    return s + " Only";
  }

  /* Next invoice number from existing numbers like "INV-0007" */
  function nextInvoiceNumber(existing, prefix) {
    prefix = prefix || "INV-";
    var max = 0;
    (existing || []).forEach(function (s) {
      var m = String(s || "").match(/(\d+)\s*$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    var n = String(max + 1);
    while (n.length < 4) n = "0" + n;
    return prefix + n;
  }

  function todayISO(d) {
    d = d || new Date();
    var p = function (x) { return (x < 10 ? "0" : "") + x; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function addDaysISO(iso, days) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    d.setDate(d.getDate() + days);
    return todayISO(d);
  }
  function prettyDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  }

  /* Summary totals for history list.
     invoices: [{total, amountPaid, issueDate, status...}] — totals recomputed
     from stored fields via calcTotals so edits stay consistent. */
  function summarise(invoices, nowISO) {
    var now = nowISO || todayISO();
    var month = now.slice(0, 7);
    var outstanding = 0, paidThisMonth = 0, unpaidCount = 0;
    (invoices || []).forEach(function (inv) {
      var t = calcTotals(inv);
      if (t.balance > 0) { outstanding = round2(outstanding + t.balance); unpaidCount++; }
      if (String(inv.issueDate || "").slice(0, 7) === month) {
        paidThisMonth = round2(paidThisMonth + Math.min(t.paid, t.total));
      }
    });
    return { outstanding: outstanding, paidThisMonth: paidThisMonth, unpaidCount: unpaidCount };
  }

  /* WhatsApp summary text (wa.me cannot attach files — text only) */
  function shareSummary(biz, inv, t) {
    var doc = inv.mode === "receipt" ? "Receipt" : "Invoice";
    var lines = [
      "Hello " + (inv.clientName || "") + ",",
      "",
      doc + " " + (inv.number || "") + " from " + (biz.name || "us") + ":",
      "Total: " + fmtNGN(t.total)
    ];
    if (t.paid > 0 && t.balance > 0) lines.push("Paid: " + fmtNGN(t.paid) + " · Balance: " + fmtNGN(t.balance));
    else if (t.balance > 0) lines.push("Balance due: " + fmtNGN(t.balance));
    else lines.push("Status: PAID ✅");
    if (inv.dueDate && t.balance > 0) lines.push("Due: " + prettyDate(inv.dueDate));
    if (biz.bankName && biz.accountNumber && t.balance > 0) {
      lines.push("", "Pay by transfer:", biz.bankName + " · " + biz.accountNumber +
        (biz.accountName ? " · " + biz.accountName : ""));
    }
    lines.push("", "Thank you!");
    return lines.join("\n");
  }
  function waLink(phone, text) {
    var digits = String(phone || "").replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "234" + digits.slice(1);
    return "https://wa.me/" + digits + "?text=" + encodeURIComponent(text);
  }

  return {
    num: num, round2: round2, fmtNGN: fmtNGN, fmtNGNShort: fmtNGNShort,
    calcTotals: calcTotals, intToWords: intToWords, amountInWords: amountInWords,
    nextInvoiceNumber: nextInvoiceNumber, todayISO: todayISO,
    addDaysISO: addDaysISO, prettyDate: prettyDate, summarise: summarise,
    shareSummary: shareSummary, waLink: waLink
  };
});
