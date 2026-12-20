/* Hamroh — umumiy yordamchi funksiyalar va nomlar maydoni. */
(function (root) {
  "use strict";
  var H = (root.Hamroh = root.Hamroh || {});

  H.$ = function (id) { return document.getElementById(id); };

  /** 1234567 -> "1 234 567" */
  H.fmt = function (n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  /** Summani mln/mlrd so'mda qisqa yozadi. Kirish: so'm. */
  H.money = function (sum) {
    var a = Math.abs(sum), s = sum < 0 ? "−" : "";
    if (a >= 1e9) return s + (a / 1e9).toFixed(2).replace(".", ",") + " mlrd";
    return s + H.fmt(a / 1e6) + " mln";
  };

  H.pad = function (n) { return (n < 10 ? "0" : "") + n; };

  H.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

  /** Apostrof turlarini birxillashtiradi va kichik harfga o'tkazadi. */
  H.norm = function (text) {
    return String(text || "").toLowerCase().replace(/[ʻʼ’‘`´]/g, "'").replace(/\s+/g, " ").trim();
  };

  /** Takrorlanadigan tasodifiy sonlar (sintetik ma'lumot bir xil chiqishi uchun). */
  H.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  H.reducedMotion = function () {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  };
})(typeof window !== "undefined" ? window : globalThis);
