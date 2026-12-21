/* Celebrate – Events & Memories. Phase 1: accounts, events, invitation designer, guests & RSVP, countdown, budget, reminders. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var root = document.getElementById("app");

  /* ---------- reference data ---------- */
  var TYPES = [
    { id: "engagement", name: "Engagement", sw: "Uchumba", icon: "💍", bg: "#F3E3D3" },
    { id: "wedding", name: "Wedding", sw: "Harusi", icon: "💒", bg: "#EFE6F3" },
    { id: "birthday", name: "Birthday", sw: "Siku ya kuzaliwa", icon: "🎂", bg: "#F8E1E4" },
    { id: "graduation", name: "Graduation", sw: "Mahafali", icon: "🎓", bg: "#E1E8F3" },
    { id: "babyshower", name: "Baby shower", sw: "Baby shower", icon: "🍼", bg: "#E3F1EE" },
    { id: "anniversary", name: "Anniversary", sw: "Kumbukumbu ya ndoa", icon: "💞", bg: "#F6E0E0" },
    { id: "bridalshower", name: "Bridal shower", sw: "Send-off", icon: "👰", bg: "#F5EBDD" },
    { id: "kitchenparty", name: "Kitchen party", icon: "🍳", bg: "#FBE7D6" },
    { id: "sendoff", name: "Send-off", icon: "🌺", bg: "#F9E0EA" },
    { id: "dowry", name: "Dowry / Traditional ceremony", icon: "🥁", bg: "#F2E6D0" },
    { id: "reunion", name: "Family reunion", icon: "👨‍👩‍👧‍👦", bg: "#E4EFE0" },
    { id: "corporate", name: "Corporate event", icon: "💼", bg: "#E3E8EF" },
    { id: "religious", name: "Religious celebration", icon: "🙏", bg: "#EFE9F7" },
    { id: "fundraising", name: "Fundraising / Harambee", icon: "🤝", bg: "#E0F0EC" },
    { id: "funeral", name: "Funeral / Memorial", icon: "🕊️", bg: "#E9E9EE" },
    { id: "other", name: "Other celebration", sw: "Sherehe nyingine", icon: "🎉", bg: "#EEEBDD" }
  ];
  var THEMES = ["Traditional", "Modern", "Luxury", "Simple", "Garden / Outdoor", "Cultural"];
  var CATS = [["family", "Family"], ["friends", "Friends"], ["colleagues", "Colleagues"], ["church", "Church / Community"], ["other", "Other"]];
  var EXP_CATS = [["venue", "Venue", "Hall or garden"], ["catering", "Catering", "Food and drinks"], ["decoration", "Decoration", "Flowers and stage"],
    ["photo", "Photography", "Photographer and videographer"], ["clothing", "Clothing", "Dresses and suits"], ["entertainment", "Entertainment", "DJ, MC and music"],
    ["transport", "Transport", "Vehicles"], ["misc", "Miscellaneous", "Other expenses"]];
  var RSVP = { pending: ["Waiting", ""], yes: ["Attending", "ok"], maybe: ["Maybe", "warn"], no: ["Not attending", "bad"] };
  var DELIVERY = { not_sent: "Not sent", sent: "Sent", delivered: "Delivered" };
  var PROVIDER_CATS = ["Decorator", "Photographer", "Videographer", "Caterer", "Wedding planner", "Makeup artist", "DJ / MC", "Cake designer", "Venue", "Rental equipment", "Other"];
  function typeOf(id) { return TYPES.find(function (t) { return t.id === id; }) || TYPES[TYPES.length - 1]; }

  /* ---------- icons ---------- */
  var I = {
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    heart: '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2c2.6-.3 4.6 1.2 5.5 4.3"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
    sms: '<path d="M4 5h16v11H9l-5 4z"/>',
    star: '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    print: '<path d="M7 9V3h10v6M7 18H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>',
    store: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
    out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6M12 17h.01"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8C10 4 7 4 7 6s3 2 5 2c2 0 5 0 5-2s-3-2-5 2"/>'
  };
  function ic(n, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + ">" + (I[n] || "") + "</svg>"; }

  /* ---------- formatting ---------- */
  function cur() { var d = Store.data; return (d && d.settings.currency) || "TSh"; }
  function money(n) { n = Math.round(+n || 0); return cur() + " " + n.toLocaleString("en-US"); }
  function num(v) { var n = parseFloat(String(v || "").replace(/[^\d.]/g, "")); return isNaN(n) ? 0 : n; }
  function daysLeft(ev) { var t = Store.eventTime(ev), now = new Date(); var a = new Date(now.getFullYear(), now.getMonth(), now.getDate()), b = new Date(t); b = new Date(b.getFullYear(), b.getMonth(), b.getDate()); return Math.round((b - a) / 864e5); }
  function loc() { var l = I18N.lang; return l === "en" ? "en-GB" : l === "ar" ? "ar-u-nu-latn" : l; }
  function niceDate(d) { if (!d) return I18N.t("No date yet"); return new Date(d + "T12:00").toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short", year: "numeric" }); }
  function niceTime(t) { return t ? Invite.fmtTime(t, I18N.lang) : ""; }
  function initials(n) { return String(n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase(); }
  function greet() { var h = new Date().getHours(); return I18N.t(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  /* ---------- toast & sheets ---------- */
  var toastTimer;
  function toast(msg) { var t = $(".toast"); if (t) t.remove(); t = document.createElement("div"); t.className = "toast"; t.textContent = window.t ? window.t(msg) : msg; document.body.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 2600); }
  function sheet(html, onMount) {
    closeSheet();
    var o = document.createElement("div"); o.className = "overlay"; o.innerHTML = '<div class="sheet" role="dialog">' + html + "</div>";
    o.addEventListener("click", function (e) { if (e.target === o || e.target.closest("[data-close]")) closeSheet(); });
    document.body.appendChild(o); I18N.apply(o); if (onMount) onMount(o.firstChild);
    var f = o.querySelector("input:not([type=hidden]):not([type=file]),textarea"); if (f && window.innerWidth > 700) f.focus();
    return o.firstChild;
  }
  function closeSheet() { $$(".overlay").forEach(function (o) { o.remove(); }); }
  function confirmSheet(title, text, okLabel, cb, danger) {
    sheet("<h2>" + esc(title) + '</h2><p class="muted">' + esc(text) + '</p><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn ' + (danger ? "danger" : "gold") + '" id="okBtn">' + esc(okLabel) + "</button></div>",
      function (s) { $("#okBtn", s).onclick = function () { closeSheet(); cb(); }; });
  }
  function formData(form) { var o = {}; $$("[name]", form).forEach(function (el) { if (el.type === "radio") { if (el.checked) o[el.name] = el.value; return; } o[el.name] = el.type === "checkbox" ? el.checked : el.value; }); return o; }

  /* ---------- files ---------- */
  function readImage(file, max) {
    max = max || 1000;
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error("Please choose a photo."));
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .82));
        };
        img.onerror = function () { rej(new Error("This photo could not be opened.")); };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  function pickFile(accept, cb) { var i = document.createElement("input"); i.type = "file"; i.accept = accept; i.onchange = function () { if (i.files[0]) cb(i.files[0]); }; i.click(); }
  function blobToB64(blob) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(",")[1]); }; r.readAsDataURL(blob); }); }
  var Cap = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor.Plugins : null;

  async function saveFile(blob, name, shareText) {
    if (Cap && Cap.Filesystem && Cap.Share) { // Android app: save, then open the share menu (WhatsApp, Gallery, Files…)
      try {
        var w = await Cap.Filesystem.writeFile({ path: name, data: await blobToB64(blob), directory: "CACHE" });
        await Cap.Share.share({ title: name, text: shareText || "", files: [w.uri], dialogTitle: "Save or share" });
        return;
      } catch (e) { if (/cancel/i.test(String(e && e.message))) return; }
    }
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    toast(I18N.t("Saved: {f}", { f: name }));
  }
  async function shareFile(blob, name, text) {
    if (Cap && Cap.Share) return saveFile(blob, name, text);
    var file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: text || "" }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    await saveFile(blob, name);
    toast("Saved. Attach the picture in WhatsApp or SMS.");
  }

  /* ---------- links for WhatsApp / SMS / RSVP ---------- */
  function phoneDigits(p) {
    var d = String(p || "").replace(/[^\d+]/g, ""); if (!d) return "";
    if (d[0] === "+") return d.slice(1);
    var cc = (Store.data && Store.data.settings.country) || "255";
    if (d[0] === "0") return cc + d.slice(1);
    if (d.length <= 9) return cc + d;
    return d;
  }
  function openUrl(url) {
    if (/^https?:/.test(url)) { var w = window.open(url, "_blank"); if (!w) location.href = url; }
    else location.href = url;
  }
  function waLink(phone, text) { var d = phoneDigits(phone); return "https://wa.me/" + d + "?text=" + encodeURIComponent(text); }
  function smsLink(phone, text) { return "sms:" + (phone ? String(phone).replace(/[^\d+]/g, "") : "") + "?body=" + encodeURIComponent(text); }
  function b64url(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64url(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return decodeURIComponent(escape(atob(s))); }
  function siteBase() {
    // RSVP links always point at the public website (set in config.js), whichever app made them
    return window.CELEBRATE_SITE || "https://piusjd8493.github.io/celebrate/";
  }
  function rsvpUrl(ev, guest) {
    var u = Store.user, inv = ev.invite || {};
    var p = { n: ev.name, t: ev.type, lg: Invite.langOf(inv), x: inv.names || ev.host, d: ev.date, tm: ev.time, l: ev.location, p: u.phone || "", h: u.name, e: Store.online ? ev.id : "" };
    if (guest) { p.g = guest.name; p.i = guest.id.slice(-6); p.c = 1 + (+guest.plusOnes || 0); }
    return siteBase() + "#rsvp/" + b64url(JSON.stringify(p));
  }
  function inviteText(ev, guest) {
    var inv = Invite.resolve(ev, ev.invite || {}), L = inv.lang;
    var hi = guest ? I18N.tl(L, "Dear {n},", { n: guest.name.split(" ")[0] }) + "\n\n" : "";
    var lines = [hi + inv.title + " *" + (inv.names || ev.host || ev.name) + "*",
      "", "📅 " + Invite.fmtDate(ev.date, L) + (ev.time ? "\n⏰ " + Invite.fmtTime(ev.time, L) : ""), ev.location ? "📍 " + ev.location : ""];
    if (inv.message) lines.push("", inv.message);
    lines.push("", I18N.tl(L, "Please confirm if you can come: {u}", { u: rsvpUrl(ev, guest) }));
    return lines.filter(function (l, i, a) { return !(l === "" && a[i - 1] === ""); }).join("\n");
  }

  /* ---------- routing ---------- */
  var route = { name: "home", args: [] };
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function parse() {
    var h = location.hash.replace(/^#\/?/, "");
    if (h.indexOf("rsvp/") === 0) return { name: "rsvp", args: [h.slice(5)] };
    var p = h.split("/").filter(Boolean);
    return { name: p[0] || "home", args: p.slice(1) };
  }
  window.addEventListener("hashchange", function () { closeSheet(); render(); window.scrollTo(0, 0); });

  /* ---------- shell ---------- */
  function navItems() {
    var u = Store.user, items = [["home", "Home", "home"], ["events", "My Events", "cal"], ["invites", "Invitations", "mail"], ["guests", "Guests", "users"], ["budget", "Budget", "wallet"], ["memories", "Memories", "heart"]];
    if (u && u.role === "provider") items.push(["business", "My Business", "store"]);
    items.push(["profile", "Profile", "user"], ["help", "Help", "help"]);
    return items;
  }
  function shell(title, body, opts) {
    opts = opts || {};
    var r = route.name, n = reminders().length;
    var side = '<aside class="side"><a class="brand" href="#/home"><img src="logo.svg" alt=""><div>Celebrate<small>Events &amp; Memories</small></div></a>' +
      '<a class="btn gold block" href="#/new" style="margin-bottom:14px">' + ic("plus") + "Create event</a>" +
      navItems().map(function (x) { return '<a class="nav' + (r === x[0] || (x[0] === "events" && (r === "event" || r === "edit")) ? " on" : "") + '" href="#/' + x[0] + '">' + ic(x[2]) + x[1] + "</a>"; }).join("") +
      '<div class="grow"></div><a class="nav' + (r === "plans" ? " on" : "") + '" href="#/plans">' + ic("star") + esc(t("{p} plan", { p: t(Store.plan().name) })) + "</a></aside>";
    var top = '<header class="top">' + (opts.back ? '<a class="icon-btn" href="' + opts.back + '" aria-label="Back">' + ic("back") + "</a>" : '<a class="menu-only" href="#/home"><img src="logo.svg" alt="" style="width:32px;height:32px;display:block"></a>') +
      '<div class="title">' + esc(title) + "</div>" + (opts.actions || "") +
      '<a class="icon-btn" href="#/notifications" aria-label="Reminders">' + ic("bell") + (n ? '<span class="dot">' + n + "</span>" : "") + "</a></header>";
    var bn = [["home", "Home", "home"], ["events", "Events", "cal"], ["new", "Create", "plus"], ["memories", "Memories", "heart"], ["profile", "Profile", "user"]];
    var bottom = '<nav class="bottom">' + bn.map(function (x) {
      var on = r === x[0] || (x[0] === "events" && /^(event|edit|invites|guests|budget)$/.test(r));
      return x[0] === "new" ? '<a class="create" href="#/new"><span class="plus">' + ic("plus") + "</span>" + x[1] + "</a>" : '<a class="' + (on ? "on" : "") + '" href="#/' + x[0] + '">' + ic(x[2]) + x[1] + "</a>";
    }).join("") + "</nav>";
    return '<div class="shell">' + side + '<main class="main">' + top + '<div class="page">' + body + "</div></main>" + bottom + "</div>";
  }

  /* ---------- render ---------- */
  function render() {
    route = parse();
    if (route.name === "rsvp") return renderRsvp(route.args[0]);
    if (Store.prefs.lang && I18N.lang !== Store.prefs.lang) I18N.use(Store.prefs.lang); // back from a guest page shown in the invitation's language
    if (route.name === "join" && route.args[0]) { try { sessionStorage.setItem("celebrate.join", route.args[0]); } catch (e) {} }
    if (!Store.user) return renderAuth();
    var pj = null; try { pj = sessionStorage.getItem("celebrate.join"); } catch (e) {}
    if (pj && C.joinFlow) { try { sessionStorage.removeItem("celebrate.join"); } catch (e) {} return C.joinFlow(pj); }
    var fn = Object.assign({ home: renderHome, events: renderEvents, new: renderEventForm, edit: renderEventForm, event: renderEvent, invites: renderPicker, guests: renderPicker, budget: renderPicker,
      memories: renderMemories, profile: renderProfile, notifications: renderNotifications, business: renderBusiness }, C.routes)[route.name] || renderHome;
    fn();
    tick(); notifyNew();
  }
  function mount(html) { root.innerHTML = html; I18N.apply(root); }

  /* =====================================================================
     AUTH
     ===================================================================== */
  var authMode = "login";
  /* calling codes; the country names come from the browser in the app language */
  var CCS = [["255", "TZ"], ["254", "KE"], ["256", "UG"], ["250", "RW"], ["257", "BI"], ["243", "CD"], ["260", "ZM"], ["265", "MW"], ["258", "MZ"],
    ["27", "ZA"], ["234", "NG"], ["233", "GH"], ["251", "ET"], ["20", "EG"], ["212", "MA"], ["971", "AE"], ["966", "SA"], ["91", "IN"],
    ["44", "GB"], ["1", "US/CA"], ["33", "FR"], ["49", "DE"], ["34", "ES"], ["351", "PT"], ["55", "BR"], ["52", "MX"], ["61", "AU"]];
  function ccName(c) { return c[1].split("/").map(I18N.country).join(" / "); }
  var CUR_BY_CC = { "255": "TSh", "254": "KSh", "256": "USh", "250": "RWF", "27": "R", "234": "₦", "233": "GH₵", "44": "£", "1": "$", "33": "€", "49": "€", "34": "€", "351": "€", "971": "AED", "966": "SAR", "91": "₹", "55": "R$", "52": "MX$", "61": "A$", "243": "FC", "260": "ZK", "265": "MK", "258": "MT", "257": "FBu", "251": "Br", "20": "E£", "212": "MAD" };
  function guessCc() { var p = Store.prefs.cc; if (p) return p; var l = (navigator.language || "").toUpperCase(); var m = { "TZ": "255", "KE": "254", "UG": "256", "RW": "250", "ZA": "27", "NG": "234", "GB": "44", "FR": "33", "ES": "34", "PT": "351", "BR": "55", "IN": "91" }; var c = l.split("-")[1]; return m[c] || "255"; }
  function ccSelect(name, val) { return '<select class="input" name="' + name + '" aria-label="Country code" style="flex:0 0 118px;width:118px">' + CCS.map(function (c) { return '<option value="' + c[0] + '"' + (val === c[0] ? " selected" : "") + ">+" + c[0] + " " + esc(ccName(c)) + "</option>"; }).join("") + "</select>"; }
  function langSelect(id) { return '<select class="input" id="' + id + '" aria-label="Language" data-noi18n style="width:auto;padding:6px 10px;font-size:14px">' + I18N.LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (I18N.lang === l[0] ? " selected" : "") + ">" + l[1] + "</option>"; }).join("") + "</select>"; }
  function renderAuth() {
    var reg = authMode === "register", forgot = authMode === "forgot", cc = guessCc();
    var loginRow = '<div class="field"><span>' + esc(t(forgot ? "Phone number or email" : "Phone, email or username")) + '</span><div class="row" style="gap:8px">' + ccSelect("cc", cc) + '<input class="input" name="login" autocomplete="username" placeholder="' + esc(t(forgot ? "0712 345 678 or name@email.com" : "0712 345 678, name@email.com or username")) + '" required style="flex:1;min-width:0"></div></div>';
    var form = forgot ?
      '<h2 style="margin-bottom:6px">Reset password</h2><p class="muted small" style="margin-top:0">Type the email on your account and we will send you a link to choose a new password.</p>' + loginRow +
      '<div class="error" id="err"></div><div class="small" id="okMsg" style="color:var(--ok);margin-bottom:8px"></div><button class="btn gold block">Send reset link</button><p class="small" style="text-align:center"><a href="#" data-mode="login">Back to log in</a></p>'
      :
      '<div class="seg"><button type="button" data-mode="login" class="' + (!reg ? "on" : "") + '">Log in</button><button type="button" data-mode="register" class="' + (reg ? "on" : "") + '">Create account</button></div>' +
      (reg ? '<div class="role"><label><input type="radio" name="role" value="customer" checked><b>🎉 I\'m planning</b>a celebration</label><label><input type="radio" name="role" value="provider"><b>💼 I offer services</b>decor, photos, food…</label></div>' +
        '<label class="field"><span>Full name</span><input class="input" name="name" autocomplete="name" required></label>' : "") + loginRow +
      '<label class="field"><span>Password</span><input class="input" type="password" name="password" autocomplete="' + (reg ? "new-password" : "current-password") + '" required></label>' +
      '<div class="error" id="err"></div><button class="btn gold block">' + (reg ? "Create my account" : "Log in") + "</button>" +
      (!reg ? '<p class="small" style="text-align:center"><a href="#" data-mode="forgot">Forgot password?</a></p>' : '<p class="tiny muted" style="text-align:center">Start free. Upgrade any time for more designs and guests.</p>') +
      (Store.online ? "" : '<p class="tiny muted" style="text-align:center">Preview mode: accounts and events stay on this device.</p>');
    mount('<div class="auth"><div class="art"><a class="brand"><img src="logo.svg" alt="" style="width:54px;height:54px"><div>Celebrate<small>Events &amp; Memories</small></div></a>' +
      "<h1>" + esc(I18N.t("Plan every celebration in one beautiful place")) + "</h1>" +
      '<p class="muted" style="font-size:17px;max-width:460px">Engagements, weddings, birthdays, graduations, baby showers and anniversaries: from the first plan to the last thank-you.</p>' +
      "<ul><li>Collect contributions with pledges, receipts and reminders</li><li>Your committee works together: chair, secretary, treasurer and members</li><li>Budget, tasks and a readiness score that show where you stand</li><li>Invitations with QR code and RSVP, sent by WhatsApp and SMS</li></ul>" +
      '<p class="small muted" style="margin-top:26px">Works on your phone, your computer and the web.</p></div>' +
      '<div class="form-side"><div style="display:flex;justify-content:flex-end;margin-bottom:8px;width:100%;max-width:400px">' + langSelect("authLang") + '</div><form class="auth-box" id="authForm" novalidate><div class="mob-hero"><img src="logo.svg" alt=""><h1>Celebrate</h1><p>Events &amp; Memories</p></div>' + form + "</form></div></div>");
    $("#authLang").onchange = function () { I18N.set(this.value); renderAuth(); };
    $$("[data-mode]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); authMode = b.dataset.mode; renderAuth(); }; });
    $("#authForm").onsubmit = async function (e) {
      e.preventDefault(); var f = formData(this), err = $("#err"), btn = this.querySelector("button.gold"); err.textContent = "";
      Store.prefs.cc = f.cc; Store.savePrefs();
      btn.disabled = true;
      try {
        if (forgot) {
          try { await Store.resetPassword(f.login, f.cc); $("#okMsg").textContent = t("Done. Check your email for the reset link."); }
          catch (x) { if (x.message !== "PHONE") throw x; err.textContent = t("Accounts made with a phone number or username can't get a reset email. Ask the Celebrate team on WhatsApp, or ask a committee member to add you to the event again with a new account."); }
        } else if (reg) { f.currency = CUR_BY_CC[f.cc] || "$"; await Store.register(f); toast(t("Welcome to Celebrate, {n}!", { n: Store.user.name.split(" ")[0] })); go("#/home"); }
        else { await Store.login(f.login, f.password, f.cc); go("#/home"); }
      } catch (x) { err.textContent = t(x.message); }
      btn.disabled = false;
    };
  }

  /* =====================================================================
     HOME / DASHBOARD
     ===================================================================== */
  function eventStats(ev) {
    var g = Store.list("guests", ev.id), x = Store.list("expenses", ev.id), t = Store.list("tasks", ev.id);
    var people = function (arr) { return arr.reduce(function (s, a) { return s + 1 + (+a.plusOnes || 0); }, 0); };
    x = x.filter(function (a) { return a.status !== "rejected" && !a.deleted; });
    var cs = Store.list("contributors", ev.id), pays = Store.list("payments", ev.id).filter(function (p) { return p.status !== "voided" && p.status !== "pending"; });
    var collected = pays.reduce(function (s, p) { return s + num(p.amount); }, 0), pledged = cs.reduce(function (s, c) { return s + num(c.pledged); }, 0);
    var paidBy = {}; pays.forEach(function (p) { if (p.contributorId) paidBy[p.contributorId] = (paidBy[p.contributorId] || 0) + num(p.amount); });
    var unpaid = cs.reduce(function (s, c) { return s + Math.max(0, num(c.pledged) - (paidBy[c.id] || 0)); }, 0);
    var yes = g.filter(function (a) { return a.rsvp === "yes"; });
    var est = x.reduce(function (s, a) { return s + num(a.estimated); }, 0), act = x.reduce(function (s, a) { return s + num(a.actual || a.estimated); }, 0), paid = x.reduce(function (s, a) { return s + num(a.paid); }, 0);
    var done = t.filter(function (a) { return a.status === "done" || a.done; }).length;
    return { guests: g.length, people: people(g), yesPeople: yes.reduce(function (s, a) { return s + (+a.coming || 1 + (+a.plusOnes || 0)); }, 0), yes: yes.length,
      no: g.filter(function (a) { return a.rsvp === "no"; }).length, pending: g.filter(function (a) { return !a.rsvp || a.rsvp === "pending"; }).length,
      notSent: g.filter(function (a) { return !a.delivery || a.delivery === "not_sent"; }).length,
      est: est, act: act, paid: paid, outstanding: Math.max(0, act - paid), budget: num(ev.budget), tasks: t.length, done: done, progress: t.length ? Math.round(done * 100 / t.length) : 0,
      contributors: cs.length, pledged: pledged, collected: collected, unpaidPledges: unpaid, paidBy: paidBy, collectPct: pledged ? Math.min(100, Math.round(collected * 100 / pledged)) : 0 };
  }
  function upcoming() { return Store.events().filter(function (e) { return daysLeft(e) >= 0; }); }
  function countdownHtml(ev, light) {
    return '<div class="cd' + (light ? " light" : "") + '" data-countdown="' + Store.eventTime(ev) + '"><div><b data-u="d">0</b><span>Days</span></div><div><b data-u="h">0</b><span>Hours</span></div><div><b data-u="m">0</b><span>Min</span></div><div><b data-u="s">0</b><span>Sec</span></div></div>';
  }
  function coverStyle(ev) { var p = ev.invite && ev.invite.photo; return p ? ' style="background-image:url(' + p + ')"' : ""; }
  function evCard(ev) {
    var t = typeOf(ev.type), d = daysLeft(ev), p = ev.invite && ev.invite.photo;
    return '<a class="ev" href="#/event/' + ev.id + '"><div class="thumb" style="background-color:' + t.bg + (p ? ";background-image:url(" + p + ")" : "") + '">' + (p ? "" : t.icon) + "</div>" +
      '<div class="meta"><b>' + esc(ev.name) + '</b><div class="small muted">' + niceDate(ev.date) + (ev.time ? " · " + niceTime(ev.time) : "") + '</div><div class="tiny muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(ev.location || t.name) + "</div></div>" +
      '<div class="days">' + (d > 0 ? "<b>" + d + "</b><span>" + (d === 1 ? "day" : "days") + "</span>" : d === 0 ? "<b>🎉</b><span>Today</span>" : '<span class="badge">Done</span>') + "</div></a>";
  }

  function renderHome() {
    var u = Store.user, evs = upcoming(), next = evs[0], all = Store.events();
    var tot = all.reduce(function (s, e) { var st = eventStats(e); s.g += st.guests; s.y += st.yes; s.b += st.budget; s.a += st.act; return s; }, { g: 0, y: 0, b: 0, a: 0 });
    var html = '<div class="row between wrap" style="margin-bottom:16px"><div><div class="muted small">' + new Date().toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" }) + "</div><h1>" + greet() + ", " + esc(u.name.split(" ")[0]) + ' ✨</h1></div><a class="btn gold" href="#/new">' + ic("plus") + "Create new event</a></div>";

    (Store.announcements || []).slice(0, 2).forEach(function (a) { html += '<a class="card" href="#/help" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;margin-bottom:14px;background:#FBF5EA"><span style="font-size:26px">📢</span><div style="flex:1;min-width:0"><b>' + esc(a.title || "") + '</b><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.text || "") + "</div></div></a>"; });
    if (u.role === "provider" && !(u.business && u.business.name)) html += '<a class="card" href="#/business" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;margin-bottom:14px;background:#FBF5EA"><span style="font-size:28px">💼</span><div style="flex:1"><b>Set up your business profile</b><div class="small muted">Add your services, prices and photos so customers can find you when the marketplace opens.</div></div>' + ic("back", ' style="transform:rotate(180deg);width:20px"') + "</a>";

    if (!all.length) {
      html += '<div class="card" style="text-align:center;padding:30px 18px"><div style="font-size:44px">🥂</div><h2 style="margin:8px 0 4px">Let\'s plan your first celebration</h2><p class="muted" style="margin:0 0 16px">Choose what you are celebrating to begin.</p>' +
        '<div class="grid g4">' + TYPES.map(function (t) { return '<a class="stat" href="#/new/' + t.id + '" style="text-decoration:none;text-align:center;background:' + t.bg + '"><div style="font-size:30px">' + t.icon + '</div><span>' + t.name + "</span></a>"; }).join("") + "</div></div>";
      return mount(shell("Home", html));
    }
    html += '<div class="grid lg-g3"><div>';
    if (next) {
      var st = eventStats(next);
      html += '<a href="#/event/' + next.id + '" style="text-decoration:none;display:block"><div class="hero-ev"' + coverStyle(next) + '><div class="row between"><span class="badge gold">' + typeOf(next.type).icon + " <span>Next celebration</span></span><span class='small'>" + niceDate(next.date) + "</span></div>" +
        '<h2 style="margin-top:12px">' + esc(next.name) + '</h2><div class="small" style="opacity:.9">' + esc(next.location || "") + "</div>" + countdownHtml(next) + "</div></a>";
      html += '<div class="grid g4" style="margin-top:14px"><div class="stat gold"><b>' + evs.length + '</b><span>Upcoming events</span></div><div class="stat"><b>' + tot.g + '</b><span>Guests invited</span></div><div class="stat"><b>' + tot.y + '</b><span>Confirmed</span></div><div class="stat"><b>' + C.readiness(next).score + '%</b><span>Ready</span></div></div>';
      if (st.contributors) html += '<a class="card" href="#/event/' + next.id + '/contrib" style="display:block;text-decoration:none;color:inherit;margin-top:14px"><div class="card-head"><h3>Contributions</h3><b style="color:var(--gold-dark)">' + st.collectPct + '%</b></div><div class="bar"><i style="width:' + st.collectPct + '%"></i></div>' +
        '<div class="grid g3 small" style="gap:6px;margin-top:8px"><div><span class="muted">Pledged</span><br><b>' + money(st.pledged) + '</b></div><div><span class="muted">Collected</span><br><b style="color:var(--ok)">' + money(st.collected) + '</b></div><div><span class="muted">Balance</span><br><b style="color:var(--warn)">' + money(st.unpaidPledges) + "</b></div></div></a>";
      else if (C.can(next, "money")) html += '<a class="card" href="#/event/' + next.id + '/contrib" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;margin-top:14px;background:#FBF5EA"><span style="font-size:28px">🤝</span><div style="flex:1"><b>Collect contributions</b><div class="small muted">Add the people who promised to contribute. Celebrate tracks pledges, payments and reminders.</div></div></a>';
      var tasks = Store.list("tasks", next.id).filter(function (t) { return t.status !== "done" && !t.done; }).slice(0, 3);
      html += '<div class="grid md-g2" style="margin-top:14px"><div class="card"><div class="card-head"><h3>Planning progress</h3><b style="color:var(--gold-dark)">' + st.progress + '%</b></div><div class="bar"><i style="width:' + st.progress + '%"></i></div><p class="small muted">' + esc(I18N.t("{a} of {b} tasks done for {e}", { a: st.done, b: st.tasks, e: next.name })) + "</p>" +
        tasks.map(function (t) { return '<div class="list-item" style="padding:8px 0"><span class="check" data-task="' + t.id + '"></span><div class="grow small">' + esc(t.title) + "</div></div>"; }).join("") +
        '<a class="btn sm" href="#/event/' + next.id + '/tasks" style="margin-top:8px">See progress</a></div>' +
        '<div class="card"><div class="card-head"><h3>Budget overview</h3><a class="small" href="#/event/' + next.id + '/budget">Open</a></div>' + budgetMini(st) + "</div></div>";
    } else html += '<div class="card empty"><div class="art">📅</div>No upcoming celebrations. <a href="#/new">Create one</a>.</div>';

    html += '<div class="card" style="margin-top:14px"><div class="card-head"><h3>Upcoming celebrations</h3><a class="small" href="#/events">All events</a></div>' + (evs.length ? evs.slice(0, 4).map(evCard).join("") : '<p class="muted small">Nothing coming up.</p>') + "</div>";
    html += "</div><div>";
    var rem = reminders();
    html += '<div class="card"><div class="card-head"><h3>Reminders</h3><a class="small" href="#/notifications">All</a></div>' + (rem.length ? rem.slice(0, 4).map(remItem).join("") : '<p class="small muted">You\'re all caught up. 🎉</p>') + "</div>";
    var withInv = all.filter(function (e) { return e.invite; }).sort(function (a, b) { return (b.invite.updated || 0) - (a.invite.updated || 0); }).slice(0, 4);
    html += '<div class="card"><div class="card-head"><h3>Recent invitations</h3><a class="small" href="#/invites">All</a></div>' + (withInv.length ? '<div class="grid g2">' + withInv.map(function (e) { return '<a href="#/event/' + e.id + '/invite" style="text-decoration:none;color:inherit"><canvas class="mini-inv" data-ev="' + e.id + '" style="width:100%;border-radius:10px;box-shadow:var(--shadow)"></canvas><div class="tiny muted" style="margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(e.name) + "</div></a>"; }).join("") + "</div>" : '<p class="small muted">No invitations yet.</p>' + (next ? '<a class="btn sm" href="#/event/' + next.id + '/invite">Design one</a>' : "")) + "</div>";
    html += "</div></div>";
    mount(shell("Home", html));
    bindTaskChecks(); drawMinis();
  }
  function budgetMini(st) {
    var used = st.budget ? Math.min(100, Math.round(st.act * 100 / st.budget)) : 0;
    return '<div class="row between small"><span class="muted">Budget</span><b>' + money(st.budget) + '</b></div><div class="bar' + (st.act > st.budget && st.budget ? " over" : "") + '" style="margin:8px 0"><i style="width:' + used + '%"></i></div>' +
      '<div class="grid g2 small" style="gap:6px"><div><span class="muted">Spent / planned</span><br><b>' + money(st.act) + '</b></div><div><span class="muted">Paid</span><br><b>' + money(st.paid) + '</b></div><div><span class="muted">Still to pay</span><br><b style="color:var(--warn)">' + money(st.outstanding) + '</b></div><div><span class="muted">Remaining</span><br><b style="color:' + (st.budget - st.act < 0 ? "var(--bad)" : "var(--ok)") + '">' + money(st.budget - st.act) + "</b></div></div>";
  }
  function drawMinis() {
    $$("canvas.mini-inv").forEach(function (c) {
      var ev = Store.event(c.dataset.ev); if (!ev) return;
      Invite.render(c, ev, Object.assign(Invite.defaults(ev), ev.invite), { scale: .35, rsvpUrl: null });
    });
  }
  function bindTaskChecks(after) {
    $$("[data-task]").forEach(function (el) {
      el.onclick = function () {
        var t = Store.list("tasks").find(function (x) { return x.id === el.dataset.task; }); if (!t) return;
        if (C.toggleTask) C.toggleTask(t); (after || render)();
      };
    });
  }

  /* =====================================================================
     EVENTS LIST
     ===================================================================== */
  var evFilter = "upcoming";
  function renderEvents() {
    var all = Store.events(), list = all.filter(function (e) { var d = daysLeft(e); return evFilter === "all" || (evFilter === "upcoming" ? d >= 0 : d < 0); });
    if (evFilter === "past") list.reverse();
    var html = '<div class="row between wrap" style="margin-bottom:14px"><h1>My Events</h1><a class="btn gold" href="#/new">' + ic("plus") + "New event</a></div>" +
      '<div class="chips" style="margin-bottom:14px">' + [["upcoming", "Upcoming"], ["past", "Past"], ["all", "All"]].map(function (f) { return '<button class="chip' + (evFilter === f[0] ? " on" : "") + '" data-f="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? '<div class="grid md-g2" style="gap:10px">' + list.map(function (e) { return "<div>" + evCard(e) + "</div>"; }).join("") + "</div>" : '<div class="card empty"><div class="art">🎈</div>' + (all.length ? "No events here." : "You have no events yet.") + '<div style="margin-top:12px"><a class="btn gold" href="#/new">Create an event</a></div></div>');
    mount(shell("My Events", html));
    $$("[data-f]").forEach(function (b) { b.onclick = function () { evFilter = b.dataset.f; renderEvents(); }; });
  }

  /* =====================================================================
     EVENT FORM (create / edit)
     ===================================================================== */
  function renderEventForm() {
    var editing = route.name === "edit", ev = editing ? Store.event(route.args[0]) : null;
    if (editing && !ev) return go("#/events");
    if (editing && !C.can(ev, "settings")) return go("#/event/" + ev.id);
    if (!editing) {
      var active = upcoming().filter(function (e) { return Store.role(e) === "owner"; }).length, lim = Store.plan().events;
      if (active >= lim) {
        return mount(shell("Create event", '<div class="card empty"><div class="art">🔒</div><h2>Your ' + Store.plan().name + " plan allows " + plural(lim, "active event") + '</h2><p class="muted">Upgrade to plan more celebrations at the same time, or delete a finished event.</p><a class="btn gold" href="#/plans">See plans</a></div>', { back: "#/events" }));
      }
    }
    ev = ev || { type: route.args[0] || "engagement", theme: "Modern", host: Store.user.name };
    var html = '<form id="evForm" class="card" style="max-width:760px;margin:0 auto" novalidate>' +
      '<h2 style="margin-bottom:14px">' + (editing ? "Edit event" : "Create a new event") + "</h2>" +
      '<div class="field"><span>What are you celebrating?</span><div class="chips" id="typeChips">' + TYPES.map(function (t) { return '<button type="button" class="chip' + (ev.type === t.id ? " on" : "") + '" data-type="' + t.id + '">' + t.icon + " " + t.name + "</button>"; }).join("") + '</div><input type="hidden" name="type" value="' + esc(ev.type) + '"></div>' +
      '<div class="grid md-g2" style="gap:0 14px">' +
      field("Event name", "name", ev.name, 'placeholder="e.g. Asha & John\'s Engagement" required') +
      field("Host name", "host", ev.host, 'placeholder="Person organising the event"') +
      field("Event date", "date", ev.date, 'type="date" required') +
      field("Starting time", "time", ev.time, 'type="time"') +
      "</div>" + field("Location / venue", "location", ev.location, 'placeholder="Hall, garden, church or address"') +
      '<div class="grid md-g2" style="gap:0 14px"><label class="field"><span>Theme</span><select class="input" name="theme">' + THEMES.map(function (t) { return "<option" + (ev.theme === t ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></label>" +
      field("Expected guests", "expected", ev.expected, 'type="number" min="0" inputmode="numeric" placeholder="e.g. 150"') + "</div>" +
      field("Budget (" + cur() + ")", "budget", ev.budget, 'type="number" min="0" inputmode="numeric" placeholder="Estimated total spending"') +
      (function () { var parents = Store.events().filter(function (e) { return e.id !== ev.id && !e.parentId && Store.role(e) === "owner"; });
        return parents.length && !(ev.id && Store.events().some(function (c) { return c.parentId === ev.id; })) ? '<label class="field"><span>Part of a bigger celebration (optional)</span><select class="input" name="parentId"><option value="">' + esc(I18N.t("No, this is the main celebration")) + "</option>" + parents.map(function (e) { return '<option value="' + e.id + '"' + (ev.parentId === e.id ? " selected" : "") + ">" + esc(e.name) + "</option>"; }).join("") + '</select><small class="muted">' + esc(I18N.t("For example the send-off, kitchen party and wedding under one main wedding. Each keeps its own budget, guests and reports.")) + "</small></label>" : ""; })() +
      '<label class="field"><span>Description</span><textarea class="input" name="description" placeholder="Dress code, programme notes, anything else">' + esc(ev.description) + "</textarea></label>" +
      '<div class="error" id="err"></div><div class="row" style="justify-content:flex-end"><a class="btn" href="' + (editing ? "#/event/" + ev.id : "#/events") + '">Cancel</a><button class="btn gold">' + (editing ? "Save changes" : "Create event") + "</button></div></form>";
    mount(shell(editing ? "Edit event" : "Create event", html, { back: editing ? "#/event/" + ev.id : "#/home" }));
    $$("#typeChips .chip").forEach(function (b) {
      b.onclick = function () {
        $$("#typeChips .chip").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); $("[name=type]").value = b.dataset.type;
        var n = $("[name=name]"); if (!n.dataset.touched) n.placeholder = I18N.t(typeOf(b.dataset.type).name) + " – " + Store.user.name.split(" ")[0];
      };
    });
    $("[name=name]").oninput = function () { this.dataset.touched = 1; };
    $("#evForm").onsubmit = function (e) {
      e.preventDefault(); var f = formData(this);
      if (!f.name.trim()) { $("#err").textContent = "Please give the event a name."; return; }
      if (!f.date) { $("#err").textContent = "Please choose the event date."; return; }
      f.name = f.name.trim(); f.budget = num(f.budget); f.expected = num(f.expected);
      if (editing) f.id = ev.id;
      var saved = Store.saveEvent(f); toast(editing ? "Event updated" : "Event created 🎉");
      scheduleLocal(); go("#/event/" + saved.id);
    };
  }
  function field(label, name, val, attrs) { return '<label class="field"><span>' + label + '</span><input class="input" name="' + name + '" value="' + esc(val == null ? "" : val) + '" ' + (attrs || "") + "></label>"; }

  /* =====================================================================
     EVENT DETAIL with tabs
     ===================================================================== */
  function renderEvent() {
    var ev = Store.event(route.args[0]); if (!ev) return go("#/events");
    var tab = route.args[1] || "overview";
    var tabs = [["overview", "Overview"], ["contrib", "Contributions"], ["budget", "Budget"], ["tasks", "Progress"], ["team", "Committee"], ["guests", "Guests & RSVP"], ["invite", "Invitation"],
      ["programme", "Programme"], ["seating", "Seating"], ["vendors", "Suppliers"], ["gifts", "Gifts"], ["day", "Event day"], ["assistant", "Assistant"], ["reports", "Reminders & reports"]];
    tabs.splice(5, 0, ["room", "Team room"]);
    var unreadN = C.chatUnread ? C.chatUnread(ev) : 0;
    var body = '<div class="tabs">' + tabs.map(function (t) { return '<a href="#/event/' + ev.id + "/" + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + (t[0] === "room" && unreadN && tab !== "room" ? '<span class="tab-n">' + unreadN + "</span>" : "") + "</a>"; }).join("") + "</div>";
    var view = Object.assign({ overview: overviewTab, invite: inviteTab, guests: guestsTab }, C.tabs)[tab] || overviewTab;
    var res = view(ev), ro = (tab === "guests" || tab === "invite") && !C.can(ev, "guests");
    mount(shell(ev.name, body + (ro ? '<div class="card small" style="background:#FBF5EA;margin-bottom:12px">' + esc(t("You can look at this page. Only the organiser, chair and secretary can change guests and the invitation.")) + "</div>" : "") + '<div id="tab">' + res.html + "</div>", { back: "#/events" }));
    var on = $(".tabs a.on"); if (on) on.parentNode.scrollLeft = on.offsetLeft - 20;
    if (res.mount) res.mount();
    if (ro) $$("#tab input, #tab select, #tab textarea, #tab button").forEach(function (x) { if (!/^(dlPng|dlPdf|shareImg)$/.test(x.id)) { x.disabled = true; x.style.pointerEvents = "none"; } });
  }

  /* ----- one main celebration with several ceremonies (send-off, kitchen party, wedding…) ----- */
  function ceremonies(ev) {
    var parent = ev.parentId && Store.event(ev.parentId), kids = Store.events().filter(function (e) { return e.parentId === ev.id; });
    if (!parent && !kids.length) return "";
    if (parent) return '<a class="card ceremony-link" href="#/event/' + parent.id + '">' + typeOf(parent.type).icon + " " + esc(I18N.t("Part of {e}", { e: parent.name })) + " →</a>";
    var all = [ev].concat(kids), sum = function (k) { return all.reduce(function (a, e) { return a + (eventStats(e)[k] || 0); }, 0); };
    return '<div class="card" style="margin-top:14px"><div class="card-head"><h3>' + esc(I18N.t("Ceremonies in this celebration")) + '</h3><a class="btn sm" href="#/new">' + ic("plus") + esc(I18N.t("Add ceremony")) + "</a></div>" +
      kids.sort(function (a, b) { return (a.date || "").localeCompare(b.date || ""); }).map(function (e) { var st = eventStats(e); return '<a class="list-item" href="#/event/' + e.id + '" style="color:inherit;text-decoration:none"><span style="font-size:22px">' + typeOf(e.type).icon + '</span><div class="grow"><b>' + esc(e.name) + '</b><div class="tiny muted">' + niceDate(e.date) + " · " + money(st.collected) + " / " + money(st.budget) + "</div></div><span>›</span></a>"; }).join("") +
      '<div class="sep"></div><div class="grid g3" style="gap:8px"><div class="stat"><b style="font-size:16px">' + money(sum("budget")) + "</b><span>" + esc(I18N.t("Total budget")) + '</span></div><div class="stat"><b style="font-size:16px">' + money(sum("collected")) + "</b><span>" + esc(I18N.t("Collected")) + '</span></div><div class="stat"><b style="font-size:16px">' + money(sum("act")) + "</b><span>" + esc(I18N.t("Spending")) + "</span></div></div></div>";
  }
  /* ----- overview ----- */
  function overviewTab(ev) {
    var t = typeOf(ev.type), st = eventStats(ev), d = daysLeft(ev);
    var html = '<div class="grid lg-g3"><div><div class="hero-ev"' + coverStyle(ev) + '><span class="badge gold">' + t.icon + " " + t.name + "</span>" +
      '<h2 style="margin-top:10px">' + esc(ev.name) + '</h2><div class="small" style="opacity:.92">' + niceDate(ev.date) + (ev.time ? " · " + niceTime(ev.time) : "") + "</div>" +
      (d >= 0 ? countdownHtml(ev) : '<p style="margin:14px 0 0">This celebration has passed. We hope it was wonderful! 💛</p>') + "</div>" +
      '<div class="grid g4" style="margin-top:14px"><div class="stat gold"><b>' + st.guests + '</b><span>Guests invited</span></div><div class="stat"><b>' + st.yesPeople + '</b><span>People confirmed</span></div><div class="stat"><b>' + st.pending + '</b><span>Waiting reply</span></div><div class="stat"><b>' + st.progress + '%</b><span>Planning done</span></div></div>' +
      '<h3 style="margin:18px 0 8px">' + esc(I18N.t("Everything for this celebration")) + "</h3>" + C.featureTiles(ev) + ceremonies(ev) +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h3>Event details</h3>' + (C.can(ev, "settings") ? '<a class="btn sm" href="#/edit/' + ev.id + '">' + ic("edit") + "Edit</a>" : '<span class="badge">' + esc(I18N.t(C.roleName ? C.roleName(Store.role(ev)) : Store.role(ev))) + "</span>") + "</div>" +
      detail("Host", ev.host) + detail("Date", niceDate(ev.date)) + detail("Starting time", niceTime(ev.time)) + detail("Location", ev.location) + detail("Theme", ev.theme) +
      detail("Expected guests", ev.expected ? ev.expected : "") + detail("Budget", ev.budget ? money(ev.budget) : "") + detail("Description", ev.description) + "</div></div>" +
      '<div><div class="card"><h3>Quick actions</h3><div class="stack">' +
      '<a class="btn gold block" href="#/event/' + ev.id + '/invite">' + ic("mail") + (ev.invite ? "Edit invitation" : "Design invitation") + "</a>" +
      '<a class="btn block" href="#/event/' + ev.id + '/guests">' + ic("users") + "Manage guests</a>" +
      '<button class="btn block" id="shareEv">' + ic("wa") + "Share on WhatsApp</button>" +
      (C.can(ev, "delete") ? '<button class="btn block danger" id="delEv">' + ic("trash") + "Delete event</button>" : '<button class="btn block" id="leaveEv">' + ic("out") + "Leave this event</button>") + "</div></div>" +
      '<div class="card"><h3>Budget</h3>' + budgetMini(st) + "</div></div></div>";
    return { html: html, mount: function () {
      $("#shareEv").onclick = function () { openUrl(waLink("", inviteText(ev))); };
      var de = $("#delEv"); if (de) de.onclick = function () { confirmSheet("Delete this event?", I18N.t("“{e}” and its guests, contributions, budget and tasks will be removed for everyone in the committee. This can't be undone.", { e: ev.name }), "Delete", function () { Store.deleteEvent(ev.id); scheduleLocal(); toast("Event deleted"); go("#/events"); }, true); };
      var le = $("#leaveEv"); if (le) le.onclick = function () { confirmSheet("Leave this event?", "You will stop seeing this event. The organiser can add you again.", "Leave", function () { Store.leaveEvent(ev); toast("You left the event"); go("#/events"); }, true); };
    } };
  }
  function detail(k, v) { return v ? '<div class="list-item" style="padding:9px 0"><div class="muted small" style="width:120px;flex:0 0 120px">' + k + '</div><div class="grow" style="white-space:pre-wrap">' + esc(v) + "</div></div>" : ""; }

  /* ----- invitation designer ----- */
  function inviteTab(ev) {
    var inv = Invite.resolve(ev, Object.assign(Invite.defaults(ev), ev.invite || {})), plan = planFor(ev);
    var html = '<div class="designer"><div class="preview"><canvas id="invCanvas"></canvas>' +
      '<div class="grid g2" style="margin-top:12px;gap:8px"><button class="btn gold" id="dlPng">' + ic("download") + "Image</button><button class=\"btn\" id=\"dlPdf\">" + ic("download") + "PDF</button>" +
      '<button class="btn" id="shWa">' + ic("wa") + "WhatsApp</button><button class=\"btn\" id=\"shSms\">" + ic("sms") + "SMS</button></div>" +
      '<button class="btn block ghost" id="shAny" style="margin-top:4px">' + ic("share") + "Share the picture to other apps</button>" +
      '<button class="btn block ghost" id="shMail" style="margin-top:4px">' + ic("mail") + "Send by email</button>" +
      (plan.watermark ? '<p class="tiny muted" style="text-align:center">Free plan adds a small “Made with Celebrate” line. <a href="#/plans">Remove it</a></p>' : "") + "</div>" +
      '<div class="card" id="invForm">' +
      '<h3>1. Choose a design</h3><div class="tpl-grid">' + Invite.TEMPLATES.map(function (t) { var locked = t.premium && !plan.premiumTemplates; return '<button class="tpl' + (inv.template === t.id ? " on" : "") + '" data-tpl="' + t.id + '"' + (locked ? ' data-locked="1"' : "") + '><canvas data-thumb="' + t.id + '"></canvas>' + (t.premium ? '<span class="lock badge gold">' + (locked ? "🔒 " : "") + "Premium</span>" : "") + "<small>" + t.name + "</small></button>"; }).join("") + "</div>" +
      '<div class="sep"></div><h3>2. Photo</h3><div class="photo-drop" id="photoBtn">' + (inv.photo ? '<img src="' + inv.photo + '" alt="">' : '<span style="font-size:30px">📷</span>') + '<div style="flex:1"><b>' + (inv.photo ? "Change photo" : "Add your photo") + '</b><div class="small muted">The couple, the celebrant or a favourite picture</div></div>' + (inv.photo ? '<button class="btn sm" id="rmPhoto" type="button">Remove</button>' : "") + "</div>" +
      '<div class="sep"></div><h3>3. Words</h3>' +
      '<div class="field"><span>Language of the invitation</span><div class="chips" data-noi18n>' + I18N.LANGS.map(function (l) { return '<button type="button" class="chip' + (inv.lang === l[0] ? " on" : "") + '" data-lang="' + l[0] + '">' + l[1] + "</button>"; }).join("") + "</div></div>" +
      '<label class="field"><span>Top line</span><input class="input" name="title" value="' + esc(inv.title) + '"></label>' +
      '<label class="field"><span>Names of the couple or celebrant</span><input class="input" name="names" value="' + esc(inv.names) + '" placeholder="Asha & John"></label>' +
      '<label class="field"><span>Personal message</span><textarea class="input" name="message" rows="2">' + esc(inv.message) + '</textarea></label><div class="scroll-x" style="margin:-4px 0 12px">' + Invite.MESSAGES[inv.lang].map(function (m, i) { return '<button type="button" class="chip" data-noi18n data-msg="' + i + '">' + esc(m.length > 34 ? m.slice(0, 32) + "…" : m) + "</button>"; }).join("") + "</div>" +
      '<label class="field"><span>Bible verse or quote (optional)</span><textarea class="input" name="verse" rows="2">' + esc(inv.verse) + '</textarea></label><div class="scroll-x" style="margin:-4px 0 12px">' + Invite.VERSES[inv.lang].map(function (v, i) { return '<button type="button" class="chip" data-noi18n data-verse="' + i + '">' + esc(v.split("–").pop().trim()) + "</button>"; }).join("") + "</div>" +
      '<label class="field"><span>Reply by (optional)</span><input class="input" name="rsvpBy" value="' + esc(inv.rsvpBy) + '" placeholder="e.g. 1 February"></label>' +
      '<p class="small muted" style="margin-top:-4px">Date, time and place come from the event. <a href="#/edit/' + ev.id + '">Change them</a>.</p>' +
      '<div class="sep"></div><h3>4. Font for the names</h3><div class="chips">' + Invite.FONTS.map(function (f) { return '<button type="button" class="font-opt' + (inv.font === f.id ? " on" : "") + '" data-font="' + f.id + '" style="font-family:' + f.css.replace(/"/g, "'") + ";font-weight:" + f.w + '">' + (f.id === "cinzel" ? "Asha" : "Asha &amp; John") + "</button>"; }).join("") + "</div>" +
      '<div class="sep"></div><h3>5. Colour</h3><div class="swatches">' + Invite.COLORS.map(function (c) { return '<button type="button" class="sw' + (inv.color === c[1] ? " on" : "") + '" title="' + c[0] + '" data-color="' + c[1] + '" style="background:' + c[1] + '"></button>'; }).join("") + '<label class="sw" title="Your own colour" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);position:relative"><input type="color" id="ownColor" value="' + inv.color + '" style="opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer"></label></div>' +
      '<div class="sep"></div><label class="row" style="cursor:pointer"><input type="checkbox" name="showQR"' + (inv.showQR ? " checked" : "") + ' style="width:20px;height:20px;accent-color:var(--gold)"><div><b>Add a QR code</b><div class="small muted">Guests scan it to see the details and reply (RSVP)</div></div></label>' +
      "</div></div>";
    return { html: html, mount: function () {
      var canvas = $("#invCanvas"), timer;
      function opts() { return { rsvpUrl: rsvpUrl(ev), watermark: planFor(ev).watermark }; }
      function persist() { ev.invite = Object.assign({}, inv, { updated: Date.now() }); Store.saveEvent({ id: ev.id, invite: ev.invite }); }
      function redraw(save) { clearTimeout(timer); timer = setTimeout(function () { Invite.render(canvas, ev, inv, opts()); if (save !== false) persist(); }, 120); }
      Invite.render(canvas, ev, inv, opts());
      $$("[data-thumb]").forEach(function (c) { Invite.thumb(c, ev, inv, c.dataset.thumb); });
      $$("[data-tpl]").forEach(function (b) {
        b.onclick = function () {
          if (b.dataset.locked) { upgradeSheet("Premium designs", "This design is part of the Standard, Premium and Business plans."); return; }
          $$("[data-tpl]").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); inv.template = b.dataset.tpl; redraw();
        };
      });
      $("#photoBtn").onclick = function (e) {
        if (e.target.id === "rmPhoto") { inv.photo = ""; persist(); render(); return; }
        pickFile("image/*", function (file) { readImage(file, 1100).then(function (d) { inv.photo = d; persist(); render(); }).catch(function (x) { toast(x.message); }); });
      };
      $$("#invForm [name]").forEach(function (el) { el.addEventListener("input", function () { inv[el.name] = el.type === "checkbox" ? el.checked : el.value; redraw(); }); });
      $$("[data-lang]").forEach(function (b) {
        b.onclick = function () {
          inv.lang = b.dataset.lang; inv.langSet = true;
          Object.assign(inv, Invite.resolve(ev, inv)); persist(); render();
        };
      });
      $$("[data-msg]").forEach(function (b) { b.onclick = function () { inv.message = Invite.MESSAGES[inv.lang][b.dataset.msg]; $("[name=message]").value = inv.message; redraw(); }; });
      $$("[data-verse]").forEach(function (b) { b.onclick = function () { inv.verse = Invite.VERSES[inv.lang][b.dataset.verse]; $("[name=verse]").value = inv.verse; redraw(); }; });
      $$("[data-font]").forEach(function (b) { b.onclick = function () { $$("[data-font]").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); inv.font = b.dataset.font; redraw(); }; });
      $$("[data-color]").forEach(function (b) { b.onclick = function () { $$(".sw").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); inv.color = b.dataset.color; redraw(); }; });
      $("#ownColor").oninput = function () { $$(".sw").forEach(function (x) { x.classList.remove("on"); }); inv.color = this.value; redraw(); };
      var fname = (ev.name || "invitation").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "invitation";
      async function fresh() { await Invite.render(canvas, ev, inv, opts()); return canvas; }
      $("#dlPng").onclick = async function () { var c = await fresh(); c.toBlob(function (b) { saveFile(b, fname + ".png"); }, "image/png"); };
      $("#shMail").onclick = function () { openUrl("mailto:?subject=" + encodeURIComponent(ev.name) + "&body=" + encodeURIComponent(inviteText(ev))); };
      $("#dlPdf").onclick = async function () { var c = await fresh(); saveFile(Invite.pdfFromCanvas(c), fname + ".pdf"); };
      $("#shAny").onclick = async function () { var c = await fresh(); c.toBlob(function (b) { shareFile(b, fname + ".png", inviteText(ev)); }, "image/png"); };
      $("#shWa").onclick = function () { sendSheet(ev, "wa"); };
      $("#shSms").onclick = function () { sendSheet(ev, "sms"); };
    } };
  }
  function sendSheet(ev, via) {
    var guests = Store.list("guests", ev.id);
    sheet("<h2>" + (via === "wa" ? "Send by WhatsApp" : "Send by SMS") + '</h2><p class="muted small">Each guest gets their own RSVP link, so you can see who replied.</p>' +
      '<div class="stack"><button class="btn gold block" id="toGuests"' + (guests.length ? "" : " disabled") + ">" + ic("users") + esc(I18N.t("Send to my guests one by one ({n})", { n: guests.length })) + "</button>" +
      '<button class="btn block" id="toAny">' + ic(via === "wa" ? "wa" : "sms") + (via === "wa" ? "Choose a chat or group in WhatsApp" : "Write an SMS") + "</button>" +
      (via === "wa" ? '<button class="btn block ghost" id="withPic">' + ic("share") + "Send the picture too</button>" : "") + "</div>" +
      (guests.length ? "" : '<p class="small muted">Add guests in <a href="#/event/' + ev.id + '/guests">Guests &amp; RSVP</a> to send personal links.</p>') + '<div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        $("#toAny", s).onclick = function () { closeSheet(); openUrl(via === "wa" ? waLink("", inviteText(ev)) : smsLink("", inviteText(ev))); };
        $("#toGuests", s).onclick = function () { sendQueue(ev, via); };
        var wp = $("#withPic", s); if (wp) wp.onclick = async function () { closeSheet(); var c = document.createElement("canvas"); await Invite.render(c, ev, Object.assign(Invite.defaults(ev), ev.invite), { rsvpUrl: rsvpUrl(ev), watermark: planFor(ev).watermark }); c.toBlob(function (b) { shareFile(b, "invitation.png", inviteText(ev)); }, "image/png"); };
      });
  }
  function sendQueue(ev, via, onlyNew) {
    var q = Store.list("guests", ev.id).filter(function (g) { return onlyNew === false || !g.delivery || g.delivery === "not_sent"; });
    if (!q.length) q = Store.list("guests", ev.id);
    var i = 0;
    function step() {
      var g = q[i];
      if (!g) { closeSheet(); toast("All invitations sent 🎉"); render(); return; }
      sheet('<h2>Send invitations</h2><p class="muted small">' + (i + 1) + " of " + q.length + '</p><div class="list-item"><div class="avatar">' + initials(g.name) + '</div><div class="grow"><b>' + esc(g.name) + '</b><div class="small muted">' + esc(g.phone || "No phone number") + "</div></div>" + deliveryBadge(g) + "</div>" +
        '<div class="actions"><button class="btn" id="skip">Skip</button><button class="btn gold" id="send">' + ic(via === "wa" ? "wa" : "sms") + esc(I18N.t("Send to {n}", { n: g.name.split(" ")[0] })) + "</button></div>",
        function (s) {
          $("#skip", s).onclick = function () { i++; step(); };
          $("#send", s).onclick = function () {
            openUrl(via === "wa" ? waLink(g.phone, inviteText(ev, g)) : smsLink(g.phone, inviteText(ev, g)));
            Store.put("guests", { id: g.id, delivery: g.delivery === "delivered" ? "delivered" : "sent", sentAt: Date.now() }); i++; setTimeout(step, 400);
          };
        });
    }
    step();
  }

  /* ----- guests ----- */
  var gFilter = { cat: "all", status: "all", q: "" };
  function deliveryBadge(g) { var d = g.delivery || "not_sent"; return '<span class="badge' + (d === "delivered" ? " ok" : d === "sent" ? " warn" : "") + '">' + DELIVERY[d] + "</span>"; }
  function rsvpBadge(g) { var r = RSVP[g.rsvp || "pending"]; return '<span class="badge ' + r[1] + '">' + r[0] + (g.rsvp === "yes" && g.coming ? " · " + g.coming : "") + "</span>"; }
  function guestsTab(ev) {
    var all = Store.list("guests", ev.id), st = eventStats(ev);
    var list = all.filter(function (g) {
      return (gFilter.cat === "all" || g.category === gFilter.cat) && (gFilter.status === "all" || (g.rsvp || "pending") === gFilter.status) &&
        (!gFilter.q || (g.name + " " + (g.phone || "")).toLowerCase().indexOf(gFilter.q.toLowerCase()) >= 0);
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    var html = '<div class="grid g4"><div class="stat gold"><b>' + st.guests + '</b><span>' + esc(I18N.t("Invited ({n} people)", { n: st.people })) + '</span></div><div class="stat"><b style="color:var(--ok)">' + st.yesPeople + '</b><span>People attending</span></div><div class="stat"><b>' + st.pending + '</b><span>Waiting reply</span></div><div class="stat"><b>' + st.notSent + '</b><span>Not sent yet</span></div></div>' +
      '<div class="row wrap" style="margin:14px 0;gap:8px"><button class="btn gold" id="addG">' + ic("plus") + 'Add guest</button><button class="btn" id="impG">' + ic("upload") + 'Import</button><button class="btn" id="sendG"' + (all.length ? "" : " disabled") + ">" + ic("wa") + 'Send invitations</button><button class="btn" id="pasteG"' + (all.length ? "" : " disabled") + ">" + ic("check") + 'Record replies</button><button class="btn" id="repG"' + (all.length ? "" : " disabled") + ">" + ic("list") + "Report</button>" +
      (C.can(ev, "guests") && st.pending && all.some(function (g) { return g.phone && g.delivery && g.delivery !== "not_sent" && (!g.rsvp || g.rsvp === "pending"); }) ? '<button class="btn" id="remG">💌 ' + esc(I18N.t("Remind those who haven't replied")) + "</button>" : "") +
      (C.can(ev, "guests") && st.yes && daysLeft(ev) >= 0 && daysLeft(ev) <= 3 ? '<button class="btn" id="eveG">📍 ' + esc(I18N.t("Send location and programme")) + "</button>" : "") + "</div>" +
      '<div class="card"><input class="input" id="gq" placeholder="Search guests" value="' + esc(gFilter.q) + '" style="margin-bottom:10px">' +
      '<div class="scroll-x" style="margin-bottom:6px">' + [["all", "All"]].concat(CATS).map(function (c) { return '<button class="chip' + (gFilter.cat === c[0] ? " on" : "") + '" data-cat="' + c[0] + '">' + c[1] + "</button>"; }).join("") + "</div>" +
      '<div class="scroll-x">' + [["all", "Any reply"], ["pending", "Waiting"], ["yes", "Attending"], ["maybe", "Maybe"], ["no", "Not attending"]].map(function (c) { return '<button class="chip' + (gFilter.status === c[0] ? " on" : "") + '" data-st="' + c[0] + '">' + c[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? list.map(function (g) {
        return '<div class="list-item" data-g="' + g.id + '" style="cursor:pointer"><div class="avatar">' + initials(g.name) + '</div><div class="grow"><b>' + esc(g.name) + (+g.plusOnes ? ' <span class="muted small">+' + g.plusOnes + "</span>" : "") + '</b><div class="tiny muted">' + esc(I18N.t((CATS.find(function (c) { return c[0] === g.category; }) || CATS[4])[1])) + (g.phone ? " · " + esc(g.phone) : "") + '</div></div><div style="text-align:right;display:flex;flex-direction:column;gap:4px;align-items:flex-end">' + rsvpBadge(g) + deliveryBadge(g) + "</div></div>";
      }).join("") : '<div class="empty"><div class="art">👥</div>' + (all.length ? "No guests match." : "No guests yet. Add them one by one or import your contacts.") + "</div>") + "</div>" +
      '<p class="tiny muted">' + esc(planFor(ev).guests > 1e6 ? I18N.t("Plan limit: unlimited guests per event.") : I18N.t("Plan limit: {n} guests per event.", { n: planFor(ev).guests })) + "</p>";
    return { html: html, mount: function () {
      var rb = $("#remG"); if (rb) rb.onclick = function () { C.remindRsvp(ev); };
      var eb = $("#eveG"); if (eb) eb.onclick = function () { C.sendEve(ev); };
      $("#gq").oninput = function () { gFilter.q = this.value; var p = this.selectionStart; render(); var n = $("#gq"); n.focus(); n.setSelectionRange(p, p); };
      $$("[data-cat]").forEach(function (b) { b.onclick = function () { gFilter.cat = b.dataset.cat; render(); }; });
      $$("[data-st]").forEach(function (b) { b.onclick = function () { gFilter.status = b.dataset.st; render(); }; });
      $("#addG").onclick = function () { guestSheet(ev); };
      $("#impG").onclick = function () { importSheet(ev); };
      $("#sendG").onclick = function () { sendSheet(ev, "wa"); };
      $("#pasteG").onclick = function () { repliesSheet(ev); };
      $("#repG").onclick = function () { reportSheet(ev); };
      $$("[data-g]").forEach(function (r) { r.onclick = function () { guestDetail(ev, r.dataset.g); }; });
    } };
  }
  function guestLimitOk(ev, adding) {
    var pl = planFor(ev), lim = pl.guests, n = Store.list("guests", ev.id).length;
    if (n + (adding || 1) > lim) { upgradeSheet("Guest limit reached", I18N.t("The {p} plan allows {n} guests per event.", { p: I18N.t(pl.name), n: lim })); return false; }
    return true;
  }
  function guestSheet(ev, g) {
    if (!g && !guestLimitOk(ev)) return;
    g = g || { category: "family", plusOnes: 0 };
    sheet("<h2>" + (g.id ? "Edit guest" : "Add guest") + '</h2><form id="gForm">' + field("Full name", "name", g.name, "required") + field("Phone (for WhatsApp/SMS)", "phone", g.phone, 'type="tel" inputmode="tel" placeholder="0712 345 678"') +
      '<div class="grid g2" style="gap:0 12px"><label class="field"><span>Group</span><select class="input" name="category">' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + (g.category === c[0] ? " selected" : "") + ">" + c[1] + "</option>"; }).join("") + "</select></label>" +
      field("Accompanying guests", "plusOnes", g.plusOnes || 0, 'type="number" min="0" max="20" inputmode="numeric"') + "</div>" +
      field("Note", "note", g.note, 'placeholder="e.g. Table 3, vegetarian"') + '<div class="error" id="err"></div><div class="actions"><button type="button" class="btn" data-close>Cancel</button>' + (g.id ? "" : '<button type="submit" class="btn" data-more="1">Save &amp; add another</button>') + '<button class="btn gold">Save</button></div></form>',
      function (s) {
        var more = false; $$("[data-more]", s).forEach(function (b) { b.onclick = function () { more = true; }; });
        $("#gForm", s).onsubmit = function (e) {
          e.preventDefault(); var f = formData(this);
          if (!f.name.trim()) { $("#err", s).textContent = "Type the guest's name."; more = false; return; }
          f.name = f.name.trim(); f.plusOnes = Math.max(0, parseInt(f.plusOnes, 10) || 0);
          Store.put("guests", Object.assign({ eventId: ev.id, rsvp: "pending", delivery: "not_sent" }, g.id ? { id: g.id } : {}, f));
          closeSheet(); toast(g.id ? "Guest updated" : f.name + " added"); render();
          if (more) guestSheet(ev);
        };
      });
  }
  function guestDetail(ev, id) {
    var g = Store.list("guests", ev.id).find(function (x) { return x.id === id; }); if (!g) return;
    var max = 1 + (+g.plusOnes || 0);
    sheet('<div class="row" style="margin-bottom:12px"><div class="avatar" style="width:52px;height:52px;flex-basis:52px;font-size:18px">' + initials(g.name) + '</div><div class="grow"><h2 style="margin:0">' + esc(g.name) + '</h2><div class="small muted">' + esc(g.phone || "No phone") + (+g.plusOnes ? " · +" + g.plusOnes + " accompanying" : "") + "</div></div></div>" +
      '<div class="field"><span>Reply (RSVP)</span><div class="chips">' + Object.keys(RSVP).map(function (k) { return '<button class="chip' + ((g.rsvp || "pending") === k ? " on" : "") + '" data-r="' + k + '">' + RSVP[k][0] + "</button>"; }).join("") + "</div></div>" +
      '<label class="field" id="comingF"' + (g.rsvp === "yes" ? "" : ' style="display:none"') + "><span>How many people are coming?</span><input class=\"input\" type=\"number\" min=\"1\" max=\"" + (max + 10) + '" id="coming" value="' + (g.coming || max) + '"></label>' +
      '<div class="field"><span>Invitation</span><div class="chips">' + Object.keys(DELIVERY).map(function (k) { return '<button class="chip' + ((g.delivery || "not_sent") === k ? " on" : "") + '" data-d="' + k + '">' + DELIVERY[k] + "</button>"; }).join("") + "</div></div>" +
      (g.note ? '<p class="small"><b>Note:</b> ' + esc(g.note) + "</p>" : "") +
      '<div class="grid g2" style="gap:8px;margin-top:6px"><button class="btn gold" id="gWa">' + ic("wa") + 'WhatsApp</button><button class="btn" id="gSms">' + ic("sms") + "SMS</button></div>" +
      '<div class="actions"><button class="btn danger sm" id="gDel">' + ic("trash") + 'Remove</button><button class="btn sm" id="gEdit">' + ic("edit") + 'Edit</button><button class="btn sm" data-close>Done</button></div>',
      function (s) {
        $$("[data-r]", s).forEach(function (b) { b.onclick = function () { g.rsvp = b.dataset.r; Store.put("guests", { id: g.id, rsvp: g.rsvp, coming: g.rsvp === "yes" ? (+$("#coming", s).value || max) : 0, repliedAt: Date.now() }); $$("[data-r]", s).forEach(function (x) { x.classList.toggle("on", x === b); }); $("#comingF", s).style.display = g.rsvp === "yes" ? "" : "none"; render(); reopen(); }; });
        $("#coming", s).oninput = function () { Store.put("guests", { id: g.id, coming: Math.max(1, +this.value || 1) }); };
        $$("[data-d]", s).forEach(function (b) { b.onclick = function () { Store.put("guests", { id: g.id, delivery: b.dataset.d }); render(); reopen(); }; });
        $("#gWa", s).onclick = function () { openUrl(waLink(g.phone, inviteText(ev, g))); Store.put("guests", { id: g.id, delivery: g.delivery === "delivered" ? "delivered" : "sent" }); render(); };
        $("#gSms", s).onclick = function () { openUrl(smsLink(g.phone, inviteText(ev, g))); Store.put("guests", { id: g.id, delivery: g.delivery === "delivered" ? "delivered" : "sent" }); render(); };
        $("#gEdit", s).onclick = function () { guestSheet(ev, g); };
        $("#gDel", s).onclick = function () { confirmSheet("Remove " + g.name + "?", "They will be removed from this guest list.", "Remove", function () { Store.remove("guests", g.id); render(); }, true); };
        function reopen() { guestDetail(ev, id); }
      });
  }
  function importSheet(ev) {
    var hasPicker = "contacts" in navigator && "ContactsManager" in window;
    sheet('<h2>Import guests</h2><div class="stack">' + (hasPicker ? '<button class="btn gold block" id="pickC">' + ic("phone") + "Choose from my phone contacts</button>" : "") +
      '<button class="btn block" id="fileC">' + ic("upload") + 'Open a contacts file (.vcf or .csv)</button></div><div class="sep"></div>' +
      '<label class="field"><span>Or paste a list: one guest per line, name then phone</span><textarea class="input" id="paste" rows="6" placeholder="Asha Mushi, 0712 345 678\nJohn Kimaro 0754 111 222\nMama Neema"></textarea></label>' +
      '<label class="field"><span>Put them in the group</span><select class="input" id="impCat">' + CATS.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("") + "</select></label>" +
      '<div class="actions"><button class="btn" data-close>Cancel</button><button class="btn gold" id="doPaste">Add these guests</button></div>',
      function (s) {
        function addMany(rows) {
          rows = rows.filter(function (r) { return r.name; });
          if (!rows.length) return toast("No names found.");
          if (!guestLimitOk(ev, rows.length)) return;
          var existing = Store.list("guests", ev.id).map(function (g) { return phoneDigits(g.phone) || g.name.toLowerCase(); }), n = 0, cat = $("#impCat", s).value;
          rows.forEach(function (r) { var k = phoneDigits(r.phone) || r.name.toLowerCase(); if (existing.indexOf(k) >= 0) return; existing.push(k); Store.put("guests", { eventId: ev.id, name: r.name, phone: r.phone || "", category: cat, plusOnes: 0, rsvp: "pending", delivery: "not_sent" }); n++; });
          closeSheet(); toast(plural(n, "guest") + " added"); render();
        }
        if (hasPicker) $("#pickC", s).onclick = async function () {
          try { var cs = await navigator.contacts.select(["name", "tel"], { multiple: true }); addMany(cs.map(function (c) { return { name: (c.name && c.name[0]) || "", phone: (c.tel && c.tel[0]) || "" }; })); } catch (e) { toast("Contacts were not shared."); }
        };
        $("#fileC", s).onclick = function () { pickFile(".vcf,.csv,.txt,text/vcard,text/csv", function (f) { var r = new FileReader(); r.onload = function () { addMany(parseContacts(String(r.result))); }; r.readAsText(f); }); };
        $("#doPaste", s).onclick = function () { addMany(parseContacts($("#paste", s).value)); };
      });
  }
  function parseContacts(text) {
    if (/BEGIN:VCARD/i.test(text)) {
      return text.split(/END:VCARD/i).map(function (card) {
        var fn = (card.match(/^FN[^:]*:(.*)$/im) || [])[1], tel = (card.match(/^TEL[^:]*:(.*)$/im) || [])[1];
        return { name: (fn || "").trim(), phone: (tel || "").trim() };
      });
    }
    return text.split(/\r?\n/).map(function (line) {
      line = line.trim(); if (!line || /^name\s*[,;]/i.test(line)) return {};
      var m = line.match(/(\+?\d[\d\s-]{6,}\d)/), phone = m ? m[1].trim() : "";
      var name = line.replace(phone, "").replace(/[,;\t"]+/g, " ").replace(/\s+/g, " ").trim();
      return { name: name, phone: phone };
    });
  }
  function repliesSheet(ev) {
    sheet('<h2>Record replies</h2><p class="muted small">' + esc(I18N.t("When guests reply from their RSVP link, their WhatsApp/SMS message has a code like {c}. Paste one or many messages here and the guest list updates by itself.", { c: "RSVP-ab12cd-Y2" })) + '</p>' +
      '<textarea class="input" id="rp" rows="6" placeholder="Paste the replies here"></textarea><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn gold" id="rpGo">Update guests</button></div>',
      function (s) {
        $("#rpGo", s).onclick = function () {
          var txt = $("#rp", s).value, re = /RSVP-([a-z0-9]{6})-([YNM])(\d{0,2})/gi, m, n = 0, guests = Store.list("guests", ev.id);
          while ((m = re.exec(txt))) {
            var g = guests.find(function (x) { return x.id.slice(-6).toLowerCase() === m[1].toLowerCase(); }); if (!g) continue;
            var r = { Y: "yes", N: "no", M: "maybe" }[m[2].toUpperCase()];
            Store.put("guests", { id: g.id, rsvp: r, coming: r === "yes" ? (+m[3] || 1) : 0, delivery: "delivered", repliedAt: Date.now() }); n++;
          }
          closeSheet(); toast(n ? plural(n, "reply") .replace("replys", "replies") + " recorded" : "No reply codes found for this event."); render();
        };
      });
  }
  function reportRows(ev) {
    return Store.list("guests", ev.id).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (g) {
      return { name: g.name, phone: g.phone || "", group: (CATS.find(function (c) { return c[0] === g.category; }) || CATS[4])[1], invited: 1 + (+g.plusOnes || 0), reply: RSVP[g.rsvp || "pending"][0], coming: g.rsvp === "yes" ? (+g.coming || 1 + (+g.plusOnes || 0)) : 0, invitation: DELIVERY[g.delivery || "not_sent"], note: g.note || "" };
    });
  }
  function reportSheet(ev) {
    var rows = reportRows(ev), st = eventStats(ev);
    var byCat = CATS.map(function (c) { var r = rows.filter(function (x) { return x.group === c[1]; }); return [c[1], r.length, r.reduce(function (s, x) { return s + x.coming; }, 0)]; }).filter(function (x) { return x[1]; });
    sheet("<h2>Attendance report</h2>" +
      '<div class="grid g2" style="gap:8px"><div class="stat"><b>' + st.guests + '</b><span>Guests invited</span></div><div class="stat"><b>' + st.people + '</b><span>People invited (with +)</span></div><div class="stat"><b style="color:var(--ok)">' + st.yesPeople + '</b><span>People attending</span></div><div class="stat"><b>' + st.no + " / " + st.pending + "</b><span>Not attending / waiting</span></div></div>" +
      '<h3 style="margin-top:14px">By group</h3>' + byCat.map(function (c) { return '<div class="list-item" style="padding:8px 0"><div class="grow">' + c[0] + '</div><span class="small muted">' + esc(I18N.t("{n} invited", { n: c[1] })) + " · </span><b>" + esc(I18N.t("{n} coming", { n: c[2] })) + "</b></div>"; }).join("") +
      '<div class="actions"><button class="btn" id="csv">' + ic("download") + 'Download (Excel/CSV)</button><button class="btn gold" id="prt">' + ic("print") + "Print / PDF</button></div>",
      function (s) {
        $("#csv", s).onclick = function () {
          var head = ["Name", "Phone", "Group", "Invited", "Reply", "Coming", "Invitation", "Note"], keys = ["name", "phone", "group", "invited", "reply", "coming", "invitation", "note"];
          var csv = [head].concat(rows.map(function (r) { return keys.map(function (k) { return r[k]; }); })).map(function (r) { return r.map(function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n");
          saveFile(new Blob(["\ufeff" + csv], { type: "text/csv" }), (ev.name || "guests").replace(/[^\w\- ]+/g, "").replace(/\s+/g, "-") + "-guests.csv");
        };
        $("#prt", s).onclick = function () { printReport(ev, rows, st); };
      });
  }
  /* a printable page (reports, statements): print or save as PDF from the print window */
  function printHtml(title, body) {
    var html = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font-family:Montserrat,Arial,sans-serif;color:#3A3128;padding:24px;max-width:900px;margin:auto}h1,h2{font-family:Georgia,serif;margin:0 0 6px}h2{margin-top:22px;font-size:18px}table{width:100%;border-collapse:collapse;margin-top:10px;font-size:12.5px}th,td{border-bottom:1px solid #E6DAC5;padding:6px;text-align:left}th{background:#F4ECDF}.k{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}.k div{background:#F4ECDF;border-radius:10px;padding:8px 12px}.k b{display:block;font-size:16px}.r{text-align:right}.muted{color:#9A8D7C;font-size:11px}</style></head><body>' + body +
      '<p class="muted" style="margin-top:24px">' + esc(t("Made with Celebrate – Events & Memories")) + " · " + I18N.stamp(Date.now()) + "</p><script>setTimeout(function(){print()},400)<\/script></body></html>";
    var w = null; try { w = window.open("", "_blank"); } catch (e) {}
    if (w && w.document) { w.document.write(html); w.document.close(); } else saveFile(new Blob([html], { type: "text/html" }), title.replace(/[^\w\- ]+/g, "").replace(/\s+/g, "-") + ".html");
  }
  function printReport(ev, rows, st) {
    var html = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(ev.name) + " – guests</title><style>body{font-family:Montserrat,Arial,sans-serif;color:#3A3128;padding:24px}h1{font-family:Georgia,serif;margin:0}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px}th,td{border-bottom:1px solid #E6DAC5;padding:7px;text-align:left}th{background:#F4ECDF}.s{display:flex;gap:24px;margin-top:10px}</style></head><body>" +
      "<h1>" + esc(ev.name) + "</h1><div>" + niceDate(ev.date) + (ev.location ? " · " + esc(ev.location) : "") + '</div><div class="s"><div>Invited: <b>' + st.guests + " (" + st.people + " people)</b></div><div>Attending: <b>" + st.yesPeople + "</b></div><div>Waiting: <b>" + st.pending + "</b></div></div>" +
      "<table><tr><th>#</th><th>Name</th><th>Phone</th><th>Group</th><th>Reply</th><th>Coming</th><th>Note</th></tr>" + rows.map(function (r, i) { return "<tr><td>" + (i + 1) + "</td><td>" + esc(r.name) + "</td><td>" + esc(r.phone) + "</td><td>" + r.group + "</td><td>" + r.reply + "</td><td>" + (r.coming || "") + "</td><td>" + esc(r.note) + "</td></tr>"; }).join("") + "</table>" +
      '<p style="color:#9A8D7C;font-size:11px;margin-top:20px">Made with Celebrate – Events &amp; Memories</p><script>setTimeout(function(){print()},300)<\/script></body></html>';
    var w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); } else saveFile(new Blob([html], { type: "text/html" }), "guest-report.html");
  }

  /* =====================================================================
     TOP-LEVEL INVITATIONS / GUESTS / BUDGET: choose an event
     ===================================================================== */
  function renderPicker() {
    var kind = route.name, evs = Store.events(), tab = { invites: "invite", guests: "guests", budget: "budget" }[kind];
    var title = { invites: "Invitations", guests: "Guests & RSVP", budget: "Budget" }[kind];
    if (evs.length === 1) { location.replace("#/event/" + evs[0].id + "/" + tab); return; }
    var html = "<h1 style=\"margin-bottom:6px\">" + title + '</h1><p class="muted" style="margin-top:0">Choose an event.</p>';
    if (!evs.length) html += '<div class="card empty"><div class="art">🎈</div>Create an event first.<div style="margin-top:12px"><a class="btn gold" href="#/new">Create event</a></div></div>';
    else if (kind === "invites") html += '<div class="tpl-grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px">' + evs.map(function (e) { return '<a href="#/event/' + e.id + '/invite" style="text-decoration:none;color:inherit"><canvas class="mini-inv" data-ev="' + e.id + '" style="width:100%;border-radius:12px;box-shadow:var(--shadow)"></canvas><b class="small" style="display:block;margin-top:6px">' + esc(e.name) + '</b><span class="tiny muted">' + (e.invite ? "Edit invitation" : "Not designed yet") + "</span></a>"; }).join("") + "</div>";
    else html += evs.map(function (e) {
      var st = eventStats(e);
      return '<a class="ev" href="#/event/' + e.id + "/" + tab + '"><div class="thumb" style="background:' + typeOf(e.type).bg + '">' + typeOf(e.type).icon + '</div><div class="meta"><b>' + esc(e.name) + '</b><div class="small muted">' + esc(kind === "guests" ? I18N.t("{a} invited · {b} attending · {c} waiting", { a: st.guests, b: st.yesPeople, c: st.pending }) : I18N.t("{a} of {b} · {c} to pay", { a: money(st.act), b: money(st.budget), c: money(st.outstanding) })) + "</div></div></a>";
    }).join("");
    mount(shell(title, html)); drawMinis();
  }

  /* =====================================================================
     MEMORIES (Phase 3 preview)
     ===================================================================== */
  function renderMemories() {
    var html = '<div class="card" style="text-align:center;padding:34px 20px;background:linear-gradient(160deg,#FFFDF7,#F4ECDF)"><div style="font-size:46px">📸</div><h1 style="margin:8px 0">Memories</h1><p class="muted" style="max-width:520px;margin:0 auto 14px">Keep the photos and videos of every celebration in one place, and send digital thank-you cards to your guests.</p><span class="badge gold">Coming soon</span></div>' +
      '<div class="grid md-g3" style="margin-top:14px">' + [["🖼️", "Photo gallery", "Guests upload their pictures by scanning your event QR code."], ["🎬", "Video memories", "Save the speeches, the first dance and the cake cutting."], ["💌", "Thank-you cards", "Send a beautiful thank-you to everyone who came."]].map(function (x) { return '<div class="card"><div style="font-size:30px">' + x[0] + "</div><h3 style=\"margin:6px 0\">" + x[1] + '</h3><p class="small muted" style="margin:0">' + x[2] + "</p></div>"; }).join("") + "</div>";
    mount(shell("Memories", html));
  }

  /* =====================================================================
     PROFILE, PLANS, BUSINESS
     ===================================================================== */
  function renderProfile() {
    var u = Store.user, d = Store.data, s = d.settings;
    var html = '<div class="card" style="display:flex;gap:14px;align-items:center"><div class="avatar" style="width:64px;height:64px;flex-basis:64px;font-size:22px">' + initials(u.name) + '</div><div class="grow" style="flex:1;min-width:0"><h2>' + esc(u.name) + '</h2><div class="small muted">' + esc(u.login) + ' · ' + esc(I18N.t(u.role === "provider" ? "Service provider" : "Planning celebrations")) + '</div></div><a class="badge gold" href="#/plans" style="text-decoration:none">' + esc(t(Store.plan().name)) + "</a></div>" +
      '<div class="grid md-g2" style="margin-top:14px;align-items:start"><form class="card" id="pf" style="margin:0"><h3>Account</h3>' + field("Full name", "name", u.name, "required") + field("Phone (shown to guests for RSVP replies)", "phone", u.phone, 'type="tel"') + field("Email", "email", u.email, 'type="email"') +
      '<div class="error" id="err"></div><button class="btn gold">Save</button></form>' +
      '<div class="card" style="margin:0"><h3>Settings</h3><label class="field"><span>Language</span>' + langSelect("langSel").replace('style="width:auto;padding:6px 10px;font-size:14px"', "") + "</label>" +
      '<label class="field"><span>Currency</span><select class="input" id="curSel">' + ["TSh", "KSh", "USh", "RWF", "FC", "ZK", "MK", "MT", "R", "₦", "GH₵", "Br", "E£", "MAD", "AED", "SAR", "₹", "$", "€", "£", "R$", "MX$", "A$"].map(function (c) { return "<option" + (s.currency === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span>Country code for WhatsApp numbers</span><select class="input" id="ccSel">' + CCS.map(function (c) { return '<option value="' + c[0] + '"' + ((s.country || "255") === c[0] ? " selected" : "") + ">" + esc(ccName(c)) + " +" + c[0] + "</option>"; }).join("") + "</select></label>" +
      '<label class="row" style="cursor:pointer;margin:6px 0 14px"><input type="checkbox" id="notif"' + (s.notify ? " checked" : "") + ' style="width:20px;height:20px;accent-color:var(--gold)"><div><b>Reminder alerts</b><div class="small muted">Countdown, unanswered guests, payments and tasks</div></div></label>' +
      '<div class="sep"></div><h3>Your data</h3><p class="small muted" style="margin-top:0">' + (Store.online ? "Your events are saved online and on this device, so they show on every phone and computer where you log in. You can also keep a backup file." : "Your events are saved on this device. Keep a backup file to move them to another phone or computer.") + "</p>" + '<div class="row wrap"><button class="btn sm" id="bk">' + ic("download") + 'Backup</button><button class="btn sm" id="rs">' + ic("upload") + "Restore</button></div></div></div>" +
      (u.role === "provider" ? '<a class="card" href="#/business" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;margin-top:14px">' + ic("store", ' style="width:26px"') + '<div style="flex:1"><b>My business profile</b><div class="small muted">Services, prices and portfolio</div></div></a>' : "") +
      (C.lookCard ? C.lookCard() : "") +
      '<form class="card" id="pwF" style="margin-top:14px;max-width:520px"><h3>Change password</h3>' + field("Current password", "old", "", 'type="password" autocomplete="current-password" required') + field("New password", "nw", "", 'type="password" autocomplete="new-password" required') + '<div class="error" id="pwErr"></div><button class="btn">Change password</button></form>' +
      '<div class="row wrap" style="margin-top:16px"><a class="btn" href="#/help">' + ic("help") + 'Help and support</a><button class="btn" id="lo">' + ic("out") + 'Log out</button><button class="btn danger ghost" id="delAcc">Delete my account</button></div>';
    mount(shell("Profile", html));
    if (C.lookMount) C.lookMount();
    $("#pf").onsubmit = function (e) { e.preventDefault(); var f = formData(this); if (!f.name.trim()) return; Store.updateUser({ name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() }); toast("Saved"); render(); };
    $("#langSel").onchange = function () { I18N.set(this.value); Store.updateUser({ lang: this.value }); render(); };
    $("#pwF").onsubmit = async function (e) { e.preventDefault(); var f = formData(this); try { await Store.changePassword(f.old, f.nw); this.reset(); toast("Password changed"); } catch (x) { $("#pwErr").textContent = t(x.message); } };
    $("#curSel").onchange = function () { s.currency = this.value; Store.save(); toast("Currency: " + this.value); };
    $("#ccSel").onchange = function () { s.country = this.value; Store.save(); };
    $("#notif").onchange = async function () {
      var on = this.checked;
      if (on) on = await askNotify();
      s.notify = on; this.checked = on; Store.save(); scheduleLocal(); toast(on ? "Reminder alerts on" : "Reminder alerts off");
    };
    $("#bk").onclick = function () { saveFile(new Blob([Store.exportAll()], { type: "application/json" }), "celebrate-backup-" + new Date().toISOString().slice(0, 10) + ".json"); };
    $("#rs").onclick = function () { pickFile(".json,application/json", function (f) { var r = new FileReader(); r.onload = function () { confirmSheet("Restore this backup?", "It replaces the events on this account on this device.", "Restore", function () { try { Store.importAll(String(r.result)); toast("Backup restored"); go("#/home"); } catch (x) { toast(x.message); } }); }; r.readAsText(f); }); };
    $("#lo").onclick = function () { Store.logout(); authMode = "login"; go("#/"); };
    $("#delAcc").onclick = function () { confirmSheet("Delete your account?", "Your account will be removed. Events you share with a committee stay with the other members. This can't be undone.", "Delete account", function () { Store.deleteAccount().then(function () { go("#/"); }).catch(function (x) { toast(x.message); }); }, true); };
  }
  /* limits inside an event follow the organiser's plan, so committee members on Free can still help */
  function planFor(ev) {
    if (!ev) return Store.plan();
    if (Store.role(ev) === "owner") { var k = Store.planKey(); if (ev.ownerPlan !== k && Store.online) Store.saveEvent({ id: ev.id, ownerPlan: k }); return Store.plan(); }
    return Store.PLANS[ev.ownerPlan] || Store.plan();
  }
  function upgradeSheet(title, text) {
    sheet("<h2>" + esc(title) + '</h2><p class="muted">' + esc(text) + '</p><div class="actions"><button class="btn" data-close>Not now</button><a class="btn gold" href="#/plans">See plans</a></div>');
  }
  function renderBusiness() {
    var u = Store.user; if (!u.business) u.business = { name: "", category: "Decorator", location: "", prices: "", phone: u.phone, about: "", photos: [] };
    var b = u.business;
    var html = '<div class="grid md-g2" style="align-items:start"><form class="card" id="bzf" style="margin:0"><h3>Business profile</h3>' + field("Business name", "name", b.name, "required") +
      '<label class="field"><span>Service</span><select class="input" name="category">' + PROVIDER_CATS.map(function (c) { return "<option" + (b.category === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></label>" +
      field("Location", "location", b.location, 'placeholder="e.g. Arusha, Sakina"') + field("Prices", "prices", b.prices, 'placeholder="e.g. From TSh 500,000 per event"') + field("Phone / WhatsApp", "phone", b.phone, 'type="tel"') +
      '<label class="field"><span>About your services</span><textarea class="input" name="about" rows="4">' + esc(b.about) + "</textarea></label>" +
      '<div class="field"><span>Portfolio photos (up to 6)</span><div class="grid" style="grid-template-columns:repeat(3,1fr);gap:8px">' + b.photos.map(function (p, i) { return '<div style="position:relative"><img src="' + p + '" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px"><button type="button" class="badge bad" data-rmph="' + i + '" style="position:absolute;top:4px;right:4px;border:0;cursor:pointer">✕</button></div>'; }).join("") +
      (b.photos.length < 6 ? '<button type="button" class="photo-drop" id="addPh" style="aspect-ratio:1;justify-content:center;flex-direction:column;gap:2px"><span style="font-size:24px">＋</span><span class="tiny">Add</span></button>' : "") + "</div></div>" +
      '<button class="btn gold">Save profile</button></form>' +
      '<div><div class="card" style="margin:0"><span class="badge">Preview: how customers will see you</span><div style="margin-top:12px;border-radius:14px;overflow:hidden;border:1px solid var(--line)">' + (b.photos[0] ? '<img src="' + b.photos[0] + '" style="width:100%;height:170px;object-fit:cover;display:block">' : '<div style="height:120px;background:var(--beige);display:grid;place-items:center;font-size:40px">💼</div>') +
      '<div style="padding:12px"><b style="font-family:var(--serif);font-size:18px">' + esc(b.name || "Your business name") + '</b><div class="small muted">' + esc(b.category) + (b.location ? " · " + esc(b.location) : "") + '</div><div class="small" style="margin-top:6px">' + esc(b.prices || "") + '</div><div class="small muted" style="margin-top:6px">' + esc(b.about || "") + '</div><div class="row" style="margin-top:8px;color:var(--gold)">★★★★★ <span class="tiny muted">No reviews yet</span></div></div></div>' +
      '<p class="small muted">The marketplace, where customers find, contact and book you, opens in Phase 2. Your profile will be listed automatically.</p></div></div></div>';
    mount(shell("My Business", html));
    $("#bzf").onsubmit = function (e) { e.preventDefault(); var f = formData(this); Object.assign(b, f); Store.updateUser({ business: b }); toast("Business profile saved"); render(); };
    var ap = $("#addPh"); if (ap) ap.onclick = function () { pickFile("image/*", function (file) { readImage(file, 900).then(function (d) { b.photos.push(d); Store.updateUser({ business: b }); render(); }).catch(function (x) { toast(x.message); }); }); };
    $$("[data-rmph]").forEach(function (x) { x.onclick = function () { b.photos.splice(+x.dataset.rmph, 1); Store.updateUser({ business: b }); render(); }; });
  }

  /* =====================================================================
     REMINDERS / NOTIFICATIONS
     ===================================================================== */
  function reminders() {
    if (!Store.user) return [];
    var out = [], today = new Date().toISOString().slice(0, 10), dis = Store.data.dismissed;
    upcoming().forEach(function (ev) {
      var d = daysLeft(ev), st = eventStats(ev), link = "#/event/" + ev.id, n = ev.name;
      if (d === 0) out.push({ key: ev.id + ":today", icon: "🎉", text: t("Today is {e}! Enjoy every moment.", { e: n }), link: link, pri: 0 });
      else if (d === 1) out.push({ key: ev.id + ":d1", icon: "⏰", text: t("{e} is tomorrow.", { e: n }), link: link, pri: 1 });
      else if (d <= 7) out.push({ key: ev.id + ":d7", icon: "📅", text: t("{n} days to {e}.", { n: d, e: n }), link: link, pri: 2 });
      else if (d <= 30) out.push({ key: ev.id + ":d30", icon: "📅", text: t("{n} days to {e}.", { n: d, e: n }), link: link, pri: 5 });
      if (d <= 30 && st.notSent && st.guests) out.push({ key: ev.id + ":ns:" + st.notSent, icon: "✉️", text: t("{n} guests haven't received the invitation for {e}.", { n: st.notSent, e: n }), link: link + "/guests", pri: 3 });
      if (d <= 14 && st.pending && st.guests) out.push({ key: ev.id + ":pend:" + st.pending, icon: "🙋", text: t("{n} guests haven't replied for {e}.", { n: st.pending, e: n }), link: link + "/guests", pri: 3 });
      if (d <= 14 && st.outstanding > 0) out.push({ key: ev.id + ":pay:" + st.outstanding, icon: "💳", text: t("{m} still to pay suppliers for {e}.", { m: money(st.outstanding), e: n }), link: link + "/budget", pri: 4 });
      var late = Store.list("tasks", ev.id).filter(function (x) { var due = C.taskDue(ev, x); return x.status !== "done" && !x.done && due && due < today; });
      if (late.length) out.push({ key: ev.id + ":late:" + late.length, icon: "📝", text: t("{n} tasks overdue for {e}: {t}", { n: late.length, e: n, t: late[0].title + (late.length > 1 ? "…" : "") }), link: link + "/tasks", pri: 3 });
      if (!ev.invite && d <= 60) out.push({ key: ev.id + ":noinv", icon: "💌", text: t("Design the invitation for {e}.", { e: n }), link: link + "/invite", pri: 4 });
      (C.reminderHooks || []).forEach(function (h) { try { h(ev, d, st).forEach(function (r) { out.push(r); }); } catch (e) { console.error(e); } });
    });
    (Store.announcements || []).forEach(function (a) { out.push({ key: "ann:" + a.id, icon: "📢", text: a.title + (a.text ? ": " + a.text : ""), link: "#/help", pri: 1 }); });
    return out.filter(function (r) { return !dis[r.key]; }).sort(function (a, b) { return a.pri - b.pri; });
  }
  function remItem(r) { return '<a class="list-item" href="' + r.link + '" style="text-decoration:none;color:inherit"><span style="font-size:22px">' + r.icon + '</span><div class="grow small">' + esc(r.text) + "</div></a>"; }
  function renderNotifications() {
    var rem = reminders();
    var html = '<div class="row between" style="margin-bottom:12px"><h1>Reminders</h1>' + (rem.length ? '<button class="btn sm" id="clr">Clear all</button>' : "") + "</div>" +
      '<div class="card">' + (rem.length ? rem.map(function (r) { return '<div class="list-item"><span style="font-size:22px">' + r.icon + '</span><a class="grow small" href="' + r.link + '" style="color:inherit;text-decoration:none">' + esc(r.text) + '</a><button class="icon-btn" data-dis="' + esc(r.key) + '" aria-label="Dismiss">' + ic("check", ' style="width:18px"') + "</button></div>"; }).join("") : '<div class="empty"><div class="art">🔔</div>No reminders right now.</div>') + "</div>" +
      (!Store.data.settings.notify ? '<div class="card" style="display:flex;gap:12px;align-items:center;margin-top:14px"><span style="font-size:24px">📲</span><div style="flex:1"><b>Get reminders as alerts</b><div class="small muted">Even when Celebrate is closed (phone and computer app).</div></div><button class="btn gold sm" id="onN">Turn on</button></div>' : "");
    mount(shell("Reminders", html));
    $$("[data-dis]").forEach(function (b) { b.onclick = function () { Store.data.dismissed[b.dataset.dis] = Date.now(); Store.save(); render(); }; });
    var c = $("#clr"); if (c) c.onclick = function () { rem.forEach(function (r) { Store.data.dismissed[r.key] = Date.now(); }); Store.save(); render(); };
    var o = $("#onN"); if (o) o.onclick = async function () { var ok = await askNotify(); Store.data.settings.notify = ok; Store.save(); scheduleLocal(); toast(ok ? "Reminder alerts on" : "Alerts were not allowed"); render(); };
  }
  async function askNotify() {
    try {
      if (Cap && Cap.LocalNotifications) { var p = await Cap.LocalNotifications.requestPermissions(); return p.display === "granted"; }
      if ("Notification" in window) { var r = await Notification.requestPermission(); return r === "granted"; }
    } catch (e) {}
    return false;
  }
  function notifyNew() {
    var d = Store.data; if (!d || !d.settings.notify) return;
    var today = new Date().toISOString().slice(0, 10); d.notified = d.notified || {};
    var fresh = reminders().filter(function (r) { return r.pri <= 4 && d.notified[r.key] !== today; }).slice(0, 3);
    if (!fresh.length) return;
    fresh.forEach(function (r) {
      d.notified[r.key] = today;
      try {
        if (Cap && Cap.LocalNotifications) Cap.LocalNotifications.schedule({ notifications: [{ id: Math.floor(Math.random() * 2e9), title: "Celebrate", body: r.text }] });
        else if ("Notification" in window && Notification.permission === "granted" && document.hidden !== false) new Notification("Celebrate", { body: r.text, icon: "icon-192.png", tag: r.key });
      } catch (e) {}
    });
    Store.save();
  }
  /* Phone app: alerts scheduled ahead, so they arrive even when Celebrate is closed. */
  async function scheduleLocal() {
    if (!Cap || !Cap.LocalNotifications) return;
    var LN = Cap.LocalNotifications;
    try {
      var pend = await LN.getPending(); if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(function (n) { return { id: n.id }; }) });
      if (!Store.data || !Store.data.settings.notify) return;
      var list = [], now = Date.now(), n = 1;
      upcoming().forEach(function (ev) {
        var t = Store.eventTime(ev);
        [[30, "30 days to "], [7, "One week to "], [1, "Tomorrow: "], [0, "Today: "]].forEach(function (x) {
          var at = new Date(t); at.setDate(at.getDate() - x[0]); at.setHours(x[0] === 0 ? 7 : 9, 0, 0, 0);
          if (at.getTime() > now) list.push({ id: n++, title: "Celebrate", body: x[1] + ev.name + (x[0] === 0 ? " 🎉" : ""), schedule: { at: at, allowWhileIdle: true } });
        });
      });
      if (list.length) await LN.schedule({ notifications: list.slice(0, 60) });
    } catch (e) {}
  }

  /* =====================================================================
     PUBLIC RSVP PAGE (opened by guests from the link or QR code)
     ===================================================================== */
  function renderRsvp(data) {
    var p; try { p = JSON.parse(unb64url(data)); } catch (e) { p = null; }
    if (!p) { mount('<div class="rsvp"><div class="card"><h2>This link is not complete</h2><p class="muted">Ask the host to send the invitation again.</p></div></div>'); return; }
    var lg = p.lg;
    if (lg && !Store.user) I18N.use(lg); // a guest sees the page in the invitation's language
    var T = I18N.t, L = I18N.lang, ans = null, count = p.c || 1;
    var past = p.d && Store.eventTime({ date: p.d, time: p.tm }) < Date.now();
    mount('<div class="rsvp"><div class="card"><img src="logo.svg" alt="" style="width:48px;height:48px"><div class="small muted" style="letter-spacing:2px;text-transform:uppercase;margin-top:8px">' + esc(Invite.titleFor(p.t, L)) + '</div><div class="script">' + esc(p.x || p.n) + "</div>" +
      (p.g ? '<p style="margin:0 0 10px">' + esc(p.c > 1 ? T("Dear {n}, you are invited ({c} people).", { n: p.g, c: p.c }) : T("Dear {n}, you are invited.", { n: p.g })) + "</p>" : "") +
      '<div class="small" style="line-height:1.8">📅 <b>' + esc(Invite.fmtDate(p.d, L)) + "</b>" + (p.tm ? "<br>⏰ " + esc(Invite.fmtTime(p.tm, L)) : "") + (p.l ? "<br>📍 " + esc(p.l) : "") + "</div>" +
      (p.d && !past ? '<div style="margin-top:14px">' + countdownHtml({ date: p.d, time: p.tm }, true) + "</div>" : "") +
      (past ? '<p class="muted" style="margin-top:16px">This celebration has already taken place.</p>' :
        '<h3 style="margin-top:20px">Will you attend?</h3><div class="answers"><button data-a="Y"><span>🥳</span>Yes</button><button data-a="M"><span>🤔</span>Maybe</button><button data-a="N"><span>😔</span>No</button></div>' +
        '<div id="cnt" class="hidden"><label class="field" style="text-align:left"><span>How many people are coming (including you)?</span><input class="input" type="number" min="1" max="20" id="cntIn" value="' + count + '"></label></div>' +
        (p.g ? "" : '<label class="field" style="text-align:left"><span>Your name</span><input class="input" id="nm"></label>') +
        '<label class="field" style="text-align:left"><span>Message to the host (optional)</span><textarea class="input" id="msg" rows="2"></textarea></label>' +
        (p.e && Store.online ? '<button class="btn gold block" id="sendL" disabled>' + ic("check") + "Send my reply</button>" + '<button class="btn block" id="sendR" disabled style="margin-top:6px">' + ic("wa") + "Also tell the host on WhatsApp</button>" : '<button class="btn gold block" id="sendR" disabled>' + ic("wa") + "Send my reply</button>") + (p.p ? '<button class="btn block ghost" id="sendS" disabled style="margin-top:6px">' + ic("sms") + "Reply by SMS</button>" : "")) +
      (p.i ? '<div class="entry-pass"><h3>🎟️ ' + esc(T("Your entry pass")) + '</h3><canvas id="passQr" width="220" height="220"></canvas><div class="pass-code">' + esc(p.i.toUpperCase()) + '</div><p class="tiny muted">' + esc(T("Show this at the entrance on the day. Take a screenshot to keep it.")) + "</p></div>" : "") +
      '<p class="tiny muted" style="margin-top:18px">Made with Celebrate – Events &amp; Memories</p></div></div>');
    if (p.i) { var pq = $("#passQr"); if (pq) Invite.drawQR(pq.getContext("2d"), "CELEBRATE:" + (p.e || "x") + ":" + p.i, 0, 0, 220, "#2B2622", "#FFFFFF"); }
    tick();
    $$("[data-a]").forEach(function (b) { b.onclick = function () { ans = b.dataset.a; $$("[data-a]").forEach(function (x) { x.classList.toggle("on", x === b); }); $("#cnt").classList.toggle("hidden", ans !== "Y"); $$("#sendR,#sendS,#sendL").forEach(function (x) { x.disabled = false; }); }; });
    function reply() {
      var name = p.g || ($("#nm") && $("#nm").value.trim()) || T("A guest"), n = Math.max(1, +($("#cntIn").value) || 1), m = $("#msg").value.trim();
      var word = { Y: "✅ " + (n > 1 ? T("Yes, I will attend ({n} people)", { n: n }) : T("Yes, I will attend")), M: "🤔 " + T("Maybe, I will confirm later"), N: "❌ " + T("Sorry, I can't attend") }[ans];
      return T("RSVP for {e}", { e: p.n || T("your celebration") }) + "\n" + word + "\n— " + name + (m ? "\n\n" + m : "") + (p.i ? "\n\nRSVP-" + p.i + "-" + ans + (ans === "Y" ? n : "") : "");
    }
    function live() {
      if (!p.e) return;
      var n = Math.max(1, +($("#cntIn").value) || 1);
      Store.sendRsvp(p.e, { g: p.i || "", name: p.g || ($("#nm") && $("#nm").value.trim()) || "", answer: { Y: "yes", M: "maybe", N: "no" }[ans], count: ans === "Y" ? n : 0, msg: $("#msg").value.trim() }).then(function (ok) {
        if (ok) { var c = $(".rsvp .card"); if (c && !$("#liveOk")) c.insertAdjacentHTML("beforeend", '<p id="liveOk" style="color:var(--ok);font-weight:600">' + esc(T("Your reply has been received. Thank you! 💛")) + "</p>"); }
      });
    }
    var sl = $("#sendL"); if (sl) sl.onclick = function () { live(); sl.disabled = true; };
    var sr = $("#sendR"); if (sr) sr.onclick = function () { live(); openUrl(waLink(p.p || "", reply())); thank(); };
    var ss = $("#sendS"); if (ss) ss.onclick = function () { openUrl(smsLink(p.p, reply())); thank(); };
    function thank() { setTimeout(function () { var c = $(".rsvp .card"); if (c) c.insertAdjacentHTML("beforeend", '<p style="color:var(--ok);font-weight:600">' + esc(T("Thank you! Press send in WhatsApp/SMS so {h} gets your reply. 💛", { h: p.h ? p.h.split(" ")[0] : T("the host") })) + "</p>"); }, 600); }
  }

  /* ---------- live countdowns ---------- */
  function tick() {
    $$("[data-countdown]").forEach(function (el) {
      var ms = Math.max(0, +el.dataset.countdown - Date.now()), s = Math.floor(ms / 1000);
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var b = el.querySelector('[data-u="' + k + '"]'); if (b) b.textContent = k === "d" ? v[k] : String(v[k]).padStart(2, "0"); });
    });
  }
  setInterval(tick, 1000);

  window.App = { toast: toast, render: render };
  if (Cap && Cap.App) Cap.App.addListener("backButton", function () { if ($(".overlay")) closeSheet(); else if (location.hash && location.hash !== "#/home" && location.hash !== "#/") history.back(); else Cap.App.exitApp(); });

  /* everything other files need */
  var C = window.C = window.C || {};
  Object.assign(C, { $: $, $$: $$, esc: esc, ic: ic, I: I, toast: toast, sheet: sheet, closeSheet: closeSheet, confirmSheet: confirmSheet, formData: formData, field: field,
    money: money, num: num, cur: cur, niceDate: niceDate, niceTime: niceTime, initials: initials, plural: plural, daysLeft: daysLeft, typeOf: typeOf, TYPES: TYPES, CATS: CATS, EXP_CATS: EXP_CATS,
    readImage: readImage, pickFile: pickFile, saveFile: saveFile, shareFile: shareFile, openUrl: openUrl, waLink: waLink, smsLink: smsLink, phoneDigits: phoneDigits, parseContacts: parseContacts,
    eventStats: eventStats, upcoming: upcoming, planFor: planFor, rsvpUrl: rsvpUrl, render: render, mount: mount, shell: shell, go: go, upgradeSheet: upgradeSheet, bindTaskChecks: bindTaskChecks, budgetMini: budgetMini,
    get route() { return route; }, reminders: reminders, Cap: Cap, printHtml: printHtml, scheduleLocal: scheduleLocal, askNotify: askNotify });
  C.tabs = C.tabs || {}; C.routes = C.routes || {}; C.reminderHooks = C.reminderHooks || [];

  /* draw again when data changes (another committee member's update), but never while someone is typing */
  var pending = false;
  function softRender() {
    var a = document.activeElement;
    if (a && root.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.nodeName)) { pending = true; return; }
    if ($(".overlay")) { pending = true; return; }
    var y = window.scrollY; render(); window.scrollTo(0, y);
  }
  root.addEventListener("focusout", function () { if (pending) setTimeout(function () { if (pending) { pending = false; softRender(); } }, 300); });
  new MutationObserver(function () { if (pending && !$(".overlay")) { pending = false; setTimeout(softRender, 50); } }).observe(document.body, { childList: true });
  var lastUser = null;
  Store.onChange(function () { var u = Store.user ? Store.user.id : null; if (u !== lastUser) { lastUser = u; render(); scheduleLocal(); return; } softRender(); });
  Store.on("taskDone", function (tk) { toast(t("{p} completed: {t}", { p: (tk.doneBy && tk.doneBy.name) || "", t: tk.title })); });
  Store.on("rsvp", function (r) { toast(t("New RSVP: {n}", { n: r.name || "" })); });
  Store.on("error", function (e) { if (e && /permission/i.test(e.code || e.message || "")) toast("The online database refused this change. Ask the app owner to publish the latest rules."); });

  function boot() {
    root.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center"><img src="logo.svg" alt="" style="width:72px;height:72px;opacity:.85"></div>';
    Store.ready.then(function () { lastUser = Store.user ? Store.user.id : null; render(); scheduleLocal(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);
})();
