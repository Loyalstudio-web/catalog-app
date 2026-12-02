/* Admin: build a personal link for a client and send it on WhatsApp.
   Recent links are kept in this browser's storage only. */
(function () {
  'use strict';

  var CFG = window.LOYAL_CONFIG;
  var LL = window.LoyalLink;
  var UI = window.LoyalUI;
  var h = UI.h;
  var $ = function (s) { return document.querySelector(s); };
  var HISTORY_KEY = 'loyal.admin.history.v1';

  var f = {
    name: $('#f-name'), date: $('#f-date'), time: $('#f-time'),
    venue: $('#f-venue'), pkg: $('#f-pkg'), phone: $('#f-phone'),
  };
  var current = null;   // entry shown in the result card
  var editingId = null; // entry being edited, if any

  /* ---------- storage ---------- */
  function loadHistory() {
    try {
      var list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(list) ? list.filter(function (e) { return e && e.url && e.name; }) : [];
    } catch (e) { return []; }
  }
  function saveHistory() {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 300))); } catch (e) { /* ignore */ }
  }
  var history = loadHistory();

  /* ---------- where links point ---------- */
  function isLocal() {
    return location.protocol === 'file:' ||
      /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);
  }
  // Client pages live at view.html next to this admin page (or under siteUrl if set).
  function linkBase() {
    var root = CFG.siteUrl ? new URL(CFG.siteUrl.replace(/\/?$/, '/'), location.href) : location.href;
    return new URL('view.html', root).href;
  }

  // WhatsApp remembers the preview card of every link it has seen. A short creation stamp
  // (&s=...) makes each proposal's link new, so WhatsApp always builds a fresh card.
  // The client page ignores it.
  function uniqueUrl(url) {
    var u = new URL(url);
    u.searchParams.set('s', Date.now().toString(36));
    return u.href;
  }

  /* ---------- helpers ---------- */
  function code(t) { return h('code', null, t); }
  function pkgName(id) {
    var p = CFG.packages.find(function (x) { return x.id === id; });
    return p ? p.name : '';
  }
  function cleanPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (!d) return '';
    var cc = String(CFG.defaultCountryCode || '');
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    if (d.length === 10 && cc) d = cc + d;
    return d;
  }
  function shareText(e) {
    return String(CFG.shareMessage || '{link}').replace(/\{name\}/g, e.name).replace(/\{link\}/g, e.url);
  }
  function describe(e) {
    return [UI.fmtDate(e.date) + (e.time ? ' · ' + UI.fmtTime(e.time) : ''), e.venue].join(' · ');
  }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copy(text, msg) {
    function fallback() {
      var ta = h('textarea', { style: 'position:fixed;opacity:0' });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Press and hold to copy'); }
      ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(msg); }, fallback);
    } else fallback();
  }

  /* ---------- warnings ---------- */
  function renderWarnings() {
    var w = [];
    if (!/^\d{10,15}$/.test(String(CFG.studio.whatsapp || ''))) {
      w.push(['Your WhatsApp number isn’t set yet, so the client’s “Confirm on WhatsApp” button can’t reach you. Set ', code('whatsapp'), ' in ', code('js/config.js'), '.']);
    }
    if (CFG.samplePrices) {
      w.push(['Add-on prices are still sample values. Put your real prices in ', code('js/config.js'), ', then set ', code('samplePrices: false'), '.']);
    }
    if (isLocal() && !CFG.siteUrl) {
      w.push(['You’re running this on your own computer, so links made here only open on this computer. Create proposals from the published app.']);
    }
    $('#warns').replaceChildren.apply($('#warns'), w.map(function (parts) {
      return h('div', { class: 'warn', role: 'note' }, h('span', { 'aria-hidden': 'true' }, '⚠️'), h('span', null, parts));
    }));
  }

  /* ---------- form ---------- */
  CFG.packages.forEach(function (p) {
    f.pkg.append(h('option', { value: p.id }, p.name + ' — ' + UI.inr(p.price)));
  });

  function setError(field, msg) {
    $('#f-error').textContent = msg;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function clearErrors() {
    $('#f-error').textContent = '';
    Object.keys(f).forEach(function (k) { f[k].removeAttribute('aria-invalid'); });
  }
  function resetForm() {
    $('#form').reset();
    clearErrors();
    editingId = null;
    $('#f-submit').textContent = 'Create proposal';
  }

  $('#form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    clearErrors();
    if (!f.name.value.trim()) return setError(f.name, 'Please enter the client name.');
    if (!f.date.value) return setError(f.date, 'Please choose the wedding date.');
    if (!f.venue.value.trim()) return setError(f.venue, 'Please enter the venue.');

    var data;
    try {
      data = LL.validate({ name: f.name.value, date: f.date.value, time: f.time.value, venue: f.venue.value, pkg: f.pkg.value });
    } catch (err) {
      return setError(null, err.message);
    }
    var entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      created: new Date().toISOString(),
      name: data.name, date: data.date, time: data.time, venue: data.venue, pkg: data.pkg,
      phone: cleanPhone(f.phone.value),
      url: uniqueUrl(LL.buildUrl(linkBase(), data)),
    };
    history = [entry].concat(history.filter(function (e) { return e.id !== editingId; }));
    saveHistory();
    resetForm();
    renderHistory();
    showResult(entry);
  });
  $('#f-clear').addEventListener('click', resetForm);

  /* ---------- result card ---------- */
  function updateWa() {
    if (!current) return;
    var msg = $('#r-msg').value;
    $('#r-wa').href = UI.waLink(current.phone, msg);
    // WhatsApp's send link garbles emojis outside the basic range (most modern emojis)
    $('#r-emoji-warn').hidden = !/[\uD800-\uDFFF]/.test(msg);
  }
  function showResult(e) {
    current = e;
    var card = $('#result');
    card.hidden = false;
    $('#r-for').textContent = e.name + ' · ' + describe(e) + (e.pkg ? ' · ' + pkgName(e.pkg) : '');
    $('#r-link').value = e.url;
    $('#r-msg').value = shareText(e);
    $('#r-open').href = e.url;
    updateWa();
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    card.focus({ preventScroll: true });
  }
  $('#r-msg').addEventListener('input', updateWa);
  $('#r-copy').addEventListener('click', function () { if (current) copy(current.url, 'Link copied'); });
  if (navigator.share) {
    $('#r-share').hidden = false;
    $('#r-share').addEventListener('click', function () {
      if (current) navigator.share({ title: CFG.studio.name, text: $('#r-msg').value }).catch(function () { /* cancelled */ });
    });
  }

  /* ---------- history ---------- */
  function historyItem(e) {
    var pkg = pkgName(e.pkg);
    return h('li', null,
      h('div', null,
        h('h3', null, e.name),
        h('p', { class: 'meta' }, describe(e) + (pkg ? ' · ' + pkg : ''))),
      h('div', { class: 'acts' },
        h('button', { type: 'button', class: 'chip-btn', onclick: function () { copy(e.url, 'Link copied'); } }, UI.icon('copy'), 'Copy'),
        h('a', { class: 'chip-btn', href: UI.waLink(e.phone, shareText(e)), target: '_blank', rel: 'noopener' }, UI.icon('whatsapp'), 'Send'),
        h('a', { class: 'chip-btn', href: e.url, target: '_blank', rel: 'noopener' }, UI.icon('open'), 'Open'),
        h('button', { type: 'button', class: 'chip-btn', onclick: function () { editEntry(e); } }, UI.icon('edit'), 'Edit'),
        h('button', { type: 'button', class: 'chip-btn danger', 'aria-label': 'Delete ' + e.name, onclick: function () { deleteEntry(e); } }, UI.icon('trash'))));
  }
  function renderHistory() {
    var q = $('#search').value.trim().toLowerCase();
    var list = history.filter(function (e) {
      return !q || (e.name + ' ' + e.venue).toLowerCase().indexOf(q) !== -1;
    });
    $('#history').replaceChildren.apply($('#history'), list.map(historyItem));
    $('#history-empty').hidden = history.length > 0;
    $('#search-wrap').hidden = history.length < 6;
  }
  function editEntry(e) {
    f.name.value = e.name;
    f.date.value = e.date;
    f.time.value = e.time || '';
    f.venue.value = e.venue;
    f.pkg.value = e.pkg || '';
    f.phone.value = e.phone || '';
    editingId = e.id;
    $('#f-submit').textContent = 'Update proposal';
    $('#form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    f.name.focus({ preventScroll: true });
    toast('Editing — the old link will still open, so send the new one');
  }
  function deleteEntry(e) {
    if (!confirm('Remove ' + e.name + ' from this list?\n(The link itself will keep working.)')) return;
    history = history.filter(function (x) { return x.id !== e.id; });
    saveHistory();
    renderHistory();
    if (current && current.id === e.id) { $('#result').hidden = true; current = null; }
  }
  $('#search').addEventListener('input', renderHistory);

  /* ---------- install as an app ---------- */
  var installPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    installPrompt = e;
    $('#install').hidden = false;
  });
  $('#install').addEventListener('click', function () {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.finally(function () { installPrompt = null; $('#install').hidden = true; });
  });
  window.addEventListener('appinstalled', function () { $('#install').hidden = true; toast('Installed'); });
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !navigator.standalone) $('#ios-hint').hidden = false;

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline support is optional */ });
  }

  /* ---------- start ---------- */
  renderWarnings();
  renderHistory();
  UI.fill(document);
})();
