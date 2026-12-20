/* HAMROH AI — asosiy bo'limlar: Asosiy, Sog'liq, Eslatmalar, Yordam zanjiri. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$;

  // ------------------------------------------------------------------ chizmalar
  function prep(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 3), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var g = canvas.getContext("2d"); g.scale(dpr, dpr);
    return { g: g, w: w, h: h };
  }
  /** Kichik chiziq: oxirgi nuqta urg'ulangan, ostida yumshoq to'ldirish. */
  function spark(canvas, vals, color) {
    var c = prep(canvas); if (!c) return;
    var g = c.g, lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = (hi - lo) || 1;
    var X = function (i) { return 3 + i / (vals.length - 1) * (c.w - 8); }, Y = function (v) { return 4 + (hi - v) / span * (c.h - 8); };
    var grad = g.createLinearGradient(0, 0, 0, c.h); grad.addColorStop(0, color + "55"); grad.addColorStop(1, color + "00");
    g.beginPath(); vals.forEach(function (v, i) { i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)); });
    g.lineTo(X(vals.length - 1), c.h); g.lineTo(X(0), c.h); g.closePath(); g.fillStyle = grad; g.fill();
    g.beginPath(); vals.forEach(function (v, i) { i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)); });
    g.strokeStyle = color; g.lineWidth = 2.2; g.lineJoin = "round"; g.lineCap = "round"; g.stroke();
    g.beginPath(); g.arc(X(vals.length - 1), Y(vals[vals.length - 1]), 3.4, 0, 6.3); g.fillStyle = color; g.fill();
  }
  /** 30 kunlik grafik: shaxsiy me'yor oralig'i, o'lchov chizig'i, 7 kunlik prognoz. */
  function area(canvas, vals, fc, color) {
    var c = prep(canvas); if (!c) return;
    var g = c.g, padL = 34, padB = 6, padT = 8, n = vals.length, total = n + fc.line.length - 1;
    var all = vals.concat(fc.line, [fc.mu - fc.sd, fc.mu + fc.sd]);
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), span = (hi - lo) || 1; lo -= span * 0.1; hi += span * 0.1;
    var X = function (i) { return padL + i / (total - 1) * (c.w - padL - 6); }, Y = function (v) { return padT + (hi - v) / (hi - lo) * (c.h - padT - padB); };
    g.fillStyle = "rgba(18,184,134,.10)"; g.fillRect(padL, Y(fc.mu + fc.sd), c.w - padL - 6, Y(fc.mu - fc.sd) - Y(fc.mu + fc.sd));
    g.font = "600 10.5px Manrope, sans-serif"; g.fillStyle = "#8a96b4"; g.textAlign = "right"; g.textBaseline = "middle"; g.strokeStyle = "#edf1fa"; g.lineWidth = 1;
    [lo + (hi - lo) * 0.12, (lo + hi) / 2, hi - (hi - lo) * 0.12].forEach(function (v) { g.beginPath(); g.moveTo(padL, Y(v)); g.lineTo(c.w - 6, Y(v)); g.stroke(); g.fillText(v >= 100 ? H.fmt(v) : (Math.round(v * 10) / 10).toString().replace(".", ","), padL - 6, Y(v)); });
    var grad = g.createLinearGradient(0, 0, 0, c.h); grad.addColorStop(0, color + "44"); grad.addColorStop(1, color + "00");
    g.beginPath(); vals.forEach(function (v, i) { i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)); });
    g.lineTo(X(n - 1), c.h - padB); g.lineTo(X(0), c.h - padB); g.closePath(); g.fillStyle = grad; g.fill();
    g.beginPath(); vals.forEach(function (v, i) { i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)); });
    g.strokeStyle = color; g.lineWidth = 2.4; g.lineJoin = "round"; g.stroke();
    g.beginPath(); g.setLineDash([5, 5]); fc.line.forEach(function (v, i) { var x = X(n - 1 + i); i ? g.lineTo(x, Y(v)) : g.moveTo(x, Y(v)); });
    g.strokeStyle = "#ff9f1a"; g.lineWidth = 2.2; g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(X(n - 1), Y(vals[n - 1]), 5, 0, 6.3); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 3; g.strokeStyle = color; g.stroke();
  }

  // ------------------------------------------------------------------ Asosiy
  var TODAY = [
    ["07:10", "Uyg'ondi", "Uyqu 7 soat 05 daqiqa, 1 marta uyg'ongan", "#6c4dff"],
    ["08:02", "Bosim dorisini ichdi", "Braslet tugmasi bilan tasdiqladi", "#12b886"],
    ["08:15", "Bosim o'lchandi: 132/84", "Tonometr brasletga o'zi uzatdi", "#1f5eff"],
    ["10:40", "Hovlida sayr qildi", "22 daqiqa, 1 480 qadam", "#12b886"],
    ["12:25", "Peshin namozi eslatildi", "Ovozli eslatma", "#ff9f1a"],
    ["14:00", "Yurak dorisi", "Kutilmoqda", "#c3cce0"]
  ];
  var pulseHist = [], spo2Hist = [], basePulse = 72, rnd = H.rng(5);
  for (var i = 0; i < 24; i++) { pulseHist.push(70 + Math.round(rnd() * 6)); spo2Hist.push(96 + Math.round(rnd() * 2)); }

  function renderHome() {
    var p = H.person || { name: "Karim ota", age: 78 };
    $("homeName").textContent = p.name + ", " + p.age + " yosh";
    var hr = new Date().getHours();
    $("homeHello").textContent = (hr < 11 ? "Xayrli tong" : hr < 18 ? "Xayrli kun" : "Xayrli kech") + ", Aziz";
    var d = new Date(), months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
    $("todayDate").textContent = d.getDate() + "-" + months[d.getMonth()];
    var tl = $("homeTimeline"); tl.innerHTML = "";
    TODAY.forEach(function (e) {
      var row = document.createElement("div"); row.className = "ev";
      row.innerHTML = '<time class="num"></time><i class="dot"></i><div><b></b><span></span></div>';
      row.children[0].textContent = e[0]; row.children[1].style.setProperty("--c", e[3]);
      row.querySelector("b").textContent = e[1]; row.querySelector("span").textContent = e[2]; tl.appendChild(row);
    });
    spark($("spPulse"), pulseHist, "#ff3b5c"); spark($("spSpo2"), spo2Hist, "#1f5eff");
    H.ecg($("homeEcg"), "#ff3b5c", 72);
  }
  function tickPulse() {
    if (H.pulseFrozen) return;
    var v = basePulse + Math.round((Math.random() - 0.5) * 5);
    pulseHist.push(v); pulseHist.shift();
    $("homePulse").textContent = v; $("vPulse").textContent = v; H.ecgSet($("homeEcg"), v);
    if (H.current === "home") spark($("spPulse"), pulseHist, "#ff3b5c");
  }
  /** Asosiy ekrandagi holat: "g" | "y" | "r". */
  H.setStatus = function (lv, pill, where) {
    $("homeOrb").className = "orb" + (lv === "g" ? "" : " " + lv);
    $("homePill").className = "pill" + (lv === "g" ? "" : " " + lv);
    $("homePill").textContent = pill; if (where) $("homeWhere").textContent = where;
  };

  // ------------------------------------------------------------------ Sog'liq
  var METRIC = { pulse: ["Tinch holatdagi puls", "zarba/daq", "#ff3b5c"], sys: ["Sistolik bosim (tonometr)", "mm sim. ust.", "#6c4dff"], steps: ["Kunlik qadamlar", "qadam", "#12b886"], wake: ["Tungi uyg'onishlar", "marta", "#1f5eff"] };
  var metric = "pulse", profile = "stable";
  function renderHealth() {
    var data = H.Predict.generate(profile, 11), res = H.Predict.analyze(data), m = METRIC[metric], vals = data[metric], last = vals[vals.length - 1];
    $("metricName").textContent = m[0]; $("metricUnit").textContent = m[1];
    $("metricVal").textContent = last >= 100 ? H.fmt(last) : String(last).replace(".", ",");
    area($("metricChart"), vals, res.forecast[metric], m[2]);
    var col = res.level === "red" ? "#ff3b5c" : res.level === "yellow" ? "#ff9f1a" : "#12b886";
    $("riskNum").textContent = res.risk; $("riskArc").style.stroke = col; $("riskArc").style.strokeDashoffset = 276.5 * (1 - res.risk / 100);
    $("riskPill").className = "pill" + (res.level === "red" ? " r" : res.level === "yellow" ? " y" : "");
    $("riskPill").textContent = res.level === "red" ? "Yuqori xavf" : res.level === "yellow" ? "O'rtacha xavf" : "Past xavf";
    $("riskTitle").textContent = res.level === "green" ? "Kuzatuv davom etadi" : "Hamshiraga tashrif vazifasi yuborildi";
    var box = $("riskFactors"); box.innerHTML = "";
    res.factors.slice(0, 3).forEach(function (f) {
      var row = document.createElement("div"); row.className = "factor"; row.innerHTML = "<i></i><span></span>";
      var val = f.digits ? f.recent.toFixed(1).replace(".", ",") : H.fmt(f.recent), base = f.digits ? f.mu.toFixed(1).replace(".", ",") : H.fmt(f.mu);
      row.firstChild.style.setProperty("--c", f.z >= 2.5 ? "#ff3b5c" : f.z >= 1 ? "#ff9f1a" : "#12b886");
      var t = f.name + ": " + val + " (me'yor " + base + ")";
      if (f.z >= 1 && f.days) t += ". Shu sur'atda " + f.days + " kunda chegaraga yetadi";
      row.lastChild.textContent = t + "."; box.appendChild(row);
    });
  }

  // ------------------------------------------------------------------ Eslatmalar
  // tur: [nomi, belgi, gradient, rang]
  var CAT = {
    dori: ["Dori", "i-pill", "linear-gradient(135deg,#ff9f1a,#ffc46b)", "#ff9f1a"],
    namoz: ["Namoz", "i-mosque", "linear-gradient(135deg,#6c4dff,#a48bff)", "#6c4dff"],
    "o'lchov": ["O'lchov", "i-gauge", "linear-gradient(135deg,#1f5eff,#19c8ff)", "#1f5eff"],
    suv: ["Suv", "i-cup", "linear-gradient(135deg,#19c8ff,#7fe0ff)", "#19c8ff"],
    sayr: ["Sayr", "i-walk", "linear-gradient(135deg,#12b886,#5fe3b4)", "#12b886"],
    qongiroq: ["Qo'ng'iroq", "i-phone", "linear-gradient(135deg,#0c2262,#1f5eff)", "#0c2262"],
    reja: ["Reja", "i-cal", "linear-gradient(135deg,#e0284a,#ff7a59)", "#e0284a"]
  };
  H.CAT = CAT;
  var rems = [
    { time: "06:15", type: "namoz", title: "Bomdod namozi", note: "10 daqiqa oldin ovozli eslatma", who: "Tizim", done: true },
    { time: "08:00", type: "dori", title: "Amlodipin 5 mg, 1 dona", note: "Ovqatdan keyin", who: "Hamshira", done: true },
    { time: "08:15", type: "o'lchov", title: "Bosim o'lchash", note: "Natija: 132/84", who: "Hamshira", done: true },
    { time: "10:30", type: "suv", title: "Bir stakan suv", note: "Kunlik 6 stakandan 3-si", who: "AI", done: true },
    { time: "12:25", type: "namoz", title: "Peshin namozi", note: "Joylashuvga qarab hisoblandi", who: "Tizim", done: true },
    { time: "14:00", type: "dori", title: "Yurak dorisi, 1 dona", note: "Tasdiq kutilmoqda", who: "Hamshira", done: false },
    { time: "15:42", type: "namoz", title: "Asr namozi", note: "10 daqiqa oldin", who: "Tizim", done: false },
    { time: "16:00", type: "sayr", title: "Hovlida 20 daqiqa sayr", note: "Shifokor tavsiyasi", who: "Siz", done: false },
    { time: "19:00", type: "qongiroq", title: "Nilufarga qo'ng'iroq", note: "Har kuni kechqurun", who: "Nilufar", done: false },
    { time: "20:00", type: "dori", title: "Aspirin kardio 75 mg", note: "Kechki ovqatdan keyin", who: "Hamshira", done: false }
  ];
  var catFilter = "all";
  function nowHM() { var d = new Date(); return H.pad(d.getHours()) + ":" + H.pad(d.getMinutes()); }
  function renderRems() {
    rems.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
    var today = rems.filter(function (r) { return !r.day || r.day === "bugun" || r.day === "har kuni"; });
    var done = today.filter(function (r) { return r.done; }).length, pct = today.length ? Math.round(done / today.length * 100) : 0;
    $("dayArc").style.strokeDashoffset = 276.5 * (1 - pct / 100); $("dayPct").textContent = pct + "%";
    $("dayText").textContent = done + " / " + today.length + " bajarildi";
    var nx = today.filter(function (r) { return !r.done; })[0]; $("dayNext").textContent = nx ? nx.time + " · " + nx.title : "hammasi bajarildi";
    $("remCount").textContent = done + "/" + today.length;
    // turkumlar
    var bar = $("catBar"); bar.innerHTML = "";
    var cats = ["all"].concat(Object.keys(CAT).filter(function (k) { return rems.some(function (r) { return r.type === k; }); }));
    cats.forEach(function (k) {
      var b = H.el("button", k === catFilter ? "on" : ""); b.type = "button";
      if (k !== "all") { var d = H.el("span", "d"); d.style.setProperty("--g", CAT[k][2]); d.appendChild(H.icon(CAT[k][1])); b.appendChild(d); }
      b.appendChild(document.createTextNode(k === "all" ? "Hammasi · " + rems.length : CAT[k][0]));
      b.onclick = function () { catFilter = k; renderRems(); }; bar.appendChild(b);
    });
    var box = $("remList"), now = nowHM(); box.innerHTML = "";
    rems.filter(function (r) { return catFilter === "all" || r.type === catFilter; }).forEach(function (r) {
      var c = CAT[r.type] || CAT.reja, row = H.el("div", "rem2" + (r.done ? " done" : "")); row.style.setProperty("--c", c[3]);
      row.appendChild(H.ico(c[1], c[2], 48, 22));
      var mid = H.el("div", "grow"), top = H.el("div", "row"); top.style.gap = "8px"; top.style.alignItems = "baseline";
      top.appendChild(H.el("time", "num", r.time)); var t = H.el("b", null, r.title); t.style.fontSize = "14px"; top.appendChild(t); mid.appendChild(top);
      mid.appendChild(H.el("div", "sub", (r.day && r.day !== "bugun" ? r.day + " · " : "") + (r.note || "kiritdi: " + r.who)));
      var st = r.done ? ["st-done", "Bajarildi"] : (r.time < now && (!r.day || r.day === "bugun" || r.day === "har kuni")) ? ["st-miss", "Vaqti o'tdi"] : ["st-wait", "Kutilmoqda"];
      mid.appendChild(H.el("span", "st2 " + st[0], st[1])); row.appendChild(mid);
      var ok = H.el("button", "ok"); ok.type = "button"; ok.setAttribute("aria-label", "Bajarildi deb belgilash"); ok.appendChild(H.icon("i-check", 18)); ok.firstChild.style.strokeWidth = 3;
      ok.onclick = function () { r.done = !r.done; renderRems(); if (r.done) H.toast(r.title + ": bajarildi deb belgilandi."); }; row.appendChild(ok);
      box.appendChild(row);
    });
  }
  function typeOf(text, p) {
    var t = H.norm(text);
    if (/\bsuv\b/.test(t)) return "suv";
    if (/sayr|yurish|piyoda/.test(t)) return "sayr";
    if (/qo'ng'iroq|telefon qil/.test(t)) return "qongiroq";
    return CAT[p.type] ? p.type : "reja";
  }
  function parsedText(p) { return p.ok ? p.time + " · " + p.day + " · " + (CAT[p.type] || CAT.reja)[0] + " · " + p.title : (p.error || ""); }
  H.addReminder = function (p, who) { rems.push({ time: p.time, day: p.day, type: p.type, title: p.title, note: (p.day && p.day !== "bugun" ? "" : "") + "kiritdi: " + who, who: who, done: false }); renderRems(); };
  var QUICK = [["dori", "Har kuni soat 20:00 da kechki dori"], ["namoz", "Bugun soat 18:05 da shom namozi"], ["o'lchov", "Kechqurun soat 8 da bosim o'lchash"], ["suv", "Bugun soat 15 da bir stakan suv"]];

  // ------------------------------------------------------------------ Yordam zanjiri
  var LVNOTE = { g: "Har kuni kechqurun qisqa xulosa keladi.", y: "Bosim 3 kun yuqori, dori ichilmadi yoki kam harakat.", r: "SOS, yiqilish va javob yo'q, tiriklik signali yo'qolsa. Hammaga bir vaqtda." };
  function renderChain() {
    var box = $("chainLevels"); box.innerHTML = "";
    ["g", "y", "r"].forEach(function (k) {
      var lv = H.LV[k], el = H.el("div", "level"); el.style.setProperty("--c", lv[1]);
      var h = H.el("h3"); h.appendChild(H.el("i")); h.appendChild(H.el("span", null, lv[0] + ": " + lv[2].toLowerCase())); el.appendChild(h);
      el.appendChild(H.el("p", null, LVNOTE[k]));
      var people = H.contacts.concat(H.autoContacts).filter(function (c) { return c.lv === k || (k === "g" && c.me); });
      people.forEach(function (c) { el.appendChild(H.contactRow(c, H.refreshContacts)); });
      if (!people.length) el.appendChild(H.el("div", "sub", "Hozircha hech kim yo'q."));
      var add = H.el("button", "addmini"); add.type = "button"; add.appendChild(H.icon("i-plus", 16)); add.appendChild(document.createTextNode("Bu darajaga qo'shish"));
      add.onclick = function () { H.editContact(null, H.refreshContacts); setTimeout(function () { var b = document.querySelector('#sheetBody [data-lv="' + k + '"]'); if (b) b.click(); }, 0); };
      el.appendChild(add); box.appendChild(el);
    });
  }

  // ------------------------------------------------------------------ Joylashuv
  /** Haqiqiy xarita uslubidagi chizma (OpenStreetMap ranglari). Ko'cha nomlari haqiqiy, joylashuv sxematik. */
  var HOME = [206, 296];
  var ROUTE = [[206, 296], [206, 250], [260, 250], [260, 205], [300, 205], [260, 205], [260, 150], [212, 150], [212, 172], [212, 150], [150, 150], [150, 250], [128, 250], [150, 250], [206, 250], [206, 296]];
  var STOPS = [[300, 205, "10:40", "Bog'", "22 daqiqa sayr"], [212, 172, "11:15", "Masjid", "35 daqiqa"], [128, 250, "11:58", "Do'kon", "9 daqiqa"]];
  H.mapSVG = function (opt) {
    opt = opt || {};
    var o = [];
    o.push('<rect x="-200" y="-200" width="760" height="820" fill="#efebe4"/>');
    // kvartallar
    [[0, 0, 360, 430]].forEach(function () {});
    var cols = [[64, 144], [156, 254], [266, 400]], rows = [[-40, 144], [156, 244], [256, 336], [348, 470]];
    cols.forEach(function (cx, ci) { rows.forEach(function (ry, ri) {
      o.push('<rect x="' + cx[0] + '" y="' + ry[0] + '" width="' + (cx[1] - cx[0]) + '" height="' + (ry[1] - ry[0]) + '" fill="#f2efe9"/>');
      // panel uylar: uzun to'rtburchaklar
      for (var k = 0; k < 3; k++) {
        var horiz = (ci + ri + k) % 2 === 0, x = cx[0] + 8 + (horiz ? 0 : k * 26), y = ry[0] + 8 + (horiz ? k * 26 : 0);
        var w = horiz ? (cx[1] - cx[0] - 16) * 0.8 : 14, hh = horiz ? 14 : (ry[1] - ry[0] - 16) * 0.8;
        if (x + w > cx[1] - 4 || y + hh > ry[1] - 4) continue;
        o.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="1.5" fill="#d9d0c3" stroke="#c9bfb0" stroke-width=".6"/>');
      }
    }); });
    // bog'
    o.push('<path d="M272 162 L354 160 L356 240 L276 242 Z" fill="#cde8b8" stroke="#b5d69c"/>');
    for (var t = 0; t < 14; t++) { o.push('<circle cx="' + (282 + (t * 37) % 66) + '" cy="' + (172 + (t * 23) % 60) + '" r="4.5" fill="#a9d68a" opacity=".9"/>'); }
    o.push('<path d="M280 236 C 300 210, 320 214, 350 170" fill="none" stroke="#f6f1e2" stroke-width="2.4" stroke-dasharray="3 3"/>');
    // kanal
    o.push('<path d="M-60 40 C 60 8, 150 62, 240 28 S 360 4, 440 20" fill="none" stroke="#aad3df" stroke-width="16" stroke-linecap="round"/>');
    // ko'chalar
    function road(d, w, fill, edge) { o.push('<path d="' + d + '" fill="none" stroke="' + edge + '" stroke-width="' + (w + 2) + '" stroke-linecap="round"/>'); o.push('<path d="' + d + '" fill="none" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round"/>'); }
    road("M150 60 V470 M260 60 V470 M-40 150 H420 M-40 250 H420", 8, "#ffffff", "#d8d0c3");
    road("M-40 342 H420", 12, "#f7fabf", "#d9d58c");
    road("M52 -40 V470", 17, "#fcd6a4", "#e0a85a");
    // maktab, poliklinika belgilari uchun maydonlar
    o.push('<rect x="72" y="66" width="62" height="40" rx="3" fill="#f0e4d0" stroke="#e1cfae"/>');
    o.push('<rect x="72" y="266" width="62" height="40" rx="3" fill="#f6dede" stroke="#e8bcbc"/>');
    // yozuvlar
    o.push('<text class="mapsvg-r" transform="translate(48 236) rotate(-90)" text-anchor="middle">Bunyodkor shoh ko\'chasi</text>');
    o.push('<text class="mapsvg-r" x="226" y="345.5" text-anchor="middle">Qatortol ko\'chasi</text>');
    o.push('<text class="mapsvg-w" x="300" y="16" text-anchor="middle">Bo\'zsuv kanali</text>');
    o.push('<text class="mapsvg-t" x="314" y="203" text-anchor="middle">Bog\'</text>');
    o.push('<text class="mapsvg-t" x="103" y="122" text-anchor="middle">Maktab</text>');
    o.push('<text class="mapsvg-t" x="103" y="320" text-anchor="middle">12-poliklinika</text>');
    o.push('<text class="mapsvg-t" x="205" y="146" text-anchor="middle" style="font-size:7.5px">7-mavze</text>');
    // poliklinika xochi, maktab
    o.push('<g transform="translate(103 286)"><circle r="8" fill="#d8394b"/><path d="M-4 0H4M0 -4V4" stroke="#fff" stroke-width="2.2"/></g>');
    o.push('<g transform="translate(103 86)"><circle r="8" fill="#a26b2a"/><path d="M-4 2V-1L0-4 4-1V2Z" fill="#fff"/></g>');
    // metro
    o.push('<g transform="translate(52 342)"><circle r="10" fill="#e02f2f" stroke="#fff" stroke-width="2.5"/><text y="3.6" text-anchor="middle" style="font:800 10px Montserrat,sans-serif;fill:#fff">M</text></g>');
    o.push('<text class="mapsvg-t" x="66" y="364">Chilonzor</text>');
    // xavfsiz hudud
    if (!opt.insp) o.push('<circle cx="' + HOME[0] + '" cy="' + HOME[1] + '" r="96" fill="rgba(18,184,134,.08)" stroke="#12b886" stroke-width="1.6" stroke-dasharray="5 5"/>');
    // bugungi yo'l
    if (!opt.insp && opt.route !== false) {
      o.push('<g id="routeG"><path class="route-anim" pathLength="1000" d="M' + ROUTE.map(function (p) { return p.join(" "); }).join(" L") + '" fill="none" stroke="#1f5eff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>');
      STOPS.forEach(function (s, i) {
        o.push('<g transform="translate(' + s[0] + ' ' + s[1] + ')"><circle r="9" fill="#fff" stroke="#1f5eff" stroke-width="2.5"/><text y="3.4" text-anchor="middle" style="font:800 9px Montserrat,sans-serif;fill:#1f5eff">' + (i + 1) + '</text></g>');
      });
      o.push('</g>');
    }
    // masjid
    o.push('<g transform="translate(232 178)"><circle r="8" fill="#2f8a57"/><path d="M-4 3V0A4 3 0 0 1 4 0V3Z" fill="#fff"/><path d="M0-5V-3" stroke="#fff" stroke-width="1.4"/></g>');
    o.push('<text class="mapsvg-t" x="244" y="190">Masjid</text>');
    o.push('<g transform="translate(118 236)"><circle r="7" fill="#7a5bd8"/><path d="M-3-1H3L2 3H-2Z" fill="#fff"/></g>');
    o.push('<text class="mapsvg-t" x="84" y="232">Do\'kon</text>');
    // inspektor yo'li
    if (opt.insp) {
      o.push('<path class="route-anim" pathLength="1000" d="M52 120 L52 250 L150 250 L206 250 L206 296" fill="none" stroke="#ff3b5c" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>');
      o.push('<g transform="translate(52 120)"><circle r="11" fill="#0c2262" stroke="#fff" stroke-width="3"/><path d="M-4 3V-1L0-4 4-1V3" fill="none" stroke="#fff" stroke-width="1.8"/></g>');
      o.push('<text class="mapsvg-t" x="66" y="116">Siz · 650 m · 3 daq</text>');
    }
    // uy belgisi
    var hc = opt.insp ? "#ff3b5c" : "#12b886";
    o.push('<g transform="translate(' + HOME[0] + ' ' + HOME[1] + ')"><circle r="14" fill="' + hc + '" opacity=".25"><animate attributeName="r" values="12;30;12" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".35;0;.35" dur="2.4s" repeatCount="indefinite"/></circle>' +
      '<circle r="15" fill="#fff" stroke="' + hc + '" stroke-width="3"/><clipPath id="hcp' + (opt.insp ? "i" : "m") + '"><circle r="12"/></clipPath><image href="img/ava_bobo.jpg" x="-12" y="-12" width="24" height="24" clip-path="url(#hcp' + (opt.insp ? "i" : "m") + ')"/></g>');
    o.push('<text class="mapsvg-t" x="' + (HOME[0] + 20) + '" y="' + (HOME[1] + 4) + '" style="font-size:9.5px;fill:#0d1b3d">14-uy</text>');
    return o.join("");
  };
  var zoom = 1, routeOn = true;
  function setView() {
    var w = 360 / zoom, h = 420 / zoom, x = HOME[0] - w / 2 + (zoom === 1 ? -26 : 0), y = HOME[1] - h / 2 + (zoom === 1 ? -86 : 0);
    if (zoom === 1) { x = 0; y = 0; }
    $("mapSvg").setAttribute("viewBox", x.toFixed(1) + " " + y.toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1));
  }
  function renderMap() {
    $("mapSvg").innerHTML = H.mapSVG({ route: routeOn }); setView();
    var box = $("placeList"); box.innerHTML = "";
    [["07:10", "Uyda", "Uyg'ondi, nonushta", "i-home", "g-mint"]].concat(STOPS.map(function (s, i) { return [s[2], s[3], s[4], ["i-sun", "i-mosque", "i-cart"][i], ["g-mint", "g-violet", "g-warn"][i]]; }), [["12:10", "Uyga qaytdi", "Xavfsiz hudud ichida", "i-home", ""]]).forEach(function (p) {
      var r = H.el("div", "place"); r.appendChild(H.ico(p[3], p[4], 40, 19));
      var m = H.el("div"); var b = H.el("b", null, p[1]); b.style.fontSize = "14px"; m.appendChild(b); m.appendChild(H.el("div", "sub", p[2])); r.appendChild(m);
      r.appendChild(H.el("time", "num", p[0])); r.lastChild.style.cssText = "font:800 13px var(--display);color:#6b7896"; box.appendChild(r);
    });
  }

  function init() {
    renderHome(); renderRems(); renderChain(); renderMap();
    H.onShow.home = renderHome; H.onShow.health = renderHealth; H.onShow.rem = renderRems; H.onShow.chain = renderChain;
    H.onShow.map = function () { routeOn = true; zoom = 1; renderMap(); };
    $("mapPlus").onclick = function () { zoom = Math.min(2.2, zoom + 0.6); setView(); };
    $("mapMinus").onclick = function () { zoom = Math.max(1, zoom - 0.6); setView(); };
    $("mapRoute").onclick = function () { routeOn = !routeOn; renderMap(); H.toast(routeOn ? "Bugungi yo'l ko'rsatildi" : "Yo'l yashirildi"); };
    QUICK.forEach(function (q) {
      var c = CAT[q[0]], b = H.el("button"); b.type = "button"; b.appendChild(H.ico(c[1], c[2], 54, 24)); b.appendChild(document.createTextNode(c[0]));
      b.onclick = function () { $("remInput").value = q[1]; $("remInput").dispatchEvent(new Event("input")); $("remInput").focus(); };
      $("quickAdd").appendChild(b);
    });
    setInterval(tickPulse, 1600);
    $("qVoice").onclick = function () { H.toast("Ovozli xabar brasletga yuborildi: «Dada, yaxshimisiz?»"); if (H.bracelet) H.bracelet.send({ big: "Aziz", small: "Dada, yaxshimisiz?", icon: "✉", ms: 6000 }); if (H.voice) H.voice.say("son_msg"); };
    $("bellBtn").onclick = function () { H.toast("Yangi bildirishnoma yo'q. Oxirgisi: 08:15, bosim o'lchandi."); };
    $("metricSeg").addEventListener("click", function (e) {
      var b = e.target.closest("[data-m]"); if (!b) return; metric = b.dataset.m;
      Array.prototype.forEach.call($("metricSeg").children, function (x) { x.classList.toggle("on", x === b); }); renderHealth();
    });
    $("profSeg").addEventListener("click", function (e) {
      var b = e.target.closest("[data-p]"); if (!b) return; profile = b.dataset.p;
      Array.prototype.forEach.call($("profSeg").children, function (x) { x.classList.toggle("on", x === b); }); renderHealth();
    });
    $("remInput").addEventListener("input", function () { var p = H.parseReminder(this.value); if (p.ok) p.type = typeOf(this.value, p); $("remParsed").textContent = this.value.trim() ? parsedText(p) : ""; });
    function add() {
      var p = H.parseReminder($("remInput").value);
      if (!p.ok) { $("remParsed").textContent = p.error; return; }
      p.type = typeOf($("remInput").value, p);
      H.addReminder(p, "Siz"); $("remInput").value = ""; $("remParsed").textContent = ""; H.toast("Eslatma brasletga yuborildi: " + p.time + ", " + p.title); if (H.bracelet) H.bracelet.send({ big: p.time, small: p.title, icon: "◷", ms: 6000 }); if (H.voice) H.voice.say("rem_new");
    }
    $("remAdd").onclick = add; $("remInput").addEventListener("keydown", function (e) { if (e.key === "Enter") add(); });
    window.addEventListener("resize", function () { if (H.onShow[H.current]) H.onShow[H.current](); });
  }

  H.Tabs = { init: init, renderHealth: renderHealth, renderChain: renderChain };
})();
