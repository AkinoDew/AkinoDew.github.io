/* Homepage and section pages: view totals, star button, contact form, tag links */
(function () {
    // Count each trailer play once per page view
    document.querySelectorAll("video[data-play-path]").forEach(function (v) {
        var counted = false;
        v.addEventListener("play", function () {
            if (counted || !window.goatcounter || !window.goatcounter.count) return;
            counted = true;
            var path = v.getAttribute("data-play-path");
            window.goatcounter.count({ path: path, title: (v.getAttribute("aria-label") || path) + " play", event: true });
        });
    });
    // Show views, trailer plays and report QR scans on each project card, once a number is available
    var base = "https://shabcoffee.goatcounter.com/counter/";
    var getOne = function (p) { return fetch(base + encodeURIComponent(p) + ".json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    // A comma-separated list of paths is added up into one total
    var get = function (list) {
        if (!list) return Promise.resolve(null);
        return Promise.all(list.split(",").map(function (p) { return getOne(p.trim()); })).then(function (all) {
            var n = 0, any = false;
            all.forEach(function (r) { if (r && r.count) { any = true; n += parseInt(String(r.count).replace(/\D/g, ""), 10) || 0; } });
            return any ? { count: String(n) } : null;
        });
    };
    // Bottom of the page: the grand total of every counter (homepage, projects, case studies,
    // research analysis pages, trailer plays and report scans) plus the Coffee Strategy App's four counters
    Promise.all([
        fetch("https://abacus.akinodew.workers.dev/list/akinodew").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
        window.coffeeViews ? window.coffeeViews.catch(function () { return 0; }) : 0
    ]).then(function (res) {
        var n = (res[1] || 0);
        if (res[0] && res[0].values) Object.keys(res[0].values).forEach(function (k) { n += res[0].values[k] || 0; });
        // Own counter unreachable: show GoatCounter's website total instead
        if (!res[0]) return getOne("TOTAL").then(function (r) { if (r && r.count && r.count !== "0") show(parseInt(String(r.count).replace(/\D/g, ""), 10) || 0); });
        show(n);
    });
    function show(n) {
        if (!n) return;
        var label = n.toLocaleString("en");
        var el = document.getElementById("site-stats");
        if (!el) return;

        el.innerHTML = '<span class="wave" aria-hidden="true">👋</span><b>' + label + '</b>';
        el.setAttribute("aria-label", label + " website views");
        el.title = label + " website views: every open, trailer play and report scan";
        el.hidden = false;
    }
    // Star: one total for everyone, kept on the same shared counter as the views ("star-clicks"; count.js adds 1 to it on every tap)
    (function () {
        var btn = document.getElementById("star-btn"), countEl = document.getElementById("star-count");
        if (!btn) return;
        var stars = null, timer, sync;
        var text = btn.querySelector(".star-text"), icon = btn.querySelector(".star-icon");
        var show = function () { countEl.hidden = !stars; if (stars) countEl.textContent = stars.toLocaleString("en"); };
        var load = function () {
            return fetch("https://abacus.akinodew.workers.dev/get/akinodew?keys=star-clicks", { cache: "no-store" })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (j) {
                    var n = j && j.values ? Number(j.values["star-clicks"]) || 0 : null;
                    if (n !== null) { stars = Math.max(stars || 0, n); show(); }
                }).catch(function () {});
        };
        // Older versions kept a separate number in each browser, so browsers disagreed
        try { localStorage.removeItem("akinodew-star-count"); } catch (e) {}
        load();
        btn.addEventListener("click", function () {
            if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "/akinodew/star", title: "AkinoDew star", event: true });
            if (stars !== null && !(window.akinoCount && window.akinoCount.skipped && window.akinoCount.skipped())) { stars += 1; show(); } // shown at once; the shared total is read again below
            clearTimeout(sync); sync = setTimeout(load, 1500);
            icon.textContent = "★";
            text.textContent = "Thanks for the star!";
            btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
            clearTimeout(timer);
            timer = setTimeout(function () { icon.textContent = "☆"; text.textContent = "Found this helpful? Leave a star"; }, 2500);
        });
    })();
    // Each project card: one number, the total of its views, trailer plays, report scans and report clicks
    document.querySelectorAll(".project-count:not([data-count-show])").forEach(function (el) {
        // Coffee Strategy App: the same shared total its app, dashboard and 3D café show
        if (el.hasAttribute("data-coffee")) {
            if (!window.coffeeViews) return;
            window.coffeeViews.then(function (n) {
                if (!n) return;
                el.querySelector(".pc-num").textContent = n.toLocaleString("en");
                el.title = n + " views across the app, dashboard, 3D café and report";
                el.setAttribute("aria-label", el.title);
                el.hidden = false;
            });
            return;
        }
        Promise.all([get(el.dataset.views), get(el.dataset.plays), get(el.dataset.scans), get(el.dataset.links)]).then(function (res) {
            var n = res.reduce(function (sum, r) { return sum + (r && r.count ? parseInt(r.count, 10) || 0 : 0); }, 0);
            if (!n) return;
            el.querySelector(".pc-num").textContent = n.toLocaleString("en");
            el.title = n + " visits, plays and report opens";
            el.setAttribute("aria-label", el.title);
            el.hidden = false;
        });
    });
})();
    
(function () {
    // Contact form: send through Web3Forms without leaving the page
    var form = document.getElementById("contact-form");
    if (!form) return;
    var status = document.getElementById("form-status");
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (e) {
        e.preventDefault();
        button.disabled = true;
        button.textContent = "Sending…";
        status.className = "form-status";
        status.textContent = "";
        fetch(form.action, {
            method: "POST",
            headers: { "Accept": "application/json" },
            body: new FormData(form)
        }).then(function (r) { return r.json(); }).then(function (res) {
            if (!res.success) throw new Error(res.message);
            form.reset();
            status.classList.add("is-ok");
            status.textContent = "Got it, thank you! I'll be in touch soon.";
        }).catch(function () {
            status.classList.add("is-error");
            status.textContent = "Sorry, the message could not be sent. Please try again in a moment.";
        }).finally(function () {
            button.disabled = false;
            button.textContent = "Send";
        });
    });
})();
    
// A tag inside the paper card that opens a different page than the card itself
document.querySelectorAll('.tag-link[data-href]').forEach(function (tag) {
    function go(e) { e.preventDefault(); e.stopPropagation(); window.location.href = tag.dataset.href; }
    tag.addEventListener('click', go);
    tag.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
});
    
