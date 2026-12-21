/* Celebrate – how the app looks, the way Tanza does it: light, dark or automatic, a colour, and the text size.
 * The choice is kept on this device (like the language). */
(function () {
  "use strict";
  var C = window.C, E = C.esc;
  function T(s, v) { return I18N.t(s, v); }
  var ACCENTS = {
    gold: { name: "Champagne gold", c: ["#B8935A", "#D4B483", "#EBD9B4", "#8A6A3A"], d: ["#D4B483", "#B8935A", "#5A4A33", "#EBD9B4"] },
    rose: { name: "Rose", c: ["#C0607A", "#E296A8", "#F6D9E0", "#8E3A52"], d: ["#E296A8", "#C0607A", "#5A2A38", "#F6D9E0"] },
    purple: { name: "Royal purple", c: ["#7B4FB0", "#A988D6", "#E7DCF5", "#553182"], d: ["#B394F0", "#7B4FB0", "#3B2A57", "#E7DCF5"] },
    emerald: { name: "Emerald", c: ["#2F8A66", "#69B897", "#D5EDE2", "#1D5E44"], d: ["#69C9A2", "#2F8A66", "#1E4535", "#D5EDE2"] },
    navy: { name: "Navy", c: ["#2E4C8C", "#6F8CC8", "#DCE5F6", "#1C3366"], d: ["#8FA9E6", "#2E4C8C", "#24314F", "#DCE5F6"] },
    sunset: { name: "Sunset", c: ["#D0663A", "#EE9A6E", "#FBE0D1", "#9A4320"], d: ["#F5A57A", "#D0663A", "#55301F", "#FBE0D1"] },
    teal: { name: "Teal", c: ["#1E7F8C", "#5DB5C1", "#D6EEF1", "#125862"], d: ["#5DC3D1", "#1E7F8C", "#18414A", "#D6EEF1"] },
    kente: { name: "Kente", c: ["#C8961E", "#E6BE4A", "#F7E7B5", "#2F6B2A"], d: ["#E9C14F", "#C8961E", "#4A3D14", "#F7E7B5"] },
    charcoal: { name: "Charcoal", c: ["#4A4F57", "#868C96", "#E3E5E8", "#2B2F35"], d: ["#C9D0D9", "#868C96", "#33373D", "#E3E5E8"] }
  };
  var SIZES = [["sm", "Small", 0.92], ["md", "Normal", 1], ["lg", "Large", 1.1], ["xl", "Extra large", 1.22]];
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function prefs() { return Store.prefs; }
  function isDark() { var t = prefs().theme || "system"; return t === "dark" || (t === "system" && !!(mq && mq.matches)); }
  function apply() {
    var p = prefs(), root = document.documentElement, dark = isDark(), a = ACCENTS[p.accent] || ACCENTS.gold, c = dark ? a.d : a.c;
    root.classList.toggle("dark", dark);
    root.style.setProperty("--gold", c[0]); root.style.setProperty("--gold-2", c[1]); root.style.setProperty("--gold-3", c[2]); root.style.setProperty("--gold-dark", c[3]);
    var z = (SIZES.find(function (s) { return s[0] === p.textSize; }) || SIZES[1])[2];
    document.body.style.zoom = z === 1 ? "" : String(z);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", dark ? "#1B1713" : "#FFFDF7");
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", apply);
  apply();

  C.lookCard = function () {
    var p = prefs(), th = p.theme || "system", ac = p.accent || "gold", sz = p.textSize || "md";
    return '<div class="card" id="lookCard" style="margin-top:14px"><h3>' + E(T("How the app looks")) + "</h3>" +
      '<div class="small muted" style="margin-bottom:6px">' + E(T("Theme")) + '</div><div class="seg" style="margin-bottom:14px">' + [["system", "Automatic"], ["light", "Light"], ["dark", "Dark"]].map(function (x) { return '<button type="button" data-th="' + x[0] + '" class="' + (th === x[0] ? "on" : "") + '">' + E(T(x[1])) + "</button>"; }).join("") + "</div>" +
      '<div class="small muted" style="margin-bottom:6px">' + E(T("Colour")) + '</div><div class="swatches">' + Object.keys(ACCENTS).map(function (k) { var a = ACCENTS[k]; return '<button type="button" class="swatch' + (ac === k ? " on" : "") + '" data-ac="' + k + '" title="' + E(T(a.name)) + '" style="background:linear-gradient(135deg,' + a.c[1] + "," + a.c[0] + (k === "kente" ? ",#2F6B2A,#B3261E" : "") + ')"><span>' + E(T(a.name)) + "</span></button>"; }).join("") + "</div>" +
      '<div class="small muted" style="margin:14px 0 6px">' + E(T("Text size")) + '</div><div class="seg">' + SIZES.map(function (s) { return '<button type="button" data-sz="' + s[0] + '" class="' + (sz === s[0] ? "on" : "") + '" style="font-size:' + Math.round(13 * s[2]) + 'px">' + E(T(s[1])) + "</button>"; }).join("") + "</div></div>";
  };
  C.lookMount = function () {
    var card = document.getElementById("lookCard"); if (!card) return;
    card.addEventListener("click", function (e) {
      var b = e.target.closest("[data-th],[data-ac],[data-sz]"); if (!b) return;
      var p = prefs();
      if (b.dataset.th) p.theme = b.dataset.th; if (b.dataset.ac) p.accent = b.dataset.ac; if (b.dataset.sz) p.textSize = b.dataset.sz;
      Store.savePrefs(); apply(); C.render();
    });
  };
  C.look = { apply: apply, isDark: isDark, ACCENTS: ACCENTS };
})();
