/* Hamroh — hodisa dvigateli: braslet signali -> AI tekshiruvi -> daraja -> xabar zanjiri.
   Bu faylda ikki qism bor: (1) javobni tushunish (sof funksiyalar), (2) demo ssenariylari va ekran. */
(function (root) {
  "use strict";
  var H = root.Hamroh;

  // ------------------------------------------------------------------ 1. Javobni tushunish
  var HELP = ["yordam", "og'ri", "ogri", "yiqil", "tura olma", "turolma", "tura olmay", "nafas", "ko'krag", "kokrag", "bosh aylan",
    "boshim aylan", "yomon", "hush", "qon", "sindi", "qimirlay olma", "tez yordam", "doktor", "shifokor", "o'lyap", "siqil", "qorong'i"];
  var OK = ["yaxshi", "joyida", "sog'man", "sogman", "tinch", "xavotir olma", "o'zim turdim", "ozim turdim", "hech narsa", "hech nima", "bo'ldi", "rahmat"];
  var NEG_HELP = /(kerak\s*emas|kerakmas|shart\s*emas|hojat\s*yo'q|chaqirma)/;
  var NEG_OK = /(yaxshi\s*emas|yaxshimas|joyida\s*emas|ahvolim\s*yomon)/;

  /** Keksa odam javobini tahlil qiladi: "ok" | "help" | "unclear". */
  H.classifyReply = function (text) {
    var t = H.norm(text);
    if (!t) return "unclear";
    if (NEG_OK.test(t)) return "help";
    var help = HELP.some(function (k) { return t.indexOf(k) >= 0; });
    var ok = OK.some(function (k) { return t.indexOf(k) >= 0; });
    if (help && NEG_HELP.test(t)) { help = false; ok = true; }
    if (help) return "help";      // shikoyat bor bo'lsa, "yaxshiman" deganiga qaramay yordam ustun
    if (ok) return "ok";
    return "unclear";
  };

  /** "Ha / yo'q" javobi: "yes" | "no" | "unclear". */
  H.classifyYesNo = function (text) {
    var t = " " + H.norm(text).replace(/[.,!?;:]/g, " ") + " ";
    if (/( yo'q | yoq | emas |kerakmas|ichmadim|ichganim yo'q)/.test(t)) return "no";
    if (/( ha | xa | albatta |kerak|ichdim|bo'ldi|mayli)/.test(t)) return "yes";
    return "unclear";
  };

  if (typeof document === "undefined") return; // Node'dagi sinovlarda shu yerda to'xtaydi

  // ------------------------------------------------------------------ 2. Demo holati va ekran
  var $ = H.$;
  var RESPONDERS = [
    { id: "yaqin", name: "Yaqinlar", who: "Aziz, o'g'li · ilova va qo'ng'iroq" },
    { id: "qoshni", name: "Ishonchli qo'shni", who: "Dilshod aka, 12-xonadon · kaliti bor" },
    { id: "tez", name: "Tez yordam (103)", who: "Ma'lumot kartasi bilan chaqiruv" },
    { id: "hamshira", name: "Patronaj hamshira", who: "Nodira opa, oilaviy poliklinika" },
    { id: "ijtimoiy", name: "Ijtimoiy xodim", who: "«Inson» ijtimoiy xizmatlar markazi" },
    { id: "inspektor", name: "Profilaktika inspektori", who: "Mahalla tayanch punkti" },
    { id: "mahalla", name: "Mahalla raisi", who: "Muvofiqlashtirish" }
  ];
  var STATUS = { idle: "Kutish rejimida", sent: "Xabar yuborildi", noans: "Javob bermadi", ack: "Qabul qildi", planned: "Tashrif belgilandi", onway: "Yo'lda", arrived: "Yetib keldi" };
  var LEVELS = { green: ["Yashil", "Hammasi joyida", "var(--ok)"], yellow: ["Sariq", "E'tibor kerak", "var(--warn)"], red: ["Qizil", "Xavf", "var(--crit)"] };
  var CANCEL = { cancel: true };

  var runId = 0, simT = 0, pending = null, marks = {};
  var vit = { pulse: 72, spo2: 97, bp: "132/84", risk: 18, steps: 2140, batt: 86 };

  function setLevel(lv) {
    var L = LEVELS[lv];
    $("lvlPill").className = "pill lv-" + lv; $("lvlPill").textContent = L[0];
    $("phonePill").className = "pill lv-" + lv; $("phonePill").textContent = L[1];
    $("watch").style.setProperty("--ring", L[2]);
  }
  function stamp() { return "T+" + H.pad(Math.floor(simT / 60)) + ":" + H.pad(simT % 60); }
  function log(text, kind) {
    var li = document.createElement("li");
    li.innerHTML = "<time class=\"num\">" + stamp() + "</time><span class=\"" + (kind || "") + "\"></span>";
    li.lastChild.textContent = text;
    $("logList").appendChild(li); $("logList").scrollTop = 1e6;
    $("simClock").textContent = stamp();
  }
  function renderResp() {
    $("respList").innerHTML = "";
    RESPONDERS.forEach(function (r) {
      var row = document.createElement("div"); row.className = "resp-row"; row.id = "resp-" + r.id;
      row.innerHTML = "<b></b><span class=\"st\">" + STATUS.idle + "</span><small></small>";
      row.firstChild.textContent = r.name; row.lastChild.textContent = r.who;
      $("respList").appendChild(row);
    });
  }
  function resp(id, status, note) {
    var row = $("resp-" + id); if (!row) return;
    row.classList.add("live");
    var st = row.querySelector(".st"); st.className = "st " + status; st.textContent = STATUS[status];
    if (note) row.querySelector("small").textContent = stamp() + " · " + note;
    if (status === "arrived" && marks.first == null) marks.first = simT;
  }
  function push(title, body, lv) {
    var a = document.createElement("article");
    a.style.setProperty("--c", LEVELS[lv || "green"][2]);
    a.innerHTML = "<b></b><span></span><br><time class=\"num\">" + stamp() + "</time>";
    a.children[0].textContent = title; a.children[1].textContent = body;
    $("phoneFeed").prepend(a);
    while ($("phoneFeed").children.length > 5) $("phoneFeed").lastChild.remove();
  }
  function say(text) {
    $("bubbleText").textContent = text;
    if ($("voiceMode").checked) speak(text);
  }
  function speak(text) {
    try {
      var syn = root.speechSynthesis; if (!syn) return;
      var voices = syn.getVoices(), pick = null;
      ["uz", "tr"].some(function (l) { pick = voices.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(l) === 0; })[0]; return !!pick; });
      if (!pick) return; // mos ovoz bo'lmasa jim qoladi, matn ekranda turadi
      var u = new SpeechSynthesisUtterance(text); u.voice = pick; u.lang = pick.lang; u.rate = 0.95;
      syn.cancel(); syn.speak(u);
    } catch (e) { /* ovoz ixtiyoriy */ }
  }
  function vitals(patch) {
    for (var k in patch) vit[k] = patch[k];
    $("wPulse").textContent = vit.pulse == null ? "—" : vit.pulse;
    $("tPulse").textContent = vit.pulse == null ? "—" : vit.pulse;
    $("tSpo2").textContent = vit.spo2 == null ? "—" : vit.spo2 + "%";
    $("tBp").textContent = vit.bp; $("tRisk").textContent = vit.risk;
    $("tSteps").textContent = H.fmt(vit.steps); $("tBatt").textContent = vit.batt + "%";
  }
  function shake() { var w = $("watch"); w.classList.remove("shake"); void w.offsetWidth; w.classList.add("shake"); }

  // ------------------------------------------------------------------ ssenariy yordamchilari
  function wait(ctx, ms) {
    return new Promise(function (res, rej) { setTimeout(function () { ctx.alive() ? res() : rej(CANCEL); }, ms); });
  }
  /** Ssenariy qadami: model vaqtini suradi, amalni bajaradi, biroz kutadi. */
  function step(ctx, t, fn, pause) { simT = t; fn(); return wait(ctx, pause || 1500); }

  /** Braslet savol beradi va javob kutadi. Qaytaradi: {text, timeout}. */
  function ask(ctx, q, opts) {
    opts = opts || {};
    say(q); log("Hamroh so'radi: «" + q + "»", "ai");
    var secs = opts.secs || 30, left = secs, tick = ctx.auto ? 160 : 700, t0 = simT;
    var box = $("reply"), chips = $("replyChips");
    chips.innerHTML = "";
    (opts.chips || ["Yaxshiman", "Yordam kerak"]).forEach(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = c;
      b.onclick = function () { pending && pending(c); }; chips.appendChild(b);
    });
    box.classList.add("show"); $("replyInput").value = "";
    return new Promise(function (resolve, reject) {
      var timer = setInterval(function () {
        if (!ctx.alive()) { clearInterval(timer); box.classList.remove("show"); reject(CANCEL); return; }
        left--; simT = t0 + (secs - left);
        $("countBar").style.width = (left / secs * 100) + "%";
        $("countText").textContent = "Javob kutilmoqda: " + left + " soniya";
        if (left <= 0) done(null);
      }, tick);
      function done(text) {
        clearInterval(timer); pending = null; box.classList.remove("show");
        if (text) log("Javob: «" + text + "»", "user"); else log("Javob bo'lmadi (" + secs + " soniya).", "crit");
        resolve({ text: text, timeout: !text });
      }
      pending = done;
      if (ctx.auto && opts.auto) setTimeout(function () { if (pending === done) done(opts.auto); }, 2600);
    });
  }

  /** Ahvol so'rovi: tushunarsiz javobda bir marta aniqlashtiradi. Qaytaradi: "ok" | "help" | "none". */
  function askWellbeing(ctx, q, auto) {
    return ask(ctx, q, { auto: auto }).then(function (r) {
      if (r.timeout) return "none";
      var c = H.classifyReply(r.text);
      if (c !== "unclear") { log("AI tahlili: " + (c === "ok" ? "yordam kerak emas." : "yordam kerak."), "ai"); return c; }
      log("AI tahlili: javob tushunarsiz, aniqlashtiriladi.", "ai");
      return ask(ctx, "Tushunmadim. Yordam chaqiraymi?", { secs: 20, chips: ["Ha", "Yo'q"] }).then(function (r2) {
        if (r2.timeout) return "none";
        var y = H.classifyYesNo(r2.text);
        return y === "no" ? "ok" : "help"; // shubhali holatda yordam chaqiriladi
      });
    });
  }

  function report(title, lines) {
    var el = $("report"); el.innerHTML = "<h3></h3>"; el.firstChild.textContent = title;
    lines.forEach(function (l) { var p = document.createElement("p"); p.textContent = l; el.appendChild(p); });
    el.classList.add("show");
  }
  function mmss(s) { return Math.floor(s / 60) + " daqiqa " + (s % 60) + " soniya"; }

  // Qizil daraja: uch tomonga bir vaqtda xabar.
  function redAlert(ctx, reason) {
    return step(ctx, simT + 2, function () {
      setLevel("red"); marks.red = simT;
      log("QIZIL SIGNAL: " + reason, "crit");
      resp("yaqin", "sent", "Push va qo'ng'iroq"); resp("qoshni", "sent", "Qo'ng'iroq va SMS"); resp("tez", "sent", "Ism, yosh, manzil, tashxislar, so'nggi ko'rsatkichlar yuborildi");
      push("Otangizga yordam kerak", reason + " Qo'shni va 103 xabardor qilindi.", "red");
    });
  }

  // ------------------------------------------------------------------ ssenariylar
  var SCN = {
    fallOk: function (ctx) {
      return step(ctx, 0, function () { shake(); setLevel("yellow"); log("Braslet keskin zarba va balandlik o'zgarishini qayd etdi (akselerometr, barometr)."); say("Yiqilish aniqlandi."); })
        .then(function () { return askWellbeing(ctx, "Karim ota, yiqildingizmi? Yaxshimisiz?", "Yaxshiman, o'zim turdim"); })
        .then(function (r) { return r === "ok" ? fallOkTail(ctx) : escalate(ctx, r); });
    },
    fallNone: function (ctx) {
      return step(ctx, 0, function () { shake(); setLevel("yellow"); log("Braslet keskin zarba va balandlik o'zgarishini qayd etdi (akselerometr, barometr)."); say("Yiqilish aniqlandi."); })
        .then(function () { return askWellbeing(ctx, "Karim ota, yiqildingizmi? Yaxshimisiz?", null); })
        .then(function (r) { return r === "ok" ? fallOkTail(ctx) : escalate(ctx, r); });
    },
    sos: function (ctx) {
      return step(ctx, 0, function () { shake(); log("SOS tugmasi bosildi.", "crit"); say("Yordam chaqiryapman. Mikrofon yoqildi, gapiring."); })
        .then(function () { return escalate(ctx, "help"); });
    },
    liveness: function (ctx) {
      return step(ctx, 0, function () { vitals({ pulse: null, spo2: null }); setLevel("yellow"); $("wState").textContent = "Karim ota · signal yo'q"; log("Soat 02:10. Braslet qo'lda (teri harorati bor), lekin 5 daqiqadan beri puls signali va harakat yo'q.", "crit"); })
        .then(function () { return ask(ctx, "Karim ota, eshityapsizmi? Tugmani bosing yoki javob bering.", { auto: null }); })
        .then(function (r) { if (!r.timeout) return H.classifyReply(r.text) === "ok" ? fallOkTail(ctx) : escalate(ctx, "help"); return livenessTail(ctx); });
    },
    pressure: function (ctx) {
      return step(ctx, 0, function () { vitals({ bp: "168/102", risk: 71 }); setLevel("yellow"); log("Tonometr: 168/102. Uchinchi kun ketma-ket yuqori ko'rsatkich."); })
        .then(function () { return step(ctx, 4, function () { log("Prediktiv tahlil: tinch holatdagi puls ham shaxsiy me'yordan yuqori. Xavf indeksi 18 dan 71 ga chiqdi.", "ai"); }); })
        .then(function () { return step(ctx, 6, function () { resp("hamshira", "sent", "Vazifa: 24 soat ichida tashrif, bosim va dori jadvalini ko'rish"); resp("yaqin", "sent", "Push xabar"); push("Otangizning bosimi 3 kundan beri baland", "Oxirgi o'lchov 168/102. Hamshiraga tashrif vazifasi yuborildi.", "yellow"); }); })
        .then(function () { return ask(ctx, "Karim ota, bosimingiz uch kundan beri baland. Bugun ertalabki dorini ichdingizmi?", { chips: ["Ha, ichdim", "Yo'q"], auto: "Ha, ichdim" }); })
        .then(function (r) {
          var y = r.timeout ? "unclear" : H.classifyYesNo(r.text);
          return step(ctx, simT + 20, function () {
            log(y === "yes" ? "Dori ichilgan. Demak, sabab dozada bo'lishi mumkin, hamshiraga qayd yuborildi." : "Dori tasdiqlanmadi, hamshiraga qayd yuborildi.", "ai");
            say("Xo'p. Ertaga hamshira Nodira opa keladi. Tuzli ovqatdan saqlaning.");
          });
        })
        .then(function () { return step(ctx, simT + 900, function () { resp("hamshira", "planned", "Ertaga soat 10:00"); resp("yaqin", "ack", "Xabarni o'qidi"); push("Hamshira tashrifi belgilandi", "Ertaga soat 10:00. Eslatma otangizning brasletiga qo'shildi.", "yellow"); if (H.Assistant) H.Assistant.add({ time: "10:00", day: "ertaga", type: "reja", title: "Hamshira tashrifi" }, "Hamshira"); }); })
        .then(function () { report("Hodisa hisoboti: bosim nazorati", ["Daraja: sariq. Tez yordam chaqirilmadi.", "Hamshira tashrifi 24 soat ichida belgilandi, farzand xabardor.", "Eslatma brasletdagi kun rejasiga avtomatik qo'shildi."]); log("Hodisa nazoratga olindi.", "ok"); });
    },
    meds: function (ctx) {
      return step(ctx, 0, function () { log("Soat 08:00. Eslatma: bosim dorisi, 1 dona."); })
        .then(function () { return ask(ctx, "Dori vaqti bo'ldi: bosim dorisi, bir dona. Ichgach tugmani bosing.", { chips: ["Ichdim"], auto: null, secs: 20 }); })
        .then(function (r) { if (!r.timeout) return medsDone(ctx); simT += 880; return ask(ctx, "Dada, dori vaqti o'tib ketyapti. Ichdingizmi? (o'g'lining ovozida)", { chips: ["Ichdim", "Yo'q"], auto: null, secs: 20 }).then(function (r2) {
          if (!r2.timeout && H.classifyYesNo(r2.text) !== "no") return medsDone(ctx);
          return step(ctx, simT + 880, function () { setLevel("yellow"); resp("yaqin", "sent", "Push xabar"); push("Otangiz ertalabki dorini tasdiqlamadi", "Ikki marta eslatildi. Qo'ng'iroq qilib ko'ring.", "yellow"); log("Ikki eslatma javobsiz. Farzandga sariq signal yuborildi."); })
            .then(function () { return step(ctx, simT + 240, function () { resp("yaqin", "ack", "Otasiga qo'ng'iroq qildi"); log("Farzand qo'ng'iroq qildi, dori ichildi.", "ok"); }); })
            .then(function () { return medsDone(ctx); });
        }); });
    }
  };

  function medsDone(ctx) {
    return step(ctx, simT + 5, function () { setLevel("green"); say("Rahmat. Keyingi eslatma: 14:00, yurak dorisi."); log("Dori tasdiqlandi.", "ok"); report("Hodisa hisoboti: dori nazorati", ["Dori qabul qilingani qayd etildi.", "Hamshira haftalik hisobotda o'tkazib yuborilgan dorilarni ko'radi."]); });
  }

  function fallOkTail(ctx) {
    return step(ctx, simT + 3, function () { say("Xo'p. Ehtiyot bo'ling. O'g'lingizga xabar berib qo'yaman."); resp("yaqin", "sent", "Push xabar"); push("Otangiz yiqildi, o'zi turdi", "Braslet so'radi, otangiz «yaxshiman» dedi. Baribir qo'ng'iroq qilib ko'ring.", "yellow"); })
      .then(function () { return step(ctx, simT + 30, function () { resp("hamshira", "planned", "Yiqilish qayd etildi, 24 soat ichida ko'rik"); log("Yiqilish jurnalga yozildi. Oy ichida takrorlansa, xavf indeksi oshadi."); }); })
      .then(function () { return step(ctx, simT + 5, function () { setLevel("green"); log("Hodisa yopildi. Tez yordam va qo'shni bezovta qilinmadi.", "ok"); report("Hodisa hisoboti: yiqilish, yordam kerak emas", ["AI javobni tahlil qilib, soxta chaqiruvning oldini oldi.", "Farzand xabardor, hamshira ko'rigi belgilandi."]); }); });
  }

  function escalate(ctx, why) {
    var reason = why === "none" ? "Yiqilish aniqlandi, javob yo'q." : "Karim ota yordam so'radi.";
    return redAlert(ctx, reason)
      .then(function () { return step(ctx, simT + 12, function () { say("Yordam chaqirdim. Qo'shningiz Dilshod aka kelyapti. Qimirlamang."); resp("yaqin", "ack", "O'g'li xabarni oldi, yo'lga chiqdi"); log("Farzand xabarni qabul qildi."); }); })
      .then(function () { return step(ctx, simT + 40, function () { resp("qoshni", "onway", "Kalitni olib chiqdi"); resp("tez", "onway", "Brigada yo'lda"); log("Qo'shni va tez yordam yo'lda."); }); })
      .then(function () { return step(ctx, simT + 110, function () { resp("qoshni", "arrived", "Eshikni kalit bilan ochdi"); log("Qo'shni yetib keldi: Karim ota hushida, oyog'i og'riyapti.", "ok"); push("Qo'shni otangizning yonida", "Dilshod aka eshikni ochdi. Otangiz hushida.", "yellow"); }); })
      .then(function () { return step(ctx, simT + 15, function () { log("Braslet mikrofoni yoqildi: 103 dispetcheri qo'shniga ko'rsatma bermoqda.", "ai"); say("103 dispetcheri aloqada."); }); })
      .then(function () { return step(ctx, simT + 420, function () { resp("tez", "arrived", "Brigada ko'rikni boshladi"); resp("hamshira", "planned", "Ertaga nazorat tashrifi"); log("Tez yordam yetib keldi.", "ok"); push("Tez yordam yetib keldi", "Shifokorlar otangizni ko'rmoqda.", "yellow"); }); })
      .then(function () { report("Hodisa hisoboti: qizil signal", ["Aniqlashdan qizil signalgacha: " + mmss(marks.red) + ".", "Birinchi odam yetib kelguncha: " + mmss(marks.first) + ".", "Xabar bir vaqtda uch tomonga ketdi: farzand, qo'shni, 103."]); });
  }

  function livenessTail(ctx) {
    return step(ctx, simT + 2, function () { shake(); log("Kuchli titroq va ovozli signal berildi. Javob yo'q.", "crit"); })
      .then(function () { return redAlert(ctx, "Puls signali va harakat yo'q, javob bermayapti."); })
      .then(function () { return step(ctx, simT + 45, function () { resp("yaqin", "noans", "Chet elda, u yerda tun. Qo'ng'iroq qabul qilinmadi"); resp("qoshni", "ack", "Uyg'ondi, chiqyapti"); log("Farzand javob bermadi. Qo'shni qabul qildi."); }); })
      .then(function () { return step(ctx, simT + 150, function () { resp("qoshni", "arrived", "Eshik ichkaridan qulflangan, taqillatdi, javob yo'q"); log("Qo'shni yetib keldi. Eshik ichkaridan qulflangan, javob yo'q.", "crit"); }); })
      .then(function () { return step(ctx, simT + 20, function () { resp("inspektor", "sent", "Hayotga xavf, eshik ochilmayapti"); resp("mahalla", "sent", "Xabardor qilindi"); resp("tez", "onway", "Brigada yo'lda"); log("Uyga kirish zarur: profilaktika inspektori va mahalla raisi chaqirildi.", "crit"); }); })
      .then(function () { return step(ctx, simT + 240, function () { resp("inspektor", "onway", "Tayanch punktidan chiqdi"); resp("mahalla", "ack", "Yo'lda"); }); })
      .then(function () { return step(ctx, simT + 300, function () { resp("inspektor", "arrived", "Belgilangan tartibda eshik ochildi"); resp("mahalla", "arrived", "Guvoh sifatida ishtirok etdi"); resp("tez", "arrived", "Brigada ichkarida"); marks.entry = simT; log("Inspektor va mahalla raisi ishtirokida eshik ochildi. Shifokorlar yordam ko'rsatmoqda.", "ok"); push("Otangizning uyi ochildi", "Shifokorlar yonida. Inspektor siz bilan bog'lanadi.", "red"); }); })
      .then(function () { return step(ctx, simT + 60, function () { resp("ijtimoiy", "sent", "Keyingi parvarish rejasi uchun"); }); })
      .then(function () { report("Hodisa hisoboti: tiriklik signali", ["Signal yo'qolganidan uyga kirilguncha: " + mmss(marks.entry) + ".", "Tizimsiz bunday holat kunlar, ba'zan haftalar o'tib, qo'shnilar murojaatidan keyin aniqlanadi.", "Inspektor aniq manzil va sabab bilan chaqirildi, uyga kirish jurnalga yozildi."]); });
  }

  // ------------------------------------------------------------------ boshqaruv
  function reset() {
    runId++; simT = 0; pending = null; marks = {};
    $("logList").innerHTML = ""; $("phoneFeed").innerHTML = ""; $("report").classList.remove("show"); $("reply").classList.remove("show");
    $("simClock").textContent = "T+00:00"; $("wState").textContent = "Karim ota · taqilgan";
    renderResp(); setLevel("green"); vitals({ pulse: 72, spo2: 97, bp: "132/84", risk: 18, steps: 2140, batt: 86 });
    $("bubbleText").textContent = "Hammasi joyida. Keyingi eslatma: 14:00, yurak dorisi.";
    push("Kunlik hisobot", "Otangiz 07:10 da uyg'ondi, ertalabki dorini ichdi, 2 140 qadam yurdi.", "green");
    Array.prototype.forEach.call(document.querySelectorAll("#scnBar [data-scn]"), function (b) { b.classList.remove("on"); });
  }
  function run(name) {
    reset();
    var my = runId, ctx = { auto: $("autoMode").checked, alive: function () { return my === runId; } };
    var btn = document.querySelector("#scnBar [data-scn=\"" + name + "\"]"); if (btn) btn.classList.add("on");
    SCN[name](ctx).catch(function (e) { if (e !== CANCEL) { log("Xatolik: " + (e && e.message), "crit"); } });
  }

  H.Engine = {
    init: function () {
      reset();
      $("scnBar").addEventListener("click", function (e) { var b = e.target.closest("[data-scn]"); if (b) run(b.dataset.scn); });
      $("resetBtn").onclick = reset;
      $("sosBtn").onclick = function () { run("sos"); };
      $("replySend").onclick = function () { var v = $("replyInput").value.trim(); if (v && pending) pending(v); };
      $("replyInput").addEventListener("keydown", function (e) { if (e.key === "Enter") $("replySend").click(); });
      // Jonli puls va soat
      setInterval(function () {
        if (vit.pulse != null) { var p = vit.pulse + Math.round((Math.random() - 0.5) * 3); $("wPulse").textContent = p; $("tPulse").textContent = p; }
        var d = new Date(); $("wTime").textContent = H.pad(d.getHours()) + ":" + H.pad(d.getMinutes());
        $("wDate").textContent = H.pad(d.getDate()) + "." + H.pad(d.getMonth() + 1) + "." + d.getFullYear();
      }, 1500);
    },
    run: run, reset: reset
  };
})(typeof window !== "undefined" ? window : globalThis);
