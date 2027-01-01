/* AkinoDew view counter: counts every open, play and scan on Rose's own counter (abacus.akinodew.workers.dev).

   Count a page (every open, reloads included):
     <script src="https://akinodew.github.io/count.js" data-key="hexlah-views"></script>
   Leave data-key out to name the counter after the page's address (e.g. research-attention-is-all-you-need).
   data-key="none" loads the helpers without counting the page.

   Count every play of a video:   <video data-count-key="hexlah-trailer-plays" ...>
   Every click on a link or button counts under "clicks"; give an element data-count-key="star-clicks" to count it
   under its own name, and a form data-count-key="contact-messages" to count each send. data-count-clicks="off" stops click counting.
   Show a total:                  <span data-count-show="hexlah-views,hexlah-trailer-plays" hidden><b class="pc-num"></b></span>
     (adds the listed counters together, writes the sum into .pc-num, or the element itself, and unhides it)

   A new project needs nothing set up: its counter starts the first time its page is opened. */
(function () {
  var API = 'https://abacus.akinodew.workers.dev/', NS = 'akinodew';
  var me = document.currentScript;
  var timed = function (url) {
    return Promise.race([
      fetch(url, { keepalive: true }).then(function (r) { return r.ok ? r.json() : null; }),
      new Promise(function (res) { setTimeout(function () { res(null); }, 6000); })
    ]).catch(function () { return null; });
  };
  var clean = function (k) { return String(k || '').toLowerCase().replace(/\.html?$/, '').replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64); };

  // A browser switched off with https://akinodew.github.io/#toggle-goatcounter (GoatCounter's own switch) is not counted here
  // either. Totals still show. The setting stays in that browser; nothing about the visitor is stored.
  var skipped = function () {
    try { return location.hash === '#toggle-goatcounter' || localStorage.getItem('skipgc') === 't'; } catch (e) { return false; }
  };

  var api = window.akinoCount = window.akinoCount || {
    skipped: skipped,
    hit: function (key) { key = clean(key); return key && !skipped() ? timed(API + 'hit/' + NS + '/' + key).then(function (j) { return j ? j.value : null; }) : Promise.resolve(null); },
    // Resolves to { key: value } for the keys asked for; a counter nobody has opened yet reads 0
    get: function (keys) {
      keys = keys.map(clean).filter(Boolean);
      if (!keys.length) return Promise.resolve({});
      return timed(API + 'get/' + NS + '?keys=' + keys.join(',')).then(function (j) {
        var out = {}; keys.forEach(function (k) { out[k] = j && j.values && j.values[k] != null ? j.values[k] : 0; });
        return j ? out : null;
      });
    }
  };

  // This page
  var key = me && me.hasAttribute('data-key') ? me.getAttribute('data-key') : location.pathname.replace(/\/index\.html?$/, '/');
  if (key !== 'none') api.hit(key || 'home');

  var ready = function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };
  ready(function () {
    // Every play of a counted video: a play from the start, or again after it ended (resuming after a pause is the same play)
    document.querySelectorAll('video[data-count-key]').forEach(function (v) {
      var fresh = true;
      v.addEventListener('play', function () { if (fresh || v.currentTime < 0.5) api.hit(v.getAttribute('data-count-key')); fresh = false; });
      v.addEventListener('ended', function () { fresh = true; });
      v.addEventListener('emptied', function () { fresh = true; });
    });
    // Every click: a link, button or tab counts under "clicks"; an element with its own data-count-key
    // (e.g. the star button) counts under that key instead. A form with data-count-key counts each send.
    if (!(me && me.getAttribute('data-count-clicks') === 'off')) {
      document.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('a, button, summary, [role="link"], [role="button"], [role="tab"], [data-count-key]') : null;
        if (!t || t.tagName === 'VIDEO' || t.tagName === 'FORM') return;
        if (t.type === 'submit' && t.form && t.form.hasAttribute('data-count-key')) return; // counted as a send below
        api.hit(t.getAttribute('data-count-key') || 'clicks');
      }, true);
      document.addEventListener('submit', function (e) {
        var f = e.target; if (f && f.hasAttribute && f.hasAttribute('data-count-key')) api.hit(f.getAttribute('data-count-key'));
      }, true);
    }
    // Totals
    var els = document.querySelectorAll('[data-count-show]');
    if (!els.length) return;
    var all = [];
    els.forEach(function (el) { el.getAttribute('data-count-show').split(',').forEach(function (k) { if (all.indexOf(clean(k)) < 0) all.push(clean(k)); }); });
    api.get(all).then(function (vals) {
      if (!vals) return;
      els.forEach(function (el) {
        var n = el.getAttribute('data-count-show').split(',').reduce(function (s, k) { return s + (vals[clean(k)] || 0); }, 0);
        if (!n) return;
        var label = n.toLocaleString('en');
        (el.querySelector('.pc-num') || el).textContent = label;
        el.title = label + (n === 1 ? ' view' : ' views') + ', every open, play and scan counted';
        el.setAttribute('aria-label', el.title);
        el.hidden = false;
      });
    });
  });
})();
