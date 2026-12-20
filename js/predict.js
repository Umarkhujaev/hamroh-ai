/* Hamroh — prediktiv tahlil.
   Usul: (1) shaxsiy me'yor = dastlabki 14 kunning o'rtachasi va tarqoqligi;
         (2) so'nggi 5 kunning o'rtachasi me'yordan necha "sigma" og'gani (faqat yomon tomonga);
         (3) og'ishlarning vaznli yig'indisi 0–100 xavf indeksiga aylantiriladi;
         (4) so'nggi 10 kun bo'yicha chiziqli trend 7 kun oldinga uzaytiriladi. */
(function (root) {
  "use strict";
  var H = root.Hamroh;

  // bad: +1 — o'sishi yomon, −1 — kamayishi yomon. limit — ogohlantirish chegarasi.
  var METRICS = [
    { key: "pulse", name: "Tinch holatdagi puls", unit: "zarba/daq", bad: 1, w: 1.0, limit: 90, base: 68, sd: 2.4, digits: 0 },
    { key: "sys", name: "Sistolik bosim", unit: "mm", bad: 1, w: 1.2, limit: 160, base: 134, sd: 5, digits: 0 },
    { key: "steps", name: "Kunlik qadamlar", unit: "qadam", bad: -1, w: 0.8, limit: 1500, base: 3400, sd: 420, digits: 0 },
    { key: "wake", name: "Tungi uyg'onishlar", unit: "marta", bad: 1, w: 0.5, limit: 4, base: 1.4, sd: 0.55, digits: 1 }
  ];
  // Har bir holat: qaysi kundan boshlab, kuniga qancha siljish.
  var PROFILES = {
    stable: { from: 30, drift: {} },
    cardiac: { from: 18, drift: { pulse: 0.9, steps: -120, wake: 0.16, sys: 0.5 } },
    pressure: { from: 20, drift: { sys: 2.7, pulse: 0.35 } },
    frailty: { from: 16, drift: { steps: -75, wake: 0.04 } }
  };
  var DAYS = 30, BASE_DAYS = 14, RECENT = 5, TREND = 10, AHEAD = 7;

  function mean(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }
  function stdev(a) { var m = mean(a); return Math.sqrt(mean(a.map(function (v) { return (v - m) * (v - m); }))); }

  /** 30 kunlik sintetik qator. Bir xil seed bir xil natija beradi. */
  function generate(profile, seed) {
    var rnd = H.rng(seed || 7), p = PROFILES[profile] || PROFILES.stable, out = {};
    function gauss() { return (rnd() + rnd() + rnd() + rnd() - 2) * 1.22; }
    METRICS.forEach(function (m) {
      out[m.key] = [];
      for (var d = 0; d < DAYS; d++) {
        var drift = Math.max(0, d - p.from + 1) * (p.drift[m.key] || 0);
        var v = m.base + drift + gauss() * m.sd;
        out[m.key].push(m.key === "wake" ? Math.max(0, Math.round(v * 2) / 2) : Math.max(0, Math.round(v)));
      }
    });
    return out;
  }

  /** Chiziqli regressiya: y = a + b·x. */
  function linfit(ys) {
    var n = ys.length, mx = (n - 1) / 2, my = mean(ys), num = 0, den = 0;
    ys.forEach(function (y, x) { num += (x - mx) * (y - my); den += (x - mx) * (x - mx); });
    var b = den ? num / den : 0;
    return { a: my - b * mx, b: b };
  }

  /** Xavf tahlili. Qaytaradi: {risk, level, factors[], forecast{}} */
  function analyze(data) {
    var S = 0, factors = [], forecast = {};
    METRICS.forEach(function (m) {
      var s = data[m.key], base = s.slice(0, BASE_DAYS), mu = mean(base), sd = Math.max(stdev(base), m.sd * 0.5);
      var recent = mean(s.slice(-RECENT)), z = (recent - mu) / sd * m.bad;
      var fit = linfit(s.slice(-TREND)), line = [];
      for (var i = 0; i <= AHEAD; i++) line.push(fit.a + fit.b * (TREND - 1 + i));
      // Chegaraga necha kunda yetadi (faqat yomon tomonga ketayotgan bo'lsa).
      var days = null, last = fit.a + fit.b * (TREND - 1);
      if (fit.b * m.bad > 0 && (m.limit - last) * m.bad > 0) { var dd = (m.limit - last) / fit.b; if (dd <= 14) days = Math.ceil(dd); }
      else if ((last - m.limit) * m.bad >= 0) days = 0;
      forecast[m.key] = { mu: mu, sd: sd, line: line, days: days, slope: fit.b };
      var score = H.clamp(z, 0, 5);
      S += m.w * score;
      factors.push({ key: m.key, name: m.name, unit: m.unit, z: z, recent: recent, mu: mu, days: days, digits: m.digits, limit: m.limit });
    });
    var risk = Math.round(100 * (1 - Math.exp(-S / 5)));
    factors.sort(function (a, b) { return b.z - a.z; });
    return { risk: risk, level: risk >= 65 ? "red" : risk >= 35 ? "yellow" : "green", factors: factors, forecast: forecast };
  }

  H.Predict = { METRICS: METRICS, generate: generate, analyze: analyze, linfit: linfit };
  if (typeof document === "undefined") return;

  // ------------------------------------------------------------------ ekran
  var $ = H.$, CHARTS = { pulse: "chPulse", sys: "chSys", steps: "chSteps", wake: "chWake" }, current = "stable";

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function drawChart(canvas, series, fc, m) {
    var dpr = Math.min(root.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var g = canvas.getContext("2d"); g.scale(dpr, dpr);
    var padL = 40, padR = 10, padT = 8, padB = 20, n = series.length, total = n + AHEAD;
    var all = series.concat(fc.line, [fc.mu - fc.sd, fc.mu + fc.sd]);
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), span = (hi - lo) || 1;
    lo -= span * 0.08; hi += span * 0.08;
    var X = function (i) { return padL + i / (total - 1) * (w - padL - padR); };
    var Y = function (v) { return padT + (hi - v) / (hi - lo) * (h - padT - padB); };

    // me'yor oralig'i
    g.fillStyle = "#3a465655"; g.fillRect(padL, Y(fc.mu + fc.sd), w - padL - padR, Y(fc.mu - fc.sd) - Y(fc.mu + fc.sd));
    // o'qlar: uchta qiymat belgisi
    g.font = "11px Manrope, sans-serif"; g.fillStyle = css("--muted"); g.strokeStyle = css("--line"); g.lineWidth = 1; g.textAlign = "right"; g.textBaseline = "middle";
    [lo + (hi - lo) * 0.1, (lo + hi) / 2, hi - (hi - lo) * 0.1].forEach(function (v) {
      g.beginPath(); g.moveTo(padL, Y(v)); g.lineTo(w - padR, Y(v)); g.stroke();
      g.fillText(m.digits ? v.toFixed(1).replace(".", ",") : H.fmt(v), padL - 6, Y(v));
    });
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillText("1-kun", X(0) + 12, h - 5); g.fillText("bugun", X(n - 1), h - 5); g.fillText("+7 kun", X(total - 1) - 16, h - 5);
    // bugungi kun chizig'i
    g.setLineDash([2, 3]); g.beginPath(); g.moveTo(X(n - 1), padT); g.lineTo(X(n - 1), h - padB); g.stroke(); g.setLineDash([]);

    function path(from, to, color, width) {
      g.strokeStyle = color; g.lineWidth = width; g.lineJoin = "round"; g.beginPath();
      for (var i = from; i <= to; i++) { if (i === from) g.moveTo(X(i), Y(series[i])); else g.lineTo(X(i), Y(series[i])); }
      g.stroke();
    }
    path(0, n - RECENT, css("--muted"), 1.6);
    path(n - RECENT, n - 1, css("--gold"), 2.6);
    // prognoz
    g.strokeStyle = css("--warn"); g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath();
    fc.line.forEach(function (v, i) { var x = X(n - 1 + i); if (i === 0) g.moveTo(x, Y(v)); else g.lineTo(x, Y(v)); });
    g.stroke(); g.setLineDash([]);
    // oxirgi nuqta
    g.fillStyle = css("--gold"); g.beginPath(); g.arc(X(n - 1), Y(series[n - 1]), 4, 0, 6.3); g.fill();
  }

  function explain(f) {
    var dec = function (x, d) { return x.toFixed(d).replace(".", ","); };
    var val = f.digits ? dec(f.recent, 1) : H.fmt(f.recent), base = f.digits ? dec(f.mu, 1) : H.fmt(f.mu);
    if (f.z < 1) return { c: "var(--ok)", t: f.name + ": me'yorda (" + val + ", shaxsiy me'yor " + base + ")." };
    var t = f.name + ": so'nggi 5 kunda " + val + ", shaxsiy me'yor " + base + " (og'ish " + dec(f.z, 1) + "σ).";
    if (f.days === 0) t += " Ogohlantirish chegarasidan o'tgan.";
    else if (f.days) t += " Shu sur'atda " + f.days + " kunda " + H.fmt(f.limit) + " chegarasiga yetadi.";
    return { c: f.z >= 2.5 ? "var(--crit)" : "var(--warn)", t: t };
  }

  function render() {
    var data = generate(current, 11), res = analyze(data);
    $("riskNum").textContent = res.risk;
    $("riskNum").style.color = res.level === "red" ? css("--crit") : res.level === "yellow" ? css("--warn") : css("--ok");
    $("riskLabel").textContent = res.level === "red" ? "Yuqori xavf: hamshiraga shoshilinch vazifa" : res.level === "yellow" ? "O'rtacha xavf: rejali tashrif" : "Past xavf: kuzatuv davom etadi";
    $("riskMark").style.left = res.risk + "%";
    $("factors").innerHTML = "";
    res.factors.forEach(function (f) {
      var e = explain(f), li = document.createElement("li"); li.style.setProperty("--c", e.c); li.textContent = e.t; $("factors").appendChild(li);
    });
    METRICS.forEach(function (m) { drawChart($(CHARTS[m.key]), data[m.key], res.forecast[m.key], m); });
  }

  H.Predict.init = function () {
    $("profSeg").addEventListener("click", function (e) {
      var b = e.target.closest("[data-prof]"); if (!b) return;
      current = b.dataset.prof;
      Array.prototype.forEach.call($("profSeg").children, function (x) { x.classList.toggle("on", x === b); });
      render();
    });
    root.addEventListener("resize", render);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
    render();
  };
})(typeof window !== "undefined" ? window : globalThis);
