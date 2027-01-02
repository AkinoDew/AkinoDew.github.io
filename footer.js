/* Keeps the footer's copyright year current: © 2026 in 2026, then © 2026–2027, © 2026–2028 and so on.
   Only the site footer changes. Each project's own notice keeps the year it was made. */
document.querySelectorAll(".footer .year-now").forEach(function (el) {
    var y = new Date().getFullYear();
    if (y > 2026) el.textContent = "–" + y;
});
