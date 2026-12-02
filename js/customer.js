/* Customer page: reads the client's details from the link (?c=...),
   shows the packages, lets them add extras, and sends the selection on WhatsApp. */
(function () {
  'use strict';

  var CFG = window.LOYAL_CONFIG;
  var LL = window.LoyalLink;
  var UI = window.LoyalUI;
  var h = UI.h, inr = UI.inr;
  var $ = function (s) { return document.querySelector(s); };

  if (!CFG || !LL || !UI) {
    document.body.prepend(UI ? UI.h('p', { class: 'notice', style: 'margin:24px' }, 'Settings could not be loaded. Check js/config.js for a typing mistake.') : document.createTextNode('Settings could not be loaded.'));
    return;
  }

  var packages = CFG.packages;
  function byId(id) { return packages.find(function (p) { return p.id === id; }); }
  function maxQty(a) { return a.type === 'qty' ? a.max || 10 : 1; }
  function addonsFor(pkgId) { return CFG.addons.filter(function (a) { return (a.hideFor || []).indexOf(pkgId) === -1; }); }

  /* ---------- who is this page for? ---------- */
  var token = new URLSearchParams(location.search).get('c') || '';
  var client = token ? LL.decode(token) : null;
  var badLink = Boolean(token) && !client;
  // When the studio picks a package for the client, the link shows ONLY that package
  // (no switcher, no comparison). With no package picked, the client can compare all.
  var locked = client && byId(client.pkg) ? client.pkg : '';

  /* ---------- selection, remembered per link on this device ---------- */
  var storeKey = 'loyal.selection.' + (token || 'general');
  var state = { pkg: locked || packages[0].id, addons: {} };
  try {
    var saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
    if (!locked && saved && byId(saved.pkg)) state.pkg = saved.pkg;
    if (saved && saved.addons && typeof saved.addons === 'object') {
      CFG.addons.forEach(function (a) {
        var q = Number(saved.addons[a.id]);
        if (Number.isInteger(q) && q > 0) state.addons[a.id] = Math.min(q, maxQty(a));
      });
    }
  } catch (e) { /* storage blocked: start fresh */ }
  function save() { try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  function compute() {
    var pkg = byId(state.pkg);
    var total = pkg.price;
    var lines = [];
    addonsFor(pkg.id).forEach(function (a) {
      var q = state.addons[a.id] || 0;
      if (!q) return;
      var amount = a.price * q;
      total += amount;
      lines.push({ label: a.type === 'qty' ? q + ' × ' + a.name : a.name, amount: amount });
    });
    return { pkg: pkg, lines: lines, total: total };
  }

  /* ---------- WhatsApp messages ---------- */
  function clientLines() {
    if (!client) return [];
    return [
      '*Name:* ' + client.name,
      '*Date:* ' + UI.fmtDate(client.date) + (client.time ? ' · ' + UI.fmtTime(client.time) : ''),
      '*Venue:* ' + client.venue,
    ];
  }
  function confirmMessage() {
    var c = compute();
    var out = ['Hello ' + CFG.studio.name + '!', client ? 'We would like to go ahead with this wedding package:' : 'I am interested in this wedding package:', ''];
    if (client) out = out.concat(clientLines(), ['']);
    out.push('*Package:* ' + c.pkg.name + ' — ' + inr(c.pkg.price));
    if (c.lines.length) {
      out.push('*Add-ons:*');
      c.lines.forEach(function (l) { out.push('• ' + l.label + ' — ' + inr(l.amount)); });
    }
    out.push('', '*Estimated total:* ' + inr(c.total));
    if (client) out.push('', location.href);
    return out.join('\n');
  }
  function questionMessage() {
    var out = ['Hello ' + CFG.studio.name + '! I have a question about my wedding package.'];
    if (client) out = out.concat([''], clientLines());
    return out.join('\n');
  }
  function wa(text) { return UI.waLink(CFG.studio.whatsapp, text); }

  /* ---------- hero ---------- */
  function logo() {
    return h('img', { src: 'assets/img/logo.png', alt: CFG.studio.name + ' logo', width: 277, height: 360 });
  }
  function fact(icon, label, value) {
    return h('li', { class: 'fact' }, UI.icon(icon), h('small', null, label), h('strong', null, value));
  }
  /* Opened without a valid personal link: no catalog, just a pointer back to the studio. */
  function renderNoClient() {
    $('#hero').append(h('div', { class: 'wrap no-client' },
      h('div', { class: 'brand' }, h('div', { class: 'badge lg' }, logo()), h('span', { class: 'brand-name' }, CFG.studio.name)),
      h('h1', { class: 'hero-names is-tagline' }, badLink ? 'This link looks incomplete' : 'Your personal package page'),
      h('p', { class: 'hero-sub' }, badLink
        ? 'Part of the link seems to be missing. Please ask ' + CFG.studio.name + ' to send it again.'
        : 'This page opens from the personal link ' + CFG.studio.name + ' sends you on WhatsApp.'),
      h('div', { class: 'hero-cta' },
        h('a', { class: 'btn btn-gold', href: wa(badLink ? 'Hello ' + CFG.studio.name + '! My package link isn’t opening. Could you send it again?' : 'Hello ' + CFG.studio.name + '! I would like to know about your wedding packages.'), target: '_blank', rel: 'noopener' },
          UI.icon('whatsapp'), 'Message us on WhatsApp'))));
    document.querySelector('main').hidden = true;
    $('#footer').hidden = true;
    $('#sticky').remove();
  }

  function renderHero() {
    var copy = h('div', { class: 'hero-copy' },
      h('p', { class: 'eyebrow hero-eyebrow' }, 'Prepared for'),
      h('h1', { class: 'hero-names' }, client.name),
      h('p', { class: 'hero-sub' }, 'Your wedding package from ' + CFG.studio.name),
      h('ul', { class: 'facts' },
        fact('calendar', 'Date', UI.fmtDate(client.date)),
        client.time ? fact('clock', 'Time', UI.fmtTime(client.time)) : null,
        fact('pin', 'Venue', client.venue)));
    var days = UI.daysUntil(client.date);
    if (days === 0) copy.append(h('p', { class: 'countdown' }, 'Today is the big day'));
    else if (days > 0) copy.append(h('p', { class: 'countdown' }, h('b', null, days), days === 1 ? ' day to go' : ' days to go'));
    copy.append(h('div', { class: 'hero-cta' },
      h('a', { class: 'btn btn-gold', href: '#packages' }, locked ? 'See your package' : 'View packages')));

    var arch = h('figure', { class: 'arch', style: 'margin:0 auto' },
      h('img', { src: 'assets/img/hero-arch.jpg', alt: 'A couple at their wedding reception, photographed by ' + CFG.studio.name, width: 760, height: 873, fetchpriority: 'high' }),
      h('figcaption', { class: 'arch-caption' }, CFG.studio.tagline));

    $('#hero').append(h('div', { class: 'wrap' },
      h('div', { class: 'brand' }, h('div', { class: 'badge' }, logo()), h('span', { class: 'brand-name' }, CFG.studio.name)),
      h('div', { class: 'hero-grid' }, copy, arch)));
  }

  /* ---------- portfolio strip ---------- */
  function renderGallery() {
    var items = CFG.gallery || [];
    if (!items.length) { $('#work').hidden = true; return; }
    $('#strip').append.apply($('#strip'), items.map(function (g) {
      return h('figure', { class: g.arch ? 'is-arch' : null },
        h('img', { src: g.src, alt: g.alt || '', width: g.w, height: g.h, loading: 'lazy', decoding: 'async', style: g.pos ? 'object-position:' + g.pos : null }));
    }));
  }

  /* ---------- package picker + detail ---------- */
  function renderPicker() {
    if (locked) {
      // one package only: no switcher, no comparison table
      $('#picker').hidden = true;
      $('#compare').hidden = true;
      $('#packages-h').textContent = 'Your Package';
      $('#packages-intro').textContent = 'Everything included in ' + byId(locked).name + ', prepared for you.';
      return;
    }
    var picker = $('#picker');
    packages.forEach(function (p) {
      picker.append(h('button', { type: 'button', class: 'pick', role: 'radio', 'aria-checked': 'false', 'data-id': p.id, onclick: function () { choose(p.id); } },
        h('span', null, p.short || p.name),
        h('strong', null, inr(p.price))));
    });
    picker.addEventListener('keydown', function (e) {
      var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      var i = packages.findIndex(function (p) { return p.id === state.pkg; });
      var next = packages[(i + step + packages.length) % packages.length];
      choose(next.id);
      picker.querySelector('[data-id="' + next.id + '"]').focus();
    });
  }
  function syncPicker() {
    document.querySelectorAll('#picker .pick').forEach(function (b) {
      var on = b.getAttribute('data-id') === state.pkg;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }

  function checklist(items) {
    return h('ul', { class: 'checks' }, (items || []).map(function (t) { return h('li', null, UI.icon('check'), h('span', null, t)); }));
  }
  function renderDetail() {
    var p = byId(state.pkg);
    // Gold-on-black title panel; diamonds mark the tier (1 = first package, 2 = second, ...)
    var tier = packages.indexOf(p) + 1;
    var cover = h('div', { class: 'pkg-cover' },
      h('div', { class: 'pkg-title' },
        locked ? h('span', { class: 'pkg-flag' }, 'Prepared for you') : null,
        h('small', null, CFG.studio.name),
        h('h3', null, p.name),
        h('span', { class: 'pkg-orn', 'aria-hidden': 'true' }, h('i'), new Array(tier + 1).join('◆'), h('i'))));
    var body = h('div', { class: 'pkg-body' },
      h('div', { class: 'price-row' }, h('small', null, 'Package amount'), h('strong', null, inr(p.price))),
      h('div', { class: 'block block-wide' },
        h('h4', { class: 'eyebrow block-label' }, 'Coverage'),
        h('ul', { class: 'chips' }, p.coverage.map(function (c) { return h('li', null, c); }))),
      h('div', { class: 'block' }, h('h4', { class: 'tape sm' }, 'What’s Included'), checklist(p.included)),
      h('div', { class: 'block' }, h('h4', { class: 'tape sm' }, 'Outdoor Shoot'), checklist(p.outdoor)));
    $('#pkg-detail').replaceChildren(h('article', { class: 'pkg', 'aria-label': p.name }, cover, body));
  }

  function renderCompare() {
    function cell(v, id) {
      var text = v === '✓' ? [h('span', { 'aria-hidden': 'true' }, '✓'), h('span', { class: 'sr-only' }, 'Included')]
        : v === '—' ? [h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'sr-only' }, 'Not included')]
        : v;
      return h('td', { 'data-col': id }, text);
    }
    var head = h('tr', null, h('th', { scope: 'col' }, h('span', { class: 'sr-only' }, 'Feature')),
      packages.map(function (p) { return h('th', { scope: 'col', 'data-col': p.id }, p.short || p.name); }));
    var rows = (CFG.compare || []).map(function (r) {
      return h('tr', null, h('th', { scope: 'row' }, r.label), packages.map(function (p, i) { return cell(r.values[i] || '', p.id); }));
    });
    var foot = h('tr', null, h('th', { scope: 'row' }, 'Package amount'),
      packages.map(function (p) { return h('td', { 'data-col': p.id }, inr(p.price)); }));
    $('#compare-table').replaceChildren(h('table', null, h('thead', null, head), h('tbody', null, rows), h('tfoot', null, foot)));
    if (!rows.length) $('#compare').hidden = true;
  }
  function syncCompare() {
    document.querySelectorAll('#compare-table [data-col]').forEach(function (c) {
      c.classList.toggle('is-current', c.getAttribute('data-col') === state.pkg);
    });
  }

  /* ---------- add-ons ---------- */
  function addonRow(a) {
    var q = state.addons[a.id] || 0;
    var titleId = 'addon-' + a.id;
    var control;
    if (a.type === 'qty') {
      control = h('div', { class: 'stepper', role: 'group', 'aria-labelledby': titleId },
        h('button', { type: 'button', 'data-step': '-1', 'aria-label': 'Remove one', 'aria-disabled': String(q <= 0) }, UI.icon('minus')),
        h('output', { 'aria-live': 'polite' }, String(q)),
        h('button', { type: 'button', 'data-step': '1', 'aria-label': 'Add one', 'aria-disabled': String(q >= maxQty(a)) }, UI.icon('plus')));
      control.addEventListener('click', function (e) {
        var btn = e.target.closest('button');
        if (btn) setQty(a, (state.addons[a.id] || 0) + Number(btn.getAttribute('data-step')));
      });
    } else {
      control = h('input', { type: 'checkbox', class: 'switch', 'aria-labelledby': titleId });
      control.checked = q > 0;
      control.addEventListener('change', function () { setQty(a, control.checked ? 1 : 0); });
    }
    var li = h('li', { class: 'addon' + (q ? ' on' : '') + (a.type === 'qty' ? '' : ' is-toggle'), 'data-id': a.id },
      h('div', null,
        h('h3', { id: titleId }, a.name),
        a.note ? h('p', null, a.note) : null,
        h('span', { class: 'price' }, '+ ' + inr(a.price), a.unit ? h('small', null, ' ' + a.unit) : null)),
      control);
    if (a.type !== 'qty') {
      // tapping anywhere on the card flips the switch
      li.addEventListener('click', function (e) {
        if (e.target === control) return;
        control.checked = !control.checked;
        setQty(a, control.checked ? 1 : 0);
      });
    }
    return li;
  }
  function renderAddons() {
    var visible = addonsFor(state.pkg);
    $('#addon-list').replaceChildren.apply($('#addon-list'), visible.map(addonRow));
    var included = CFG.addons.filter(function (a) { return visible.indexOf(a) === -1; });
    var note = $('#included-note');
    note.hidden = !included.length;
    note.textContent = included.length
      ? 'Already included in ' + byId(state.pkg).name + ': ' + included.map(function (a) { return a.name.toLowerCase(); }).join(', ') + '.'
      : '';
  }
  function setQty(a, q) {
    q = Math.max(0, Math.min(maxQty(a), q));
    if (q) state.addons[a.id] = q; else delete state.addons[a.id];
    save();
    var li = document.querySelector('.addon[data-id="' + a.id + '"]');
    if (li) {
      li.classList.toggle('on', q > 0);
      if (a.type === 'qty') {
        li.querySelector('output').textContent = q;
        li.querySelector('[data-step="-1"]').setAttribute('aria-disabled', String(q <= 0));
        li.querySelector('[data-step="1"]').setAttribute('aria-disabled', String(q >= maxQty(a)));
      }
    }
    renderSummary();
  }

  /* ---------- summary, sticky bar, footer ---------- */
  function renderSummary() {
    var c = compute();
    var lines = [h('li', { class: 'is-pkg' }, h('span', null, c.pkg.name), h('span', null, inr(c.pkg.price)))]
      .concat(c.lines.map(function (l) { return h('li', null, h('span', null, l.label), h('span', null, inr(l.amount))); }));
    $('#lines').replaceChildren.apply($('#lines'), lines);
    $('#total').textContent = inr(c.total);
    $('#sticky-total').textContent = inr(c.total);
    $('#sticky-label').textContent = c.pkg.name + (c.lines.length ? ' + ' + c.lines.length + (c.lines.length > 1 ? ' add-ons' : ' add-on') : '');
    $('#cta-confirm').href = wa(confirmMessage());
    $('#cta-question').href = wa(questionMessage());
  }

  function setupSticky() {
    var bar = $('#sticky');
    if (!('IntersectionObserver' in window)) return;
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      var show = visible.size === 0;
      bar.classList.toggle('show', show);
      bar.inert = !show;
      bar.setAttribute('aria-hidden', String(!show));
    });
    [$('#hero'), $('#summary'), $('#footer')].forEach(function (el) { io.observe(el); });
  }

  function renderFooter() {
    var links = [h('a', { class: 'btn btn-line', href: wa(questionMessage()), target: '_blank', rel: 'noopener' }, UI.icon('whatsapp'), 'WhatsApp')];
    if (CFG.studio.phone) {
      links.push(h('a', { class: 'btn btn-line', href: 'tel:' + CFG.studio.phone.replace(/[^\d+]/g, '') }, UI.icon('phone'), CFG.studio.phone));
    }
    if (/^https:\/\//.test(CFG.studio.instagram || '')) {
      links.push(h('a', { class: 'btn btn-line', href: CFG.studio.instagram, target: '_blank', rel: 'noopener' }, UI.icon('instagram'), 'Instagram'));
    }
    $('#footer').append(h('div', { class: 'wrap' },
      h('div', { class: 'badge lg' }, logo()),
      h('p', { class: 'tagline' }, CFG.studio.tagline),
      h('div', { class: 'footer-links' }, links),
      h('p', { style: 'margin-top:26px;font-size:12px' }, '© ' + CFG.year + ' ' + CFG.studio.name)));
  }

  function choose(id) {
    if (!byId(id)) return;
    state.pkg = id;
    save();
    syncPicker();
    syncCompare();
    renderDetail();
    renderAddons();
    renderSummary();
  }

  /* ---------- start ---------- */
  if (!client) { renderNoClient(); return; }
  document.title = client.name + ' — Wedding Package · ' + CFG.studio.name;
  renderHero();
  renderGallery();
  renderPicker();
  renderCompare();
  (CFG.guidelines || []).forEach(function (g) { $('#rules').append(h('li', null, g)); });
  if (!(CFG.guidelines || []).length) $('#guidelines').hidden = true;
  renderFooter();
  choose(state.pkg);
  UI.fill(document);
  setupSticky();
})();
