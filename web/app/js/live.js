/* HAMROH AI — jonli rejim: ilova serverga ulanadi, hodisalar Telegram botga ketadi, botdagi javoblar ilovaga qaytadi. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$;
  var API = window.HAMROH_API || (/(^|\.)markazcrm\.uz$/.test(location.hostname) ? "../api/v1.php" : "https://markazcrm.uz/hamrohai/api/v1.php");
  var KEY = "hamroh.live", st = {}, bot = null, pollT = 0, evPoll = 0, seen = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function call(a, data, method) {
    var url = API + "?a=" + a, opt = { method: method || "GET", headers: {} };
    if (data && opt.method === "GET") url += "&" + new URLSearchParams(data).toString();
    else if (data) { opt.headers["Content-Type"] = "text/plain"; opt.body = JSON.stringify(data); }
    return fetch(url, opt).then(function (r) { return r.json(); });
  }
  function auth(x) { x = x || {}; x.device_id = st.device_id; x.secret = st.secret; return x; }

  function ensure() {
    if (st.device_id) return Promise.resolve(st);
    var dev = {}; try { dev = JSON.parse(localStorage.getItem("hamroh.device") || "{}"); } catch (e) {}
    var elder = (($("homeName") && $("homeName").textContent) || "Karim ota").split(",")[0].trim();
    return call("register", { elder: elder, model: dev.name || dev.id || "Titan" }, "POST").then(function (r) {
      if (r.ok) { st = { device_id: r.device_id, secret: r.secret, code: r.code }; bot = r.bot; save(); }
      return st;
    });
  }

  /* ---------- karta ---------- */
  var ROLE = { farzand: "Farzand", qoshni: "Qo‘shni", hamshira: "Hamshira", inspektor: "Inspektor" };
  function cardHTML() {
    return '<div class="lv-top"><span class="lv-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M21.9 4.3 18.6 19.8c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6 13.4 1.1 11.9c-1.1-.3-1.1-1.1.2-1.6L20.5 3c.9-.3 1.7.2 1.4 1.3z"/></svg></span>'
      + '<div class="grow"><b>Telegram bot · jonli rejim</b><small class="lv-st">Serverga ulanmoqda…</small></div><span class="lv-dot"></span></div>'
      + '<div class="lv-code"><small>Ulanish kodi</small><b class="num lv-num">— — —</b></div>'
      + '<div class="lv-btns"><a class="lv-tg" target="_blank" rel="noopener">Telegram’da ochish</a><button type="button" class="lv-sos">Sinov SOS</button></div>'
      + '<div class="lv-who"></div>';
  }
  function mount() {
    [["#s-home .pad", "afterbegin"], ["#s-chain .pad", "afterbegin"]].forEach(function (p) {
      var host = document.querySelector(p[0]); if (!host || host.querySelector(".live-card")) return;
      var d = document.createElement("div"); d.className = "live-card"; d.innerHTML = cardHTML(); host.insertAdjacentElement(p[1], d);
      d.querySelector(".lv-sos").onclick = function () { if (H.Incident) H.Incident.run("fallNone"); send("fallNone"); };
    });
    var note = document.querySelector("#s-chain .pad > p.sub");
    if (note) note.textContent = "Jonli rejim: botga ulangan yaqinlaringizga Telegram orqali haqiqiy xabar ketadi.";
  }
  function paint(d) {
    var code = st.code ? st.code.slice(0, 3) + " " + st.code.slice(3) : "— — —";
    document.querySelectorAll(".live-card").forEach(function (c) {
      c.querySelector(".lv-num").textContent = code;
      var a = c.querySelector(".lv-tg");
      if (bot) { a.href = "https://t.me/" + bot + "?start=" + st.code; a.textContent = "@" + bot + " · ochish"; a.classList.remove("off"); }
      else { a.removeAttribute("href"); a.textContent = "Bot sozlanmoqda"; a.classList.add("off"); }
      var links = (d && d.links) || [];
      c.querySelector(".lv-st").textContent = d ? (links.length ? "Ulangan: " + links.length + " kishi · server jonli" : "Server jonli · hali hech kim ulanmagan") : "Server bilan aloqa yo‘q";
      c.querySelector(".lv-dot").className = "lv-dot " + (d ? "on" : "");
      c.querySelector(".lv-who").innerHTML = links.map(function (l) { return '<span class="lv-chip">' + esc(l.name) + " · " + (ROLE[l.role] || l.role) + "</span>"; }).join("");
    });
  }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function refresh() {
    if (!st.device_id) return;
    call("device", auth()).then(function (d) {
      if (!d.ok) { if (d.error === "auth") { st = {}; save(); ensure().then(refresh); } return; }
      bot = d.bot; st.code = d.code; save(); paint(d);
    }).catch(function () { paint(null); });
  }

  /* ---------- hodisalar ---------- */
  function send(type) {
    return ensure().then(function () {
      return call("event", auth({ type: type }), "POST").then(function (r) {
        if (!r.ok) return;
        if (r.sent) H.toast("Telegram orqali " + r.sent + " kishiga xabar yuborildi");
        else if (type !== "ok") H.toast("Jonli rejim: botga hali hech kim ulanmagan — kodni Telegram’ga yuboring");
        if (r.event_id && type !== "ok") watch(r.event_id);
      });
    }).catch(function () {});
  }
  function watch(eid) {
    clearInterval(evPoll); var t0 = Date.now(); seen = {};
    evPoll = setInterval(function () {
      if (Date.now() - t0 > 10 * 60 * 1000) return clearInterval(evPoll);
      call("steps", auth({ event_id: eid })).then(function (r) {
        if (!r.ok) return;
        r.steps.forEach(function (s, i) {
          if (s.actor !== "Telegram" && !/Eskalatsiya/.test(s.text)) return;
          var k = eid + ":" + i; if (seen[k]) return; seen[k] = 1;
          H.toast("📲 " + s.text);
          var list = $("incList");
          if (list && $("incident").classList.contains("on")) {
            var row = document.createElement("div"); row.className = "inc-step live";
            var dt = new Date(s.at * 1000);
            row.innerHTML = '<time class="num"></time><div><b></b><span>Jonli · Telegram bot</span></div>';
            row.querySelector("time").textContent = H.pad(dt.getHours()) + ":" + H.pad(dt.getMinutes());
            row.querySelector("b").textContent = s.text; list.appendChild(row); $("incident").scrollTop = 1e6;
          }
        });
        if (r.status === "closed") clearInterval(evPoll);
      }).catch(function () {});
    }, 2500);
  }

  function init() {
    mount();
    ensure().then(function () { refresh(); }).catch(function () { paint(null); });
    clearInterval(pollT); pollT = setInterval(refresh, 12000);
    // demo/sinov tugmalari (ssenariylar) — serverga ham yuboriladi
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-inc]"); if (b) send(b.dataset.inc);
      if (e.target.closest("#elOk")) send("ok");
    }, true);
    document.addEventListener("hamroh:sos", function () { send("sos"); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  }
  H.Live = { init: init, send: send, refresh: refresh, api: API };
  if (document.readyState === "complete") setTimeout(init, 300); else window.addEventListener("load", function () { setTimeout(init, 300); });
})();
