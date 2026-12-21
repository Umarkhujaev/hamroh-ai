/* HAMROH AI — boshqa rollar: braslet egasi (keksa rejimi), patronaj hamshira, profilaktika inspektori. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$, el = function () { return H.el.apply(null, arguments); };
  var MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  var WEEK = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];

  // ------------------------------------------------------------------ keksa rejimi
  var QA = [
    ["Bosimim qanday?", "Bugun ertalab 132 ga 84 edi, Karim ota. Bu sizning me'yoringizga yaqin."],
    ["Dorimni ichdimmi?", "Ertalabki Amlodipinni 8:02 da ichdingiz. Keyingisi soat 14:00 da, yurak dorisi."],
    ["Bugun qanaqa havo?", "Toshkentda kunduzi salqin, shamol bor. Sayrga chiqsangiz, issiq kiyining."],
    ["Azizga ayt, kechqurun kelsin", "Xo'p. Azizga ovozli xabar yubordim: «Kechqurun kelsang, otang kutyapti»."]
  ];
  var qa = 0, sosT, sosStart;
  function elderClock() {
    var d = new Date();
    $("elClock").textContent = H.pad(d.getHours()) + ":" + H.pad(d.getMinutes());
    $("elDate").textContent = d.getDate() + "-" + MONTHS[d.getMonth()] + ", " + WEEK[d.getDay()];
  }
  function ask() {
    var m = $("elMic"), chat = $("elChat"), q = QA[qa % QA.length]; qa++;
    m.classList.add("listen"); chat.innerHTML = "";
    setTimeout(function () { chat.appendChild(el("p", "me", q[0])); }, 500);
    var n = (qa - 1) % QA.length;
    setTimeout(function () { m.classList.remove("listen"); chat.appendChild(el("p", "ai", q[1])); if (H.voice) H.voice.say("qa" + (n + 1)); }, 1500);
  }
  function sosDown(e) {
    e.preventDefault(); sosStart = Date.now(); var f = $("elSosFill"); f.style.transition = "width 3s linear"; f.style.width = "100%";
    sosT = setTimeout(function () {
      f.style.transition = "none"; f.style.width = "0";
      H.toast("SOS yuborildi: Aziz, Dilshod aka va 103 ga xabar ketdi. Joylashuv ulashildi."); document.dispatchEvent(new CustomEvent("hamroh:sos")); if (H.voice) H.voice.say("sos_sent");
      if (navigator.vibrate) try { navigator.vibrate([200, 80, 200]); } catch (x) { /* ixtiyoriy */ }
    }, 3000);
  }
  function sosUp() {
    if (!sosStart) return; var held = Date.now() - sosStart; sosStart = 0; clearTimeout(sosT);
    var f = $("elSosFill"); f.style.transition = "width .3s"; f.style.width = "0";
    if (held < 2900) H.toast("Tasodifiy bosishdan himoya: SOS uchun 3 soniya bosib turing.");
  }

  // ------------------------------------------------------------------ hamshira
  var PTS = [
    { n: "Karim ota", age: 78, img: "img/ava_bobo.jpg", risk: 71, why: "Bosim 3 kun yuqori: 168/102", conds: ["gip", "yik"], addr: "7-mavze, 14-uy, 23-xonadon", vit: ["74", "96%", "168/102"] },
    { n: "Saodat buvi", age: 81, img: "img/ava_buvi.jpg", risk: 58, why: "Kechki dori 2 kun tasdiqlanmadi", conds: ["dem", "gip"], addr: "7-mavze, 9-uy, 41-xonadon", vit: ["81", "95%", "142/88"] },
    { n: "Rahim ota", age: 74, ini: "RO", g: "linear-gradient(135deg,#1f5eff,#19c8ff)", risk: 34, why: "Tungi kislorod 93% gacha tushdi", conds: ["astma"], addr: "7-mavze, 3-uy, 12-xonadon", vit: ["69", "93%", "128/80"] },
    { n: "Zulfiya opa", age: 69, ini: "ZO", g: "linear-gradient(135deg,#6c4dff,#a48bff)", risk: 22, why: "Qadamlar 40% kamaydi", conds: ["artrit", "qd"], addr: "9-mavze, 22-uy, 7-xonadon", vit: ["77", "97%", "135/82"] },
    { n: "Mahmud ota", age: 83, ini: "MO", g: "linear-gradient(135deg,#12b886,#5fe3b4)", risk: 12, why: "Barqaror", conds: ["kor", "eshit"], addr: "7-mavze, 18-uy, 30-xonadon", vit: ["66", "97%", "126/78"] }
  ];
  function riskCol(r) { return r >= 60 ? "#ff3b5c" : r >= 30 ? "#ff9f1a" : "#12b886"; }
  function avatar(p, size) {
    var a = el("span", "av"); if (size) { a.style.width = size + "px"; a.style.height = size + "px"; }
    if (p.img) a.style.backgroundImage = "url(" + p.img + ")"; else { a.style.background = p.g; a.textContent = p.ini; }
    return a;
  }
  function renderNurse() {
    var box = $("ptList"); box.innerHTML = "";
    PTS.forEach(function (p) {
      var b = el("button", "pt"); b.type = "button"; b.appendChild(avatar(p));
      var m = el("div", "grow"), nm = el("b", null, p.n + ", " + p.age); nm.style.fontSize = "14.5px"; m.appendChild(nm);
      m.appendChild(el("div", "sub", p.why)); b.appendChild(m);
      var r = el("span", "risk-chip num", String(p.risk)); r.style.background = riskCol(p.risk); b.appendChild(r);
      b.onclick = function () { patient(p); }; box.appendChild(b);
    });
    var v = $("visitList"); v.innerHTML = "";
    [["10:00", PTS[0], "Bosim nazorati", "st-wait", "Keyingi"], ["11:30", PTS[1], "Dori qutisini tekshirish", "st-wait", "Rejada"], ["14:00", PTS[2], "Nafas ko'rigi", "st-wait", "Rejada"], ["08:40", PTS[4], "Oylik ko'rik", "st-done", "Bajarildi"]].forEach(function (x) {
      var r = el("div", "vt"); r.appendChild(el("time", "num", x[0]));
      var m = el("div"); var nb = el("b", null, x[1].n); nb.style.fontSize = "14px"; m.appendChild(nb); m.appendChild(el("div", "sub", x[2])); r.appendChild(m);
      r.appendChild(el("span", "st2 " + x[3], x[4])); r.lastChild.style.cssText = "font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px"; v.appendChild(r);
    });
  }
  function patient(p) {
    H.sheet.open(function (b) {
      var top = el("div", "row"); top.style.gap = "12px"; var a = avatar(p, 60); a.style.borderRadius = "20px"; a.style.display = "grid"; a.style.placeItems = "center"; a.style.color = "#fff"; a.style.font = "800 18px var(--display)"; a.style.backgroundSize = "cover"; top.appendChild(a);
      var m = el("div", "grow"); m.appendChild(el("h3", null, p.n + ", " + p.age)); m.appendChild(el("div", "sub", p.addr)); top.appendChild(m);
      var r = el("span", "risk-chip num", String(p.risk)); r.style.background = riskCol(p.risk); top.appendChild(r); b.appendChild(top);
      var v = el("div", "vitals"); v.style.gridTemplateColumns = "repeat(3,1fr)";
      [["Puls", p.vit[0], "i-pulse", "g-crit"], ["SpO2", p.vit[1], "i-drop", ""], ["Bosim", p.vit[2], "i-gauge", "g-violet"]].forEach(function (x) {
        var c = el("div", "card"); c.style.padding = "12px"; c.appendChild(H.ico(x[2], x[3], 30, 15)); var bb = el("b", "num", x[1]); bb.style.cssText = "display:block;font:800 17px var(--display);margin-top:8px"; c.appendChild(bb); c.appendChild(el("div", "sub", x[0])); v.appendChild(c);
      });
      b.appendChild(v);
      var ai = el("div", "card ai"), tg = el("span", "tag"); tg.appendChild(H.icon("i-spark", 16)); tg.appendChild(document.createTextNode(" AI xulosasi")); ai.appendChild(tg);
      ai.appendChild(el("p", null, p.why + ". Kasalliklar: " + p.conds.map(function (c) { return H.COND[c][0].toLowerCase(); }).join(", ") + ". " + (p.risk >= 60 ? "Bugun tashrif tavsiya etiladi." : p.risk >= 30 ? "Telefon orqali so'rash yetarli, 3 kun ichida tashrif." : "Rejali ko'rik yetarli.")));
      b.appendChild(ai);
      b.appendChild(el("div", "ttl", "Tashrif ro'yxati"));
      var list = el("div");
      ["Bosim va pulsni qo'lda o'lchash", "Dori qutisini sanash", "Uyda yiqilish xavfini ko'rish", "Brasletni tekshirish va quvvatlash"].forEach(function (t) {
        var c = el("button", "chk"); c.type = "button"; var bx = el("span", "b"); bx.appendChild(H.icon("i-check", 14)); bx.firstChild.style.strokeWidth = 3; c.appendChild(bx); c.appendChild(document.createTextNode(t));
        c.onclick = function () { c.classList.toggle("on"); }; list.appendChild(c);
      });
      b.appendChild(list);
      var row = el("div", "row2"), call = el("button", "btn ghost"); call.type = "button"; call.appendChild(H.icon("i-phone")); call.appendChild(document.createTextNode(" Qo'ng'iroq"));
      call.onclick = function () { H.toast(p.n + "ning brasletiga qo'ng'iroq qilinmoqda…"); };
      var go = el("button", "btn"); go.type = "button"; go.appendChild(document.createTextNode("Tashrifni yakunlash"));
      go.onclick = function () { H.sheet.close(); H.toast("Tashrif yozildi. Oila va shifokorga hisobot ketdi."); };
      row.appendChild(call); row.appendChild(go); b.appendChild(row);
    });
  }

  // ------------------------------------------------------------------ inspektor
  var stepDone = 0, inspT, inspSec = 249;
  function renderInsp() {
    $("inspMap").innerHTML = '<svg viewBox="30 96 230 230" aria-label="Chaqiruv manziligacha yo\'l">' + H.mapSVG({ insp: true }) + "</svg>";
    paintSteps();
    clearInterval(inspT); inspT = setInterval(function () { if (H.current !== "insp") return; inspSec++; $("inspClock").textContent = "T+" + H.pad(Math.floor(inspSec / 60)) + ":" + H.pad(inspSec % 60); }, 1000);
  }
  function paintSteps() {
    Array.prototype.forEach.call($("inspSteps").children, function (b, i) { b.className = i < stepDone ? "done" : i === stepDone ? "next" : ""; });
    $("inspActive").textContent = stepDone >= 4 ? "0" : "1";
  }
  var STEP_MSG = ["Chaqiruv qabul qilindi. Oila va 103 ko'radi: inspektor biriktirildi.", "Yo'ldasiz. Taxminiy yetib borish: 3 daqiqa.", "Yetib keldingiz. Mahalla raisi va qo'shni chaqirildi, eshik ochiladi.", "Dalolatnoma tuzildi va jurnalga yozildi."];

  function init() {
    elderClock(); setInterval(elderClock, 20000);
    $("elOk").onclick = function () { H.toast("Aziz va Nilufarga «Yaxshiman» xabari ketdi. Rahmat, Karim ota!"); if (H.bracelet) H.bracelet.send({ big: "Rahmat", small: "Azizga «Yaxshiman» ketdi", icon: "✓", ms: 4000 }); if (H.voice) H.voice.say("ok_thanks"); };
    $("elMed").onclick = function () { var s = $("elMedSt"), done = s.textContent === "Ichildi"; s.textContent = done ? "Kutilmoqda" : "Ichildi"; s.className = "pill" + (done ? " y" : ""); if (!done) H.toast("Dori ichildi deb belgilandi. Azizga xabar ketdi."); else if (H.voice) H.voice.say("rem_med"); };
    $("elMic").onclick = ask;
    var sos = $("elSos");
    sos.addEventListener("pointerdown", sosDown); ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { sos.addEventListener(ev, sosUp); });
    sos.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && !e.repeat) sosDown(e); });
    sos.addEventListener("keyup", function (e) { if (e.key === "Enter" || e.key === " ") sosUp(); });
    H.onShow.elder = function () { H.setRole("keksa"); elderClock(); };
    renderNurse(); H.onShow.nurse = function () { H.setRole("hamshira"); };
    H.onShow.insp = function () { H.setRole("inspektor"); renderInsp(); };
    $("inspSteps").addEventListener("click", function (e) {
      var b = e.target.closest("[data-s]"); if (!b) return; var i = +b.dataset.s;
      if (i !== stepDone) { H.toast(i < stepDone ? "Bu qadam bajarilgan." : "Avval «" + $("inspSteps").children[stepDone].textContent + "» qadamini bosing."); return; }
      stepDone++; paintSteps(); H.toast(STEP_MSG[i]);
    });
    renderInsp();
  }

  H.Roles = { init: init };
})();
