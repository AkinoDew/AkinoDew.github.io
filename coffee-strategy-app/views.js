/* Coffee Strategy App view counts: four separate counters, one each for the app (Python dashboard),
   the full dashboard, the 3D café and the report (QR scans and link opens).
   Every open adds one to that part's own counter, and each page shows its own count.
   Only the AkinoDew homepage adds the four together.
   Usage: <script src="…/views.js" data-part="app|dashboard|3d|report"></script>
   The AkinoDew homepage reads the same total with data-part="none". */
(function () {
  var me = document.currentScript, part = (me && me.getAttribute('data-part')) || 'none';
  var API = 'https://abacus.akinodew.workers.dev/', NS = 'dewpoint-analytics.github.io'; // the counters' original name, kept so the totals carry on
  var KEYS = { app: 'coffee-app-views', dashboard: 'coffee-dashboard-views', '3d': 'coffee-3d-views', report: 'coffee-report-views' };
  var GC = 'https://shabcoffee.goatcounter.com/counter/';
  var GC_PATHS = ['/coffee-strategy-app', '/coffee-strategy-dashboard', '/coffee-strategy-dashboard/?from=app', '/coffee-strategy-dashboard/?ref=streamlit&from=app',
    '/coffee-strategy-dashboard-scan', '/3DCoffeeHub', '/3DCoffeeHub/?from=app', '/3DCoffeeHub/?ref=streamlit&from=app', '/report-scan', '/report-link'];
  var timed = function (url, ms) {
    return Promise.race([fetch(url, { keepalive: true }).then(function (r) { return r.ok ? r.json() : null; }),
      new Promise(function (res) { setTimeout(function () { res(null); }, ms || 6000); })]).catch(function () { return null; });
  };
  var num = function (j) { return j && j.value != null && !isNaN(j.value) ? Number(j.value) : null; };
  var keys = Object.keys(KEYS);
  if (part !== 'none') {
    // This page: add one to its own counter and show its own count (the report page only counts)
    var own = timed(API + 'hit/' + NS + '/' + KEYS[part]).then(num);
    window.coffeeViews = own;
    if (part !== 'report') own.then(showPill);
    return;
  }
  // AkinoDew homepage: read the four separate counters and add them up
  window.coffeeViewsByPart = timed(API + 'get/' + NS + '?keys=' + keys.map(function (k) { return KEYS[k]; }).join(',')).then(function (j) {
    var out = {};
    keys.forEach(function (k) { var v = j && j.values ? j.values[KEYS[k]] : null; out[k] = v != null && !isNaN(v) ? Number(v) : null; });
    return out;
  });
  window.coffeeViews = window.coffeeViewsByPart.then(function (by) {
    var vals = keys.map(function (k) { return by[k]; });
    if (vals.every(function (v) { return v === null; })) {
      // Counter unreachable: fall back to GoatCounter visits for the whole app
      return Promise.all(GC_PATHS.map(function (p) { return timed(GC + encodeURIComponent(p) + '.json'); })).then(function (all) {
        return all.reduce(function (s, r) { return s + (r && r.count ? parseInt(String(r.count).replace(/\D/g, ''), 10) || 0 : 0); }, 0);
      });
    }
    return vals.reduce(function (s, v) { return s + (v || 0); }, 0);
  });

  function showPill(n) {
    if (!n) return;
    var label = n.toLocaleString('en-US'), word = n === 1 ? ' view' : ' views';
    var el = document.getElementById('visits');
    if (el) { el.querySelector('b').textContent = label; el.lastChild.textContent = word; el.hidden = false; return; }
    var css = document.createElement('style');
    css.textContent = '.coffee-views{position:fixed;right:18px;bottom:18px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;padding:7px 14px;' +
      'border-radius:999px;background:#fffdf8;border:1px solid #e6d9c6;box-shadow:0 4px 14px rgba(61,26,16,.12);color:#3d1a10;' +
      'font:500 14px/1.2 "DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif}.coffee-views b{font-weight:700}' +
      '.coffee-views i{width:8px;height:8px;border-radius:50%;background:#2f7d74;display:inline-block}';
    document.head.appendChild(css);
    var pill = document.createElement('div');
    pill.className = 'coffee-views';
    pill.setAttribute('aria-label', label + word + ' of this page');
    pill.title = 'Views of this page';
    pill.innerHTML = '<i aria-hidden="true"></i><b>' + label + '</b>' + word;
    document.body.appendChild(pill);
  }
})();
