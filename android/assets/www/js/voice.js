/* HAMROH AI — o'zbekcha ovoz. Iboralar ElevenLabs bilan oldindan yozib olingan (audio/*.mp3):
   AI yordamchi — ayol ovozi «Dilzoda», farzand xabarlari — erkak ovozi «Mirjalol».
   Bir vaqtda bitta ovoz; navbat bilan ketma-ket o'qish mumkin. Ekranda «gapirmoqda» belgisi chiqadi. */
(function () {
  "use strict";
  var H = window.Hamroh, $ = H.$;
  var WHO = { son_msg: "Aziz (o'g'li)", son_med: "Aziz (o'g'li)" };
  var audio = new Audio(), queue = [], on = true;
  try { on = localStorage.getItem("hamroh.voice") !== "off"; } catch (e) { /* xotira yo'q */ }
  audio.preload = "auto";

  function chip(show, key) {
    var c = $("voiceChip"); if (!c) return;
    c.classList.toggle("on", !!show);
    if (show) $("voiceWho").textContent = (WHO[key] || "HAMROH AI") + " gapirmoqda";
  }
  function next() {
    var k = queue.shift(); if (!k) { chip(false); return; }
    audio.src = "audio/" + k + ".mp3"; audio.currentTime = 0;
    var p = audio.play(); chip(true, k);
    if (p && p.catch) p.catch(function () { chip(false); queue = []; });
  }
  audio.addEventListener("ended", function () { setTimeout(next, 350); });
  audio.addEventListener("error", function () { chip(false); });

  H.voice = {
    /** Bitta yoki bir nechta iborani o'qiydi: H.voice.say("ai_fall", "ai_sos") */
    say: function () { if (!on) return; queue = Array.prototype.slice.call(arguments); audio.pause(); next(); },
    stop: function () { queue = []; audio.pause(); chip(false); },
    set: function (v) { on = !!v; try { localStorage.setItem("hamroh.voice", on ? "on" : "off"); } catch (e) { /* */ } if (!on) H.voice.stop(); },
    get on() { return on; }
  };

  function init() {
    var t = $("voiceToggle");
    if (t) { t.setAttribute("aria-checked", on ? "true" : "false"); t.addEventListener("click", function () { setTimeout(function () { H.voice.set(t.getAttribute("aria-checked") === "true"); if (H.voice.on) H.voice.say("pair_ok"); }, 0); }); }
    var s = $("voiceStop"); if (s) s.onclick = H.voice.stop;
    document.addEventListener("click", function (e) { var b = e.target.closest("[data-voice]"); if (b) H.voice.say(b.dataset.voice); });
  }
  H.Voice = { init: init };
})();
