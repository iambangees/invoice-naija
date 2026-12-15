/* Invoice Naija icon registry — custom SVG icons, zero emoji UI (UMD).
   Same Bangees icon system as the hub/CutLab: 24px grid, 1.8 stroke,
   rounded caps/joins, currentColor. Brand marks are filled paths.
   Self-contained copy so the PWA works offline. */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.InvoiceIcons = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var F = ' fill="currentColor" stroke="none"';
  var ICONS = {
    receipt: '<path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21Z"/><path d="M9 7.5h6M9 11h6M9 14.5h3.6"/><path d="m14.2 16.8 1.3 1.3 2.3-2.6"/>',
    shieldCheck: '<path d="M12 3 5 5.4v5.4c0 4.6 2.9 8.2 7 10.2 4.1-2 7-5.6 7-10.2V5.4Z"/><path d="m8.8 11.8 2.3 2.3 4.2-4.6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.5"'+F+'/>',
    pencil: '<path d="M4 20l1-4L16.6 4.4a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="m14.8 6.2 3 3"/>',
    folder: '<path d="M3.5 6.5A1.5 1.5 0 0 1 5 5h4l2 2.5h8A1.5 1.5 0 0 1 20.5 9v8.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5Z"/><path d="M3.5 10h17"/>',
    store: '<path d="M4.5 9.5 5.8 4h12.4l1.3 5.5a3.4 3.4 0 0 1-6.7.8 3.4 3.4 0 0 1-6.6 0 3.4 3.4 0 0 1-1.7-.8Z"/><path d="M5.5 13.2V20h13v-6.8"/><path d="M9.5 20v-4.5h5V20"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    save: '<path d="M5 3.5h11L20.5 8v11a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19v-14A1.5 1.5 0 0 1 5 3.5Z"/><path d="M7.5 3.5v5h8v-5"/><rect x="7" y="14" width="10" height="6.5" rx="1"/>',
    printer: '<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 13.5h10v7H7Z"/><path d="M9.5 17h5"/><circle cx="17.6" cy="11" r="1"'+F+'/>',
    share: '<path d="M12 15.5v-11"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M5 13.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-5.5"/>',
    search: '<circle cx="11" cy="11" r="6.8"/><path d="m20.6 20.6-4.7-4.7"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><circle cx="9" cy="9.5" r="1.7"/><path d="m4.5 17.5 4.8-4.8 3.4 3.4 3-3 4.8 4.4"/>',
    bank: '<path d="m3 9.5 9-5.5 9 5.5"/><path d="M4.5 9.5v.01M19.5 9.5v.01" stroke-width="2.6"/><path d="M6 12v6M10 12v6M14 12v6M18 12v6"/><path d="M3.5 20.5h17"/>',
    user: '<circle cx="12" cy="8.2" r="3.7"/><path d="M5 20.2c.9-3.3 3.6-5 7-5s6.1 1.7 7 5"/>',
    list: '<path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="2.6"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 1.6-2.1-.4-1.2.5-2.4 1.8-2.4H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5Z"/><circle cx="7.6" cy="10.4" r="1.15"'+F+'/><circle cx="11" cy="7.2" r="1.15"'+F+'/><circle cx="15.6" cy="9" r="1.15"'+F+'/>',
    check: '<path d="m4.5 12.5 5 5L19.5 6.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.4 2.6 2.6 5-5.4"/>',
    alert: '<path d="M12 4 2.8 20h18.4Z"/><path d="M12 10v4.4"/><path d="M12 17.4h.01" stroke-width="2.6"/>',
    trash: '<path d="M4.5 6h15"/><path d="M9.5 6V4.2A1.2 1.2 0 0 1 10.7 3h2.6a1.2 1.2 0 0 1 1.2 1.2V6"/><path d="m6.2 6 .9 13.2A1.8 1.8 0 0 0 8.9 21h6.2a1.8 1.8 0 0 0 1.8-1.8L17.8 6"/><path d="M10 10.5v6M14 10.5v6"/>',
    copy: '<rect x="9" y="9" width="11.5" height="11.5" rx="2.2"/><path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 3h9A1.5 1.5 0 0 1 15.5 4.5v.5"/>',
    openDoc: '<path d="M6.5 2.8h7L18.5 8v12.2a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.2V4.3A1.5 1.5 0 0 1 6.5 2.8Z"/><path d="M13.5 2.8V8h5"/><path d="M8.5 13h7M8.5 16.5h4.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h12v3"/><path d="M4 7.5V18a2 2 0 0 0 2 2h13.5a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5Z"/><circle cx="16.8" cy="14" r="1.2"'+F+'/>',
    eye: '<path d="M2.5 12S6 5.2 12 5.2 21.5 12 21.5 12 18 18.8 12 18.8 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1"'+F+'/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowRight: '<path d="M4.5 12h15"/><path d="m14 6 6 6-6 6"/>',
    sparkles: '<path d="M11 3.5l1.7 5 5 1.7-5 1.7L11 17l-1.7-5.1-5-1.7 5-1.7Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
    /* WhatsApp brand mark (filled) */
    whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.884 9.884 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"'+F+'/>'
  };

  function icon(name, size, cls) {
    var body = ICONS[name] || ICONS.receipt;
    size = size || 20;
    return '<svg class="ic' + (cls ? " " + cls : "") + '" width="' + size +
      '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + "</svg>";
  }

  /* Hydrate <span data-icon="name" data-size="20"></span> placeholders. */
  function hydrate(scope) {
    (scope || document).querySelectorAll("[data-icon]").forEach(function (el) {
      if (el.dataset.done) return;
      el.innerHTML = icon(el.dataset.icon, +(el.dataset.size || 20));
      el.dataset.done = "1";
    });
  }

  return { ICONS: ICONS, icon: icon, hydrate: hydrate };
});
