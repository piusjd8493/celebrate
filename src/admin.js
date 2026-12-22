/* Celebrate Admin – for the app owner: approve plan payments, make codes, see users and events,
 * post news, answer support messages and set prices. Sign in with the email account listed in admins/<uid>
 * (the same admin account as Tanza Admin). */
(function () {
  "use strict";
  var root = document.getElementById("app");
  var cfg = window.CELEBRATE_FIREBASE, fb = firebase.initializeApp(cfg, "celadmin"), db = fb.firestore(), auth = fb.auth();
  if (window.CELEBRATE_EMULATOR) { db.useEmulator("127.0.0.1", 8081); auth.useEmulator("http://127.0.0.1:9099"); }
  var PLANS = { standard: "Standard", premium: "Premium", business: "Business" };
  var DEFAULT_PRICES = { standard: 9900, premium: 24900, business: 39900 };
  var S = { tab: "home", payreqs: [], support: [], news: [], codes: [], lic: {}, users: null, events: null, seller: {}, q: "", payFilter: "pending", supFilter: "open" };
  var subs = [], firstLoad = {};

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "TSh " + Math.round(+n || 0).toLocaleString("en-US"); }
  function when(ms) { if (!ms) return "—"; var d = new Date(ms); return d.toLocaleDateString(I18N.locale(), { day: "numeric", month: "short", year: "numeric" }) + " " + d.toTimeString().slice(0, 5); }
  function day(ms) { return ms ? new Date(ms).toLocaleDateString(I18N.locale(), { day: "numeric", month: "short", year: "numeric" }) : "—"; }
  function toast(m) { var t = $(".toast"); if (t) t.remove(); t = document.createElement("div"); t.className = "toast"; t.textContent = I18N.t(m); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function sheet(html, after) {
    closeSheet(); var o = document.createElement("div"); o.className = "overlay"; o.innerHTML = '<div class="sheet">' + html + "</div>";
    o.addEventListener("click", function (e) { if (e.target === o || e.target.closest("[data-close]")) closeSheet(); });
    document.body.appendChild(o); I18N.apply(o); if (after) after(o);
  }
  function closeSheet() { var o = $(".overlay"); if (o) o.remove(); }
  function code(n) { var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = ""; for (var i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function wa(phone, text) { var p = String(phone || "").replace(/\D/g, ""); var u = "https://wa.me/" + p + "?text=" + encodeURIComponent(text); window.open(u, "_blank"); }
  function err(e) { console.warn(e); toast((e && e.code === "permission-denied") ? "The database refused this. Check that the Celebrate rules are published and this account is in admins." : (e && e.message) || "Something went wrong"); }

  /* ------------------------------------------------------------ sign in */
  function renderLogin(msg) {
    root.innerHTML = '<div class="auth" style="grid-template-columns:1fr"><div class="form-side"><form class="auth-box" id="lf"><div class="mob-hero" style="display:block"><img src="logo.svg" alt=""><h1>Celebrate Admin</h1><p>For the app owner</p><div style="margin-top:8px">' + langSel() + '</div></div>' +
      '<label class="field"><span>Admin email</span><input class="input" name="email" type="email" autocomplete="username" required></label>' +
      '<label class="field"><span>Password</span><input class="input" name="pw" type="password" autocomplete="current-password" required></label>' +
      '<div class="error" id="err">' + esc(msg || "") + '</div><button class="btn gold block">Sign in</button>' +
      '<p class="tiny muted" style="text-align:center">Use the same admin account as Tanza Admin.</p></form></div></div>';
    bindLang(); I18N.apply(root);
    $("#lf").onsubmit = function (e) {
      e.preventDefault(); var f = this, b = f.querySelector("button"); b.disabled = true;
      auth.signInWithEmailAndPassword(f.email.value.trim(), f.pw.value).catch(function (x) {
        b.disabled = false; $("#err").textContent = /invalid|wrong|not-found/.test(x.code || "") ? I18N.t("Wrong email or password.") : x.message;
      });
    };
  }
  auth.onAuthStateChanged(function (u) {
    subs.forEach(function (f) { try { f(); } catch (e) {} }); subs = [];
    if (!u || u.isAnonymous) return renderLogin();
    root.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center"><img src="logo.svg" style="width:64px;opacity:.8" alt=""></div>';
    db.collection("admins").doc(u.uid).get().then(function (s) {
      if (!s.exists) { auth.signOut(); renderLogin("This account is not an admin. Add its uid to the admins collection in the Firebase console."); return; }
      start();
    }).catch(function (e) { auth.signOut(); renderLogin(e.code === "permission-denied" ? "This account is not an admin." : e.message); });
  });

  /* ------------------------------------------------------------ live data */
  function listen(q, key, map) {
    subs.push(q.onSnapshot(function (snap) {
      var list = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      if (key === "payreqs" && firstLoad.payreqs) { var newOnes = list.filter(function (r) { return r.status === "pending" && !S.payreqs.some(function (o) { return o.id === r.id; }); }); if (newOnes.length) toast(I18N.t("New payment: {n}", { n: newOnes[0].name + " " + money(newOnes[0].amount) })); }
      if (key === "support" && firstLoad.support) { var nm = list.filter(function (r) { return r.seenAdmin === false || (!r.replies || !r.replies.length) && !S.support.some(function (o) { return o.id === r.id; }); }); if (nm.length > 0 && list.length > S.support.length) toast(I18N.t("New message from {n}", { n: list[0].name })); }
      S[key] = map ? map(list) : list; firstLoad[key] = true; draw();
    }, err));
  }
  function start() {
    listen(db.collection("cel_payreqs").orderBy("at", "desc").limit(300), "payreqs");
    listen(db.collection("cel_support").orderBy("at", "desc").limit(300), "support");
    listen(db.collection("cel_announce"), "news", function (l) { return l.sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); });
    listen(db.collection("cel_codes").limit(500), "codes", function (l) { return l.sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); });
    listen(db.collection("cel_licenses"), "lic", function (l) { var o = {}; l.forEach(function (x) { o[x.id] = x; }); return o; });
    subs.push(db.collection("cel_config").doc("seller").onSnapshot(function (s) { S.seller = s.exists ? s.data() : {}; draw(); }, err));
    loadUsers(); loadEvents();
    draw();
  }
  function loadUsers() { return db.collection("cel_users").limit(2000).get().then(function (s) { S.users = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return (b.created || 0) - (a.created || 0); }); draw(); }).catch(err); }
  function loadEvents() { return db.collection("cel_events").limit(1000).get().then(function (s) { S.events = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return (b.created || 0) - (a.created || 0); }); draw(); }).catch(err); }

  /* ------------------------------------------------------------ drawing */
  var drawTimer = null;
  function draw() {
    clearTimeout(drawTimer);
    drawTimer = setTimeout(function () {
      var a = document.activeElement; if ($(".overlay") || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.nodeName) && root.contains(a))) { drawTimer = setTimeout(draw, 1500); return; }
      render();
    }, 50);
  }
  function pendingPays() { return S.payreqs.filter(function (r) { return r.status === "pending"; }); }
  function openSupport() { return S.support.filter(function (r) { return r.status !== "closed" && !(r.replies || []).length || (r.status !== "closed" && (r.replies || []).slice(-1)[0] && (r.replies || []).slice(-1)[0].from === "user"); }); }
  function render() {
    var tabs = [["home", "Dashboard"], ["pay", "Payments", pendingPays().length], ["codes", "Codes"], ["users", "Users"], ["events", "Events"], ["news", "News"], ["support", "Support", openSupport().length], ["settings", "Prices & settings"]];
    var view = { home: vHome, pay: vPay, codes: vCodes, users: vUsers, events: vEvents, news: vNews, support: vSupport, settings: vSettings }[S.tab] || vHome;
    var v = view();
    document.title = (pendingPays().length ? "(" + pendingPays().length + ") " : "") + "Celebrate Admin";
    root.innerHTML = '<div class="adm-wrap"><div class="adm-head"><img src="logo.svg" alt=""><div style="flex:1"><h1 style="margin:0;font-size:24px">Celebrate Admin</h1><div class="tiny muted">' + esc(auth.currentUser.email) + '</div></div>' + langSel() + '<button class="btn sm" id="out">Sign out</button></div>' +
      '<div class="adm-tabs">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? "on" : "") + '">' + t[1] + (t[2] ? '<span class="n">' + t[2] + "</span>" : "") + "</button>"; }).join("") + "</div>" + v.html + "</div>";
    $$("[data-tab]").forEach(function (b) { b.onclick = function () { S.tab = b.dataset.tab; render(); window.scrollTo(0, 0); }; });
    $("#out").onclick = function () { auth.signOut(); };
    bindLang(); I18N.apply(root);
    if (v.bind) v.bind();
  }

  /* the admin app speaks the same 6 languages as Celebrate */
  function langSel() { return '<select class="input" id="lang" data-noi18n aria-label="Language" style="width:auto;padding:6px 10px;font-size:14px">' + I18N.LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (I18N.lang === l[0] ? " selected" : "") + ">" + l[1] + "</option>"; }).join("") + "</select>"; }
  function bindLang() { var l = $("#lang"); if (l) l.onchange = function () { I18N.set(l.value); if (auth.currentUser && S.tab) render(); else renderLogin(); }; }
  function userLang(uid) { var u = (S.users || []).find(function (x) { return x.id === uid; }); return (u && u.lang) || I18N.lang; }
  function stat(n, label, gold) { return '<div class="stat' + (gold ? " gold" : "") + '"><b>' + n + "</b><span>" + label + "</span></div>"; }
  function activeLic() { var now = Date.now(); return Object.keys(S.lic).map(function (k) { return S.lic[k]; }).filter(function (l) { return l.until > now; }); }

  function vHome() {
    var now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    var approved = S.payreqs.filter(function (r) { return r.status === "approved"; });
    var month = approved.filter(function (r) { return (r.approvedAt || r.at) >= m0; }).reduce(function (s, r) { return s + (+r.amount || 0); }, 0);
    var all = approved.reduce(function (s, r) { return s + (+r.amount || 0); }, 0);
    var byPlan = {}; activeLic().forEach(function (l) { byPlan[l.plan] = (byPlan[l.plan] || 0) + 1; });
    var upcoming = (S.events || []).filter(function (e) { return e.date && e.date >= new Date().toISOString().slice(0, 10); }).length;
    var html = '<div class="grid g4">' + stat(S.users ? S.users.length : "…", "Users", true) + stat(S.events ? S.events.length : "…", I18N.t("Events ({n} upcoming)", { n: upcoming })) + stat(activeLic().length, "Paid plans active") + stat(pendingPays().length, "Payments to approve") + "</div>" +
      '<div class="grid g4" style="margin-top:10px">' + stat(money(month), "Received this month") + stat(money(all), "Received in total") + stat(openSupport().length, "Messages to answer") + stat(S.codes.filter(function (c) { return !c.used; }).length, "Unused codes") + "</div>" +
      '<div class="grid md-g2" style="margin-top:14px;align-items:start"><div class="card" style="margin:0"><h3>Payments waiting</h3>' + (pendingPays().length ? pendingPays().slice(0, 6).map(payRow).join("") : '<p class="small muted">Nothing waiting.</p>') + "</div>" +
      '<div class="card" style="margin:0"><h3>Paid plans</h3>' + Object.keys(PLANS).map(function (k) { return '<div class="list-item"><div class="grow">' + PLANS[k] + "</div><b>" + (byPlan[k] || 0) + "</b></div>"; }).join("") +
      '<h3 style="margin-top:16px">Newest users</h3>' + (S.users || []).slice(0, 6).map(function (u) { return '<div class="list-item"><div class="avatar">' + esc((u.name || "?").slice(0, 2).toUpperCase()) + '</div><div class="grow"><b>' + esc(u.name) + '</b><div class="tiny muted">' + esc(u.login) + " · " + day(u.created) + "</div></div></div>"; }).join("") + "</div></div>";
    return { html: html, bind: bindPayRows };
  }

  /* ------------------------------------------------------------ payments */
  function payRow(r) {
    var st = { pending: ["Waiting", "warn"], approved: ["Approved", "ok"], rejected: ["Rejected", "bad"] }[r.status] || ["?", ""];
    return '<div class="list-item" style="align-items:flex-start"><div class="grow"><b>' + esc(r.name) + " · " + esc(PLANS[r.plan] || r.plan) + " × " + (r.months || 1) + '</b><div class="small">' + money(r.amount) + " · " + esc(r.method || "") + ' · <span class="code">' + esc(r.txn || "") + '</span></div><div class="tiny muted">' + esc(r.login || "") + (r.payPhone ? " · paid from " + esc(r.payPhone) : "") + " · " + when(r.at) + "</div>" + (r.note ? '<div class="tiny">' + esc(r.note) + "</div>" : "") + "</div>" +
      (r.status === "pending" ? '<div class="row" style="gap:6px"><button class="btn sm" data-rej="' + r.id + '">Reject</button><button class="btn sm gold" data-ok="' + r.id + '">Approve</button></div>' : '<span class="badge ' + st[1] + '">' + st[0] + "</span>") + "</div>";
  }
  function bindPayRows() {
    $$("[data-ok]").forEach(function (b) { b.onclick = function () { approve(S.payreqs.find(function (r) { return r.id === b.dataset.ok; })); }; });
    $$("[data-rej]").forEach(function (b) { b.onclick = function () { reject(S.payreqs.find(function (r) { return r.id === b.dataset.rej; })); }; });
  }
  function addDays(uid, plan, days, extra) {
    var ref = db.collection("cel_licenses").doc(uid);
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (s) {
        var cur = s.exists ? s.data() : null, base = Math.max(Date.now(), cur && cur.until > Date.now() ? cur.until : 0);
        tx.set(ref, Object.assign({ until: base + days * 864e5, plan: plan, at: Date.now(), by: "admin" }, extra || {}), { merge: true });
        return base + days * 864e5;
      });
    });
  }
  function approve(r) {
    if (!r) return;
    sheet("<h2>Approve payment</h2><p>" + esc(r.name) + " paid <b>" + money(r.amount) + "</b> by " + esc(r.method) + ' (<span class="code">' + esc(r.txn) + "</span>) for <b>" + esc(PLANS[r.plan] || r.plan) + "</b>, " + (r.months || 1) + " month(s).</p>" +
      '<p class="small muted">Check the money arrived on your phone or bank first. Approving opens the plan right away.</p>' +
      '<label class="field"><span>Days to add</span><input class="input" id="days" type="number" value="' + 30 * (r.months || 1) + '"></label>' +
      '<label class="field"><span>Message to the user (optional)</span><input class="input" id="note" placeholder="Thank you!"></label>' +
      '<div class="actions"><button class="btn" data-close>Cancel</button><button class="btn gold" id="go">Approve</button></div>', function (s) {
        $("#go", s).onclick = function () {
          var b = this; b.disabled = true; var days = +$("#days", s).value || 30, note = $("#note", s).value.trim();
          addDays(r.uid, r.plan, days, { name: r.name || "", login: r.login || "", ref: r.id }).then(function (until) {
            return db.collection("cel_payreqs").doc(r.id).update({ status: "approved", approvedAt: Date.now(), days: days, until: until, note: note || "Approved. Thank you!" }).then(function () {
              closeSheet(); toast(I18N.t("Approved. {p} until {d}", { p: I18N.t(PLANS[r.plan]), d: day(until) }));
              var ph = r.payPhone || r.phone; if (ph) setTimeout(function () { if (confirm(I18N.t("Tell {n} on WhatsApp?", { n: r.name }))) { var ul = userLang(r.uid); wa(ph, I18N.tl(ul, "Hello {n}, your Celebrate {p} plan is now active until {d}. Thank you!", { n: r.name, p: I18N.tl(ul, PLANS[r.plan] || r.plan), d: day(until) })); } }, 300);
            });
          }).catch(function (e) { b.disabled = false; err(e); });
        };
      });
  }
  function reject(r) {
    if (!r) return;
    sheet("<h2>Reject payment</h2><p>" + esc(r.name) + " · " + money(r.amount) + ' · <span class="code">' + esc(r.txn) + '</span></p><label class="field"><span>Reason (the user sees it)</span><input class="input" id="why" value="We could not find this payment. Check the transaction code."></label><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn danger" id="go">Reject</button></div>', function (s) {
      $("#go", s).onclick = function () { db.collection("cel_payreqs").doc(r.id).update({ status: "rejected", rejectedAt: Date.now(), note: $("#why", s).value.trim() }).then(function () { closeSheet(); toast("Rejected"); }).catch(err); };
    });
  }
  function vPay() {
    var list = S.payreqs.filter(function (r) { return S.payFilter === "all" || r.status === S.payFilter; });
    var html = '<div class="chips" style="margin-bottom:12px">' + [["pending", "Waiting"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]].map(function (f) { return '<button class="chip' + (S.payFilter === f[0] ? " on" : "") + '" data-pf="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      '<div class="card">' + (list.length ? list.map(payRow).join("") : '<p class="muted small">Nothing here.</p>') + "</div>";
    return { html: html, bind: function () { bindPayRows(); $$("[data-pf]").forEach(function (b) { b.onclick = function () { S.payFilter = b.dataset.pf; render(); }; }); } };
  }

  /* ------------------------------------------------------------ codes */
  function vCodes() {
    var html = '<div class="grid md-g2" style="align-items:start"><form class="card" id="cf" style="margin:0"><h3>Make codes</h3><p class="small muted" style="margin-top:0">Give a code to someone who paid you directly, or as a gift. Each code works once.</p>' +
      '<label class="field"><span>Plan</span><select class="input" name="plan">' + Object.keys(PLANS).map(function (k) { return '<option value="' + k + '">' + PLANS[k] + "</option>"; }).join("") + "</select></label>" +
      '<div class="grid g2" style="gap:0 10px"><label class="field"><span>Days</span><input class="input" name="days" type="number" value="30" min="1"></label><label class="field"><span>How many codes</span><input class="input" name="n" type="number" value="1" min="1" max="50"></label></div>' +
      '<label class="field"><span>Note (who it is for)</span><input class="input" name="note"></label><button class="btn gold">Make codes</button></form>' +
      '<div class="card" style="margin:0"><h3>Codes</h3><div class="tw"><table class="t"><tr><th>Code</th><th>Plan</th><th>Status</th><th></th></tr>' +
      S.codes.slice(0, 200).map(function (c) {
        return "<tr><td><span class=\"code\">" + esc(c.id) + '</span><div class="tiny muted">' + esc(c.note || "") + "</div></td><td>" + esc(PLANS[c.plan] || c.plan) + " · " + c.days + 'd</td><td>' + (c.used ? '<span class="badge">Used</span><div class="tiny muted">' + esc(c.usedBy || "") + " " + day(c.usedAt) + "</div>" : '<span class="badge ok">Unused</span>') + "</td><td>" +
          (c.used ? "" : '<button class="btn sm" data-cp="' + esc(c.id) + '">Copy</button> <button class="btn sm danger ghost" data-cdel="' + esc(c.id) + '">Delete</button>') + "</td></tr>";
      }).join("") + "</table></div></div></div>";
    return { html: html, bind: function () {
      $("#cf").onsubmit = function (e) {
        e.preventDefault(); var f = this, n = Math.min(50, Math.max(1, +f.n.value || 1)), days = Math.max(1, +f.days.value || 30), batch = db.batch(), made = [];
        for (var i = 0; i < n; i++) { var c = "CEL-" + code(4) + "-" + code(3); made.push(c); batch.set(db.collection("cel_codes").doc(c), { plan: f.plan.value, days: days, used: "", note: f.note.value.trim(), at: Date.now() }); }
        batch.commit().then(function () {
          sheet("<h2>" + made.length + " code(s) made</h2><textarea class=\"input code\" rows=\"" + Math.min(10, made.length + 1) + "\" readonly>" + made.join("\n") + '</textarea><p class="small muted">The user opens Plans in Celebrate and types the code under "Have a code?".</p><div class="actions"><button class="btn" id="cpy">Copy</button><button class="btn gold" data-close>Done</button></div>', function (s) {
            $("#cpy", s).onclick = function () { navigator.clipboard.writeText(made.join("\n")).then(function () { toast("Copied"); }); };
          });
        }).catch(err);
      };
      $$("[data-cp]").forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(b.dataset.cp).then(function () { toast(I18N.t("Copied {c}", { c: b.dataset.cp })); }); }; });
      $$("[data-cdel]").forEach(function (b) { b.onclick = function () { if (confirm("Delete code " + b.dataset.cdel + "?")) db.collection("cel_codes").doc(b.dataset.cdel).delete().catch(err); }; });
    } };
  }

  /* ------------------------------------------------------------ users */
  function planOf(uid) { var l = S.lic[uid]; return l && l.until > Date.now() ? (PLANS[l.plan] || l.plan) + " until " + day(l.until) : "Free"; }
  function vUsers() {
    if (!S.users) return { html: '<div class="card"><p class="muted">Loading users…</p></div>' };
    var q = S.q.toLowerCase(), list = S.users.filter(function (u) { return !q || (u.name + " " + u.login + " " + (u.phone || "")).toLowerCase().indexOf(q) >= 0; });
    var evCount = {}; (S.events || []).forEach(function (e) { (e.memberUids || []).forEach(function (m) { evCount[m] = (evCount[m] || 0) + 1; }); });
    var html = '<div class="row" style="margin-bottom:12px"><input class="input" id="q" placeholder="Search name, phone or email" value="' + esc(S.q) + '"><button class="btn" id="rl">Refresh</button></div>' +
      '<div class="card"><p class="small muted" style="margin-top:0">' + esc(I18N.t("{n} of {t} users", { n: list.length, t: S.users.length })) + '</p><div class="tw"><table class="t"><tr><th>Name</th><th>Login</th><th>Type</th><th>Plan</th><th>Events</th><th>Joined</th><th></th></tr>' +
      list.slice(0, 300).map(function (u) {
        return "<tr><td><b>" + esc(u.name) + "</b>" + (u.business && u.business.name ? '<div class="tiny muted">' + esc(u.business.name) + " · " + esc(u.business.category || "") + "</div>" : "") + "</td><td>" + esc(u.login) + "</td><td>" + (u.role === "provider" ? "Service provider" : "Customer") + "</td><td>" + esc(planOf(u.id)) + "</td><td>" + (evCount[u.id] || 0) + "</td><td>" + day(u.created) + '</td><td><button class="btn sm" data-give="' + u.id + '">Give plan</button></td></tr>';
      }).join("") + "</table></div></div>";
    return { html: html, bind: function () {
      var qi = $("#q"); qi.oninput = function () { S.q = this.value; clearTimeout(qi.t); qi.t = setTimeout(function () { render(); var n = $("#q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
      $("#rl").onclick = function () { loadUsers(); loadEvents(); toast("Refreshing…"); };
      $$("[data-give]").forEach(function (b) { b.onclick = function () { give(S.users.find(function (u) { return u.id === b.dataset.give; })); }; });
    } };
  }
  function give(u) {
    var l = S.lic[u.id];
    sheet("<h2>" + esc(I18N.t("Plan for {n}", { n: u.name })) + '</h2><p class="small muted">' + esc(I18N.t("Now: {p}", { p: planOf(u.id) })) + '</p><label class="field"><span>Plan</span><select class="input" id="pl">' + Object.keys(PLANS).map(function (k) { return '<option value="' + k + '"' + (l && l.plan === k ? " selected" : "") + ">" + PLANS[k] + "</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span>Days to add</span><input class="input" id="dd" type="number" value="30"></label><div class="actions">' + (l && l.until > Date.now() ? '<button class="btn danger" id="end">End plan now</button>' : "") + '<button class="btn" data-close>Cancel</button><button class="btn gold" id="go">Save</button></div>', function (s) {
        $("#go", s).onclick = function () { addDays(u.id, $("#pl", s).value, +$("#dd", s).value || 30, { name: u.name || "", login: u.login || "" }).then(function (until) { closeSheet(); toast(I18N.t("Plan until {d}", { d: day(until) })); }).catch(err); };
        var e = $("#end", s); if (e) e.onclick = function () { db.collection("cel_licenses").doc(u.id).set({ until: Date.now(), by: "admin", at: Date.now() }, { merge: true }).then(function () { closeSheet(); toast("Plan ended"); }).catch(err); };
      });
  }

  /* ------------------------------------------------------------ events */
  function vEvents() {
    if (!S.events) return { html: '<div class="card"><p class="muted">Loading events…</p></div>' };
    var names = {}; (S.users || []).forEach(function (u) { names[u.id] = u.name; });
    var types = {}; S.events.forEach(function (e) { types[e.type] = (types[e.type] || 0) + 1; });
    var html = '<div class="chips" style="margin-bottom:12px">' + Object.keys(types).map(function (k) { return '<span class="chip">' + esc(k) + " · " + types[k] + "</span>"; }).join("") + "</div>" +
      '<div class="card"><p class="small muted" style="margin-top:0">Only the summary is shown here. Guest lists, contributions and payments stay private to each committee.</p><div class="tw"><table class="t"><tr><th>Event</th><th>Date</th><th>Organiser</th><th>Committee</th><th>Created</th></tr>' +
      S.events.slice(0, 500).map(function (e) { return "<tr><td><b>" + esc(e.name) + '</b><div class="tiny muted">' + esc(e.type || "") + (e.location ? " · " + esc(e.location) : "") + "</div></td><td>" + esc(e.date || "") + "</td><td>" + esc(names[e.owner] || (e.members && e.members[e.owner] && e.members[e.owner].name) || "") + "</td><td>" + (e.memberUids || []).length + "</td><td>" + day(e.created) + "</td></tr>"; }).join("") + "</table></div></div>";
    return { html: html };
  }

  /* ------------------------------------------------------------ news */
  function vNews() {
    var html = '<div class="grid md-g2" style="align-items:start"><form class="card" id="nf" style="margin:0"><h3>Post news to every user</h3><p class="small muted" style="margin-top:0">Shows on the Home page, in Reminders and on the Help page of the app.</p>' +
      '<label class="field"><span>Title</span><input class="input" name="title" required placeholder="e.g. New: wedding video invitations"></label><label class="field"><span>Text</span><textarea class="input" name="text" rows="4"></textarea></label><button class="btn gold">Post</button></form>' +
      '<div class="card" style="margin:0"><h3>Posted</h3>' + (S.news.length ? S.news.map(function (n) { return '<div class="list-item" style="align-items:flex-start"><div class="grow"><b>' + esc(n.title) + '</b><div class="small" style="white-space:pre-line">' + esc(n.text || "") + '</div><div class="tiny muted">' + when(n.at) + '</div></div><div class="row" style="gap:6px"><button class="btn sm" data-tog="' + n.id + '">' + (n.active ? "Hide" : "Show") + '</button><button class="btn sm danger ghost" data-ndel="' + n.id + '">Delete</button></div></div>'; }).join("") : '<p class="small muted">No news yet.</p>') + "</div></div>";
    return { html: html, bind: function () {
      $("#nf").onsubmit = function (e) { e.preventDefault(); var f = this; db.collection("cel_announce").add({ title: f.title.value.trim(), text: f.text.value.trim(), active: true, at: Date.now() }).then(function () { toast("Posted"); }).catch(err); f.reset(); };
      $$("[data-tog]").forEach(function (b) { b.onclick = function () { var n = S.news.find(function (x) { return x.id === b.dataset.tog; }); db.collection("cel_announce").doc(n.id).update({ active: !n.active }).catch(err); }; });
      $$("[data-ndel]").forEach(function (b) { b.onclick = function () { if (confirm("Delete this news?")) db.collection("cel_announce").doc(b.dataset.ndel).delete().catch(err); }; });
    } };
  }

  /* ------------------------------------------------------------ support */
  function vSupport() {
    var list = S.support.filter(function (m) { return S.supFilter === "all" || (S.supFilter === "open" ? m.status !== "closed" : m.status === "closed"); });
    var kinds = { help: "Question", problem: "Problem", complaint: "Complaint", idea: "Idea" };
    var html = '<div class="chips" style="margin-bottom:12px">' + [["open", "Open"], ["closed", "Solved"], ["all", "All"]].map(function (f) { return '<button class="chip' + (S.supFilter === f[0] ? " on" : "") + '" data-sf="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? list.map(function (m) {
        return '<div class="card"><div class="row between"><div><b>' + esc(m.name) + '</b> <span class="badge' + (m.kind === "complaint" ? " bad" : m.kind === "problem" ? " warn" : "") + '">' + (kinds[m.kind] || m.kind) + '</span><div class="tiny muted">' + esc(m.login) + " · " + when(m.at) + "</div></div>" + (m.status === "closed" ? '<span class="badge ok">Solved</span>' : "") + "</div>" +
          '<p style="white-space:pre-line;margin:8px 0">' + esc(m.text) + "</p>" +
          (m.replies || []).map(function (r) { return '<div class="small" style="margin:6px 0;padding:8px 10px;border-radius:10px;background:' + (r.from === "admin" ? "#FBF5EA" : "var(--ivory)") + '"><b>' + (r.from === "admin" ? "You" : esc(m.name)) + ":</b> " + esc(r.text) + ' <span class="tiny muted">' + when(r.at) + "</span></div>"; }).join("") +
          '<div class="row" style="margin-top:8px"><input class="input" data-rin="' + m.id + '" placeholder="Reply"><button class="btn gold sm" data-rep="' + m.id + '">Send</button></div>' +
          '<div class="row" style="margin-top:8px;gap:6px">' + (m.phone ? '<button class="btn sm" data-wa="' + m.id + '">WhatsApp</button>' : "") + (m.status !== "closed" ? '<button class="btn sm" data-close-m="' + m.id + '">Mark solved</button>' : '<button class="btn sm" data-open-m="' + m.id + '">Reopen</button>') + "</div></div>";
      }).join("") : '<div class="card"><p class="muted small">No messages.</p></div>');
    return { html: html, bind: function () {
      $$("[data-sf]").forEach(function (b) { b.onclick = function () { S.supFilter = b.dataset.sf; render(); }; });
      $$("[data-rep]").forEach(function (b) { b.onclick = function () { var i = $('[data-rin="' + b.dataset.rep + '"]'), v = i.value.trim(); if (!v) return; i.value = ""; i.blur(); db.collection("cel_support").doc(b.dataset.rep).update({ replies: firebase.firestore.FieldValue.arrayUnion({ from: "admin", text: v, at: Date.now() }), seenAdmin: true }).then(function () { toast("Sent"); }).catch(err); }; });
      $$("[data-close-m]").forEach(function (b) { b.onclick = function () { db.collection("cel_support").doc(b.dataset.closeM).update({ status: "closed", seenAdmin: true }).catch(err); }; });
      $$("[data-open-m]").forEach(function (b) { b.onclick = function () { db.collection("cel_support").doc(b.dataset.openM).update({ status: "open" }).catch(err); }; });
      $$("[data-wa]").forEach(function (b) { b.onclick = function () { var m = S.support.find(function (x) { return x.id === b.dataset.wa; }); wa(m.phone, I18N.tl(userLang(m.uid), "Hello {n}, this is the Celebrate team about your message: “{m}”", { n: m.name, m: m.text.slice(0, 80) })); }; });
    } };
  }

  /* ------------------------------------------------------------ settings */
  function vSettings() {
    var s = S.seller || {}, p = Object.assign({}, DEFAULT_PRICES, s.prices || {});
    var html = '<form class="card" id="sf" style="max-width:640px"><h3>Prices (TSh per month)</h3><div class="grid g3" style="gap:0 10px">' + Object.keys(PLANS).map(function (k) { return '<label class="field"><span>' + PLANS[k] + '</span><input class="input" type="number" min="0" name="p_' + k + '" value="' + (p[k] || 0) + '"></label>'; }).join("") + "</div>" +
      '<p class="tiny muted" style="margin-top:0">6 months get 10% off and 12 months 15% off in the app.</p>' +
      '<h3>How users pay you</h3><label class="field"><span>Payment instructions (shown in the app)</span><textarea class="input" name="payTo" rows="4" placeholder="M-Pesa: 0712 345 678 (' + esc(I18N.t("Your name")) + ')&#10;Airtel Money: 0688 ...&#10;Lipa namba: ...">' + esc(s.payTo || "") + "</textarea></label>" +
      '<label class="field"><span>Support WhatsApp number (with country code)</span><input class="input" name="whatsapp" placeholder="255712345678" value="' + esc(s.whatsapp || "") + '"></label>' +
      '<button class="btn gold">Save</button></form>' +
      '<div class="card" style="max-width:640px"><h3>Admin account</h3><p class="small muted">' + esc(I18N.t("Signed in as {e}. This is the same admin list as Tanza (admins collection). To add another admin, add their uid to admins in the Firebase console.", { e: auth.currentUser.email })) + "</p></div>";
    return { html: html, bind: function () {
      $("#sf").onsubmit = function (e) {
        e.preventDefault(); var f = this, prices = {};
        Object.keys(PLANS).forEach(function (k) { prices[k] = Math.max(0, +f["p_" + k].value || 0); });
        db.collection("cel_config").doc("seller").set({ prices: prices, payTo: f.payTo.value.trim(), whatsapp: f.whatsapp.value.replace(/\D/g, ""), updated: Date.now() }, { merge: true }).then(function () { toast("Saved"); }).catch(err);
      };
    } };
  }
})();
