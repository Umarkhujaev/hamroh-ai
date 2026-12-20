/* Hamroh — aqlli yordamchi: oddiy o'zbekcha gapdan eslatma ajratib oladi (vaqt, kun, tur, nom). */
(function (root) {
  "use strict";
  var H = root.Hamroh;

  var TYPES = [
    { type: "dori", label: "Dori", keys: ["dori", "tabletka", "kapsula", "ukol", "tomchi", "insulin", "siro"] },
    { type: "namoz", label: "Namoz", keys: ["namoz", "bomdod", "peshin", "asr", "shom", "xufton", "juma"] },
    { type: "o'lchov", label: "O'lchov", keys: ["bosim", "tonometr", "o'lcha", "qand", "harorat"] }
  ];
  var DAYS = [
    { re: /\b(har kuni|har kun|kunda|har ertalab|har oqshom|har kech)\b/, day: "har kuni" },
    { re: /\bertaga\b/, day: "ertaga" }, { re: /\bindinga\b/, day: "indinga" }, { re: /\bbugun\b/, day: "bugun" },
    { re: /\bdushanba\b/, day: "dushanba" }, { re: /\bseshanba\b/, day: "seshanba" }, { re: /\bchorshanba\b/, day: "chorshanba" },
    { re: /\bpayshanba\b/, day: "payshanba" }, { re: /\bjuma\b/, day: "juma" }, { re: /\bshanba\b/, day: "shanba" }, { re: /\byakshanba\b/, day: "yakshanba" }
  ];
  var EVENING = /(kechqurun|kechki|kechasi|oqshom|tushdan keyin|tushlikdan keyin|peshindan keyin)/;
  var FILLER = /\b(soat|eslat|eslatib|qo'y|qo'ygin|qo'ying|menga|otamga|onamga|kerak|kuni|da|ga|de|ham)\b/g;

  /** Matndan eslatma ajratadi. Qaytaradi: {ok, time, day, type, label, title, error} */
  H.parseReminder = function (text) {
    var t = H.norm(text), out = { ok: false, time: null, day: "bugun", type: "reja", label: "Reja", title: "" };
    if (!t) { out.error = "Matn bo'sh."; return out; }

    // 1. Vaqt: "10:30", "10.30", "soat 8", "8 da", "8 yarim"
    var h = null, mi = 0, m, rest = t;
    if ((m = t.match(/(\d{1,2})\s*[:.]\s*(\d{2})/))) { h = +m[1]; mi = +m[2]; }
    else if ((m = t.match(/soat\s*(\d{1,2})(\s*yarim)?/))) { h = +m[1]; mi = m[2] ? 30 : 0; }
    else if ((m = t.match(/(\d{1,2})(\s*yarim)?\s*(da|ga|de)\b/))) { h = +m[1]; mi = m[2] ? 30 : 0; }
    if (m) rest = rest.replace(m[0], " ");
    if (h != null && h < 12 && EVENING.test(t)) h += 12;
    if (h == null || h > 23 || mi > 59) { out.error = "Vaqt topilmadi. Masalan: «soat 8 da» yoki «14:30»."; }
    else out.time = H.pad(h) + ":" + H.pad(mi);

    // 2. Kun
    DAYS.some(function (d) { if (d.re.test(t)) { out.day = d.day; rest = d.day === "juma" ? rest.replace(/\bjuma\s+kuni\b/, " ") : rest.replace(d.re, " "); return true; } return false; });

    // 3. Tur
    TYPES.some(function (ty) { if (ty.keys.some(function (k) { return t.indexOf(k) >= 0; })) { out.type = ty.type; out.label = ty.label; return true; } return false; });

    // 4. Nom: vaqt, kun va yordamchi so'zlardan tozalangan qoldiq
    var title = rest.replace(EVENING, " ").replace(/\bertalab\b/g, " ").replace(FILLER, " ").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
    out.title = title ? title.charAt(0).toUpperCase() + title.slice(1) : out.label;
    out.ok = !!out.time;
    return out;
  };

  if (typeof document === "undefined") return;

  // ------------------------------------------------------------------ ekran
  var $ = H.$;
  var items = [
    { time: "06:15", day: "har kuni", type: "namoz", title: "Bomdod", who: "Tizim" },
    { time: "08:00", day: "har kuni", type: "dori", title: "Bosim dorisi, 1 dona", who: "Hamshira" },
    { time: "08:15", day: "har kuni", type: "o'lchov", title: "Bosim o'lchash (tonometr)", who: "Hamshira" },
    { time: "12:25", day: "har kuni", type: "namoz", title: "Peshin", who: "Tizim" },
    { time: "14:00", day: "har kuni", type: "dori", title: "Yurak dorisi, 1 dona", who: "Hamshira" },
    { time: "16:00", day: "har kuni", type: "reja", title: "Hovlida 20 daqiqa sayr", who: "Farzand" },
    { time: "21:00", day: "har kuni", type: "dori", title: "Kechki dori", who: "Hamshira" }
  ];
  var EXAMPLES = ["Har kuni soat 8 da bosim dorisi", "Kechqurun 9 da tomchi dori", "Juma kuni 12:30 da juma namozi", "Indinga 15:00 da nevaralar keladi", "Ertalab 7 yarimda qand o'lchash"];
  var LABELS = { dori: "Dori", namoz: "Namoz", "o'lchov": "O'lchov", reja: "Reja" };

  function renderList(fresh) {
    items.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
    $("schedList").innerHTML = "";
    items.forEach(function (it) {
      var li = document.createElement("li"); if (it === fresh) li.className = "new";
      li.innerHTML = "<time class=\"num\"></time><div><span></span><small></small></div><span class=\"tag\"></span>";
      li.children[0].textContent = it.time;
      li.children[1].children[0].textContent = it.title;
      li.children[1].children[1].textContent = LABELS[it.type] + " · " + it.day + " · kiritdi: " + it.who;
      li.children[2].textContent = it.type === "dori" ? "Tasdiq so'raladi" : "Ovozli eslatma";
      $("schedList").appendChild(li);
    });
  }
  function showParsed(p, added) {
    var el = $("asstParsed");
    if (!p.ok) { el.textContent = p.error; return; }
    el.innerHTML = "<dl><dt>Vaqt</dt><dd></dd><dt>Kun</dt><dd></dd><dt>Tur</dt><dd></dd><dt>Nom</dt><dd></dd></dl>";
    var dd = el.querySelectorAll("dd");
    dd[0].textContent = p.time; dd[1].textContent = p.day; dd[2].textContent = p.label; dd[3].textContent = p.title;
    if (added) { var s = document.createElement("p"); s.style.color = "var(--ok)"; s.style.marginTop = "8px"; s.textContent = "Kun rejasiga qo'shildi. Braslet o'sha vaqtda ovoz va titroq bilan eslatadi."; el.appendChild(s); }
  }

  H.Assistant = {
    add: function (p, who) {
      var it = { time: p.time, day: p.day, type: p.type, title: p.title, who: who };
      items.push(it); renderList(it); return it;
    },
    init: function () {
      renderList();
      EXAMPLES.forEach(function (ex) {
        var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = ex;
        b.onclick = function () { $("asstText").value = ex; showParsed(H.parseReminder(ex)); };
        $("asstExamples").appendChild(b);
      });
      $("asstText").addEventListener("input", function () { showParsed(H.parseReminder($("asstText").value)); });
      $("asstText").addEventListener("keydown", function (e) { if (e.key === "Enter") $("asstAdd").click(); });
      $("asstAdd").onclick = function () {
        var p = H.parseReminder($("asstText").value);
        if (p.ok) H.Assistant.add(p, $("asstWho").value);
        showParsed(p, p.ok);
      };
      showParsed(H.parseReminder($("asstText").value));
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
