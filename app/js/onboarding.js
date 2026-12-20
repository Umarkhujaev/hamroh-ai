/* HAMROH AI — kirish qismi: yuklanish, tanishtiruv, rol, telefon va kod, ish joyi, braslet ulash,
   yaqin odam, sog'liq profili, yordam zanjiri (tahrirlanadigan), tayyor. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$, el = function () { return H.el.apply(null, arguments); };

  // ------------------------------------------------------------------ yuklanish
  var TICK = ["Puls va kislorod", "Yiqilishni aniqlash", "AI ovozli qo'ng'iroq", "Dori va namoz eslatmasi", "Oila · hamshira · 103"];
  var tickT, splashT;
  function splash() {
    H.w3d("attach", $("w3Splash"), { autoRotate: true, speed: 2.6, glow: 1, zoom: .95, offsetY: .14, float: true });
    var i = 0; clearInterval(tickT); clearTimeout(splashT);
    $("tickerWord").textContent = TICK[0];
    tickT = setInterval(function () { i = (i + 1) % TICK.length; var w = $("tickerWord"); w.style.animation = "none"; void w.offsetWidth; w.style.animation = ""; w.textContent = TICK[i]; }, 1200);
    splashT = setTimeout(function () {
      clearInterval(tickT); if (H.current !== "splash") return;
      var reg = null; try { reg = localStorage.getItem("hamroh.reg"); } catch (e) { /* xotira yo'q */ }
      if (reg && H.ROLES[reg]) { H.setRole(reg); H.go(H.ROLES[reg].home); } else H.go("onb");
    }, 4200);
  }

  // ------------------------------------------------------------------ tanishtiruv
  function pos(node, css) { Object.keys(css).forEach(function (k) { node.style[k] = css[k]; }); return node; }
  function callout(text, bold, css, right, delay) {
    var c = el("div", "callout" + (right ? " r" : "")); c.appendChild(el("i"));
    var s = el("span"); if (bold) { s.appendChild(el("b", null, bold)); s.appendChild(document.createTextNode(" ")); } s.appendChild(document.createTextNode(text)); c.appendChild(s);
    c.style.animationDelay = (delay || 0) + "s"; return pos(c, css);
  }
  function fchip(icon, g, big, small, css, delay) {
    var c = el("div", "fchip glass-dk"); c.appendChild(H.ico(icon, g, 36, 18));
    var t = el("div"); t.appendChild(el("b", "num", big)); t.appendChild(el("small", null, small)); c.appendChild(t);
    c.style.animationDelay = delay + "s, " + (delay + 0.6) + "s"; return pos(c, css);
  }
  function bubble(kind, who, text, css, delay) {
    var b = el("div", "bubble2 " + kind); b.appendChild(el("small", null, who)); b.appendChild(document.createTextNode(text)); b.style.animationDelay = delay + "s"; return pos(b, css);
  }
  function node(img, label, css, delay, initials, g) {
    var n = el("div", "netnode"); if (img) n.style.backgroundImage = "url(" + img + ")"; else { n.style.background = g; n.style.display = "grid"; n.style.placeItems = "center"; n.appendChild(el("b", null, initials)); n.firstChild.style.cssText = "font:800 18px var(--display)"; }
    n.appendChild(el("small", null, label)); n.style.animationDelay = delay + "s"; return pos(n, css);
  }
  var SLIDES = [
    { k: "Aqlli soat", t: "Tibbiy qurilma emas, chiroyli soat", p: "8 model: erkak va ayol uchun. Kechayu kunduz puls, kislorod, harakat va yiqilishni kuzatadi, suv va changdan qo'rqmaydi.", f: ["Puls", "SpO2", "Yiqilish", "GPS", "Suvga chidamli"],
      layer: function (L) {
        L.appendChild(fchip("i-pulse", "g-crit", "72", "zarba/daq", { left: "18px", top: "118px" }, 0.2));
        L.appendChild(fchip("i-drop", "", "97%", "kislorod", { right: "18px", top: "170px" }, 0.45));
        L.appendChild(fchip("i-walk", "g-mint", "Yiqilish", "nazoratda", { left: "26px", top: "300px" }, 0.7));
        L.appendChild(fchip("i-pin", "g-violet", "5 m", "GPS aniqligi", { right: "26px", top: "350px" }, 0.95));
      } },
    { k: "Ichki tuzilish", t: "Har bir qism bitta vazifa uchun", p: "Safir oyna, yashirin ekran, titan korpus, LTE va GPS antennasi, asosiy plata, batareya, simsiz zaryad va pastdagi sensorlar.", f: ["PPG sensor", "LTE + GPS", "IP68", "21 kungacha"],
      layer: function () {} },
    { k: "AI ovozli hamroh", t: "Xavf sezilsa, AI o'zi gaplashadi", p: "Yiqilish yoki bosim keskin o'zgarsa, HAMROH o'zbek tilida so'raydi, javobni tushunadi va kerak bo'lsa yordam chaqiradi.", f: ["O'zbekcha ovoz", "30 soniyada qaror", "Bekor vahima yo'q"],
      layer: function (L) {
        L.appendChild(bubble("ai", "HAMROH AI", "Karim ota, yaxshimisiz? Yiqilganingizni sezdim.", { left: "18px", top: "96px" }, 0.3));
        L.appendChild(bubble("me", "Karim ota", "Yaxshiman, o'zim turdim.", { right: "18px", top: "186px" }, 1.3));
        L.appendChild(bubble("ai", "HAMROH AI", "Yaxshi. Azizga xabar berdim, kechqurun hamshira ham qaraydi.", { left: "18px", top: "258px" }, 2.3));
      } },
    { k: "Shaxsiy yordamchi", t: "Telefon, eslatma va suhbatdosh bitta qo'lda", p: "Bitta tugma bilan farzandiga qo'ng'iroq, dori va namoz vaqtlari, ovozli savol-javob. Smartfon kerak emas.", f: ["Qo'ng'iroq", "Dori", "Namoz vaqti", "Ovozli savol"],
      layer: function (L) {
        var c = el("div", "callcard glass-dk"), av = el("div", "av"); av.style.backgroundImage = "url(img/ava_farzand.jpg)"; c.appendChild(av);
        c.appendChild(el("b", null, "Aziz o'g'lim")); c.lastChild.style.cssText = "font:800 17px var(--display);display:block";
        c.appendChild(el("small", null, "Braslet orqali qo'ng'iroq…")); c.lastChild.style.cssText = "color:#b9c9f5;font-weight:700";
        var bt = el("div", "btns"), a = el("span", "ringing"); a.style.background = "#12b886"; a.appendChild(H.icon("i-phone", 20));
        var d = el("span"); d.style.background = "#ff3b5c"; d.appendChild(H.icon("i-phone", 20)); d.firstChild.style.transform = "rotate(135deg)"; bt.appendChild(d); bt.appendChild(a); c.appendChild(bt); L.appendChild(c);
        L.appendChild(fchip("i-moon", "g-violet", "15:42", "Asr namozi", { left: "18px", top: "318px" }, 0.8));
        L.appendChild(fchip("i-pill", "g-warn", "14:00", "Yurak dorisi", { right: "18px", top: "368px" }, 1.1));
      } },
    { k: "Yordam zanjiri", t: "Yordam daqiqalarda yetib boradi", p: "Farzand, qo'shni, patronaj hamshira, 103 va profilaktika inspektori bitta zanjirda. Har biri o'z vaqtida o'z xabarini oladi.", f: ["Oila", "Qo'shni", "Hamshira", "103", "Mahalla"],
      layer: function (L) {
        var ns = "http://www.w3.org/2000/svg", sv = document.createElementNS(ns, "svg"); sv.setAttribute("viewBox", "0 0 390 520"); sv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
        [[195, 250, 70, 130], [195, 250, 320, 130], [195, 250, 50, 330], [195, 250, 340, 330], [195, 250, 195, 420]].forEach(function (l, i) {
          var p = document.createElementNS(ns, "line"); p.setAttribute("x1", l[0]); p.setAttribute("y1", l[1]); p.setAttribute("x2", l[2]); p.setAttribute("y2", l[3]);
          p.setAttribute("stroke", "rgba(127,216,255,.75)"); p.setAttribute("stroke-width", "2"); p.setAttribute("stroke-dasharray", "4 6");
          p.style.opacity = 0; p.style.animation = "callin .5s " + (0.3 + i * 0.25) + "s forwards"; sv.appendChild(p);
        });
        L.appendChild(sv);
        var c = node("img/ava_bobo.jpg", "Karim ota", { left: "160px", top: "214px", width: "70px", height: "70px", borderRadius: "24px" }, 0.1); c.style.boxShadow = "0 0 0 3px #19c8ff, 0 0 30px rgba(25,200,255,.7)"; L.appendChild(c);
        L.appendChild(node("img/ava_farzand.jpg", "Farzand", { left: "41px", top: "100px" }, 0.4));
        L.appendChild(node(null, "Qo'shni", { left: "291px", top: "100px" }, 0.65, "DA", "linear-gradient(135deg,#12b886,#5fe3b4)"));
        L.appendChild(node("img/ava_hamshira.jpg", "Hamshira", { left: "21px", top: "300px" }, 0.9));
        L.appendChild(node(null, "Tez yordam", { left: "311px", top: "300px" }, 1.15, "103", "linear-gradient(135deg,#ff3b5c,#ff7a59)"));
        L.appendChild(node("img/ava_inspektor.jpg", "Inspektor", { left: "166px", top: "392px" }, 1.4));
      } }
  ];
  var slide = 0, autoT;
  function showSlide(i) {
    slide = i; clearTimeout(autoT);
    var s = SLIDES[i], media = $("onbMedia").children;
    Array.prototype.forEach.call(media, function (m, k) { m.classList.toggle("on", k === i); if (m.tagName === "VIDEO") { if (k === i) { m.muted = true; m.currentTime = 0; var p = m.play(); if (p && p.catch) p.catch(function () {}); } else m.pause(); } });
    var L = $("onbLayer"); L.innerHTML = ""; s.layer(L);
    if (i === 0) H.w3d("attach", $("w3Onb1"), { autoRotate: true, speed: 2, glow: 1, zoom: .9, offsetY: .2, float: true });
    if (i === 1) H.w3d("attach", $("w3Onb2"), { autoRotate: true, speed: .9, explode: 1, labels: true, glow: 1, zoom: 1, offsetY: .16 });
    $("onbKicker").textContent = s.k; $("onbTitle").textContent = s.t; $("onbText").textContent = s.p;
    var f = $("onbFeats"); f.innerHTML = ""; s.f.forEach(function (x) { f.appendChild(el("span", null, x)); });
    ["onbKicker", "onbTitle", "onbText", "onbFeats"].forEach(function (id, k) { var n = $(id); n.style.animation = "none"; void n.offsetWidth; n.style.animation = "rise2 .55s " + (k * 0.07) + "s cubic-bezier(.2,.8,.2,1) both"; });
    Array.prototype.forEach.call($("onbDots").children, function (d, k) { d.classList.toggle("on", k === i); });
    $("onbNext").firstChild.textContent = i === SLIDES.length - 1 ? "Boshlash " : "Keyingi ";
    autoT = setTimeout(function () { if (H.current === "onb" && slide === i && i < SLIDES.length - 1) showSlide(i + 1); }, 7000);
  }

  // ------------------------------------------------------------------ rol
  var ROLE_NOTE = {
    farzand: "Ota-onangiz brasletini ulaysiz, ko'rsatkichlar va xavf signallarini olasiz.",
    keksa: "Katta tugmalar, ovozli yordamchi va SOS. Telefoningiz braslet bilan birga ishlaydi.",
    hamshira: "Biriktirilgan bemorlar, AI ustuvorlik ro'yxati va tashrif rejasi. Ish joyi tasdiqlanadi.",
    inspektor: "Mahallangizdagi yolg'iz keksalar bo'yicha chaqiruvlar va xavfsizlik holatlari."
  };
  var picked = "farzand";
  function pickRole(r) {
    picked = r;
    Array.prototype.forEach.call($("roles").children, function (x) { x.classList.toggle("on", x.dataset.role === r); });
    $("roleNote").textContent = ROLE_NOTE[r];
  }

  // ------------------------------------------------------------------ ish joyi
  var ORG = {
    hamshira: { img: "img/hamshira.jpg", t: "Ish joyingiz", s: "Faqat tashkilot tasdiqlagan tibbiyot xodimlari kira oladi.", label: "Muassasa", code: "HM-12-0418",
      opts: ["12-oilaviy poliklinika, Chilonzor", "38-oilaviy poliklinika, Chilonzor", "Shahar geriatriya markazi"] },
    inspektor: { img: "img/inspektor.jpg", t: "Xizmat joyingiz", s: "Faqat tasdiqlangan profilaktika inspektorlari kira oladi.", label: "Bo'linma", code: "PI-7-0031",
      opts: ["Chilonzor tumani, 7-mavze tayanch punkti", "Chilonzor tumani, 9-mavze tayanch punkti", "Yunusobod tumani, 4-mavze tayanch punkti"] }
  };
  function showOrg() {
    var o = ORG[H.role] || ORG.hamshira;
    $("orgImg").src = o.img; $("orgTitle").textContent = o.t; $("orgSub").textContent = o.s; $("orgLabel").textContent = o.label; $("orgCode").value = o.code;
    var sel = $("orgSel"); sel.innerHTML = ""; o.opts.forEach(function (x) { var op = document.createElement("option"); op.textContent = x; sel.appendChild(op); });
  }

  // ------------------------------------------------------------------ braslet ulash
  var CHECKS = [["i-signal", "Bluetooth ulanishi"], ["i-target", "Sensorlarni kalibrlash"], ["i-pulse", "Jonli puls testi"], ["i-walk", "Yiqilish datchigi"], ["i-batt", "Batareya va proshivka"]];
  var pairTimers = [];
  function arc(p) { $("pairArc").style.strokeDashoffset = 854.5 * (1 - p); }
  function pairReset() {
    pairTimers.forEach(clearTimeout); pairTimers = [];
    $("pairFound").classList.remove("on"); $("pairNext").disabled = true; $("pairNext").textContent = "Ulash"; $("pairNext").dataset.done = "";
    $("pairHint").textContent = "Brasletni yoqing va telefonga yaqin tuting"; $("pairPct").textContent = "QIDIRILMOQDA"; $("pairSweep").style.display = "";
    $("pairEcg").style.display = "none"; arc(0); $("s-pair").classList.remove("busy");
    var box = $("pairChecks"); box.innerHTML = "";
    CHECKS.forEach(function (c) { var r = el("div", "ck"); r.appendChild(H.icon(c[0], 20)); r.appendChild(el("span", null, c[1])); r.appendChild(el("span", "st")); box.appendChild(r); });
    box.style.display = "none";
    pairTimers.push(setTimeout(pairFound, 2000));
  }
  function pairFound() {
    if (H.current !== "pair") return;
    $("pairFound").classList.add("on"); $("pairNext").disabled = false; $("pairHint").textContent = "Braslet topildi. «Ulash» tugmasini bosing."; $("pairPct").textContent = "TOPILDI";
  }
  function pairConnect() {
    if ($("pairNext").dataset.done) { H.go(H.role === "keksa" ? "cond" : "person"); return; }
    $("pairNext").disabled = true; $("pairNext").textContent = "Ulanmoqda…"; $("pairChecks").style.display = ""; $("pairSweep").style.display = "none"; $("s-pair").classList.add("busy");
    var rows = $("pairChecks").children, n = rows.length;
    Array.prototype.forEach.call(rows, function (r, i) {
      pairTimers.push(setTimeout(function () {
        r.className = "ck run"; $("pairHint").textContent = CHECKS[i][1] + "…";
        if (i === 2) { $("pairEcg").style.display = ""; H.ecg($("pairEcg"), "#19c8ff", 74); }
      }, 300 + i * 900));
      pairTimers.push(setTimeout(function () {
        r.className = "ck ok"; arc((i + 1) / n); $("pairPct").textContent = Math.round((i + 1) / n * 100) + "%";
        if (i === n - 1) {
          $("pairHint").textContent = "Braslet ulandi va tekshirildi."; $("pairPct").textContent = "ULANDI"; H.w3d("face", { big: "Ulandi", small: "Assalomu alaykum!", icon: "✓", ms: 6000 }); if (H.voice) H.voice.say("pair_ok");
          $("pairNext").disabled = false; $("pairNext").textContent = "Davom etish"; $("pairNext").dataset.done = "1";
        }
      }, 300 + i * 900 + 780));
    });
  }

  // ------------------------------------------------------------------ sog'liq profili
  var condSel = ["gip", "yik"];
  function renderCond() {
    var g = $("condGrid"); g.innerHTML = "";
    Object.keys(H.COND).forEach(function (id) {
      var c = H.COND[id], b = el("button", "cond" + (condSel.indexOf(id) >= 0 ? " on" : "")); b.type = "button"; b.style.setProperty("--c", c[3]);
      b.appendChild(H.ico(c[2], "linear-gradient(135deg," + c[3] + ",color-mix(in srgb," + c[3] + " 55%, #fff))", 42));
      b.appendChild(el("b", null, c[0])); b.appendChild(el("small", null, c[1]));
      var t = el("span", "tick"); t.appendChild(H.icon("i-check", 14)); t.firstChild.style.strokeWidth = 3; b.appendChild(t);
      b.onclick = function () { var k = condSel.indexOf(id); if (k >= 0) condSel.splice(k, 1); else condSel.push(id); b.classList.toggle("on", k < 0); count(); };
      g.appendChild(b);
    });
    count();
  }
  function count() { $("condCount").textContent = condSel.length + " ta tanlandi"; }

  // ------------------------------------------------------------------ yordam zanjiri (tahrirlanadigan)
  var LV = { g: ["Yashil", "#12b886", "Kunlik hisobot"], y: ["Sariq", "#ff9f1a", "E'tibor kerak"], r: ["Qizil", "#ff3b5c", "Darhol yordam"] };
  H.LV = LV;
  H.contacts = [
    { name: "Aziz (siz)", rel: "O'g'li", phone: "90 123 45 67", lv: "r", img: "img/ava_farzand.jpg", me: true },
    { name: "Nilufar", rel: "Qizi", phone: "93 456 78 12", lv: "y", g: "linear-gradient(135deg,#6c4dff,#a48bff)" },
    { name: "Dilshod aka", rel: "Qo'shni, kaliti bor", phone: "97 765 43 21", lv: "r", g: "linear-gradient(135deg,#12b886,#5fe3b4)" }
  ];
  H.autoContacts = [
    { name: "Nodira Karimova", rel: "Patronaj hamshira", phone: "71 276 12 12", lv: "y", img: "img/ava_hamshira.jpg", auto: true },
    { name: "Tez yordam", rel: "Ma'lumot kartasi bilan chaqiruv", phone: "103", lv: "r", g: "linear-gradient(135deg,#ff3b5c,#ff7a59)", ini: "103", auto: true },
    { name: "Sherzod Toshmatov", rel: "Profilaktika inspektori", phone: "71 233 02 02", lv: "r", img: "img/ava_inspektor.jpg", auto: true }
  ];
  function initials(n) { return n.replace(/\(.*?\)/g, "").trim().split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase(); }
  function fmtPhone(d) { d = d.replace(/\D/g, "").slice(0, 9); var o = d.slice(0, 2); if (d.length > 2) o += " " + d.slice(2, 5); if (d.length > 5) o += " " + d.slice(5, 7); if (d.length > 7) o += " " + d.slice(7, 9); return o; }

  /** Kontakt qatori: avatar, ism, raqam, daraja; tahrirlash va o'chirish tugmalari. */
  H.contactRow = function (c, onChange) {
    var row = el("div", "contact"), av = el("span", "av");
    if (c.img) av.style.backgroundImage = "url(" + c.img + ")"; else { av.style.setProperty("--g", c.g || "var(--grad)"); av.textContent = c.ini || initials(c.name); }
    row.appendChild(av);
    var mid = el("div", "grow"), nm = el("b", null, c.name); nm.style.fontSize = "14.5px"; mid.appendChild(nm);
    var lv = el("span", "lvl", LV[c.lv][0]); lv.style.background = LV[c.lv][1] + "22"; lv.style.color = LV[c.lv][1]; nm.appendChild(lv);
    mid.appendChild(el("div", "sub", c.rel)); mid.appendChild(el("div", "tel num", c.phone.length > 4 ? "+998 " + c.phone : c.phone)); row.appendChild(mid);
    if (c.auto) { var lk = el("span", "iconbtn"); lk.title = "Manzil bo'yicha avtomatik biriktirilgan"; lk.appendChild(H.icon("i-lock")); lk.style.background = "#f1f4fb"; lk.style.color = "#9aa6c3"; row.appendChild(lk); }
    else {
      var ed = el("button", "iconbtn"); ed.type = "button"; ed.setAttribute("aria-label", c.name + " ni tahrirlash"); ed.appendChild(H.icon("i-pen"));
      ed.onclick = function () { H.editContact(c, onChange); }; row.appendChild(ed);
      if (!c.me) {
        var dl = el("button", "iconbtn del"); dl.type = "button"; dl.setAttribute("aria-label", c.name + " ni o'chirish"); dl.appendChild(H.icon("i-trash"));
        dl.onclick = function () { H.contacts.splice(H.contacts.indexOf(c), 1); onChange(); H.toast(c.name + " zanjirdan olib tashlandi."); }; row.appendChild(dl);
      }
    }
    return row;
  };

  /** Kontakt qo'shish yoki tahrirlash oynasi. c — null bo'lsa yangi. */
  H.editContact = function (c, onChange) {
    var isNew = !c; c = c || { name: "", rel: "", phone: "", lv: "y", g: "linear-gradient(135deg,#1f5eff,#19c8ff)" };
    H.sheet.open(function (b) {
      b.appendChild(el("h3", null, isNew ? "Yaqin odam qo'shish" : "Kontaktni tahrirlash"));
      function field(label, id, icon, value, ph, extra) {
        var f = el("div", "field"), l = el("label", null, label); l.htmlFor = id; f.appendChild(l);
        var box = el("div", "input"); box.appendChild(H.icon(icon)); if (extra) box.appendChild(el("span", null, extra));
        var i = document.createElement("input"); i.id = id; i.value = value; i.placeholder = ph; i.autocomplete = "off"; box.appendChild(i); f.appendChild(box); b.appendChild(f); return i;
      }
      var nm = field("Ism", "ctName", "i-user", c.name.replace(" (siz)", ""), "Masalan: Dilshod aka");
      var rel = field("Kimi bo'ladi", "ctRel", "i-users", c.rel, "Masalan: qo'shni, kaliti bor");
      var ph = field("Telefon raqam", "ctPhone", "i-phone", c.phone, "90 123 45 67", "+998"); ph.inputMode = "numeric";
      ph.addEventListener("input", function () { ph.value = fmtPhone(ph.value); ok(); });
      b.appendChild(el("div", "sub", "Qachon xabar olsin"));
      var seg = el("div", "seg"); seg.style.display = "grid"; seg.style.gridTemplateColumns = "1fr 1fr 1fr";
      Object.keys(LV).forEach(function (k) {
        var x = el("button", k === c.lv ? "on" : "", LV[k][0] + " · " + LV[k][2].split(" ")[0].toLowerCase()); x.type = "button"; x.dataset.lv = k; x.style.fontSize = "12px";
        x.onclick = function () { Array.prototype.forEach.call(seg.children, function (y) { y.classList.toggle("on", y === x); }); }; seg.appendChild(x);
      });
      b.appendChild(seg);
      var hint = el("div", "hint"); hint.textContent = "Yashil: kunlik hisobot. Sariq: e'tibor kerak holatlar. Qizil: SOS va yiqilish, darhol."; b.appendChild(hint);
      var save = el("button", "btn shine", isNew ? "Zanjirga qo'shish" : "Saqlash"); save.type = "button";
      function ok() { save.disabled = !(nm.value.trim() && ph.value.replace(/\D/g, "").length === 9); }
      nm.addEventListener("input", ok); ok();
      save.onclick = function () {
        c.name = nm.value.trim() + (c.me ? " (siz)" : ""); c.rel = rel.value.trim() || "Yaqin odam"; c.phone = ph.value;
        var on = seg.querySelector(".on"); c.lv = on ? on.dataset.lv : "y";
        if (isNew) H.contacts.push(c);
        H.sheet.close(); onChange(); H.toast(isNew ? c.name + " zanjirga qo'shildi. Unga tasdiqlash SMS yuboriladi." : "O'zgarishlar saqlandi.");
      };
      b.appendChild(save);
    });
  };

  function renderTrust() {
    var box = $("trustList"); box.innerHTML = "";
    box.appendChild(el("div", "sub", "Siz qo'shganlar")); box.lastChild.style.cssText = "font-weight:800;margin:2px 4px 8px";
    H.contacts.forEach(function (c) { box.appendChild(H.contactRow(c, refreshAll)); });
    var t = el("div", "sub", "Avtomatik biriktirilgan"); t.style.cssText = "font-weight:800;margin:16px 4px 8px"; box.appendChild(t);
    H.autoContacts.forEach(function (c) { box.appendChild(H.contactRow(c, refreshAll)); });
  }
  function refreshAll() { renderTrust(); if (H.Tabs && H.Tabs.renderChain) H.Tabs.renderChain(); }
  H.refreshContacts = refreshAll;

  // ------------------------------------------------------------------ tayyor
  var DONE = {
    farzand: ["Braslet ulandi. Otangiz endi yolg'iz emas.", [["i-watch", "Braslet ulangan va tekshirilgan", "g-mint"], ["i-heart", "Sog'liq profili va me'yorlar sozlandi", "g-crit"], ["i-shield", "__CHAIN__", ""], ["i-bell", "Eslatmalar brasletga yuborildi", "g-warn"]]],
    keksa: ["Braslet tayyor. HAMROH doim yoningizda.", [["i-mic", "Ovozli yordamchi o'zbek tilida", ""], ["i-sos", "SOS tugmasi faol", "g-crit"], ["i-pill", "Dori va namoz eslatmalari", "g-warn"], ["i-users", "Farzandlaringiz xabardor", "g-mint"]]],
    hamshira: ["Ish joyingiz tasdiqlandi.", [["i-users", "46 bemor biriktirildi", ""], ["i-spark", "AI ustuvorlik ro'yxati tayyor", "g-violet"], ["i-cal", "Bugun 5 ta tashrif", "g-mint"], ["i-lock", "Har ko'rish jurnalga yoziladi", "g-navy"]]],
    inspektor: ["Xizmat joyingiz tasdiqlandi.", [["i-users", "38 yolg'iz keksa kuzatuvda", ""], ["i-alert", "1 faol chaqiruv bor", "g-crit"], ["i-pin", "Chilonzor, 7-mavze", "g-violet"], ["i-lock", "Har ko'rish jurnalga yoziladi", "g-navy"]]]
  };
  function renderDone() {
    var d = DONE[H.role] || DONE.farzand; $("doneText").textContent = d[0];
    var box = $("doneList"); box.innerHTML = "";
    d[1].forEach(function (x, i) { var r = el("div", "row"); r.appendChild(H.ico(x[0], x[2], 38, 18)); r.appendChild(el("b", null, x[1] === "__CHAIN__" ? "Yordam zanjirida " + (H.contacts.length + H.autoContacts.length) + " kishi" : x[1])); r.lastChild.style.fontSize = "14px"; r.style.animation = "rise2 .5s " + (0.15 + i * 0.12) + "s both"; box.appendChild(r); });
  }

  function init() {
    H.onShow.splash = splash;
    $("onbNext").onclick = function () { if (slide < SLIDES.length - 1) showSlide(slide + 1); else H.go("role"); };
    H.onShow.onb = function () { showSlide(0); };
    $("onbDots").addEventListener("click", function (e) { var i = Array.prototype.indexOf.call($("onbDots").children, e.target); if (i >= 0) showSlide(i); });

    $("roles").addEventListener("click", function (e) { var r = e.target.closest(".rolecard"); if (r) pickRole(r.dataset.role); });
    H.onShow.role = function () { pickRole(H.role); };
    $("roleNext").onclick = function () { H.setRole(picked); H.go("phone"); };

    $("phoneInput").addEventListener("input", function () { this.value = fmtPhone(this.value); $("phoneNext").disabled = this.value.replace(/\D/g, "").length !== 9; });
    $("phoneNext").onclick = function () { $("codeSentTo").textContent = "+998 " + $("phoneInput").value + " raqamiga kod yuborildi."; H.go("code"); };

    /* SMS kod: bitta haqiqiy maydon (har qanday klaviatura, nusxa qo'yish va SMS avto-to'ldirish bilan ishlaydi), 4 katak faqat ko'rinish */
    var codeIn = $("codeInput"), cells = [].slice.call(document.querySelectorAll("#codeBoxes .cd")), codeTimer = 0;
    function codeGo() { clearTimeout(codeTimer); H.go(H.role === "hamshira" || H.role === "inspektor" ? "org" : "pick"); }
    function codeRender() {
      var v = (codeIn.value || "").replace(/[^0-9\u0660-\u0669\u06F0-\u06F9]/g, "").replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x0660; }).replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x06F0; }).slice(0, 4);
      if (codeIn.value !== v) codeIn.value = v;
      var focused = document.activeElement === codeIn;
      cells.forEach(function (c, i) { c.textContent = v[i] || ""; c.classList.toggle("f", !!v[i]); c.classList.toggle("on", focused && i === Math.min(v.length, 3)); });
      var ok = v.length === 4; $("codeNext").disabled = !ok;
      clearTimeout(codeTimer); if (ok) codeTimer = setTimeout(function () { if (H.current === "code") codeGo(); }, 450);
    }
    ["input", "keyup", "change", "paste", "focus", "blur"].forEach(function (ev) { codeIn.addEventListener(ev, function () { setTimeout(codeRender, 0); }); });
    $("codeBoxes").addEventListener("click", function () { codeIn.focus(); });
    $("codeDemo").onclick = function () { codeIn.value = String(1000 + Math.floor(Math.random() * 9000)); codeRender(); };
    H.onShow.code = function () { codeIn.value = ""; codeRender(); setTimeout(function () { try { codeIn.focus(); } catch (e) {} }, 350); };
    $("codeNext").onclick = codeGo;

    H.onShow.org = showOrg;
    $("orgNext").onclick = function () { H.toast("Tasdiqlandi: " + $("orgSel").value); H.go("done"); };

    H.onShow.pair = pairReset;
    $("pairNext").onclick = pairConnect;
    $("pairQr").onclick = function () { H.toast("Demo: kamera o'rniga braslet avtomatik topiladi."); pairFound(); };

    function personReady() { $("personNext").disabled = !($("pName").value.trim() && $("pConsent").getAttribute("aria-checked") === "true"); }
    $("pConsent").onclick = function () { this.setAttribute("aria-checked", this.getAttribute("aria-checked") !== "true"); personReady(); };
    $("pName").addEventListener("input", personReady);
    $("personNext").onclick = function () { H.person = { name: $("pName").value.trim(), age: $("pAge").value, rel: $("pRel").value }; H.go("cond"); };

    renderCond();
    H.onShow.cond = function () { $("s-cond").querySelector(".backbtn").dataset.go = H.role === "keksa" ? "pair" : "person"; };
    $("bloods").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; Array.prototype.forEach.call($("bloods").children, function (x) { x.classList.toggle("on", x === b); }); });
    $("condNext").onclick = function () {
      var old = {}; H.myConds.forEach(function (c) { old[c.id] = c; });
      H.myConds = condSel.map(function (id) { return old[id] || { id: id, meds: [], since: "" }; });
      if (H.Health2) H.Health2.render();
      H.go("trust");
    };

    renderTrust();
    $("trustAdd").onclick = function () { H.editContact(null, refreshAll); };
    H.onShow.done = renderDone;
    $("doneNext").onclick = function () { try { localStorage.setItem("hamroh.reg", H.role); } catch (e) { /* */ } H.go(H.ROLES[H.role].home); };
    $("logoutBtn").addEventListener("click", function () { try { localStorage.removeItem("hamroh.reg"); } catch (e) { /* */ } });
  }

  H.Onboarding = { init: init };
})();
