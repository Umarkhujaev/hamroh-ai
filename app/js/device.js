/* HAMROH AI — braslet integratsiyasi: model tanlash, ulash ekrani, Braslet ekrani (3D, qismlarga ajratish,
   jonli siferblat, sensorlar, jurnal), brasletga xabar yuborish va tanlangan modelni butun ilovada ko'rsatish. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$, el = function () { return H.el.apply(null, arguments); };

  // ---- 3D moduli yuklanguncha chaqiruvlar navbatda turadi
  var queue = [];
  H.w3d = function (method) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (window.HamrohWatch) return window.HamrohWatch[method].apply(null, args);
    queue.push([method, args]);
  };
  window.addEventListener("w3d-ready", function () {
    queue.forEach(function (q) { window.HamrohWatch[q[0]].apply(null, q[1]); }); queue = [];
    H.w3d("setModel", H.device.id, H.device.v); applyDevice();
    if (H.current && H.onShow[H.current]) H.onShow[H.current]();
  });
  function models() { return (window.HamrohWatch && window.HamrohWatch.models) || []; }
  function model(id) { return models().filter(function (m) { return m.id === (id || H.device.id); })[0]; }

  // ---- tanlangan braslet (brauzer xotirasida saqlanadi)
  H.device = { id: "titan", v: 0, serial: "HM-24-001872", batt: 86 };
  try { var saved = JSON.parse(localStorage.getItem("hamroh.device") || "null"); if (saved && saved.id) { H.device.id = saved.id; H.device.v = saved.v || 0; } } catch (e) { /* xotira yo'q */ }
  function save() { try { localStorage.setItem("hamroh.device", JSON.stringify({ id: H.device.id, v: H.device.v })); } catch (e) { /* xotira yo'q */ } }
  H.setDevice = function (id, v) { H.device.id = id; H.device.v = v || 0; save(); H.w3d("setModel", id, H.device.v); applyDevice(); };

  /** Butun ilovadagi braslet nomi, surati va rangini yangilaydi. */
  function applyDevice() {
    var m = model(); if (!m) return;
    var vv = m.variants[H.device.v] || m.variants[0];
    Array.prototype.forEach.call(document.querySelectorAll("[data-dev]"), function (n) {
      var k = n.dataset.dev;
      if (k === "name") n.textContent = "HAMROH " + m.name;
      else if (k === "short") n.textContent = m.name;
      else if (k === "full") n.textContent = m.name + " · " + H.device.serial;
      else if (k === "color") n.textContent = vv.name;
      else if (k === "img") n.src = "img/kol/" + m.id + ".jpg";
      else if (k === "imgw") n.src = "img/kol/" + m.id + "_w.jpg";
      else if (k === "batt") n.textContent = m.battery;
    });
  }
  H.applyDevice = applyDevice;

  // ---- brasletga xabar: 3D ekranda, jonli siferblatda va jurnalda ko'rinadi
  var log = [];
  H.bracelet = {
    send: function (f) {
      H.w3d("face", f);
      var t = new Date(), stamp = t.getHours() + ":" + H.pad(t.getMinutes());
      log.unshift({ t: stamp, big: f.big, small: f.small, alert: f.alert, kind: f.kind || "msg" }); log = log.slice(0, 8);
      paintFace(f); paintLog();
    }
  };
  var faceT;
  function paintFace(f) {
    var face = $("dvFace"); if (!face) return;
    clearTimeout(faceT);
    face.classList.toggle("alert", !!(f && f.alert)); face.classList.toggle("msg", !!f);
    $("dvFaceBig").textContent = f ? (f.icon ? f.icon + " " : "") + f.big : clock();
    $("dvFaceSmall").textContent = f ? f.small : "♥ 72 · 97%";
    $("dvFaceTxt").textContent = f ? "Hozir ekranda: " + f.big + (f.small ? ", " + f.small : "") : "Hozir: vaqt va puls";
    if (f) faceT = setTimeout(function () { paintFace(null); }, f.ms || 5000);
  }
  function clock() { var d = new Date(); return H.pad(d.getHours()) + ":" + H.pad(d.getMinutes()); }
  function paintLog() {
    var box = $("dvLog"); if (!box) return; box.innerHTML = "";
    if (!log.length) { box.appendChild(el("div", "sub", "Hali xabar yuborilmagan. Eslatma qo'shing yoki «Xabar yuborish»ni bosing.")); return; }
    log.forEach(function (x) {
      var r = el("div", "blog" + (x.alert ? " crit" : "")); r.appendChild(el("time", "num", x.t));
      var d = el("div", "grow"); d.appendChild(el("b", null, x.big)); if (x.small) d.appendChild(el("small", null, x.small)); r.appendChild(d);
      r.appendChild(el("span", "pill " + (x.alert ? "r" : "g"), x.alert ? "Signal" : "Yetkazildi")); box.appendChild(r);
    });
  }

  // ------------------------------------------------------------------ model tanlash
  var gFilter = "all", pickId = null, pickV = 0;
  function fmtPrice(n) { return (n / 1e6).toFixed(1).replace(".", ",").replace(",0", "") + " mln so'm"; }
  function renderPick() {
    var ms = models(); if (!ms.length) return;
    if (!pickId) { pickId = H.device.id; pickV = H.device.v; }
    var m = model(pickId);
    $("pkG").textContent = m.g === "m" ? "Erkaklar uchun" : "Ayollar uchun";
    $("pkName").textContent = m.name; $("pkTag").textContent = m.tag; $("pkPrice").textContent = "≈ " + fmtPrice(m.price);
    var list = $("pkList"); list.innerHTML = "";
    ms.filter(function (x) { return gFilter === "all" || x.g === gFilter; }).forEach(function (x) {
      var b = el("button", "pk" + (x.id === pickId ? " on" : "")); b.type = "button"; b.dataset.id = x.id;
      var im = document.createElement("img"); im.src = "img/kol/" + x.id + ".jpg"; im.alt = ""; b.appendChild(im);
      b.appendChild(el("b", null, x.name)); b.appendChild(el("small", null, x.battery));
      b.onclick = function () { pickId = x.id; pickV = 0; H.w3d("setModel", x.id, 0); renderPick(); };
      list.appendChild(b);
    });
    var sw = $("pkSw"); sw.innerHTML = "";
    m.variants.forEach(function (vv, i) {
      var s = el("button", "sw" + (i === pickV ? " on" : "")); s.type = "button"; s.setAttribute("aria-label", vv.name);
      s.style.setProperty("--c1", vv.case); s.style.setProperty("--c2", vv.strap || vv.case);
      s.onclick = function () { pickV = i; H.w3d("setModel", m.id, i); renderPick(); };
      sw.appendChild(s);
    });
    $("pkSwName").textContent = m.variants[pickV].name;
    var sp = $("pkSpecs"); sp.innerHTML = "";
    [["i-batt", m.battery, "quvvat"], ["i-drop", "IP68", "5 ATM"], ["i-user", m.weight, "og'irlik"], ["i-signal", m.conn.split(" + ")[0], "aloqa"]].forEach(function (s) {
      var d = el("div"); d.appendChild(H.icon(s[0], 18)); d.appendChild(el("b", null, s[1])); d.appendChild(el("small", null, s[2])); sp.appendChild(d);
    });
  }
  function showPick() {
    pickId = H.device.id; pickV = H.device.v;
    H.w3d("setModel", pickId, pickV);
    H.w3d("attach", $("w3Pick"), { autoRotate: true, speed: 2.2, glow: 1, zoom: 1.05, float: true, interactive: true });
    renderPick();
    var on = $("pkList").querySelector(".on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" });
  }

  // ------------------------------------------------------------------ Braslet ekrani
  var SENS = [["i-pulse", "Puls (PPG)", "72 zarba/daq", "g-crit"], ["i-drop", "Kislorod", "97%", ""], ["i-temp", "Teri harorati", "36,4 °C", "g-warn"], ["i-walk", "Yiqilish datchigi", "Faol", "g-mint"], ["i-pin", "GPS", "Faqat xavfda", "g-violet"], ["i-mic", "Mikrofon", "O'chiq · faqat hodisada", ""]];
  var dv = { rot: true, exp: false, glow: false, back: false };
  function paintTools() {
    $("dvRot").classList.toggle("on", dv.rot); $("dvExp").classList.toggle("on", dv.exp); $("dvGlow").classList.toggle("on", dv.glow); $("dvBack").classList.toggle("on", dv.back);
    $("dvExp").lastChild.textContent = dv.exp ? " Yig'ish" : " Qismlarga ajratish";
  }
  function showDevice() {
    dv = { rot: true, exp: false, glow: false, back: false };
    H.w3d("attach", $("w3Dev"), { interactive: true, autoRotate: true, speed: 1.4, labels: true, zoom: 1, explode: 0, glow: 0 });
    paintTools(); applyDevice();
    var m = model(); if (!m) return;
    var sw = $("dvSw"); sw.innerHTML = "";
    m.variants.forEach(function (vv, i) {
      var s = el("button", "sw" + (i === H.device.v ? " on" : "")); s.type = "button"; s.setAttribute("aria-label", vv.name);
      s.style.setProperty("--c1", vv.case); s.style.setProperty("--c2", vv.strap || vv.case);
      s.onclick = function () { H.setDevice(m.id, i); H.toast("Rang o'zgardi: " + vv.name); showDevice(); };
      sw.appendChild(s);
    });
    var sg = $("dvSensors"); sg.innerHTML = "";
    SENS.forEach(function (s, i) {
      var d = el("div", "sens"); d.appendChild(H.ico(s[0], s[3], 34, 16)); var t = el("div"); t.appendChild(el("small", null, s[1])); t.appendChild(el("b", null, s[2])); d.appendChild(t);
      var bars = el("i", "bars"); for (var k = 0; k < 5; k++) { var b = el("span"); b.style.animationDelay = (k * 0.12 + i * 0.07) + "s"; bars.appendChild(b); } d.appendChild(bars);
      sg.appendChild(d);
    });
    var specs = $("dvSpecs"); specs.innerHTML = "";
    [["O'lcham", m.size], ["Og'irlik", m.weight], ["Himoya", "IP68, 5 ATM, IP6X chang, 1,5 m zarba"], ["Harorat", "−20 … +50 °C"], ["Aloqa", m.conn], ["Proshivka", "2.4.1 · yangilangan"]].forEach(function (r) {
      var d = el("div", "spec"); d.appendChild(el("span", null, r[0])); d.appendChild(el("b", null, r[1])); specs.appendChild(d);
    });
    $("dvBattDays").textContent = m.battery;
    paintFace(null); paintLog();
  }

  function init() {
    // tanlash
    $("pkSeg").addEventListener("click", function (e) {
      var b = e.target.closest("[data-g]"); if (!b) return; gFilter = b.dataset.g;
      Array.prototype.forEach.call($("pkSeg").children, function (x) { x.classList.toggle("on", x === b); }); renderPick();
    });
    $("pickNext").onclick = function () { H.setDevice(pickId, pickV); H.go("pair"); };
    H.onShow.pick = showPick;
    // ulash ekranida 3D soat
    var oldPair = H.onShow.pair;
    H.onShow.pair = function () { applyDevice(); H.w3d("attach", $("w3Pair"), { autoRotate: true, speed: 3, zoom: .95, glow: 1 }); if (oldPair) oldPair(); };
    // bosh ekran
    var oldHome = H.onShow.home;
    H.onShow.home = function () { if (oldHome) oldHome(); applyDevice(); H.w3d("attach", $("w3Home"), { autoRotate: true, speed: 2.4, zoom: .78, glow: 0, offsetY: -.04 }); };
    H.onShow.device = showDevice;
    // Braslet ekrani asboblari
    $("dvRot").onclick = function () { dv.rot = !dv.rot; H.w3d("set", { autoRotate: dv.rot }); paintTools(); };
    $("dvExp").onclick = function () { dv.exp = !dv.exp; if (dv.exp) { dv.back = false; H.w3d("set", { view: "hero" }); } H.w3d("set", { explode: dv.exp, glow: dv.exp || dv.glow }); paintTools(); };
    $("dvGlow").onclick = function () { dv.glow = !dv.glow; H.w3d("set", { glow: dv.glow }); paintTools(); };
    $("dvBack").onclick = function () { dv.back = !dv.back; if (dv.back && dv.exp) { dv.exp = false; H.w3d("set", { explode: false }); } H.w3d("set", { view: dv.back ? "back" : "hero" }); paintTools(); };
    $("dvMsg").onclick = function () { H.bracelet.send({ big: "Aziz", small: "Dada, yaxshimisiz? Kechqurun boraman", icon: "✉", ms: 6000 }); H.toast("Xabar brasletga yetkazildi, ovozli o'qib beriladi."); if (H.voice) H.voice.say("son_msg"); };
    $("dvFind").onclick = function () { H.bracelet.send({ big: "Shu yerda", small: "Braslet tovush chiqarmoqda", icon: "♪", ms: 4000 }); H.toast("Braslet tovush chiqarmoqda: «Men shu yerdaman»"); if (H.voice) H.voice.say("find"); };
    // tanlangan model nomi barcha joyda
    applyDevice();
  }
  H.Device = { init: init };
})();
