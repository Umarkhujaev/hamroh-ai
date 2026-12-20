/* HAMROH AI sayti — bo'limlarni ishga tushirish, menyu va paydo bo'lish animatsiyasi. */
(function () {
  "use strict";
  var H = window.Hamroh;
  [H.Engine, H.Predict, H.Assistant, H.Finance].forEach(function (m) { try { m.init(); } catch (e) { console.error(e); } });

  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // paydo bo'lish
  var els = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 5) * 80 + "ms";
      io.observe(el);
    });
  } else els.forEach(function (el) { el.classList.add("in"); });

  // menyuda joriy bo'lim
  var links = document.querySelectorAll(".nav nav a");
  var secs = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a, i) { a.classList.toggle("on", secs[i] === e.target); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { if (s) so.observe(s); });
  }
})();
