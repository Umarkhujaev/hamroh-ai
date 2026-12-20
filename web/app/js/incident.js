/* HAMROH AI — hodisa ekrani: farzand telefonida signal qanday ko'rinishi va zanjir qanday ishlashi.
   Har bir ssenariy qadamlar ro'yxati: [model vaqti (soniya), sarlavha, izoh]. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$;

  var SCN = {
    fallNone: {
      label: "Yiqildi, javob yo'q", color: "#ff3b5c", lv: "r", title: "Otangizga yordam kerak", sub: "Yiqilish aniqlandi, braslet savoliga javob bermadi.",
      status: ["r", "Xavf", "Yiqilish aniqlandi"],
      steps: [
        [0, "Braslet yiqilishni aniqladi", "Keskin zarba va balandlik o'zgarishi"],
        [5, "AI so'radi: «Yaxshimisiz?»", "30 soniya javob kutildi"],
        [35, "Qizil signal yuborildi", "Sizga, qo'shniga va 103 ga bir vaqtda"],
        [80, "Dilshod aka yo'lda", "Kalitni olib chiqdi"],
        [200, "Qo'shni otangizning yonida", "Hushida, oyog'i og'riyapti"],
        [215, "103 dispetcheri aloqada", "Braslet orqali ikki tomonlama ovoz"],
        [640, "Tez yordam yetib keldi", "Shifokorlar ko'rikni boshladi"]
      ],
      end: ["y", "Nazoratda", "Shifokorlar yonida"]
    },
    liveness: {
      label: "Tiriklik signali", color: "#ff3b5c", lv: "r", title: "Signal yo'qoldi", sub: "Braslet qo'lda, lekin puls va harakat aniqlanmayapti.",
      status: ["r", "Xavf", "Puls signali yo'q"], freeze: true,
      steps: [
        [0, "Puls va harakat yo'q", "Braslet qo'lda, teri harorati bor"],
        [30, "AI so'radi, javob bo'lmadi", "Kuchli titroq va ovozli signal berildi"],
        [34, "Qizil signal yuborildi", "Sizga, qo'shniga va 103 ga bir vaqtda"],
        [229, "Qo'shni eshik oldida", "Eshik ichkaridan qulflangan, javob yo'q"],
        [249, "Inspektor va mahalla raisi chaqirildi", "Uyga kirish uchun"],
        [789, "Eshik ochildi", "Shifokorlar yordam ko'rsatmoqda"]
      ],
      end: ["y", "Nazoratda", "Shifokorlar yonida"]
    },
    fallOk: {
      label: "Yiqildi, o'zi turdi", color: "#12b886", lv: "g", title: "Otangiz yiqildi, o'zi turdi", sub: "AI so'radi, otangiz «yaxshiman» dedi. Baribir qo'ng'iroq qilib ko'ring.",
      status: ["y", "E'tibor", "Yiqilish qayd etildi"],
      steps: [
        [0, "Braslet yiqilishni aniqladi", "Keskin zarba va balandlik o'zgarishi"],
        [5, "AI so'radi: «Yaxshimisiz?»", "Javob: «Yaxshiman, o'zim turdim»"],
        [9, "AI tahlili: yordam kerak emas", "Tez yordam va qo'shni bezovta qilinmadi"],
        [40, "Hamshira ko'rigi belgilandi", "24 soat ichida tashrif"]
      ],
      end: ["g", "Hammasi joyida", "Uyda, dam olmoqda"]
    },
    pressure: {
      label: "Bosim 3 kun yuqori", color: "#ff9f1a", lv: "y", title: "Bosim uch kundan beri baland", sub: "Oxirgi o'lchov 168/102. Xavf indeksi 14 dan 71 ga chiqdi.",
      status: ["y", "E'tibor kerak", "Bosim 168/102"], bp: "168/102",
      steps: [
        [0, "Tonometr: 168/102", "Uchinchi kun ketma-ket yuqori"],
        [4, "AI tahlili", "Tinch holatdagi puls ham me'yordan yuqori"],
        [6, "Hamshiraga vazifa yuborildi", "24 soat ichida tashrif"],
        [26, "Otangiz dorini ichganini tasdiqladi", "Braslet so'radi, javob: «Ha, ichdim»"],
        [926, "Tashrif belgilandi", "Ertaga soat 10:00, eslatma qo'shildi"]
      ],
      end: ["y", "Nazoratda", "Ertaga hamshira keladi"], reminder: { time: "10:00", day: "ertaga", type: "reja", title: "Hamshira tashrifi" }
    },
    meds: {
      label: "Dori ichilmadi", color: "#ff9f1a", lv: "y", title: "Dori tasdiqlanmadi", sub: "Ertalabki bosim dorisi ikki marta eslatildi, tasdiq bo'lmadi.",
      status: ["y", "E'tibor kerak", "Dori tasdiqlanmadi"],
      steps: [
        [0, "08:00 eslatma berildi", "Bosim dorisi, 1 dona"],
        [900, "Qayta eslatildi", "Sizning ovozingizda: «Dada, dori vaqti»"],
        [1800, "Sizga xabar yuborildi", "Qo'ng'iroq qilib ko'ring"]
      ],
      end: ["y", "E'tibor kerak", "Dori tasdiqlanmadi"]
    }
  };

  // hodisa paytida braslet ekranida nima ko'rinadi
  var FACE = {
    fallNone: { big: "Yaxshimisiz?", small: "AI so'ramoqda, 30 soniya", icon: "!", alert: true, ms: 9000 },
    liveness: { big: "SOS", small: "Puls yo'q, yordam chaqirildi", icon: "!", alert: true, ms: 9000 },
    fallOk: { big: "Yaxshimisiz?", small: "Javob: «Yaxshiman»", icon: "?", ms: 6000 },
    pressure: { big: "168/102", small: "Dorini iching, ertaga hamshira keladi", icon: "♥", ms: 7000 },
    meds: { big: "08:00", small: "Bosim dorisi, 1 dona", icon: "◷", ms: 7000 }
  };
  var runId = 0;
  function stamp(s) { return "T+" + H.pad(Math.floor(s / 60)) + ":" + H.pad(s % 60); }

  function run(name) {
    var scn = SCN[name]; if (!scn) return;
    var my = ++runId, el = $("incident");
    if (["home", "health", "rem", "chain", "map", "profile"].indexOf(H.current) < 0) { H.setRole("farzand"); H.go("home"); }
    el.className = "incident on " + (scn.lv === "r" ? "" : scn.lv);
    $("incTitle").textContent = scn.title; $("incSub").textContent = scn.sub; $("incList").innerHTML = ""; $("incClock").textContent = stamp(0);
    H.setStatus(scn.status[0], scn.status[1], scn.status[2]);
    H.pulseFrozen = !!scn.freeze; if (scn.freeze) { $("homePulse").textContent = "—"; $("vPulse").textContent = "—"; }
    if (scn.bp) $("vBp").textContent = scn.bp;
    var VO = { fallNone: ["ai_fall", "ai_sos"], liveness: ["ai_live", "ai_sos"], fallOk: ["ai_fall", "ai_fall_ok"], pressure: ["ai_press"], meds: ["son_med"] };
    if (H.voice && VO[name]) H.voice.say.apply(null, VO[name]);
    var face = FACE[name]; if (face && H.bracelet) { H.bracelet.send(face); $("incDevTxt").textContent = "Brasletda: «" + face.big + (face.small ? " · " + face.small : "") + "»"; }
    scn.steps.forEach(function (st, i) {
      setTimeout(function () {
        if (my !== runId) return;
        var row = document.createElement("div"); row.className = "inc-step"; row.innerHTML = '<time class="num"></time><div><b></b><span></span></div>';
        row.querySelector("time").textContent = stamp(st[0]).slice(2); row.querySelector("b").textContent = st[1]; row.querySelector("span").textContent = st[2];
        $("incList").appendChild(row); $("incClock").textContent = stamp(st[0]); el.scrollTop = el.scrollHeight;
        if (i === scn.steps.length - 1) { H.setStatus(scn.end[0], scn.end[1], scn.end[2]); if (scn.reminder && H.addReminder) H.addReminder(scn.reminder, "Hamshira"); }
      }, 500 + i * 1300);
    });
  }
  function close() {
    if (H.voice) H.voice.stop(); runId++; $("incident").classList.remove("on");
  }
  function reset() {
    close(); H.pulseFrozen = false; H.setStatus("g", "Hammasi joyida", "Uyda, dam olmoqda"); $("vBp").textContent = "132/84";
  }

  function init() {
    // yon paneldagi va Profil ichidagi demo tugmalari
    Object.keys(SCN).forEach(function (k) {
      var s = SCN[k], b = document.createElement("button"); b.type = "button"; b.dataset.inc = k;
      b.innerHTML = "<i></i><span></span>"; b.firstChild.style.setProperty("--c", s.color); b.lastChild.textContent = s.label; $("demoList").appendChild(b);
      var row = document.createElement("button"); row.type = "button"; row.className = "setrow"; row.dataset.inc = k; row.style.cssText = "width:100%;text-align:left";
      row.innerHTML = '<i style="width:10px;height:10px;border-radius:50%;flex:none"></i><div class="grow"><b style="font-size:14px"></b></div><svg class="i" style="color:#9aa6c3"><use href="#i-chev"/></svg>';
      row.firstChild.style.background = s.color; row.querySelector("b").textContent = s.label; $("profileDemo").appendChild(row);
    });
    var r = document.createElement("button"); r.type = "button"; r.innerHTML = "<i></i><span>Holatni tiklash</span>"; r.firstChild.style.setProperty("--c", "#8ea2cc"); r.onclick = reset; $("demoList").appendChild(r);
    document.addEventListener("click", function (e) { var b = e.target.closest("[data-inc]"); if (b) run(b.dataset.inc); });
    $("incClose").onclick = close;
  }

  H.Incident = { init: init, run: run, reset: reset, SCN: SCN };

  // ---- ishga tushirish ----
  H.UI.init(); H.Health2.init(); H.Onboarding.init(); H.Tabs.init(); H.Roles.init(); init(); H.Device.init(); H.Season.init(); H.Voice.init();
  var start = (location.hash || "").replace("#", "");
  var roleOf = { elder: "keksa", nurse: "hamshira", insp: "inspektor" };
  if (roleOf[start]) H.setRole(roleOf[start]);
  H.go(document.getElementById("s-" + start) ? start : "splash");
  // Yangi versiya chiqqanda ochiq turgan ekran saqlanib qoladi.
  try { if (window.claude && window.claude.hot) { window.claude.hot.snapshot(function () { return { screen: H.current }; }); window.claude.hot.ready(function (d) { if (d && d.screen) H.go(d.screen); }); } } catch (e) { /* ixtiyoriy */ }
})();
