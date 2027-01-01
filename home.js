/* Homepage showcase: choose a project, its silent clip plays; the button plays the trailer itself with sound */
(function () {
    var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var stage = document.querySelector(".hs-stage");
    if (!stage) return;
    var tabs = [].slice.call(document.querySelectorAll(".hs-tabs [role=tab]"));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var seen = false, now = 0;
    var clip = function (i) { return panels[i].querySelector(".hs-loop video"); };
    var play = function () {
        panels.forEach(function (p, i) {
            var v = clip(i); if (!v) return;
            if (i === now && seen && !still && !p.querySelector(".is-watching")) { v.muted = true; var q = v.play(); if (q) q.catch(function () {}); }
            else v.pause();
        });
    };
    var back = function (p) { var s = p.querySelector(".hs-screen"), v = s.querySelector("video:not([muted])"); if (v && s.classList.contains("is-watching")) { v.pause(); s.classList.remove("is-watching"); } };
    var choose = function (i, focus) {
        now = i;
        tabs.forEach(function (t, n) {
            t.setAttribute("aria-selected", n === i); t.tabIndex = n === i ? 0 : -1;
            if (n !== i) back(panels[n]);
            panels[n].hidden = n !== i;
        });
        if (focus) tabs[i].focus();
        play();
    };
    tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { choose(i); });
        t.addEventListener("keydown", function (e) {
            var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
            if (n !== undefined) { e.preventDefault(); choose((n + tabs.length) % tabs.length, true); }
        });
    });
    panels.forEach(function (p, i) {
        var loop = p.querySelector(".hs-loop"); if (!loop) return;
        var s = p.querySelector(".hs-screen"), v = s.querySelector("video:not([muted])");
        loop.addEventListener("click", function () {
            s.classList.add("is-watching"); play();
            var q = v.play(); if (q) q.catch(function () {});
            var b = s.querySelector(".player-play"); if (b) b.focus({ preventScroll: true });
        });
        loop.addEventListener("contextmenu", function (e) { e.preventDefault(); });
        v.addEventListener("ended", function () { if (!document.fullscreenElement) { back(p); play(); } });
    });
    // clips load and play only while the section is on screen
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; play(); }, { threshold: 0.15 }).observe(stage);

    var wall = document.querySelector(".hs-wall"), pause = document.querySelector(".hs-pause");
    if (wall && pause) pause.addEventListener("click", function () {
        var on = wall.classList.toggle("is-paused");
        pause.setAttribute("aria-pressed", on); pause.textContent = on ? "Let the stamps move" : "Pause the stamps";
    });
})();
