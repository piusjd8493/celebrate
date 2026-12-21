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

  /* the known English text inside s, also when an emoji, a dot or a colon sits around it ("💒 Wedding", "· Report", "Paid:") */
  var EDGE = /^([^A-Za-z]*?)([A-Za-z][\s\S]*?)([\s:·.…,!?)]*)$/;
  function tr(d, s) {
    var k = s.trim(); if (!k) return s;
    if (d[k] != null) return s.replace(k, d[k]);
    var m = EDGE.exec(k); if (m && d[m[2]] != null && (m[1] || m[3])) return s.replace(k, m[1] + d[m[2]] + m[3]);
    m = /^(.+?)(\s\([^()]{1,10}\))$/.exec(k); // "Budget (TSh)", "Tasks (3)"
    if (m) { var r = tr(d, m[1]); if (r !== m[1]) return s.replace(k, r + m[2]); }
    return s;
  }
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
    /* the same text in a given language (messages that go out in the event's message language) */
    tl: function (l, s, v) { var d = I18N.dicts[l]; return fill(d && d[s] != null ? d[s] : s, v); },
    /* switch the language for this page only, without saving it (the guest RSVP page) */
    use: function (l) { if (!LANGS.some(function (x) { return x[0] === l; })) return; lang = l; document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr"; },
    locale: function (l) { l = l || lang; return l === "en" ? "en-GB" : l === "ar" ? "ar-u-nu-latn" : l === "sw" ? "sw-TZ" : l; },
    /* "12 March 2027, 14:05" in the chosen language */
    stamp: function (ms) { return new Date(ms).toLocaleString(I18N.locale(), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); },
    country: function (code) { try { return new Intl.DisplayNames([I18N.locale()], { type: "region" }).of(code) || code; } catch (e) { return code; } },
    /* translate the English texts left in the DOM */
    apply: function (root) {
      var d = I18N.dicts[lang]; if (!d || !root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p.closest && p.closest("[data-noi18n]") ? 2 : 1; } }), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (n) { var s = n.nodeValue, r = tr(d, s); if (r !== s) n.nodeValue = r; });
      root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function (el) {
        ["placeholder", "title", "aria-label"].forEach(function (a) { var v = el.getAttribute(a), r = v && tr(d, v); if (v && r !== v) el.setAttribute(a, r); });
      });
      root.querySelectorAll("option").forEach(function (o) { if (o.closest("[data-noi18n]")) return; var v = o.textContent, r = tr(d, v); if (r !== v) o.textContent = r; });
    }
  };
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  window.I18N = I18N; window.t = I18N.t;
})();
