/* AkinoDew video player: play, progress, sound and full screen only. There is no menu, download, casting or
   picture-in-picture. Used by the trailer; without JavaScript the browser's own player stays. */
(function () {
    var ICON = {
        play: "M7 4.5v15l13-7.5z", pause: "M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z",
        sound: "M3 9v6h4l5.5 4.5v-15L7 9zM15 8.2v7.6a4.2 4.2 0 0 0 0-7.6zM15 4.6v2a6 6 0 0 1 0 10.8v2a8 8 0 0 0 0-14.8z",
        muted: "M3 9v6h4l5.5 4.5v-15L7 9zM21.5 9.6 20 8.1l-2.4 2.4-2.4-2.4-1.5 1.5 2.4 2.4-2.4 2.4 1.5 1.5 2.4-2.4 2.4 2.4 1.5-1.5-2.4-2.4z",
        full: "M4 4h6v2.4H6.4V10H4zM14 4h6v6h-2.4V6.4H14zM4 14h2.4v3.6H10V20H4zM17.6 14H20v6h-6v-2.4h3.6z",
        exit: "M7.6 4H10v6H4V7.6h3.6zM14 4h2.4v3.6H20V10h-6zM4 14h6v6H7.6v-3.6H4zM14 14h6v2.4h-3.6V20H14z"
    };
    var svg = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[n] + '"/></svg>'; };
    var time = function (s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); };

    document.querySelectorAll("video[controls]").forEach(function (v) {
        var name = v.getAttribute("aria-label") || "video", length = +v.getAttribute("data-seconds") || 0, timer, dragging = false;
        var box = document.createElement("div");
        box.className = "akfilm is-paused is-new";
        box.setAttribute("role", "group"); box.setAttribute("aria-label", name);
        v.parentNode.insertBefore(box, v); box.appendChild(v);
        v.removeAttribute("controls"); v.controls = false;

        var make = function (cls, icon, label, parent) {
            var b = document.createElement("button");
            b.type = "button"; b.className = cls; b.innerHTML = svg(icon); b.setAttribute("aria-label", label);
            parent.appendChild(b); return b;
        };
        var set = function (b, icon, label) { b.innerHTML = svg(icon); b.setAttribute("aria-label", label); };
        var big = make("akfilm-big", "play", "Play " + name, box);
        var bar = document.createElement("div"); bar.className = "akfilm-bar"; box.appendChild(bar);
        var play = make("akfilm-play", "play", "Play", bar);
        var seek = document.createElement("input");
        seek.type = "range"; seek.min = 0; seek.max = length || 1; seek.step = "any"; seek.value = 0; seek.className = "akfilm-seek";
        seek.setAttribute("aria-label", "Progress"); bar.appendChild(seek);
        var clock = document.createElement("span"); clock.className = "akfilm-time"; bar.appendChild(clock);
        var mute = make("akfilm-mute", "sound", "Mute", bar);
        var full = make("akfilm-full", "full", "Full screen", bar);

        var total = function () { return isFinite(v.duration) && v.duration ? v.duration : length; };
        var draw = function (t) {
            var d = total(); if (d) seek.max = d;
            if (!dragging) seek.value = t;
            seek.style.setProperty("--done", (d ? Math.min(100, t / d * 100) : 0) + "%");
            seek.setAttribute("aria-valuetext", time(t) + " of " + time(d));
            clock.textContent = time(t) + " / " + time(d);
        };
        var toggle = function () { if (v.paused || v.ended) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); };
        var wake = function () {
            box.classList.remove("is-idle"); clearTimeout(timer);
            if (!v.paused) timer = setTimeout(function () { if (!bar.contains(document.activeElement) || !document.activeElement.matches(":focus-visible")) box.classList.add("is-idle"); }, 2500);
        };
        var isFull = function () { return (document.fullscreenElement || document.webkitFullscreenElement) === box; };

        big.addEventListener("click", function () { toggle(); play.focus({ preventScroll: true }); });
        play.addEventListener("click", toggle);
        v.addEventListener("click", function () {
            // on a touch screen the first tap brings the buttons back, and the next one pauses
            if (box.classList.contains("is-idle") && matchMedia("(hover: none)").matches) wake(); else toggle();
        });
        mute.addEventListener("click", function () { v.muted = !v.muted; });
        full.addEventListener("click", function () {
            if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
            else if (box.requestFullscreen) box.requestFullscreen().catch(function () {});
            else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
            else if (v.webkitEnterFullscreen) { if (v.readyState) v.webkitEnterFullscreen(); else { v.addEventListener("loadedmetadata", function () { v.webkitEnterFullscreen(); }, { once: true }); toggle(); } } // iPhone
        });
        seek.addEventListener("input", function () {
            dragging = true; var t = +seek.value;
            if (v.readyState) v.currentTime = t; else { v.addEventListener("loadedmetadata", function () { v.currentTime = +seek.value; }, { once: true }); v.preload = "metadata"; v.load(); }
            draw(t); wake();
        });
        seek.addEventListener("change", function () { dragging = false; });
        seek.addEventListener("keydown", function (e) {
            var step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
            if (step) { e.preventDefault(); seek.value = +seek.value + step; seek.dispatchEvent(new Event("input")); seek.dispatchEvent(new Event("change")); }
        });
        box.addEventListener("keydown", function (e) {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key !== "Escape") e.stopPropagation(); // the map has its own keys
            var k = e.key.toLowerCase(); wake();
            if (k === "k" || (k === " " && e.target === seek)) { e.preventDefault(); toggle(); }
            else if (k === "m") mute.click(); else if (k === "f") full.click();
        });
        ["pointermove", "pointerdown", "focusin"].forEach(function (n) { box.addEventListener(n, function (e) { if (n !== "pointerdown" || e.target !== v) wake(); }); });
        box.addEventListener("contextmenu", function (e) { e.preventDefault(); });

        var state = function () {
            box.classList.toggle("is-paused", v.paused);
            if (!v.paused) box.classList.remove("is-new");
            set(play, v.paused ? "play" : "pause", v.paused ? "Play" : "Pause"); wake();
        };
        ["play", "pause", "ended"].forEach(function (n) { v.addEventListener(n, state); });
        ["timeupdate", "loadedmetadata", "seeked"].forEach(function (n) { v.addEventListener(n, function () { draw(v.currentTime); }); });
        v.addEventListener("volumechange", function () { set(mute, v.muted ? "muted" : "sound", v.muted ? "Turn sound on" : "Mute"); });
        ["fullscreenchange", "webkitfullscreenchange"].forEach(function (n) { document.addEventListener(n, function () { set(full, isFull() ? "exit" : "full", isFull() ? "Leave full screen" : "Full screen"); }); });
        box.addEventListener("click", function (e) { e.stopPropagation(); }); // player taps are not counted as link clicks
        draw(0);
    });
})();
