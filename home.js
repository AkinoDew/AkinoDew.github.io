/* Homepage showcase: choose a project, its silent clip plays; the button plays the trailer itself with sound */
(function () {
    var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var stage = document.querySelector(".hs-stage");
    if (!stage) return;
    var cards = [].slice.call(document.querySelectorAll(".hs-card"));
    var panels = cards.map(function (c) { return document.getElementById(c.getAttribute("data-panel")); });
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
    // the chosen project goes up on the big screen, and the one that was there takes its place in the row
    var choose = function (i) {
        var was = now, out = cards[was], into = cards[i], mark = document.createComment("");
        if (i === was) return;
        now = i;
        into.replaceWith(mark); out.replaceWith(into); mark.replaceWith(out);
        into.hidden = true; out.hidden = false;
        back(panels[was]); panels[was].hidden = true; panels[i].hidden = false;
        var h = panels[i].querySelector(".paper-title");
        h.tabIndex = -1; h.focus({ preventScroll: true });
        var top = stage.getBoundingClientRect().top;
        if (top < 0 || top > innerHeight * 0.5) stage.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
        play();
    };
    cards.forEach(function (card, i) {
        card.addEventListener("click", function () { preview(false); choose(i); });
        // pointing at a card plays its silent clip in the card
        var v, preview = function (on) {
            var own = card.getAttribute("data-clip");
            if (still || !(own || clip(i))) return;
            if (on && !v) { v = own ? document.createElement("video") : clip(i).cloneNode(); if (own) { v.src = own; v.loop = v.playsInline = v.disablePictureInPicture = true; v.tabIndex = -1; } v.muted = true; v.removeAttribute("poster"); v.preload = "auto"; v.addEventListener("playing", function () { card.classList.add("is-moving"); }); card.querySelector(".hs-thumb").appendChild(v); }
            if (!v) return;
            if (on) { var q = v.play(); if (q) q.catch(function () {}); } else { v.pause(); card.classList.remove("is-moving"); }
        };
        card.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") preview(true); });
        card.addEventListener("pointerleave", function () { preview(false); });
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

    // the red lines read the paper's title once, when it comes into view
    var title = document.querySelector(".hs-title");
    if (title && !still) { var eye = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { title.classList.add("is-reading"); eye.disconnect(); } }, { threshold: 0.6 }); eye.observe(title); }
})();
