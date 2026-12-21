/* Invoice Naija — app logic. Everything lives in localStorage on this device. */
(function () {
  "use strict";
  var H = window.InvoiceHelpers;
  var IC = window.InvoiceIcons;
  IC.hydrate(document);
  function note(el, iconName, text, warn) {
    el.innerHTML = IC.icon(iconName, 18) + "<span>" + esc(text) + "</span>";
    el.classList.toggle("warn", !!warn);
  }
  var $ = function (id) { return document.getElementById(id); };
  var LS_BIZ = "invnaija.biz", LS_INVS = "invnaija.invoices", LS_DRAFT = "invnaija.draft";

  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function store(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function uid() { return "inv" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- Sample / defaults (first run only, fully editable) ---------- */
  var sampleBiz = {
    name: "Bangees — Websites for Businesses", logo: "",
    address: "Lagos, Nigeria", phone: "", email: "",
    bankName: "", accountNumber: "", accountName: ""
  };
  function sampleInvoice() {
    var today = H.todayISO();
    return {
      id: uid(), mode: "invoice", number: "INV-0001", statusOverride: "auto",
      issueDate: today, dueDate: H.addDaysISO(today, 7),
      clientName: "Sample Client — edit me", clientPhone: "", clientAddr: "",
      items: [
        { desc: "Launch website package (one page, WhatsApp/call buttons, free hosting)", qty: 1, price: 75000 }
      ],
      discountType: "%", discount: 0, vatOn: false, vatRate: 7.5,
      delivery: 0, amountPaid: 37500,
      notes: "50% deposit received. Balance due on launch. This is a sample — edit or delete it.",
      template: "modern", accent: "#0a7a55"
    };
  }
  function blankInvoice() {
    var today = H.todayISO();
    var numbers = invoices.map(function (i) { return i.number; });
    if (current && current.number) numbers.push(current.number);
    return {
      id: uid(), mode: "invoice", number: H.nextInvoiceNumber(numbers),
      statusOverride: "auto", issueDate: today, dueDate: H.addDaysISO(today, 7),
      clientName: "", clientPhone: "", clientAddr: "",
      items: [{ desc: "", qty: 1, price: "" }],
      discountType: "%", discount: 0, vatOn: false, vatRate: 7.5,
      delivery: 0, amountPaid: 0, notes: "",
      template: (current && current.template) || "modern",
      accent: (current && current.accent) || "#0a7a55"
    };
  }

  var biz = load(LS_BIZ, null);
  var invoices = load(LS_INVS, null);
  var current = load(LS_DRAFT, null);
  if (!biz) { biz = sampleBiz; store(LS_BIZ, biz); }
  if (!invoices) { invoices = []; store(LS_INVS, invoices); }
  if (!current) { current = sampleInvoice(); store(LS_DRAFT, current); }

  /* ---------- Tabs ---------- */
  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (x) { x.classList.toggle("active", x === t); });
      document.querySelectorAll(".tabpane").forEach(function (p) {
        p.classList.toggle("active", p.id === "tab-" + t.dataset.tab);
      });
      if (t.dataset.tab === "history") renderHistory();
    });
  });
  function showTab(name) {
    document.querySelector('.tab[data-tab="' + name + '"]').click();
  }

  /* ---------- Editor binding ---------- */
  var fields = {
    number: "f-number", statusOverride: "f-status", issueDate: "f-issue",
    dueDate: "f-due", clientName: "f-client", clientPhone: "f-clientPhone",
    clientAddr: "f-clientAddr", discount: "f-discount", discountType: "f-discountType",
    delivery: "f-delivery", vatRate: "f-vatRate", amountPaid: "f-paid", notes: "f-notes"
  };
  function fillForm() {
    Object.keys(fields).forEach(function (k) { $(fields[k]).value = current[k] == null ? "" : current[k]; });
    $("f-vatOn").checked = !!current.vatOn;
    $("f-accent").value = current.accent || "#0a7a55";
    $("modeInvoice").classList.toggle("active", current.mode !== "receipt");
    $("modeReceipt").classList.toggle("active", current.mode === "receipt");
    document.querySelectorAll(".tpl-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.tpl === current.template);
    });
    renderItems();
    renderDoc();
  }
  function readForm() {
    Object.keys(fields).forEach(function (k) { current[k] = $(fields[k]).value; });
    current.vatOn = $("f-vatOn").checked;
    current.accent = $("f-accent").value;
    current.items = [];
    document.querySelectorAll("#items .item-row").forEach(function (row) {
      current.items.push({
        desc: row.querySelector(".it-desc").value,
        qty: row.querySelector(".it-qty").value,
        price: row.querySelector(".it-price").value
      });
    });
    store(LS_DRAFT, current);
  }

  function renderItems() {
    var box = $("items");
    box.innerHTML = "";
    (current.items.length ? current.items : [{ desc: "", qty: 1, price: "" }])
      .forEach(function (it, i) {
        var row = document.createElement("div");
        row.className = "item-row";
        row.innerHTML =
          '<label>Description<input class="it-desc" type="text" placeholder="What did you sell?" autocomplete="off"></label>' +
          '<label>Qty<input class="it-qty" type="number" min="0" step="any" inputmode="decimal"></label>' +
          '<label>Unit price ₦<input class="it-price" type="number" min="0" step="any" inputmode="decimal"></label>' +
          '<button class="del-item" aria-label="Remove item">' + IC.icon("x", 18) + "</button>" +
          '<div class="item-amt"></div>';
        row.querySelector(".it-desc").value = it.desc || "";
        row.querySelector(".it-qty").value = it.qty == null ? 1 : it.qty;
        row.querySelector(".it-price").value = it.price == null ? "" : it.price;
        row.querySelector(".del-item").addEventListener("click", function () {
          readForm();
          current.items.splice(i, 1);
          if (!current.items.length) current.items = [{ desc: "", qty: 1, price: "" }];
          store(LS_DRAFT, current);
          renderItems(); renderDoc();
        });
        box.appendChild(row);
      });
    box.querySelectorAll("input").forEach(function (inp) {
      inp.addEventListener("input", function () { readForm(); renderDoc(); });
    });
  }

  Object.keys(fields).forEach(function (k) {
    $(fields[k]).addEventListener("input", function () { readForm(); renderDoc(); });
    $(fields[k]).addEventListener("change", function () { readForm(); renderDoc(); });
  });
  $("f-vatOn").addEventListener("change", function () { readForm(); renderDoc(); });
  $("f-accent").addEventListener("input", function () { readForm(); renderDoc(); });
  $("addItem").addEventListener("click", function () {
    readForm();
    current.items.push({ desc: "", qty: 1, price: "" });
    store(LS_DRAFT, current);
    renderItems(); renderDoc();
    var descs = document.querySelectorAll("#items .it-desc");
    descs[descs.length - 1].focus();
  });
  $("modeInvoice").addEventListener("click", function () { setMode("invoice"); });
  $("modeReceipt").addEventListener("click", function () { setMode("receipt"); });
  function setMode(m) {
    readForm();
    current.mode = m;
    if (m === "receipt") {
      var t = H.calcTotals(current);
      if (t.balance > 0) { current.amountPaid = t.total; $("f-paid").value = t.total; }
    }
    store(LS_DRAFT, current);
    fillForm();
  }
  document.querySelectorAll(".tpl-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      readForm();
      current.template = b.dataset.tpl;
      store(LS_DRAFT, current);
      fillForm();
    });
  });
  $("newBtn").addEventListener("click", function () {
    readForm();
    current = blankInvoice();
    store(LS_DRAFT, current);
    fillForm();
    $("savedNote").innerHTML = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Document rendering ---------- */
  function effectiveStatus(t) {
    if (current.mode === "receipt") return "Paid";
    return current.statusOverride && current.statusOverride !== "auto"
      ? current.statusOverride : t.status;
  }
  var lastStampStatus = null;
  function renderDoc() {
    var t = H.calcTotals(current);
    var status = effectiveStatus(t);
    var stampCls = status !== lastStampStatus ? " stamp-in" : "";
    lastStampStatus = status;
    var isReceipt = current.mode === "receipt";
    var doc = $("doc");
    doc.className = "doc tpl-" + (current.template || "modern");
    doc.style.setProperty("--accent", current.accent || "#0a7a55");

    var bizMeta = [biz.address, biz.phone, biz.email].filter(Boolean).join("\n");
    var headInner =
      '<div class="doc-head"><div>' +
        (biz.logo ? '<img class="doc-logo" src="' + biz.logo + '" alt="">' : "") +
        '<div class="biz-name">' + esc(biz.name || "Your Business") + "</div>" +
        (bizMeta ? '<div class="biz-meta">' + esc(bizMeta) + "</div>" : "") +
      "</div><div>" +
        '<div class="doc-title">' + (isReceipt ? "RECEIPT" : "INVOICE") + "</div>" +
        '<div class="doc-meta">' + esc(current.number || "") +
          "<br>Issued: " + esc(H.prettyDate(current.issueDate)) +
          (!isReceipt && current.dueDate ? "<br>Due: " + esc(H.prettyDate(current.dueDate)) : "") +
        "</div>" +
      "</div></div>";
    var head = current.template === "modern"
      ? '<div class="band">' + headInner + "</div>" : headInner;

    var rows = current.items.map(function (it, i) {
      return "<tr><td>" + esc(it.desc || "—") + '</td><td class="num">' +
        esc(it.qty === "" ? 0 : it.qty) + '</td><td class="num">' +
        H.fmtNGN(it.price) + '</td><td class="num">' + H.fmtNGN(t.lines[i]) + "</td></tr>";
    }).join("");

    var tRows = '<div class="t-row"><span>Subtotal</span><span>' + H.fmtNGN(t.subtotal) + "</span></div>";
    if (t.discount > 0) {
      tRows += '<div class="t-row"><span>Discount' +
        (current.discountType === "%" ? " (" + esc(current.discount) + "%)" : "") +
        "</span><span>−" + H.fmtNGN(t.discount) + "</span></div>";
    }
    if (t.vat > 0) {
      tRows += '<div class="t-row"><span>VAT (' + t.vatRate + '%)</span><span>' +
        H.fmtNGN(t.vat) + "</span></div>";
    }
    if (t.delivery > 0) {
      tRows += '<div class="t-row"><span>Delivery</span><span>' + H.fmtNGN(t.delivery) + "</span></div>";
    }
    tRows += '<div class="t-row grand"><span>Total</span><span>' + H.fmtNGN(t.total) + "</span></div>";
    if (t.paid > 0) {
      tRows += '<div class="t-row"><span>Amount paid</span><span>' + H.fmtNGN(t.paid) + "</span></div>";
    }
    if (!isReceipt) {
      tRows += '<div class="t-row balance"><span>Balance due</span><span>' +
        H.fmtNGN(Math.max(0, t.balance)) + "</span></div>";
    }

    var paybox = "";
    if (biz.bankName || biz.accountNumber) {
      paybox = '<div class="paybox"><span class="lbl">Pay by bank transfer</span>' +
        '<div class="acct">' + esc(biz.accountNumber) + "</div>" +
        "<div>" + esc(biz.bankName) +
        (biz.accountName ? " · " + esc(biz.accountName) : "") + "</div></div>";
    }

    doc.innerHTML = head +
      '<div class="stamp ' + status + stampCls + '">' + status.toUpperCase() + "</div>" +
      '<div class="billto"><span class="lbl">' + (isReceipt ? "Received from" : "Billed to") + "</span>" +
        '<div class="who">' + esc(current.clientName || "Client name") + "</div>" +
        ((current.clientAddr || current.clientPhone)
          ? '<div class="sub">' + esc([current.clientAddr, current.clientPhone].filter(Boolean).join("\n")) + "</div>" : "") +
      "</div>" +
      "<table><thead><tr><th>Description</th><th class=\"num\">Qty</th>" +
      "<th class=\"num\">Unit price</th><th class=\"num\">Amount</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table>" +
      '<div class="totals">' + tRows + "</div>" +
      '<div class="words"><span class="lbl">Amount in words</span>' +
        esc(H.amountInWords(t.total)) + "</div>" +
      paybox +
      (current.notes ? '<div class="notes">' + esc(current.notes) + "</div>" : "") +
      '<div class="thanks">Thank you for your business.</div>';

    /* per-item amounts in the form */
    document.querySelectorAll("#items .item-amt").forEach(function (el, i) {
      el.textContent = t.lines[i] ? "= " + H.fmtNGN(t.lines[i]) : "";
    });
    $("balanceOut").textContent = H.fmtNGN(Math.max(0, t.balance));
    var chip = $("previewStatus");
    chip.textContent = status;
    chip.className = "status-chip " + status;
  }

  /* ---------- Actions ---------- */
  $("saveBtn").addEventListener("click", function () {
    readForm();
    var idx = invoices.findIndex(function (i) { return i.id === current.id; });
    var copy = JSON.parse(JSON.stringify(current));
    if (idx >= 0) invoices[idx] = copy; else invoices.unshift(copy);
    if (store(LS_INVS, invoices)) {
      note($("savedNote"), "checkCircle", "Saved " + current.number + " — find it in History.");
    } else {
      note($("savedNote"), "alert", "Could not save — device storage is full. Delete old invoices or the logo.", true);
    }
    updateHistCount();
  });
  $("printBtn").addEventListener("click", function () { readForm(); renderDoc(); window.print(); });

  $("shareBtn").addEventListener("click", function () {
    readForm();
    var t = H.calcTotals(current);
    var text = H.shareSummary(biz, current, t);
    if (navigator.share) {
      navigator.share({
        title: (current.mode === "receipt" ? "Receipt " : "Invoice ") + current.number,
        text: text
      }).catch(function () {});
    } else {
      note($("savedNote"), "alert", "Sharing isn't supported in this browser — use Print / PDF or WhatsApp summary.", true);
    }
  });
  $("waBtn").addEventListener("click", function () {
    readForm();
    var t = H.calcTotals(current);
    var text = H.shareSummary(biz, current, t);
    window.open(H.waLink(current.clientPhone, text), "_blank");
  });

  /* ---------- History ---------- */
  function updateHistCount() {
    $("histCount").textContent = invoices.length ? String(invoices.length) : "";
  }
  function renderHistory() {
    var q = ($("histSearch").value || "").toLowerCase();
    var s = H.summarise(invoices);
    $("sumOutstanding").textContent = H.fmtNGNShort(s.outstanding);
    $("sumUnpaid").textContent = s.unpaidCount
      ? s.unpaidCount + " invoice" + (s.unpaidCount > 1 ? "s" : "") + " not fully paid" : "all settled";
    $("sumPaidMonth").textContent = H.fmtNGNShort(s.paidThisMonth);

    var list = invoices.filter(function (inv) {
      return !q || (inv.clientName || "").toLowerCase().includes(q) ||
        (inv.number || "").toLowerCase().includes(q);
    });
    $("histEmpty").style.display = invoices.length ? "none" : "";
    var box = $("histList");
    box.innerHTML = "";
    list.forEach(function (inv) {
      var t = H.calcTotals(inv);
      var status = inv.mode === "receipt" ? "Paid"
        : (inv.statusOverride && inv.statusOverride !== "auto" ? inv.statusOverride : t.status);
      var el = document.createElement("div");
      el.className = "hist-item";
      el.innerHTML =
        '<div class="hist-top"><div>' +
          '<div class="hist-who">' + esc(inv.clientName || "(no client)") + "</div>" +
          '<div class="hist-meta">' + (inv.mode === "receipt" ? "Receipt" : "Invoice") + " " +
            esc(inv.number) + " · " + esc(H.prettyDate(inv.issueDate)) + "</div>" +
          '<span class="status-chip ' + status + '">' + status + "</span>" +
        '</div><div><div class="hist-total">' + H.fmtNGNShort(t.total) + "</div>" +
          (t.balance > 0 ? '<div class="hist-meta">balance ' + H.fmtNGNShort(t.balance) + "</div>" : "") +
        "</div></div>" +
        '<div class="hist-actions">' +
          '<button class="btn" data-act="open">' + IC.icon("openDoc", 17) + ' Open</button>' +
          '<button class="btn" data-act="dup">' + IC.icon("copy", 17) + ' Duplicate</button>' +
          (t.balance > 0 ? '<button class="btn" data-act="paid">' + IC.icon("checkCircle", 17) + ' Mark paid</button>' : "") +
          '<button class="btn danger" data-act="del">' + IC.icon("trash", 17) + ' Delete</button>' +
        "</div>";
      el.querySelectorAll("[data-act]").forEach(function (btn) {
        btn.addEventListener("click", function () { histAction(btn.dataset.act, inv); });
      });
      box.appendChild(el);
    });
    if (invoices.length && !list.length) {
      box.innerHTML = '<div class="hint center no-match">' + IC.icon("search", 34) + '<span>Nothing matches that search.</span></div>';
    }
  }
  function histAction(act, inv) {
    if (act === "open") {
      current = JSON.parse(JSON.stringify(inv));
      store(LS_DRAFT, current);
      fillForm(); showTab("editor");
    } else if (act === "dup") {
      var copy = JSON.parse(JSON.stringify(inv));
      copy.id = uid();
      copy.number = H.nextInvoiceNumber(invoices.map(function (i) { return i.number; }));
      copy.issueDate = H.todayISO();
      copy.dueDate = H.addDaysISO(copy.issueDate, 7);
      copy.amountPaid = 0;
      copy.statusOverride = "auto";
      copy.mode = "invoice";
      invoices.unshift(copy);
      store(LS_INVS, invoices);
      current = JSON.parse(JSON.stringify(copy));
      store(LS_DRAFT, current);
      fillForm(); updateHistCount(); showTab("editor");
    } else if (act === "paid") {
      var t = H.calcTotals(inv);
      inv.amountPaid = t.total;
      inv.statusOverride = "auto";
      store(LS_INVS, invoices);
      if (current.id === inv.id) { current.amountPaid = t.total; store(LS_DRAFT, current); fillForm(); }
      renderHistory();
    } else if (act === "del") {
      if (!confirm("Delete " + inv.number + " for " + (inv.clientName || "this client") + "?")) return;
      invoices = invoices.filter(function (i) { return i.id !== inv.id; });
      store(LS_INVS, invoices);
      updateHistCount(); renderHistory();
    }
  }
  $("histSearch").addEventListener("input", renderHistory);

  /* ---------- Business ---------- */
  var bizFields = {
    name: "b-name", address: "b-address", phone: "b-phone", email: "b-email",
    bankName: "b-bank", accountNumber: "b-acct", accountName: "b-acctName"
  };
  function fillBiz() {
    Object.keys(bizFields).forEach(function (k) { $(bizFields[k]).value = biz[k] || ""; });
    var img = $("bizLogoImg");
    if (biz.logo) { img.src = biz.logo; img.hidden = false; $("bizLogoRemove").hidden = false; }
    else { img.hidden = true; $("bizLogoRemove").hidden = true; }
  }
  function readBiz() {
    Object.keys(bizFields).forEach(function (k) { biz[k] = $(bizFields[k]).value.trim(); });
  }
  Object.keys(bizFields).forEach(function (k) {
    $(bizFields[k]).addEventListener("input", function () {
      readBiz(); store(LS_BIZ, biz); renderDoc();
    });
  });
  $("bizSave").addEventListener("click", function () {
    readBiz();
    if (store(LS_BIZ, biz)) note($("bizSaved"), "checkCircle", "Business saved on this device.");
    else note($("bizSaved"), "alert", "Could not save — device storage is full (logo may be too big).", true);
    renderDoc();
  });
  $("bizLogoRemove").addEventListener("click", function () {
    biz.logo = ""; store(LS_BIZ, biz); fillBiz(); renderDoc();
  });
  $("bizLogoFile").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        /* downscale to max 480px wide so localStorage stays happy */
        var scale = Math.min(1, 480 / img.width, 480 / img.height);
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        var dataUrl = c.toDataURL("image/png");
        if (dataUrl.length > 400000) dataUrl = c.toDataURL("image/jpeg", 0.85);
        if (dataUrl.length > 600000) {
          note($("bizSaved"), "alert", "That logo is too large even after shrinking — try a simpler image.", true);
          return;
        }
        biz.logo = dataUrl;
        if (!store(LS_BIZ, biz)) {
          biz.logo = "";
          note($("bizSaved"), "alert", "Device storage is full — logo not saved.", true);
          return;
        }
        fillBiz(); renderDoc();
        note($("bizSaved"), "checkCircle", "Logo added.");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  });

  /* ---------- Init ---------- */
  fillBiz();
  fillForm();
  updateHistCount();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (r) { r.update().catch(function () {}); }).catch(function () {});
  }
})();

/* SW update: reload once when a new version takes over. */
if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
  var __hadSW = !!navigator.serviceWorker.controller, __relSW = false;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (__hadSW && !__relSW) { __relSW = true; location.reload(); }
  });
}
