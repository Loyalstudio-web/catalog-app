/* Packs a client's details into the link itself, so no server or database
   is needed (GitHub Pages only serves files).
   Format: ?c=<base64url of JSON [version, name, date, time, venue, packageId]> */
(function (root) {
  'use strict';

  var VERSION = 1;
  var LIMITS = { name: 80, venue: 140 };

  function clean(value, max) {
    return String(value == null ? '' : value)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);
  }

  function isDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
  }

  function isTime(s) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  }

  function isPackageId(s) {
    return /^[a-z0-9_-]{1,24}$/.test(s);
  }

  function toBase64Url(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(token) {
    var s = token.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }

  /* Returns a clean copy, or throws an Error whose message can be shown to the user. */
  function validate(input) {
    var c = {
      name: clean(input.name, LIMITS.name),
      date: clean(input.date, 10),
      time: clean(input.time, 5),
      venue: clean(input.venue, LIMITS.venue),
      pkg: clean(input.pkg, 24),
    };
    if (!c.name) throw new Error('Please enter the client name.');
    if (!isDate(c.date)) throw new Error('Please choose the wedding date.');
    if (c.time && !isTime(c.time)) throw new Error('The time doesn’t look right.');
    if (!c.venue) throw new Error('Please enter the venue.');
    if (c.pkg && !isPackageId(c.pkg)) throw new Error('Unknown package.');
    return c;
  }

  function encode(input) {
    var c = validate(input);
    return toBase64Url(JSON.stringify([VERSION, c.name, c.date, c.time, c.venue, c.pkg]));
  }

  /* Returns {name, date, time, venue, pkg} or null if the link is damaged. */
  function decode(token) {
    if (typeof token !== 'string' || !token || token.length > 2000 || !/^[A-Za-z0-9_-]+$/.test(token)) return null;
    try {
      var a = JSON.parse(fromBase64Url(token));
      if (!Array.isArray(a) || a[0] !== VERSION || a.length !== 6) return null;
      for (var i = 1; i < 6; i++) if (typeof a[i] !== 'string') return null;
      return validate({ name: a[1], date: a[2], time: a[3], venue: a[4], pkg: a[5] });
    } catch (e) {
      return null;
    }
  }

  function buildUrl(base, input) {
    var u = new URL(base);
    u.search = '';
    u.hash = '';
    u.searchParams.set('c', encode(input));
    return u.href;
  }

  var api = { encode: encode, decode: decode, validate: validate, buildUrl: buildUrl, LIMITS: LIMITS };
  root.LoyalLink = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
