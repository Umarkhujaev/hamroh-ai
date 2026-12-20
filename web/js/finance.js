/* Hamroh — moliya kalkulyatori. Barcha boshlang'ich qiymatlar taxmin, foydalanuvchi o'zgartiradi. */
(function (root) {
  "use strict";
  var H = root.Hamroh;

  // Komplektlar: narx (so'm), xizmat muddati (oy), qo'shimcha jihoz tannarxi (so'm), korpus ustamasi (so'm).
  var TIERS = [
    { key: "std", name: "Standart", price: 3.0e6, months: 12, extras: 150e3, premium: 0 },
    { key: "oila", name: "Oila", price: 5.5e6, months: 24, extras: 650e3, premium: 0 },
    { key: "prem", name: "Premium", price: 9.0e6, months: 36, extras: 750e3, premium: 850e3 }
  ];

  /** in: {units, stdPct, premPct, fixed (so'm), cogs (so'm), svc (so'm/oy)} */
  H.finance = function (inp) {
    var prem = H.clamp(inp.premPct, 0, 100), std = H.clamp(inp.stdPct, 0, 100 - prem), oila = 100 - std - prem;
    var share = { std: std / 100, oila: oila / 100, prem: prem / 100 };
    var rows = TIERS.map(function (t) {
      var n = Math.round(inp.units * share[t.key]);
      var unitCost = inp.cogs + t.premium + t.extras + inp.svc * t.months;
      return { name: t.name, n: n, price: t.price, unitCost: unitCost, margin: t.price - unitCost, revenue: n * t.price, cost: n * unitCost };
    });
    var revenue = 0, cost = 0, n = 0;
    rows.forEach(function (r) { revenue += r.revenue; cost += r.cost; n += r.n; });
    var gross = revenue - cost, avgMargin = n ? gross / n : 0;
    return { rows: rows, revenue: revenue, cost: cost, gross: gross, net: gross - inp.fixed, breakeven: avgMargin > 0 ? Math.ceil(inp.fixed / avgMargin) : null, mix: { std: std, oila: oila, prem: prem } };
  };

  if (typeof document === "undefined") return;
  var $ = H.$;

  function read() {
    return { units: +$("fUnits").value, stdPct: +$("fStd").value, premPct: +$("fPrem").value, fixed: (+$("fFixed").value || 0) * 1e6, cogs: (+$("fCogs").value || 0) * 1e3, svc: (+$("fSvc").value || 0) * 1e3 };
  }
  function render() {
    var inp = read(), r = H.finance(inp);
    $("fUnitsOut").textContent = H.fmt(inp.units) + " dona";
    $("fStdOut").textContent = r.mix.std + "% (Oila " + r.mix.oila + "%)";
    $("fPremOut").textContent = r.mix.prem + "%";
    $("kRev").textContent = H.money(r.revenue); $("kGross").textContent = H.money(r.gross);
    $("kNet").textContent = H.money(r.net); $("kNet").style.color = r.net >= 0 ? "var(--ok)" : "var(--crit)";
    $("kBe").textContent = r.breakeven == null ? "—" : H.fmt(r.breakeven) + " dona";
    var tot = Math.max(r.revenue, r.cost + inp.fixed) || 1;
    $("barCogs").style.width = (r.cost / tot * 100) + "%";
    $("barFixed").style.width = (inp.fixed / tot * 100) + "%";
    $("barNet").style.width = (Math.max(r.net, 0) / tot * 100) + "%";
    var html = "<thead><tr><th>Komplekt</th><th>Soni</th><th>Narxi</th><th>Bir dona tannarxi</th><th>Bir donadan foyda</th></tr></thead><tbody>";
    r.rows.forEach(function (x) {
      html += "<tr><td>" + x.name + "</td><td class=\"num\">" + H.fmt(x.n) + "</td><td class=\"num\">" + H.fmt(x.price / 1e3) + " ming</td><td class=\"num\">" + H.fmt(x.unitCost / 1e3) + " ming</td><td class=\"num\">" + H.fmt(x.margin / 1e3) + " ming</td></tr>";
    });
    $("finTable").innerHTML = html + "</tbody>";
  }

  H.Finance = {
    init: function () {
      ["fUnits", "fStd", "fPrem", "fFixed", "fCogs", "fSvc"].forEach(function (id) { $(id).addEventListener("input", render); });
      render();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
