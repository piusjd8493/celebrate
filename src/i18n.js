/* Celebrate – languages.
 * Screens are written in English. After each screen is drawn, I18N.apply() swaps every known English text,
 * placeholder and title for the chosen language. Sentences with numbers or names use t("... {n} ...", {n: 5}).
 * Dictionaries live in i18n/<code>.js and add themselves to I18N.dicts. */
(function () {
  "use strict";
  var LANGS = [
    ["en", "English"], ["sw", "Kiswahili"], ["fr", "Français"], ["es", "Español"], ["pt", "Português"], ["ar", "العربية"]
  ];
  var lang = "en";
  try { lang = (JSON.parse(localStorage.getItem("celebrate.prefs") || "{}") || {}).lang || ""; } catch (e) {}
  if (!lang) { var nav = (navigator.language || "en").slice(0, 2).toLowerCase(); lang = LANGS.some(function (l) { return l[0] === nav; }) ? nav : "en"; }

  function fill(s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : s; }
  var I18N = {
    LANGS: LANGS, dicts: {},
    get lang() { return lang; },
    get rtl() { return lang === "ar"; },
    set: function (l) {
      lang = l; try { var p = JSON.parse(localStorage.getItem("celebrate.prefs") || "{}") || {}; p.lang = l; localStorage.setItem("celebrate.prefs", JSON.stringify(p)); if (window.Store) Store.prefs.lang = l; } catch (e) {}
      document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    },
    t: function (s, v) { var d = I18N.dicts[lang]; return fill(d && d[s] != null ? d[s] : s, v); },
    /* translate the English texts left in the DOM */
    apply: function (root) {
      var d = I18N.dicts[lang]; if (!d || !root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p.closest && p.closest("[data-noi18n]") ? 2 : 1; } }), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (n) { var s = n.nodeValue, k = s.trim(); if (k && d[k] != null) n.nodeValue = s.replace(k, d[k]); });
      root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function (el) {
        ["placeholder", "title", "aria-label"].forEach(function (a) { var v = el.getAttribute(a); if (v && d[v] != null) el.setAttribute(a, d[v]); });
      });
      root.querySelectorAll("option").forEach(function (o) { var k = o.textContent.trim(); if (d[k] != null) o.textContent = d[k]; });
    }
  };
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  window.I18N = I18N; window.t = I18N.t;
})();
