/* HAMROH AI — umumiy qism: ekranlar orasida o'tish, videolarni boshqarish, bildirishnoma,
   pastdan chiquvchi oyna, EKG chizig'i, telefon ramkasini ekranga moslash. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$;

  H.SCREENS = [
    ["splash", "Yuklanish"], ["onb", "Tanishtiruv"], ["role", "Rol tanlash"], ["phone", "Telefon raqam"],
    ["code", "SMS kod"], ["org", "Ish joyi"], ["pick", "Braslet tanlash"], ["pair", "Braslet ulash"], ["person", "Yaqiningiz"],
    ["cond", "Sog'liq profili"], ["trust", "Zanjir sozlash"], ["done", "Tayyor"], ["home", "Asosiy"],
    ["health", "Sog'liq"], ["rem", "Eslatmalar"], ["chain", "Yordam zanjiri"], ["map", "Joylashuv"], ["device", "Braslet 3D"],
    ["profile", "Profil"], ["elder", "Keksa rejimi"], ["nurse", "Hamshira"], ["insp", "Inspektor"]
  ];
  H.ROLES = {
    farzand: { name: "Farzand", img: "img/ava_farzand.jpg", home: "home" },
    keksa: { name: "Braslet egasi", img: "img/ava_bobo.jpg", home: "elder" },
    hamshira: { name: "Hamshira", img: "img/ava_hamshira.jpg", home: "nurse" },
    inspektor: { name: "Inspektor", img: "img/ava_inspektor.jpg", home: "insp" }
  };
  H.role = "farzand";
  var TABS = ["home", "health", "chain", "rem", "profile"];
  H.onShow = {};
  H.current = null;

  /** Faqat ko'rinib turgan videolar o'ynaydi: batareya va protsessor tejaladi. */
  function syncVideos(screen) {
    Array.prototype.forEach.call(document.querySelectorAll(".screen video"), function (v) {
      var live = screen.contains(v) && (!v.parentNode.id || v.parentNode.id !== "onbMedia" || v.classList.contains("on"));
      if (live) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }
  H.syncVideos = function () { var s = $("s-" + H.current); if (s) syncVideos(s); };

  /** Ekranga o'tish. */
  H.go = function (name) {
    var next = $("s-" + name); if (!next) return;
    H.sheet.close();
    Array.prototype.forEach.call(document.querySelectorAll(".screen.on"), function (s) { s.classList.remove("on"); });
    next.classList.add("on"); next.scrollTop = 0; H.current = name;
    $("sbar").classList.toggle("light", next.dataset.sbar === "light");
    $("tabbar").classList.toggle("on", TABS.indexOf(name) >= 0);
    Array.prototype.forEach.call($("tabbar").children, function (b) { b.classList.toggle("on", b.dataset.go === name); });
    Array.prototype.forEach.call($("navList").children, function (b) { b.classList.toggle("on", b.dataset.go === name); });
    syncVideos(next);
    if (H.onShow[name]) H.onShow[name]();
  };

  H.setRole = function (r) {
    if (!H.ROLES[r]) return; H.role = r;
    Array.prototype.forEach.call($("roleNav").children, function (b) { b.classList.toggle("on", b.dataset.role === r); });
  };

  var toastTimer;
  H.toast = function (text) {
    $("toastText").textContent = text; $("toast").classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { $("toast").classList.remove("on"); }, 2800);
  };

  /** Pastdan chiquvchi oyna. build(body) ichini to'ldiradi. */
  H.sheet = {
    open: function (build) { var b = $("sheetBody"); b.innerHTML = ""; build(b); $("sheet").classList.add("on"); b.scrollTop = 0; },
    close: function () { var s = $("sheet"); if (s) s.classList.remove("on"); }
  };

  /** Matnli element yaratish (innerHTML o'rniga xavfsiz yo'l). */
  H.el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  H.icon = function (id, size) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), u = document.createElementNS(ns, "use");
    s.setAttribute("class", "i"); if (size) { s.style.width = size + "px"; s.style.height = size + "px"; }
    u.setAttribute("href", "#" + id); s.appendChild(u); return s;
  };
  /** Rangli belgi qutisi. g — gradient klassi yoki CSS gradient. */
  H.ico = function (id, g, box, size) {
    var s = H.el("span", "ico" + (g && g.indexOf("g-") === 0 ? " " + g : ""));
    if (g && g.indexOf("g-") !== 0) s.style.setProperty("--g", g);
    if (box) { s.style.width = box + "px"; s.style.height = box + "px"; s.style.borderRadius = Math.round(box * 0.32) + "px"; }
    s.appendChild(H.icon(id, size || Math.round((box || 44) * 0.46))); return s;
  };

  // ---- EKG chizig'i: canvas ko'rinib turganda chiziladi ----
  var ecgs = [];
  function ecgShape(t) {   // t: 0..1 bir yurak urishi ichida
    if (t < 0.1) return Math.sin(t / 0.1 * Math.PI) * 0.12;
    if (t < 0.18) return 0;
    if (t < 0.2) return -0.15;
    if (t < 0.23) return 1;
    if (t < 0.26) return -0.35;
    if (t < 0.4) return 0;
    if (t < 0.55) return Math.sin((t - 0.4) / 0.15 * Math.PI) * 0.22;
    return 0;
  }
  H.ecg = function (canvas, color, bpm) {
    if (!canvas || canvas._ecg) return; canvas._ecg = { color: color, bpm: bpm || 72 }; ecgs.push(canvas);
  };
  H.ecgSet = function (canvas, bpm) { if (canvas && canvas._ecg) canvas._ecg.bpm = bpm; };
  function drawEcg(now) {
    ecgs.forEach(function (c) {
      if (!c.offsetParent) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) return;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      var o = c._ecg, beat = 60 / (o.bpm || 1), pxPerSec = 70, head = (now / 1000);
      var grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, o.color + "00"); grad.addColorStop(0.7, o.color + "bb"); grad.addColorStop(1, o.color);
      g.beginPath();
      for (var x = 0; x <= w; x += 1.5) {
        var t = head - (w - x) / pxPerSec, ph = ((t % beat) + beat) % beat / beat;
        var y = h * 0.62 - (o.bpm ? ecgShape(ph) : 0) * h * 0.5;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = grad; g.lineWidth = 2; g.lineJoin = "round"; g.shadowColor = o.color; g.shadowBlur = 6; g.stroke(); g.shadowBlur = 0;
      var ph2 = ((head % beat) + beat) % beat / beat, yy = h * 0.62 - (o.bpm ? ecgShape(ph2) : 0) * h * 0.5;
      g.beginPath(); g.arc(w - 3, yy, 3, 0, 6.3); g.fillStyle = o.color; g.fill();
    });
    requestAnimationFrame(drawEcg);
  }

  // ---- telefon ramkasini oynaga moslash ----
  function fit() {
    var box = $("deviceBox");
    if (window.innerWidth <= 980) { box.style.transform = ""; box.style.margin = ""; return; }
    var s = Math.min(1, (window.innerHeight - 44) / 844);
    box.style.transform = "scale(" + s.toFixed(3) + ")";
    box.style.margin = (-(844 * (1 - s)) / 2) + "px " + (-(390 * (1 - s)) / 2) + "px";
  }

  function init() {
    H.SCREENS.forEach(function (s) {
      var b = H.el("button", null, s[1]); b.type = "button"; b.dataset.go = s[0]; $("navList").appendChild(b);
    });
    Object.keys(H.ROLES).forEach(function (k) {
      var r = H.ROLES[k], b = H.el("button"); b.type = "button"; b.dataset.role = k;
      var im = document.createElement("img"); im.src = r.img; im.alt = ""; b.appendChild(im); b.appendChild(document.createTextNode(r.name));
      b.onclick = function () { H.setRole(k); H.go(r.home); };
      $("roleNav").appendChild(b);
    });
    H.setRole("farzand");
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-go],[data-toast],.toggle,.chip");
      if (!t) return;
      if (t.dataset.go) H.go(t.dataset.go);
      else if (t.dataset.toast) H.toast(t.dataset.toast);
      else if (t.classList.contains("toggle")) { if (t.getAttribute("aria-disabled") !== "true") t.setAttribute("aria-checked", t.getAttribute("aria-checked") !== "true"); else H.toast("Bu sozlama xavfsizlik uchun doim yoqiq."); }
      else if (t.classList.contains("chip")) t.classList.toggle("on");
    });
    $("sheetScrim").onclick = H.sheet.close;
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") H.sheet.close(); });
    window.addEventListener("resize", fit); fit();
    function clock() { var d = new Date(); $("sbTime").textContent = d.getHours() + ":" + H.pad(d.getMinutes()); }
    clock(); setInterval(clock, 20000);
    requestAnimationFrame(drawEcg);
  }

  H.UI = { init: init };
})();
