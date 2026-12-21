/* Celebrate – show / hide password. Every password box in the app (and the Admin app) gets an eye button
 * that switches between hidden dots and readable text. Works for boxes drawn later too. */
(function () {
  var EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/></svg>';
  function T(s) { return window.I18N ? I18N.t(s) : s; }
  var css = document.createElement("style");
  css.textContent = ".pw-wrap{position:relative;display:block}.pw-wrap>input{padding-inline-end:46px!important;width:100%}" +
    ".pw-eye{position:absolute;inset-inline-end:4px;top:50%;transform:translateY(-50%);width:40px;height:40px;display:flex;align-items:center;justify-content:center;" +
    "border:0;background:transparent;color:var(--ink-2,#5b5b5b);cursor:pointer;border-radius:10px;padding:0}.pw-eye:hover,.pw-eye:focus-visible{color:var(--ink,#222);background:rgba(127,127,127,.12)}";
  document.head.appendChild(css);
  function setBtn(b, shown) {
    b.innerHTML = shown ? EYE_OFF : EYE;
    var l = T(shown ? "Hide password" : "Show password");
    b.setAttribute("aria-label", l); b.title = l; b.setAttribute("aria-pressed", shown ? "true" : "false");
  }
  function wrap(inp) {
    if (inp.dataset.pwEye) return;
    inp.dataset.pwEye = "1";
    var w = document.createElement("span"); w.className = "pw-wrap";
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    var b = document.createElement("button"); b.type = "button"; b.className = "pw-eye"; setBtn(b, false);
    b.addEventListener("click", function (e) {
      e.preventDefault();
      var show = inp.type === "password";
      var s = inp.selectionStart, en = inp.selectionEnd;
      inp.type = show ? "text" : "password"; setBtn(b, show);
      inp.focus(); try { inp.setSelectionRange(s, en); } catch (_) {}
    });
    w.appendChild(b);
  }
  function scan(root) {
    if (!root.querySelectorAll) return;
    if (root.matches && root.matches('input[type="password"]')) wrap(root);
    root.querySelectorAll('input[type="password"]').forEach(wrap);
  }
  function start() {
    scan(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(scan); }); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
