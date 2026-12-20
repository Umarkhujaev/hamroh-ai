/* HAMROH AI — fasllar va jonli effektlar: qish qori, bahor gulbargi, yoz nuri, kuz bargi; fasl maslahati;
   AI matnining yozilish animatsiyasi; raqamlarning sanab chiqishi. Hammasi faqat ochiq ekranda chiziladi. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$, el = function () { return H.el.apply(null, arguments); };

  H.SEASONS = {
    qish: { name: "Qish", icon: "i-moon", g: "linear-gradient(135deg,#5ab8ff,#7f8cff)", mark: "❄",
      tip: "Yo'llar sirpanchiq. Braslet yiqilish sezgirligini oshirdi, tashqarida GPS tez-tez yangilanadi.",
      dev: "Qishki rejim: yiqilish sezgirligi +20%, uy harorati 18 °C dan pastga tushsa xabar beriladi." },
    bahor: { name: "Bahor", icon: "i-sun", g: "linear-gradient(135deg,#ff8fb1,#ffb36b)", mark: "✿",
      tip: "Havo o'zgaruvchan, bosim sakrashi mumkin. Ertalabki o'lchov eslatmasi har kuni yoqildi.",
      dev: "Bahorgi rejim: bosim o'lchovi har kuni 08:15 da, gulchang kunlari ogohlantirish." },
    yoz: { name: "Yoz", icon: "i-sun", g: "linear-gradient(135deg,#ffb020,#ff6b3d)", mark: "☀",
      tip: "Issiq: har 2 soatda suv ichish eslatiladi. 12:00–16:00 da tashqariga chiqsa, farzandga xabar boradi.",
      dev: "Yozgi rejim: suv eslatmasi har 2 soatda, teri harorati 37,8 °C dan oshsa ogohlantirish." },
    kuz: { name: "Kuz", icon: "i-moon", g: "linear-gradient(135deg,#ff9a3d,#c2552a)", mark: "❧",
      tip: "Kun qisqardi. Kechki sayr 17:00 gacha tavsiya qilinadi, gripp emlash eslatmasi qo'shildi.",
      dev: "Kuzgi rejim: qorong'i tushganda uydan chiqsa xabar, gripp emlash eslatmasi." }
  };
  function autoSeason() { var m = new Date().getMonth(); return m === 11 || m < 2 ? "qish" : m < 5 ? "bahor" : m < 8 ? "yoz" : "kuz"; }
  H.seasonPick = "auto";
  try { H.seasonPick = localStorage.getItem("hamroh.season") || "auto"; } catch (e) { /* xotira yo'q */ }
  H.season = function () { return H.seasonPick === "auto" ? autoSeason() : H.seasonPick; };

  // ------------------------------------------------------------------ zarrachalar qatlami
  var cv = document.createElement("canvas"); cv.className = "fx-cv"; cv.setAttribute("aria-hidden", "true");
  var g = cv.getContext("2d"), parts = [], host = null, W = 0, Hh = 0, dpr = 1, kind = null, lastT = 0;
  var HOSTS = "[data-fx], .auth-head.vid, .prof-hero, .work-hero";
  function mount() {
    var scr = $("s-" + H.current); host = null; if (!scr) return;
    var h = scr.matches(HOSTS) ? scr : scr.querySelector(HOSTS); if (!h) { if (cv.parentNode) cv.parentNode.removeChild(cv); return; }
    var layer = h.querySelector(":scope > .fx-host");
    if (!layer) { layer = el("div", "fx-host"); var mb = h.querySelector(":scope > .media-bg"); if (mb && mb.nextSibling) h.insertBefore(layer, mb.nextSibling); else if (mb) h.appendChild(layer); else h.insertBefore(layer, h.firstChild); }
    layer.appendChild(cv); host = layer; W = 0;
  }
  function spawn(k, init) {
    var p = { x: Math.random() * W, y: init ? Math.random() * Hh : -20, r: 0, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 2, ph: Math.random() * 6.28 };
    if (k === "qish") { p.r = 1 + Math.random() * 2.6; p.vy = 14 + p.r * 9; p.vx = 0; p.a = .45 + Math.random() * .5; if (Math.random() < .12) { p.r = 4 + Math.random() * 4; p.a = .18; p.vy = 30; } }
    else if (k === "bahor") { p.r = 4 + Math.random() * 4; p.vy = 18 + Math.random() * 22; p.vx = 10 + Math.random() * 14; p.a = .55 + Math.random() * .4; p.c = Math.random() < .6 ? "#ffc4d6" : "#fff0f5"; }
    else if (k === "yoz") { p.r = 1 + Math.random() * 2.4; p.vy = -(6 + Math.random() * 14); p.vx = (Math.random() - .5) * 6; p.a = .3 + Math.random() * .5; if (!init) p.y = Hh + 10; }
    else { p.r = 6 + Math.random() * 5; p.vy = 22 + Math.random() * 26; p.vx = -6 + Math.random() * 12; p.a = .7 + Math.random() * .3; p.c = ["#ff9a3d", "#e5672a", "#c2552a", "#f2b542"][Math.floor(Math.random() * 4)]; }
    return p;
  }
  function leaf(p) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = p.a; g.fillStyle = p.c;
    g.beginPath(); g.moveTo(0, -p.r); g.quadraticCurveTo(p.r * .9, -p.r * .2, 0, p.r); g.quadraticCurveTo(-p.r * .9, -p.r * .2, 0, -p.r); g.fill();
    g.strokeStyle = "rgba(90,30,10,.45)"; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -p.r); g.lineTo(0, p.r); g.stroke(); g.restore();
  }
  function petal(p) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, .55 + .35 * Math.sin(p.ph)); g.globalAlpha = p.a; g.fillStyle = p.c;
    g.beginPath(); g.ellipse(0, 0, p.r, p.r * .62, 0, 0, 6.3); g.fill(); g.restore();
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (!host || !host.isConnected || !host.offsetParent) return;
    var dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    var k = H.season();
    var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    if (w !== W || h !== Hh || k !== kind) {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = w; Hh = h; kind = k;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      var n = Math.round(Math.min(70, w * h / 2600) * (k === "kuz" ? .35 : k === "bahor" ? .5 : 1));
      parts = []; for (var i = 0; i < n; i++) parts.push(spawn(k, true));
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh);
    if (k === "yoz") { var sg = g.createRadialGradient(W * .85, -10, 0, W * .85, -10, W * .8); sg.addColorStop(0, "rgba(255,200,90,.35)"); sg.addColorStop(1, "rgba(255,200,90,0)"); g.fillStyle = sg; g.fillRect(0, 0, W, Hh); }
    parts.forEach(function (p, i) {
      p.ph += dt * 1.6; p.rot += p.vr * dt;
      p.x += (p.vx + Math.sin(p.ph) * (k === "kuz" ? 26 : 10)) * dt; p.y += p.vy * dt;
      if (p.y > Hh + 20 || p.y < -30 || p.x > W + 30 || p.x < -30) parts[i] = spawn(k, false);
      if (k === "qish" || k === "yoz") {
        g.globalAlpha = p.a * (k === "yoz" ? .6 + .4 * Math.sin(p.ph * 2) : 1);
        g.fillStyle = k === "yoz" ? "#ffd37a" : "#ffffff";
        if (k === "yoz") { g.shadowColor = "#ffcf66"; g.shadowBlur = 8; }
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); g.shadowBlur = 0;
      } else if (k === "bahor") petal(p); else leaf(p);
    });
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ fasl kartasi va sozlamasi
  function paintSeason() {
    var k = H.season(), s = H.SEASONS[k];
    document.documentElement.dataset.season = k;
    var c = $("seasonCard");
    if (c) {
      $("seasonIco").style.background = s.g; $("seasonMark").textContent = s.mark;
      $("seasonName").textContent = s.name + " rejimi" + (H.seasonPick === "auto" ? " · avtomatik" : "");
      $("seasonTip").textContent = s.tip;
    }
    var dv = $("dvSeason"); if (dv) dv.textContent = s.dev;
    var box = $("seasonPick");
    if (box) Array.prototype.forEach.call(box.children, function (b) { b.classList.toggle("on", b.dataset.s === H.seasonPick); });
  }
  H.setSeason = function (k) {
    H.seasonPick = k; try { localStorage.setItem("hamroh.season", k); } catch (e) { /* xotira yo'q */ }
    paintSeason(); var s = H.SEASONS[H.season()];
    H.toast(s.name + " rejimi brasletga qo'llandi."); if (H.bracelet) H.bracelet.send({ big: s.name, small: "Fasl rejimi yoqildi", icon: s.mark, ms: 3500 });
  };

  // ------------------------------------------------------------------ yozilish va sanash animatsiyasi
  H.type = function (node, text, cps) {
    if (!node) return; clearInterval(node._tw); node.classList.add("typing");
    var i = 0, step = Math.max(1, Math.round((text.length / ((cps || 60) * 1.2)))); node.textContent = "";
    node._tw = setInterval(function () { i = Math.min(text.length, i + step); node.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(node._tw); node.classList.remove("typing"); } }, 1000 / 60 * 1.2);
  };
  function countUp(scr) {
    Array.prototype.forEach.call(scr.querySelectorAll("[data-count]"), function (n) {
      var to = parseFloat(n.dataset.count), suf = n.dataset.suf || "", t0 = performance.now(), dur = 900;
      (function tick(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(to * e);
        n.textContent = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + suf; if (k < 1) requestAnimationFrame(tick); })(t0);
    });
  }

  function init() {
    var go = H.go;
    H.go = function (name) { go(name); mount(); var s = $("s-" + name); if (s) countUp(s); if (name === "home") { var a = $("aiText"); if (a) H.type(a, a.dataset.full || a.textContent); } };
    var a = $("aiText"); if (a) a.dataset.full = a.textContent;
    var box = $("seasonPick");
    if (box) [["auto", "Avto"], ["qish", "Qish"], ["bahor", "Bahor"], ["yoz", "Yoz"], ["kuz", "Kuz"]].forEach(function (x) {
      var b = el("button", null, x[1]); b.type = "button"; b.dataset.s = x[0]; b.onclick = function () { H.setSeason(x[0]); }; box.appendChild(b);
    });
    paintSeason(); requestAnimationFrame(frame);
  }
  H.Season = { init: init, mount: mount };
})();
