/* Celebrate – Theme and look, the same choices as Tanza:
 * theme (10, light and dark), colour, background (colour, gradient, pattern or your own photo, with dim and blur),
 * see-through panels, text size, boldness, font style and eye protection. Kept on this device, like the language. */
(function () {
  "use strict";
  var C = window.C, E = C.esc;
  function T(s, v) { return I18N.t(s, v); }
  function $(s, r) { return (r || document).querySelector(s); }

  var SKINS = [["system", "Same as my device", 0], ["light", "Light", 0], ["dark", "Dark", 1], ["cream", "Warm cream", 0], ["mint", "Fresh mint", 0], ["sky", "Clear sky", 0], ["blush", "Soft rose", 0], ["midnight", "Midnight blue", 1], ["forest", "Night forest", 1], ["contrast", "High contrast", 0]];
  var SKIN_ICON = { system: "linear-gradient(135deg,#FFFDF7 50%,#17130F 50%)", light: "#FFFDF7", dark: "#17130F", cream: "#F6EFE3", mint: "#E7F4EE", sky: "#E8F1FA", blush: "#F8ECEE", midnight: "#0B1530", forest: "#0C1A12", contrast: "linear-gradient(135deg,#fff 50%,#000 50%)" };
  var ACCENTS = {
    gold: { name: "Champagne gold", c: ["#B8935A", "#D4B483", "#EBD9B4", "#8A6A3A"], d: ["#D4B483", "#B8935A", "#5A4A33", "#EBD9B4"] },
    rose: { name: "Rose", c: ["#C0607A", "#E296A8", "#F6D9E0", "#8E3A52"], d: ["#E296A8", "#C0607A", "#5A2A38", "#F6D9E0"] },
    purple: { name: "Royal purple", c: ["#7B4FB0", "#A988D6", "#E7DCF5", "#553182"], d: ["#B394F0", "#7B4FB0", "#3B2A57", "#E7DCF5"] },
    emerald: { name: "Emerald", c: ["#2F8A66", "#69B897", "#D5EDE2", "#1D5E44"], d: ["#69C9A2", "#2F8A66", "#1E4535", "#D5EDE2"] },
    navy: { name: "Navy", c: ["#2E4C8C", "#6F8CC8", "#DCE5F6", "#1C3366"], d: ["#8FA9E6", "#2E4C8C", "#24314F", "#DCE5F6"] },
    blue: { name: "Blue", c: ["#1F5FBF", "#6FA3F2", "#E3ECFA", "#14418A"], d: ["#6FA3F2", "#1F5FBF", "#172A45", "#E3ECFA"] },
    sunset: { name: "Sunset", c: ["#D0663A", "#EE9A6E", "#FBE0D1", "#9A4320"], d: ["#F5A57A", "#D0663A", "#55301F", "#FBE0D1"] },
    teal: { name: "Teal", c: ["#1E7F8C", "#5DB5C1", "#D6EEF1", "#125862"], d: ["#5DC3D1", "#1E7F8C", "#18414A", "#D6EEF1"] },
    maroon: { name: "Maroon", c: ["#8E2442", "#C9617F", "#F8E4EA", "#661530"], d: ["#E58AA2", "#8E2442", "#3A1A24", "#F8E4EA"] },
    kente: { name: "Kente", c: ["#C8961E", "#E6BE4A", "#F7E7B5", "#2F6B2A"], d: ["#E9C14F", "#C8961E", "#4A3D14", "#F7E7B5"] },
    forest: { name: "Forest", c: ["#2D6A1F", "#7CCB62", "#E5F1DF", "#1C4513"], d: ["#7CCB62", "#2D6A1F", "#1C3315", "#E5F1DF"] },
    charcoal: { name: "Charcoal", c: ["#4A4F57", "#868C96", "#E3E5E8", "#2B2F35"], d: ["#C9D0D9", "#868C96", "#33373D", "#E3E5E8"] }
  };
  var FONTS = [["", "Default", ""], ["plain", "Plain", "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"], ["book", "Book", "Georgia,'Noto Serif','Times New Roman',serif"], ["round", "Round", "'Trebuchet MS','Comic Neue','Segoe UI',sans-serif"], ["type", "Typewriter", "'Courier New',ui-monospace,monospace"], ["hand", "Handwriting", "'Dancing Script','Comic Sans MS',cursive"], ["narrow", "Narrow", "'Arial Narrow','Roboto Condensed',sans-serif-condensed,sans-serif"]];
  var BG_GRADS = {
    sunrise: ["Sunrise", "linear-gradient(135deg,#FFD3A5 0%,#FD6585 100%)"], ocean: ["Ocean", "linear-gradient(135deg,#2E8BC0 0%,#0C2D48 100%)"],
    forest: ["Forest", "linear-gradient(135deg,#A8E063 0%,#1E5631 100%)"], lavender: ["Lavender", "linear-gradient(135deg,#E0C3FC 0%,#8EC5FC 100%)"],
    sand: ["Sand", "linear-gradient(135deg,#F9F1E0 0%,#E2C391 100%)"], night: ["Night", "linear-gradient(160deg,#141E30 0%,#243B55 100%)"],
    mango: ["Mango", "linear-gradient(135deg,#FCE38A 0%,#F38181 100%)"], savanna: ["Savanna", "linear-gradient(160deg,#F7B733 0%,#FC4A1A 55%,#4B1248 100%)"],
    champagne: ["Champagne", "linear-gradient(160deg,#FFF6E5 0%,#EBD9B4 55%,#C9A46A 100%)"], blossom: ["Blossom", "linear-gradient(160deg,#FFE4EC 0%,#F6B8C8 100%)"]
  };
  var BG_PATS = {
    dots: ["Dots", "radial-gradient(var(--gold) 1.4px, transparent 1.6px) 0 0/20px 20px, var(--ivory)"],
    grid: ["Grid", "linear-gradient(var(--line) 1px, transparent 1px) 0 0/24px 24px, linear-gradient(90deg, var(--line) 1px, transparent 1px) 0 0/24px 24px, var(--ivory)"],
    stripes: ["Stripes", "repeating-linear-gradient(45deg, var(--gold-3) 0 12px, var(--ivory) 12px 24px)"],
    kitenge: ["Kitenge", "conic-gradient(from 45deg at 50% 50%, var(--gold) 0 25%, var(--gold-3) 0 50%, var(--gold) 0 75%, var(--gold-3) 0) 0 0/36px 36px"],
    waves: ["Waves", "radial-gradient(circle at 50% 100%, transparent 14px, var(--gold-3) 15px 18px, transparent 19px) 0 0/36px 20px, var(--ivory)"],
    hearts: ["Hearts", "radial-gradient(circle at 30% 35%, var(--gold-3) 5px, transparent 6px) 0 0/30px 30px, radial-gradient(circle at 70% 35%, var(--gold-3) 5px, transparent 6px) 0 0/30px 30px, var(--ivory)"]
  };
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function P() { return Store.prefs; }
  function L() { var p = P(); return p.look || (p.look = {}); }
  function save() { Store.savePrefs(); apply(); }
  function isDark() {
    var t = P().theme || "system";
    if (t === "system") return !!(mq && mq.matches);
    var s = SKINS.find(function (x) { return x[0] === t; }); return !!(s && s[2]);
  }
  function bgCSS(l) {
    var k = l.bgKind || "none", v = l.bgVal || "";
    if (k === "color" && /^#[0-9a-fA-F]{3,8}$/.test(v)) return v;
    if (k === "grad" && BG_GRADS[v]) return BG_GRADS[v][1];
    if (k === "pattern" && BG_PATS[v]) return BG_PATS[v][1];
    if (k === "image" && /^data:image\//.test(v)) return 'url("' + v + '") center/cover no-repeat';
    return "";
  }
  function apply() {
    var p = P(), l = L(), root = document.documentElement, dark = isDark(), a = ACCENTS[p.accent] || ACCENTS.gold, c = dark ? a.d : a.c;
    var t = p.theme || "system"; if (t === "system") t = dark ? "dark" : "light";
    root.classList.add("sk"); root.setAttribute("data-skin", t); root.classList.toggle("dark", dark);
    root.style.setProperty("--gold", c[0]); root.style.setProperty("--gold-2", c[1]); root.style.setProperty("--gold-3", c[2]); root.style.setProperty("--gold-dark", c[3]);
    var z = (l.tz || 100) / 100; document.documentElement.style.zoom = z === 1 ? "" : String(z); if (document.body) document.body.style.zoom = "";
    root.classList.toggle("fw-on", !!l.fw && +l.fw !== 400); root.style.setProperty("--fw", String(l.fw || 400));
    var f = FONTS.find(function (x) { return x[0] === (l.ff || ""); }); root.classList.toggle("ff-on", !!(f && f[2])); if (f && f[2]) root.style.setProperty("--ff", f[2]);
    root.classList.toggle("eye-on", !!l.eye); root.style.setProperty("--eye", String((l.eyeL == null ? 35 : l.eyeL) / 100));
    var css = bgCSS(l), b = document.body;
    if (b) b.classList.toggle("has-bg", !!css);
    if (css) { root.style.setProperty("--bgx", css); root.style.setProperty("--bgdim", String(l.bgDim == null ? (l.bgKind === "image" ? 0.35 : 0) : l.bgDim)); root.style.setProperty("--bgblur", (+l.bgBlur || 0) + "px"); }
    else root.style.removeProperty("--bgx");
    root.classList.toggle("glass", !!l.glass); root.style.setProperty("--glass", (100 - (l.glassL == null ? 50 : l.glassL)) + "%");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", getComputedStyle(root).getPropertyValue("--ivory").trim() || (dark ? "#17130F" : "#FFFDF7"));
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", apply);
  if (document.body) apply(); else document.addEventListener("DOMContentLoaded", apply);
  apply();

  /* ---------------- the Theme and look page ---------------- */
  function skinName() { var t = P().theme || "system", s = SKINS.find(function (x) { return x[0] === t; }); return T(s ? s[1] : "Same as my device"); }
  function row(label, inner) { return '<div class="dsp-row"><span class="dsp-l">' + E(T(label)) + "</span>" + inner + "</div>"; }
  function sw(k, on) { return '<label class="tgl"><input type="checkbox" data-l="' + k + '"' + (on ? " checked" : "") + "><i></i></label>"; }
  function range(k, min, max, step, val, unit) { return '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" data-l="' + k + '" value="' + val + '"><b class="dsp-v" data-noi18n>' + val + (unit || "") + "</b>"; }
  function sec(icon, title, body) { return '<section class="card look-sec"><h3><span class="dsp-ic">' + icon + "</span>" + E(T(title)) + "</h3>" + body + "</section>"; }
  function lookPage() {
    var p = P(), l = L(), th = p.theme || "system", ac = p.accent || "gold", k = l.bgKind || "none";
    var tile = function (kind, val, label, css) { var on = k === kind && (kind === "none" || kind === "color" || kind === "image" || l.bgVal === val); return '<button type="button" class="bg-tile' + (on ? " on" : "") + '" data-bg="' + kind + '" data-v="' + E(val || "") + '"><i style="background:' + E(css) + '"></i><span>' + E(T(label)) + "</span></button>"; };
    var html =
      '<div class="look">' +
      sec("🎨", "Theme", '<div class="skins">' + SKINS.map(function (x) { return '<button type="button" class="skin' + (th === x[0] ? " on" : "") + '" data-skin="' + x[0] + '"><i style="background:' + SKIN_ICON[x[0]] + '"></i><span>' + E(T(x[1])) + "</span></button>"; }).join("") + "</div>") +
      sec("🌈", "Colour", '<div class="swatches">' + Object.keys(ACCENTS).map(function (key) { var a = ACCENTS[key]; return '<button type="button" class="swatch' + (ac === key ? " on" : "") + '" data-ac="' + key + '" style="background:linear-gradient(135deg,' + a.c[1] + "," + a.c[0] + (key === "kente" ? ",#2F6B2A,#B3261E" : "") + ')"><span>' + E(T(a.name)) + "</span></button>"; }).join("") + "</div>") +
      sec("🖼️", "Background", '<div class="bg-tiles">' + tile("none", "", "Plain", "var(--ivory)") + tile("color", "", "My colour", k === "color" && l.bgVal ? l.bgVal : "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)") +
        tile("image", "", "My photo", k === "image" && l.bgVal ? 'url("' + l.bgVal + '") center/cover' : "repeating-linear-gradient(45deg,var(--beige) 0 6px,var(--line) 6px 12px)") +
        Object.keys(BG_GRADS).map(function (g) { return tile("grad", g, BG_GRADS[g][0], BG_GRADS[g][1]); }).join("") + Object.keys(BG_PATS).map(function (g) { return tile("pattern", g, BG_PATS[g][0], BG_PATS[g][1]); }).join("") + "</div>" +
        '<input type="color" id="bgColor" value="' + E(k === "color" && l.bgVal ? l.bgVal : "#EBD9B4") + '" hidden>' +
        (k !== "none" ? row("Dim the background", range("bgDim", 0, 90, 5, Math.round((l.bgDim == null ? (k === "image" ? 0.35 : 0) : l.bgDim) * 100), "%")) + row("Blur", range("bgBlur", 0, 20, 1, +l.bgBlur || 0, "px")) : "")) +
      sec("🪟", "See-through", row("See-through panels", sw("glass", l.glass)) + (l.glass ? row("How see-through", range("glassL", 0, 90, 5, l.glassL == null ? 50 : l.glassL, "%")) : "") +
        '<p class="small muted">' + E(T("You see the background picture through the app. It needs a background picture or pattern.")) + (l.glass && k === "none" ? " <b>" + E(T("Choose one in Background.")) + "</b>" : "") + "</p>") +
      sec("🔠", "Text", '<div class="dsp-prev"><span class="dsp-aa">Aa</span><span><b>' + E(T("Preview")) + "</b><br>" + E(T("This is how your words look in Celebrate.")) + "</span></div>" +
        row("Text size", range("tz", 80, 140, 5, l.tz || 100, "%")) + row("Boldness", range("fw", 300, 900, 100, l.fw || 400, "")) +
        '<div class="small muted" style="margin:10px 0 6px">' + E(T("Font style")) + '</div><div class="dsp-fonts">' + FONTS.map(function (f) { return '<button type="button" class="dsp-f' + ((l.ff || "") === f[0] ? " on" : "") + '" data-ff="' + f[0] + '"><b style="' + (f[2] ? "font-family:" + E(f[2]) + " !important" : "") + '">Aa</b><small>' + E(T(f[1])) + "</small></button>"; }).join("") + "</div>") +
      sec("👁️", "Eyes", row("Eye protection", sw("eye", l.eye)) + (l.eye ? row("Warmth", range("eyeL", 10, 70, 5, l.eyeL == null ? 35 : l.eyeL, "%")) : "") + '<p class="small muted">' + E(T("A warm screen that is easier on your eyes, especially at night.")) + "</p>") +
      '<button type="button" class="btn block" id="lookReset">↺ ' + E(T("Back to default look")) + "</button></div>";
    C.mount(C.shell(T("Theme and look"), html, { back: "#/profile" }));
    var root = $(".look"); if (!root) return;
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-skin],button[data-ac],button[data-bg],button[data-ff],#lookReset"); if (!b || !root.contains(b)) return;
      if (b.dataset.skin) P().theme = b.dataset.skin;
      else if (b.dataset.ac) P().accent = b.dataset.ac;
      else if (b.dataset.ff != null && b.hasAttribute("data-ff")) L().ff = b.dataset.ff;
      else if (b.id === "lookReset") { return C.confirmSheet(T("Back to default look?"), T("Theme, colour, background, text, eyes and see-through go back to how they were at the start."), T("Reset"), function () { delete P().theme; delete P().accent; P().look = {}; save(); lookPage(); }); }
      else if (b.dataset.bg) {
        var kind = b.dataset.bg;
        if (kind === "color") { var ci = $("#bgColor"); ci.oninput = function () { L().bgKind = "color"; L().bgVal = ci.value; save(); }; ci.onchange = function () { lookPage(); }; ci.click(); return; }
        if (kind === "image") { return C.pickFile("image/*", function (file) { photo(file).then(function (d) { L().bgKind = "image"; L().bgVal = d; L().bgDim = 0.35; save(); lookPage(); }).catch(function (x) { C.toast(x.message); }); }); }
        L().bgKind = kind; L().bgVal = b.dataset.v || "";
      }
      save(); lookPage();
    });
    root.addEventListener("input", function (e) {
      var i = e.target; if (!i.dataset.l || i.type !== "range") return;
      var v = +i.value, out = i.nextElementSibling; if (out) out.textContent = i.value + (i.dataset.l === "bgBlur" ? "px" : /fw/.test(i.dataset.l) ? "" : "%");
      L()[i.dataset.l] = i.dataset.l === "bgDim" ? v / 100 : v;
      if (i.dataset.l !== "tz") save(); // text size changes when you let go, so the screen does not jump
    });
    root.addEventListener("change", function (e) {
      var i = e.target; if (!i.dataset.l) return;
      if (i.type === "checkbox") { L()[i.dataset.l] = i.checked; save(); lookPage(); }
      else if (i.dataset.l === "tz") save();
    });
  }
  function photo(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error(T("Please choose a photo.")));
      var r = new FileReader();
      r.onload = function () { var img = new Image(); img.onload = function () { var k = Math.min(1, 1400 / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); res(cv.toDataURL("image/jpeg", 0.72)); }; img.onerror = function () { rej(new Error(T("Please choose a photo."))); }; img.src = r.result; };
      r.readAsDataURL(file);
    });
  }
  C.routes.look = lookPage;
  /* the card on the Profile page opens the full page */
  C.lookCard = function () {
    var ac = ACCENTS[P().accent] || ACCENTS.gold;
    return '<a class="card look-link" href="#/look" style="margin-top:14px"><span class="look-dot" style="background:linear-gradient(135deg,' + ac.c[1] + "," + ac.c[0] + ')"></span><div class="grow"><b>' + E(T("Theme and look")) + '</b><div class="small muted">' + E(skinName()) + " · " + E(T(ac.name)) + " · " + E(T("background, see-through, text and eyes")) + "</div></div><span>›</span></a>";
  };
  C.lookMount = function () {};
  C.look = { apply: apply, isDark: isDark, ACCENTS: ACCENTS };
})();
