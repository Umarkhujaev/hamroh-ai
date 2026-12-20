/* HAMROH AI — surunkali kasalliklar katalogi, sog'liq bo'limidagi «Kasalliklar va davolanish»
   va AI tavsiyalari. Tavsiyalar qoida asosida tuzilgan umumiy maslahat, tashxis emas. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$;

  // id: [nomi, qisqa izoh, belgi, rang, tavsiyalar, shoshilinch belgi, AI shaxsiy kuzatuvi]
  H.COND = {
    gip: ["Gipertenziya", "Qon bosimi yuqori", "i-gauge", "#6c4dff",
      ["Bosimni kuniga 2 marta, ertalab va kechqurun o'lchang. Tonometr natijani brasletga o'zi yuboradi.",
        "Tuzni kuniga 5 grammdan kam qiling, bu taxminan bir choy qoshiq (JSST tavsiyasi).",
        "Dorini har kuni bir vaqtda iching va o'zingizcha to'xtatmang. HAMROH har dozani tasdiqlatadi."],
      "Bosim 180/110 dan oshsa yoki ko'krak og'rig'i, nutq buzilishi paydo bo'lsa, darhol 103 ga qo'ng'iroq qiling.",
      "Oxirgi 7 kunda o'rtacha bosim 134/85. Ertalabki o'lchovlar kechkisidan baland."],
    yik: ["Yurak ishemik kasalligi", "Stenokardiya, infarkt o'tkazgan", "i-heart", "#ff3b5c",
      ["Har kuni 20–30 daqiqa sekin sayr qiling, yuklamani shifokor bilan kelishing.",
        "Braslet tinch holatdagi pulsni kuzatadi. Me'yordan 10 zarbadan ko'p oshsa, sizga xabar keladi.",
        "Ko'krakdagi og'riq qachon va nimadan keyin bo'lganini ovozli yordamchiga ayting, u kundalikka yozadi."],
      "Ko'krakdagi siquvchi og'riq 5 daqiqadan uzoq davom etsa, darhol 103 ga qo'ng'iroq qiling.",
      "Tinch puls 30 kun davomida barqaror: o'rtacha 68 zarba."],
    qd: ["Qandli diabet, 2-tur", "Qonda qand yuqori", "i-sugar", "#ff9f1a",
      ["Qandni shifokor belgilagan jadvalda o'lchang. Bluetooth glyukometr ham ulanadi.",
        "Ovqatdan keyin 15 daqiqa yurish qand ko'tarilishini pasaytiradi. Eslatmaga qo'shish mumkin.",
        "Oyoqlarni har kuni ko'zdan kechiring, kichik yarani ham shifokorga ko'rsating."],
      "Terlash, titroq, chalkashlik qand tushganining belgisi: shirin choy iching va yaqinlarga xabar bering.",
      "Kechki ovqatdan keyingi sayrlar shu hafta 4 marta bo'ldi."],
    arit: ["Aritmiya", "Yurak urishi notekis", "i-pulse", "#e0284a",
      ["Braslet notekis ritmni sezsa, 30 soniyalik yozuvni shifokorga yuborish mumkin.",
        "Qon suyultiruvchi dori ichsangiz, dozani o'tkazib yubormang.",
        "Kofein va spirtli ichimliklarni kamaytiring."],
      "Yurak tez urishi bilan birga bosh aylanishi yoki hushdan ketish bo'lsa, darhol 103 ga qo'ng'iroq qiling.",
      "Oxirgi 30 kunda notekis ritm 2 marta qayd etildi, ikkalasi ham 1 daqiqadan qisqa."],
    insult: ["Insult o'tkazgan", "Bosh miya qon aylanishi", "i-brain", "#1f5eff",
      ["Bosim nazorati takroriy insultdan asosiy himoya. O'lchovlar jadvali yoqildi.",
        "Yiqilish xavfi yuqori, shuning uchun braslet sezgirligi oshirildi.",
        "Har kuni yengil mashq va nutq mashqlari, reabilitolog belgilaganicha."],
      "Yuz qiyshayishi, qo'l kuchsizligi yoki nutq buzilishi bo'lsa, darhol 103 ga qo'ng'iroq qiling: har daqiqa muhim.",
      "Yurish tezligi oxirgi 2 haftada barqaror."],
    astma: ["Astma yoki XOBL", "Nafas yo'llari kasalligi", "i-lungs", "#19c8ff",
      ["Qondagi kislorod 92% dan pastga tushsa, sizga va yaqinlarga xabar keladi.",
        "Ingalyatorni doim yoningizda tuting, ishlatilgan vaqtini ovozli yordamchiga ayting.",
        "Changli va tutunli kunlarda tashqarida kam bo'ling."],
      "Nafas qisishi dam olganda ham o'tmasa yoki lab ko'karsa, darhol 103 ga qo'ng'iroq qiling.",
      "Tungi kislorod o'rtacha 95%, tushishlar qayd etilmadi."],
    artrit: ["Artrit, bo'g'im og'rig'i", "Harakat cheklangan", "i-bone", "#12b886",
      ["Har kuni yengil bo'g'im mashqlari qiling, og'riq kuchaysa to'xtating.",
        "Uyda yiqilishning oldini oling: gilam chetini mahkamlang, hammomga tutqich o'rnating.",
        "Og'riq qoldiruvchini shifokor aytgan miqdorda iching."],
      "Bo'g'im to'satdan qizarib shishsa va isitma chiqsa, shifokorga murojaat qiling.",
      "Kunlik qadamlar o'rtacha 2 300, o'tgan oydan 8% ko'p."],
    dem: ["Xotira buzilishi", "Unutuvchanlik, adashish", "i-target", "#8a5cff",
      ["Xavfsiz hudud yoqildi: uydan 300 metrdan uzoqlashsa, sizga xabar keladi.",
        "Dorilarni braslet ovozli eslatadi va «ichdingizmi?» deb so'raydi.",
        "Kun tartibini bir xil saqlang, bu adashishni kamaytiradi."],
      "Uydan chiqib ketib, telefonga javob bermasa, inspektor va mahalla avtomatik xabardor qilinadi.",
      "Bu hafta xavfsiz hududdan chiqish bo'lmadi."],
    kor: ["Ko'rish pasaygan", "Katarakta, glaukoma", "i-eye", "#0c2262",
      ["Ilovada katta shrift va ovozli boshqaruv yoqildi.",
        "Ko'z tomchisi vaqtini eslatmaga qo'shing.",
        "Yilda bir marta ko'z shifokori ko'rigidan o'ting."],
      "Ko'rish to'satdan yo'qolsa yoki ko'z qattiq og'risa, shoshilinch yordamga murojaat qiling.",
      "Ovozli yordamchi bu hafta 11 marta ishlatildi."],
    eshit: ["Eshitish pasaygan", "Quloq og'irligi", "i-ear", "#3b4a6b",
      ["Braslet ovozdan tashqari kuchli titroq bilan ham eslatadi.",
        "Eshitish apparati batareyasini eslatmaga qo'shing.",
        "Qo'ng'iroqlarda matnli subtitr yoqildi."],
      "Eshitish to'satdan yo'qolsa, 1–2 kun ichida LOR shifokoriga boring.",
      "Titroqli eslatmalar 100% qabul qilindi."],
    buyrak: ["Buyrak kasalligi", "Surunkali yetishmovchilik", "i-kidney", "#0b8f67",
      ["Har bir yangi dorini shifokor bilan kelishing, ba'zi og'riq qoldiruvchilar buyrakka zarar qiladi.",
        "Suv miqdorini shifokor belgilaydi. Kunlik me'yorni eslatmaga qo'shish mumkin.",
        "Bosim va shishlarni muntazam kuzating."],
      "Siydik keskin kamaysa yoki oyoq-yuz qattiq shishsa, shifokorga darhol murojaat qiling.",
      "Bosim o'lchovlari 92% vaqtda reja bo'yicha bo'ldi."]
  };

  // Karim otaning boshlang'ich ma'lumoti
  H.myConds = [
    { id: "gip", meds: ["Amlodipin 5 mg · ertalab"], since: "2014" },
    { id: "yik", meds: ["Aspirin kardio 75 mg · kechqurun", "Atorvastatin 20 mg"], since: "2019" }
  ];

  function tipList(c, box) {
    var info = H.COND[c.id], ul = H.el("ul");
    var first = H.el("li"); var i0 = H.el("i", null, "AI"); i0.style.setProperty("--c", "#6c4dff"); first.appendChild(i0); first.appendChild(H.el("span", null, info[6])); ul.appendChild(first);
    info[4].forEach(function (t, k) { var li = H.el("li"); var i = H.el("i", null, String(k + 1)); i.style.setProperty("--c", info[3]); li.appendChild(i); li.appendChild(H.el("span", null, t)); ul.appendChild(li); });
    var al = H.el("li", "alert"); al.appendChild(H.el("i", null, "!")); al.appendChild(H.el("span", null, info[5])); ul.appendChild(al);
    box.appendChild(ul);
  }

  function card(c, fresh) {
    var info = H.COND[c.id], el = H.el("div", "dz"), head = H.el("div", "dz-head");
    head.appendChild(H.ico(info[2], info[3] && "linear-gradient(135deg," + info[3] + ",color-mix(in srgb," + info[3] + " 55%, #fff))", 44));
    var mid = H.el("div", "grow"); mid.appendChild(H.el("b", "ttl", info[0])); mid.appendChild(H.el("div", "sub", info[1] + (c.since ? " · " + c.since + "-yildan" : ""))); head.appendChild(mid);
    var del = H.el("button", "iconbtn"); del.type = "button"; del.setAttribute("aria-label", info[0] + " ni tahrirlash"); del.appendChild(H.icon("i-pen"));
    del.onclick = function () { openSheet(c); }; head.appendChild(del);
    el.appendChild(head);
    if (c.meds.length) {
      var meds = H.el("div", "dz-meds");
      c.meds.forEach(function (m) { var s = H.el("span"); s.appendChild(H.icon("i-pill", 13)); s.appendChild(document.createTextNode(m)); meds.appendChild(s); });
      el.appendChild(meds);
    }
    var ai = H.el("div", "dz-ai"), tag = H.el("span", "tag2"); tag.appendChild(H.icon("i-spark", 14)); tag.appendChild(document.createTextNode("HAMROH AI tavsiyasi")); ai.appendChild(tag);
    el.appendChild(ai);
    if (fresh) {
      var th = H.el("div", "thinking"); th.appendChild(H.el("i")); th.appendChild(H.el("i")); th.appendChild(H.el("i")); th.appendChild(document.createTextNode(" 30 kunlik ko'rsatkichlar va dorilar tahlil qilinmoqda"));
      ai.appendChild(th); [92, 78, 85].forEach(function (w) { var s = H.el("div", "skel"); s.style.width = w + "%"; ai.appendChild(s); });
      setTimeout(function () { while (ai.children.length > 1) ai.removeChild(ai.lastChild); tipList(c, ai); ai.appendChild(H.el("div", "note", "Umumiy maslahat. Davolashni faqat shifokoringiz belgilaydi.")); }, 1700);
    } else { tipList(c, ai); ai.appendChild(H.el("div", "note", "Umumiy maslahat. Davolashni faqat shifokoringiz belgilaydi.")); }
    return el;
  }

  function render(freshId) {
    var box = $("dzList"); box.innerHTML = "";
    if (!H.myConds.length) { var e = H.el("div", "card sub", "Hozircha kasallik kiritilmagan. «Qo'shish» tugmasini bosing."); box.appendChild(e); return; }
    H.myConds.forEach(function (c) { box.appendChild(card(c, c.id === freshId)); });
  }

  /** Kasallik qo'shish yoki tahrirlash oynasi. */
  function openSheet(existing) {
    H.sheet.open(function (b) {
      var pick = existing ? existing.id : null, taken = H.myConds.map(function (c) { return c.id; });
      b.appendChild(H.el("h3", null, existing ? "Kasallikni tahrirlash" : "Kasallik qo'shish"));
      b.appendChild(H.el("div", "sub", "Tanlang, dorilarni yozing. HAMROH AI me'yorlarni va eslatmalarni moslaydi."));
      var list = H.el("div", "optlist");
      Object.keys(H.COND).forEach(function (id) {
        if (!existing && taken.indexOf(id) >= 0) return;
        if (existing && id !== existing.id) return;
        var info = H.COND[id], o = H.el("button", "opt" + (id === pick ? " on" : "")); o.type = "button";
        o.appendChild(H.ico(info[2], "linear-gradient(135deg," + info[3] + ",color-mix(in srgb," + info[3] + " 55%, #fff))", 38));
        var t = H.el("div", "grow"); t.appendChild(H.el("b", null, info[0])); t.lastChild.style.fontSize = "14px"; t.appendChild(H.el("div", "sub", info[1])); o.appendChild(t);
        o.onclick = function () { pick = id; Array.prototype.forEach.call(list.children, function (x) { x.classList.toggle("on", x === o); }); save.disabled = false; };
        list.appendChild(o);
      });
      b.appendChild(list);
      var f = H.el("div", "field"), lab = H.el("label", null, "Dorilar (vergul bilan)"); lab.htmlFor = "dzMeds"; f.appendChild(lab);
      var inp = H.el("div", "input"); inp.appendChild(H.icon("i-pill")); var mi = document.createElement("input"); mi.id = "dzMeds"; mi.autocomplete = "off";
      mi.placeholder = "Masalan: Metformin 500 mg · kechqurun"; mi.value = existing ? existing.meds.join(", ") : ""; inp.appendChild(mi); f.appendChild(inp); b.appendChild(f);
      var f2 = H.el("div", "field"), lab2 = H.el("label", null, "Qachondan beri"); lab2.htmlFor = "dzSince"; f2.appendChild(lab2);
      var inp2 = H.el("div", "input"); inp2.appendChild(H.icon("i-cal")); var si = document.createElement("input"); si.id = "dzSince"; si.inputMode = "numeric"; si.placeholder = "Yil, masalan 2020"; si.value = existing ? existing.since || "" : ""; inp2.appendChild(si); f2.appendChild(inp2); b.appendChild(f2);
      var save = H.el("button", "btn shine", existing ? "Saqlash" : "Qo'shish va AI tavsiyasini olish"); save.type = "button"; save.disabled = !pick;
      save.onclick = function () {
        var meds = mi.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean), since = si.value.replace(/\D/g, "").slice(0, 4);
        if (existing) { existing.meds = meds; existing.since = since; H.sheet.close(); render(existing.id); H.toast("Saqlandi. AI tavsiyalari yangilandi."); return; }
        H.myConds.push({ id: pick, meds: meds, since: since }); H.sheet.close(); render(pick);
        H.toast(H.COND[pick][0] + " qo'shildi. Me'yorlar va eslatmalar moslashtirildi.");
        setTimeout(function () { var c = $("dzList").lastChild; if (c && c.scrollIntoView) c.scrollIntoView({ behavior: "smooth", block: "center" }); }, 60);
      };
      b.appendChild(save);
      if (existing) {
        var rm = H.el("button", "btn ghost", "Ro'yxatdan o'chirish"); rm.type = "button"; rm.style.color = "#e0284a";
        rm.onclick = function () { H.myConds = H.myConds.filter(function (c) { return c !== existing; }); H.sheet.close(); render(); H.toast(H.COND[existing.id][0] + " ro'yxatdan olindi."); };
        b.appendChild(rm);
      }
    });
  }

  function init() {
    render();
    $("dzAdd").onclick = function () { openSheet(null); };
  }

  H.Health2 = { init: init, render: render, openSheet: openSheet };
})();
