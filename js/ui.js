/* Shared helpers for both pages: DOM builder, icons, money and date formatting.
   Client details always go into the page as text (never as HTML). */
(function () {
  'use strict';

  /* h('div', {class: 'x', onclick: fn}, 'text', childNode, [more]) */
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : String(v));
      });
    }
    var kids = Array.prototype.slice.call(arguments, 2);
    (function add(list) {
      list.forEach(function (kid) {
        if (kid == null || kid === false) return;
        if (Array.isArray(kid)) return add(kid);
        el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
      });
    })(kids);
    return el;
  }

  var nf = new Intl.NumberFormat('en-IN');
  function inr(n) { return '₹' + nf.format(n); }

  function ymd(s) {
    var p = s.split('-').map(Number);
    return { y: p[0], m: p[1], d: p[2], t: Date.UTC(p[0], p[1] - 1, p[2]) };
  }
  function fmtDate(s) {
    var p = ymd(s);
    var dt = new Date(p.t);
    var wd = dt.toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' });
    var mo = dt.toLocaleDateString('en-IN', { month: 'long', timeZone: 'UTC' });
    return wd + ', ' + p.d + ' ' + mo + ' ' + p.y;
  }
  function fmtTime(t) {
    var p = t.split(':').map(Number);
    return (p[0] % 12 || 12) + ':' + String(p[1]).padStart(2, '0') + ' ' + (p[0] < 12 ? 'AM' : 'PM');
  }
  function daysUntil(s) {
    var now = new Date();
    var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((ymd(s).t - today) / 864e5);
  }
  // Uses api.whatsapp.com/send, not wa.me: wa.me's redirect replaces every emoji with "�".
  function waLink(number, text) {
    var n = String(number || '').replace(/\D/g, '');
    return 'https://api.whatsapp.com/send?' + (n ? 'phone=' + n + '&' : '') + 'text=' + encodeURIComponent(text);
  }
  var S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICONS = {
    calendar: S + '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    clock: S + '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    pin: S + '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    chevron: S + '<path d="M6 9l6 6 6-6"/></svg>',
    plus: S + '<path d="M12 5v14M5 12h14"/></svg>',
    minus: S + '<path d="M5 12h14"/></svg>',
    phone: S + '<path d="M5 4h3.5l2 5-2.4 1.5a11 11 0 0 0 5.4 5.4L15 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    instagram: S + '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2.5a9.45 9.45 0 0 0-8.1 14.33L2.5 21.5l4.8-1.4a9.45 9.45 0 1 0 4.74-17.6zm0 17.2a7.72 7.72 0 0 1-3.94-1.08l-.28-.17-2.85.83.84-2.78-.18-.29a7.74 7.74 0 1 1 6.41 3.49zm4.24-5.79c-.23-.12-1.37-.68-1.58-.75-.21-.08-.37-.12-.52.11-.16.23-.6.75-.73.9-.13.16-.27.18-.5.06a6.33 6.33 0 0 1-3.13-2.73c-.24-.41.24-.38.68-1.26.07-.16.04-.29-.02-.41-.06-.12-.52-1.26-.72-1.72-.19-.45-.38-.39-.52-.4h-.45a.86.86 0 0 0-.62.29 2.6 2.6 0 0 0-.81 1.94 4.52 4.52 0 0 0 .95 2.4 10.36 10.36 0 0 0 3.96 3.5c1.47.64 2.05.69 2.78.58.45-.07 1.37-.56 1.57-1.1.19-.54.19-1 .13-1.1-.05-.1-.21-.16-.44-.28z"/></svg>',
    copy: S + '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></svg>',
    open: S + '<path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/></svg>',
    edit: S + '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>',
    trash: S + '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 12.5A1.5 1.5 0 0 0 9 21h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7M9.5 7V4.5h5V7"/></svg>',
    download: S + '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/></svg>',
  };

  function icon(name) {
    var span = document.createElement('span');
    span.className = 'ico';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = ICONS[name] || '';
    return span;
  }

  function fill(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = ICONS[el.getAttribute('data-icon')] || '';
    });
  }

  window.LoyalUI = {
    h: h, icon: icon, fill: fill, inr: inr,
    fmtDate: fmtDate, fmtTime: fmtTime, daysUntil: daysUntil, waLink: waLink,
  };
})();
