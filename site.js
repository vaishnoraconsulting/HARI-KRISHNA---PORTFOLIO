(function () {
  "use strict";
  // Light/dark: follows the visitor's device; button lets them override (remembered if storage allows)
  var root = document.documentElement, tb = document.getElementById("theme");
  try { var sv = localStorage.getItem("hk-theme"); if (sv === "light" || sv === "dark") root.setAttribute("data-theme", sv); } catch (e) {}
  if (tb) tb.addEventListener("click", function () {
    var cur = root.getAttribute("data-theme") || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var nx = cur === "dark" ? "light" : "dark"; root.setAttribute("data-theme", nx);
    try { localStorage.setItem("hk-theme", nx); } catch (e) {}
  });

  // Email assembled at runtime so it never appears in the page source (anti-harvesting)
  var mail = document.getElementById("mail");

  // Contact links: assembled at runtime; also shown as plain text on click so they work even without a mail/phone app
  var m = ["vaishnora.consulting", "gmail.com"], q = ["+91", "95055", "55628"];
  var addr = m[0] + "@" + m[1], num = q.join(""), shown = document.getElementById("reveal");
  function show(label, value) { if (shown) shown.textContent = label + ": " + value; }
  function wire(el, href, label, value) {
    if (!el) return;
    el.setAttribute("href", href);
    el.addEventListener("click", function (e) {
      e.preventDefault(); show(label, value);
      try { window.location.href = href; } catch (x) {}
    });
  }
  wire(mail, "mailto:" + addr, "Email", addr);
  var ph = document.getElementById("phone");
  if (ph) { ph.textContent = "Call " + q[0] + " " + q[1] + " " + q[2] + " ↗"; wire(ph, "tel:" + num, "Phone", q[0] + " " + q[1] + " " + q[2]); }

  // Reveal-on-scroll (content stays visible if this script fails)
  var targets = document.querySelectorAll("section,.hero .wrap,.dark .wrap,.card,.cap,.step,.event,.tile");
  if (!("IntersectionObserver" in window)) return;
  targets.forEach(function (el, i) { el.classList.add("js-reveal"); el.style.transitionDelay = (Math.min(i % 5, 4) * 55) + "ms"; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -35px 0px" });
  targets.forEach(function (el) { io.observe(el); });
})();
