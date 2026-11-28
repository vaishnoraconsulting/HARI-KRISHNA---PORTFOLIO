/* Browser-side protection layer. Deterrent only; real enforcement is in _headers / Cloudflare. */
(function () {
  "use strict";
  var d = document;

  // 1. Anti-framing / clickjacking (backup for the frame-ancestors header)
  try { if (window.top !== window.self) { d.documentElement.style.display = "none"; window.top.location = window.self.location; } } catch (e) { d.documentElement.style.display = "none"; }

  // 2. Basic automation / headless-scraper gate
  if (navigator.webdriver === true) {
    d.addEventListener("DOMContentLoaded", function () {
      d.body.innerHTML = '<p style="font:16px Arial;padding:40px">Automated access is not permitted on this site.</p>';
    });
    return;
  }

  // 3. Block copy, cut, drag, select, context menu, common save/print/source shortcuts
  function stop(e) { e.preventDefault(); e.stopPropagation(); }
  ["copy", "cut", "dragstart", "selectstart", "contextmenu"].forEach(function (t) { d.addEventListener(t, stop, true); });
  d.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase(), m = e.ctrlKey || e.metaKey;
    if ((m && ["a", "c", "x", "s", "p", "u"].indexOf(k) > -1) || e.key === "F12" ||
        (m && e.shiftKey && ["i", "j", "c"].indexOf(k) > -1)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  window.addEventListener("beforeprint", function () { d.documentElement.style.visibility = "hidden"; });
  window.addEventListener("afterprint", function () { d.documentElement.style.visibility = ""; });

  // 4. Tamper guard: remove injected scripts, frames, forms, base tags (extensions, XSS, hijack attempts)
  var allowed = /\/(security|site)\.js(\?.*)?$/;
  function clean(n) {
    if (n.nodeType !== 1) return;
    var t = n.tagName;
    if (t === "SCRIPT" && !allowed.test(n.getAttribute("src") || "")) n.remove();
    else if (/^(IFRAME|OBJECT|EMBED|FORM|BASE|FRAME)$/.test(t)) n.remove();
    else if (n.querySelectorAll) n.querySelectorAll("script:not([src$='security.js']):not([src$='site.js']),iframe,object,embed,form,base").forEach(function (x) { x.remove(); });
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) { m.addedNodes.forEach(clean); });
  }).observe(d.documentElement, { childList: true, subtree: true });

  // 5. Portrait drawn to canvas (no direct <img> to drag or "save image as")
  function drawPortrait() {
    var c = d.getElementById("portrait");
    if (!c || !c.getContext) return;
    var img = new Image();
    img.onload = function () { c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); };
    img.onerror = function () { c.style.background = "#142B49"; };
    img.src = "ceo-profile.jpeg";
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", drawPortrait); else drawPortrait();
})();
