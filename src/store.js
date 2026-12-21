/* Celebrate – accounts and data.
 * Online (Firebase, like Tanza): every committee member sees the same event live, on phone, computer and web,
 * and changes made offline are sent when the internet returns.
 * Local: when Firebase can't be reached (no settings, or the preview), everything is kept on this device.
 * The screens only talk to `Store`; all data lives in memory in D and is drawn from there. */
(function () {
  "use strict";
  var KINDS = ["guests", "contributors", "payments", "expenses", "tasks", "committee", "msgs", "rsvps", "programme", "tables", "vendors", "gifts", "issues", "chat", "meetings", "chatgroups"];
  var LKEY = "celebrate.v1", PKEY = "celebrate.prefs";
  var listeners = [], changeTimer = null;
  function changed() { clearTimeout(changeTimer); changeTimer = setTimeout(function () { listeners.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }, 60); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clean(o) { return JSON.parse(JSON.stringify(o, function (k, v) { return v === undefined ? null : v; })); }
  function code(n) { var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = ""; for (var i = 0; i < (n || 6); i++) s += a[Math.floor(Math.random() * a.length)]; return s; }

  /* per-device preferences (language, dismissed reminders, which alerts were shown) */
  var prefs = {}; try { prefs = JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch (e) {}
  function savePrefs() { try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch (e) {} }

  function blank() { var d = { events: [], settings: { currency: "TSh", country: "255", notify: false }, dismissed: prefs.dismissed || (prefs.dismissed = {}), notified: prefs.notified || (prefs.notified = {}) }; KINDS.forEach(function (k) { d[k] = []; }); return d; }
  var D = blank();
  var me = null;          // the signed-in user's profile (id = uid)
  var license = null, seller = {}, announcements = [], support = [];

  var PLANS = {
    free: { name: "Free", events: 2, guests: 50, contributors: 50, members: 3, premiumTemplates: false, watermark: true,
      perks: ["2 active events", "Up to 50 guests and 50 contributors per event", "3 committee members", "4 free invitation designs", "Budget, checklist and reminders"] },
    standard: { name: "Standard", events: 10, guests: 400, contributors: 400, members: 15, premiumTemplates: true, watermark: false,
      perks: ["10 active events", "Up to 400 guests and 400 contributors", "15 committee members", "All invitation designs, no Celebrate mark", "Contribution receipts and reports"] },
    premium: { name: "Premium", events: 1e9, guests: 1e9, contributors: 1e9, members: 1e9, premiumTemplates: true, watermark: false,
      perks: ["Unlimited events, guests and contributors", "Unlimited committee members", "Weekly and monthly reports for the committee", "Animated video invitations (coming)", "Priority support"] },
    business: { name: "Business", events: 1e9, guests: 1e9, contributors: 1e9, members: 1e9, premiumTemplates: true, watermark: false, business: true,
      perks: ["Everything in Premium", "Business profile and portfolio", "Listed in the marketplace (coming)", "For planners: manage your clients' events"] }
  };
  var DEFAULT_PRICES = { standard: 9900, premium: 24900, business: 39900 };

  /* ---------------------------------------------------------------- Firebase */
  var cfg = window.CELEBRATE_FIREBASE || {}, fb = null, db = null, auth = null;
  var online = !!(cfg.apiKey && window.firebase && /^(https?:|file:|capacitor:)/.test(location.protocol)) && !/[?&]local=1/.test(location.search);
  if (online) {
    try {
      fb = firebase.initializeApp(cfg, "celebrate"); db = fb.firestore(); auth = fb.auth();
      if (window.CELEBRATE_EMULATOR) { db.useEmulator("127.0.0.1", 8081); auth.useEmulator("http://127.0.0.1:9099"); }
      try { db.enablePersistence({ synchronizeTabs: true }).catch(function () {}); } catch (e) {}
    } catch (e) { console.warn("Firebase off:", e); online = false; }
  }
  var subs = {}, evSubs = {}; // unsubscribe functions
  function unsubAll() { Object.keys(subs).forEach(function (k) { try { subs[k](); } catch (e) {} delete subs[k]; }); Object.keys(evSubs).forEach(function (id) { detachEvent(id); }); }
  function detachEvent(id) { (evSubs[id] || []).forEach(function (f) { try { f(); } catch (e) {} }); delete evSubs[id]; KINDS.forEach(function (k) { D[k] = D[k].filter(function (x) { return x.eventId !== id; }); }); }
  function attachEvent(id) {
    if (evSubs[id]) return; evSubs[id] = [];
    KINDS.forEach(function (k) { listenKind(id, k, 0); });
  }
  /* a brand-new event may not have reached the server yet: if the database refuses at first, try again a few times */
  function listenKind(id, k, tries) {
    if (!evSubs[id]) return;
    var q = db.collection("cel_events").doc(id).collection(k);
    if (k === "chat") q = q.orderBy("at", "desc").limit(400);
    var un = q.onSnapshot(function (snap) {
        snap.docChanges().forEach(function (c) {
          var rec = Object.assign({}, c.doc.data(), { id: c.doc.id, eventId: id });
          D[k] = D[k].filter(function (x) { return !(x.id === rec.id && x.eventId === id); });
          if (c.type !== "removed") D[k].push(rec);
          if (k === "tasks" && c.type === "modified" && rec.status === "done" && rec.doneBy && rec.doneBy.uid !== (me && me.id) && Date.now() - (rec.doneAt || 0) < 120000) Store.emit("taskDone", rec);
          if (k === "rsvps" && c.type === "added") applyRsvp(rec);
          if (k === "chat" && c.type === "added" && !c.doc.metadata.hasPendingWrites) Store.emit("chat", rec);
          if (k === "meets") Store.emit("meet", rec);
        });
        changed();
      }, function (err) {
        if (err && err.code === "permission-denied" && tries < 6 && evSubs[id]) setTimeout(function () { listenKind(id, k, tries + 1); }, 1500 * (tries + 1));
        else console.warn("listen " + k, err && err.code);
      });
    evSubs[id].push(un);
  }
  function applyRsvp(r) {
    if (r.applied) return;
    var g = D.guests.find(function (x) { return x.eventId === r.eventId && r.g && x.id.slice(-6) === r.g; });
    if (g) Store.put("guests", { id: g.id, eventId: g.eventId, rsvp: r.answer, coming: r.answer === "yes" ? (+r.count || 1) : 0, delivery: "delivered", repliedAt: r.at || Date.now(), rsvpMsg: r.msg || "" });
    else if (r.name) Store.put("guests", { id: "r_" + r.id, eventId: r.eventId, name: r.name, phone: r.phone || "", category: "other", plusOnes: Math.max(0, (+r.count || 1) - 1), rsvp: r.answer, coming: r.answer === "yes" ? (+r.count || 1) : 0, delivery: "delivered", repliedAt: r.at || Date.now(), rsvpMsg: r.msg || "", fromLink: true });
    try { db.collection("cel_events").doc(r.eventId).collection("rsvps").doc(r.id).set({ applied: true }, { merge: true }); } catch (e) {}
    Store.emit("rsvp", r);
  }
  function startOnline(u) {
    unsubAll(); D = blank();
    subs.me = db.collection("cel_users").doc(u.uid).onSnapshot(function (s) {
      if (s.exists) { me = Object.assign({}, s.data(), { id: u.uid }); if (me.settings) Object.assign(D.settings, me.settings); }
      else if (!me) me = { id: u.uid, name: u.displayName || "", login: u.email };
      changed();
    });
    subs.events = db.collection("cel_events").where("memberUids", "array-contains", u.uid).onSnapshot(function (snap) {
      snap.docChanges().forEach(function (c) {
        var ev = Object.assign({}, c.doc.data(), { id: c.doc.id });
        D.events = D.events.filter(function (x) { return x.id !== ev.id; });
        if (c.type === "removed") detachEvent(ev.id); else { D.events.push(ev); attachEvent(ev.id); }
      });
      changed();
    }, function (err) { console.warn("events", err && err.code); Store.emit("error", err); });
    subs.lic = db.collection("cel_licenses").doc(u.uid).onSnapshot(function (s) { license = s.exists ? s.data() : null; changed(); }, function () {});
    subs.ann = db.collection("cel_announce").where("active", "==", true).onSnapshot(function (s) { announcements = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); changed(); }, function () {});
    subs.sup = db.collection("cel_support").where("uid", "==", u.uid).onSnapshot(function (s) { support = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); changed(); }, function () {});
    db.collection("cel_config").doc("seller").get().then(function (s) { seller = s.exists ? s.data() : {}; changed(); }).catch(function () {});
  }
  var readyResolve, firstAuth = true;
  var ready = new Promise(function (r) { readyResolve = r; });
  if (online) {
    auth.onAuthStateChanged(function (u) {
      if (u && !u.isAnonymous) startOnline(u);
      else { unsubAll(); me = null; D = blank(); license = null; }
      if (firstAuth) { firstAuth = false; readyResolve(); } else changed();
    });
    setTimeout(function () { if (firstAuth) { firstAuth = false; readyResolve(); } }, 6000);
  }

  /* ---------------------------------------------------------------- local mode */
  var L = null;
  function lload() { try { var s = localStorage.getItem(LKEY); if (s) return JSON.parse(s); } catch (e) {} return L || { users: {}, session: null, data: {} }; }
  function lsave() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) { if (window.App) App.toast("Storage is full. Use smaller photos or delete old events."); } }
  function lstart() {
    L = lload(); var u = L.session && L.users[L.session];
    me = u || null; D = blank();
    if (u) { var d = L.data[u.id] || {}; Object.keys(D).forEach(function (k) { if (Array.isArray(D[k]) && Array.isArray(d[k])) D[k] = d[k]; }); if (d.settings) Object.assign(D.settings, d.settings); license = u.plan && u.plan !== "free" ? { plan: u.plan, until: Date.now() + 365 * 864e5 } : null; }
  }
  function lpersist() { if (!me || online) return; var o = { settings: D.settings, logs: (L.data[me.id] || {}).logs || {} }; KINDS.concat(["events"]).forEach(function (k) { o[k] = D[k]; }); L.data[me.id] = o; L.users[me.id] = me; lsave(); }
  if (!online) { lstart(); readyResolve(); }

  async function hash(text) {
    try { var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join(""); }
    catch (e) { var h = 5381; for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0; return "d" + (h >>> 0).toString(16); }
  }

  /* ---------------------------------------------------------------- helpers */
  function normPhone(v, cc) {
    var d = String(v || "").replace(/[^\d+]/g, ""); if (!d) return "";
    if (d[0] === "+") return d.slice(1);
    if (d.indexOf("00") === 0) return d.slice(2);
    if (d[0] === "0") return (cc || D.settings.country || "255") + d.slice(1);
    if (d.length <= 9) return (cc || D.settings.country || "255") + d;
    return d;
  }
  /* a login is a phone number, an email address or a username (letters first: "mama.neema", "john_2") */
  var USER_DOMAIN = "@user.celebrate-app.com";
  function isUsername(v) { return /^[a-z][a-z0-9._]{2,23}$/.test(v); }
  function loginInfo(raw, cc) {
    var v = String(raw || "").trim().toLowerCase().replace(/^@/, "");
    if (v.indexOf("@") < 0 && /[a-z]/.test(v)) {
      if (!isUsername(v)) throw new Error("A username has 3 to 24 letters or numbers, starts with a letter, and has no spaces.");
      return { login: v, email: v + USER_DOMAIN, phone: "", username: v };
    }
    if (v.indexOf("@") > 0) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error("Type a valid phone number or email address."); return { login: v, email: v, phone: "" }; }
    var p = normPhone(v, cc); if (!/^\d{9,15}$/.test(p)) throw new Error("Type a valid phone number or email address.");
    return { login: "+" + p, email: p + "@phone.celebrate-app.com", phone: "+" + p };
  }
  function authErr(e) {
    var c = (e && e.code) || "";
    var m = { "auth/email-already-in-use": "An account with this phone or email already exists. Log in instead.", "auth/invalid-credential": "Wrong phone/email or password.", "auth/invalid-login-credentials": "Wrong phone/email or password.", "auth/wrong-password": "Wrong password. Try again.",
      "auth/user-not-found": "No account found with this phone or email. Create an account first.", "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.", "auth/network-request-failed": "No internet. Connect and try again.",
      "auth/weak-password": "The password must have at least 6 characters.", "auth/invalid-email": "Type a valid phone number, email address or username.", "auth/operation-not-allowed": "Sign-in is not switched on yet. Ask the app owner to enable Email/Password in Firebase." }[c];
    return new Error(m || (e && e.message) || "Something went wrong. Try again.");
  }
  function evRef(id) { return db.collection("cel_events").doc(id); }
  function stripEv(ev) { var o = clean(ev); delete o.id; return o; }

  var Store = {
    PLANS: PLANS, KINDS: KINDS, uid: uid, code: code, normPhone: normPhone, prefs: prefs, savePrefs: savePrefs,
    get online() { return online; },
    ready: ready,
    onChange: function (f) { listeners.push(f); },
    emit: function (type, data) { (Store.handlers[type] || []).forEach(function (f) { try { f(data); } catch (e) {} }); },
    handlers: {}, on: function (t, f) { (Store.handlers[t] = Store.handlers[t] || []).push(f); },
    get user() { return me; },
    get data() { return me ? D : null; },
    get license() { return license; },
    get seller() { return Object.assign({ trialDays: 0 }, seller, { prices: Object.assign({}, DEFAULT_PRICES, seller.prices || {}) }); },
    get announcements() { return announcements; },
    get support() { return support; },
    planKey: function () { if (!me) return "free"; if (license && license.until > Date.now() && PLANS[license.plan]) return license.plan; return "free"; },
    plan: function () { return PLANS[this.planKey()]; },
    planUntil: function () { return license && license.until > Date.now() ? license.until : 0; },
    save: function () { savePrefs(); if (!me) return; if (online) db.collection("cel_users").doc(me.id).set({ settings: clean(D.settings) }, { merge: true }).catch(function () {}); else lpersist(); },

    /* ---------- accounts ---------- */
    register: async function (f) {
      if (!f.name || f.name.trim().length < 2) throw new Error("Please type your full name.");
      var li = loginInfo(f.login, f.cc);
      if (!f.password || f.password.length < 6) throw new Error("The password must have at least 6 characters.");
      var prof = { name: f.name.trim(), login: li.login, phone: li.phone, email: li.phone || li.username ? "" : li.email, username: li.username || "", role: f.role === "provider" ? "provider" : "customer", created: Date.now(), lang: prefs.lang || "en",
        settings: { currency: f.currency || "TSh", country: f.cc || "255", notify: false } };
      if (prof.role === "provider") prof.business = { name: "", category: "Decorator", location: "", prices: "", phone: li.phone, about: "", photos: [] };
      if (online) {
        var cr; try { cr = await auth.createUserWithEmailAndPassword(li.email, f.password); } catch (e) { if (li.username && e && e.code === "auth/email-already-in-use") throw new Error("This username is taken. Choose another one."); throw authErr(e); }
        me = Object.assign({ id: cr.user.uid }, prof); Object.assign(D.settings, prof.settings);
        try { await cr.user.updateProfile({ displayName: prof.name }); } catch (e) {}
        db.collection("cel_users").doc(cr.user.uid).set(prof).catch(function (e) { console.warn(e); });
        changed(); return me;
      }
      L = lload();
      if (Object.keys(L.users).some(function (k) { return L.users[k].login === li.login; })) throw new Error("An account with this phone or email already exists. Log in instead.");
      var u = Object.assign({ id: uid(), pass: await hash(li.login + "|" + f.password) }, prof);
      L.users[u.id] = u; L.session = u.id; L.data[u.id] = { settings: prof.settings }; lsave(); lstart(); changed(); return u;
    },
    login: async function (raw, password, cc) {
      var li = loginInfo(raw, cc);
      if (online) { try { await auth.signInWithEmailAndPassword(li.email, password); return; } catch (e) { throw authErr(e); } }
      L = lload(); var h = await hash(li.login + "|" + password);
      var u = Object.keys(L.users).map(function (k) { return L.users[k]; }).find(function (x) { return x.login === li.login; });
      if (!u) throw new Error("No account found with this phone or email on this device. Create an account first.");
      if (u.pass !== h) throw new Error("Wrong password. Try again.");
      L.session = u.id; lsave(); lstart(); changed();
    },
    resetPassword: async function (raw, cc) {
      var li = loginInfo(raw, cc);
      if (li.phone || li.username) throw new Error("PHONE");
      if (online) { try { await auth.sendPasswordResetEmail(li.email); } catch (e) { throw authErr(e); } return; }
      throw new Error("Password reset by email works when the app is online.");
    },
    changePassword: async function (oldPw, newPw) {
      if (!newPw || newPw.length < 6) throw new Error("The new password must have at least 6 characters.");
      if (online) {
        var u = auth.currentUser;
        try { await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, oldPw)); await u.updatePassword(newPw); } catch (e) { throw authErr(e); }
        return;
      }
      if (me.pass !== await hash(me.login + "|" + oldPw)) throw new Error("Wrong password. Try again.");
      me.pass = await hash(me.login + "|" + newPw); lpersist();
    },
    logout: function () { if (online) auth.signOut(); else { L.session = null; lsave(); lstart(); } me = null; D = blank(); changed(); },
    updateUser: function (patch) { Object.assign(me, patch); if (online) db.collection("cel_users").doc(me.id).set(clean(patch), { merge: true }).catch(function (e) { console.warn(e); }); else lpersist(); changed(); return me; },
    deleteAccount: async function () {
      if (online) { await db.collection("cel_users").doc(me.id).delete().catch(function () {}); try { await auth.currentUser.delete(); } catch (e) { throw new Error("For safety, log out and log in again, then delete the account."); } }
      else { delete L.data[me.id]; delete L.users[me.id]; L.session = null; lsave(); lstart(); }
      me = null; D = blank(); changed();
    },

    /* ---------- for chat, calls and team logins ---------- */
    fire: function () { return online ? { db: db, ev: evRef, FV: firebase.firestore.FieldValue } : null; },
    isUsername: isUsername,
    /* The organiser makes a login for a committee member: a username and password of their own, already in this celebration.
       A second Firebase connection is used, so the organiser stays signed in. */
    createTeamLogin: async function (ev, f) {
      if (!online) throw new Error("Team logins work when the app is online.");
      var un = String(f.username || "").trim().toLowerCase().replace(/^@/, "");
      if (!isUsername(un)) throw new Error("A username has 3 to 24 letters or numbers, starts with a letter, and has no spaces.");
      if (!f.name || f.name.trim().length < 2) throw new Error("Please type the member's full name.");
      if (!f.password || f.password.length < 6) throw new Error("The password must have at least 6 characters.");
      if (!ev.joinCode) this.newJoinCode(ev);
      var app2 = firebase.apps.find(function (a) { return a.name === "celebrate-team"; }) || firebase.initializeApp(cfg, "celebrate-team");
      var a2 = app2.auth(), d2 = app2.firestore();
      if (window.CELEBRATE_EMULATOR) { try { a2.useEmulator("http://127.0.0.1:9099"); d2.useEmulator("127.0.0.1", 8081); } catch (e) {} }
      try { await a2.setPersistence(firebase.auth.Auth.Persistence.NONE); } catch (e) {}
      var cr;
      try { cr = await a2.createUserWithEmailAndPassword(un + USER_DOMAIN, f.password); }
      catch (e) { if (e && e.code === "auth/email-already-in-use") throw new Error("This username is taken. Choose another one."); throw authErr(e); }
      var nu = cr.user.uid, name = f.name.trim(), phone = String(f.phone || "").trim();
      try {
        try { await cr.user.updateProfile({ displayName: name }); } catch (e) {}
        await d2.collection("cel_users").doc(nu).set({ name: name, login: un, username: un, phone: phone, email: "", role: "customer", created: Date.now(), lang: prefs.lang || "en", madeBy: me.id,
          settings: { currency: D.settings.currency || "TSh", country: D.settings.country || "255", notify: false } });
        var upd = { joinedWith: ev.joinCode, memberUids: firebase.firestore.FieldValue.arrayUnion(nu) };
        upd["members." + nu] = { role: "member", name: name, phone: phone, joined: Date.now(), username: un };
        await d2.collection("cel_events").doc(ev.id).update(upd);
      } finally { try { await a2.signOut(); } catch (e) {} }
      ev.members = ev.members || {}; ev.members[nu] = { role: "member", name: name, phone: phone, joined: Date.now(), username: un };
      ev.memberUids = (ev.memberUids || []).concat([nu]);
      if (f.role && f.role !== "member") this.setMember(ev, nu, { role: f.role });
      changed();
      return { uid: nu, username: un };
    },

    /* ---------- events ---------- */
    events: function () { return D.events.slice().sort(function (a, b) { return eventTime(a) - eventTime(b); }); },
    event: function (id) { return D.events.find(function (e) { return e.id === id; }); },
    role: function (ev) { if (!ev || !me) return "member"; if (!online || ev.owner === me.id) return "owner"; var m = ev.members && ev.members[me.id]; return (m && m.role) || "member"; },
    saveEvent: function (ev) {
      var cur = ev.id && this.event(ev.id);
      if (!cur) {
        ev.id = ev.id || (online ? db.collection("cel_events").doc().id : uid());
        ev.created = Date.now(); ev.owner = me.id; ev.memberUids = [me.id];
        ev.members = {}; ev.members[me.id] = { role: "owner", name: me.name, phone: me.phone || "" };
        ev.joinCode = code(6);
        ev.settings = Object.assign({ reminderDays: 3, repeatDays: 7, overdueDays: 3, quietFrom: "21:00", quietTo: "07:00", msgLang: prefs.lang === "sw" ? "sw" : "en", reports: "weekly", approvalLimit: 0 }, ev.settings || {});
        D.events.push(ev);
        if (online) {
          var created = evRef(ev.id).set(stripEv(ev)).catch(function (e) { console.warn(e); Store.emit("error", e); });
          var jc = ev.joinCode, eid = ev.id;
          created.then(function () { db.collection("cel_joins").doc(jc).set({ ev: eid, by: me.id, at: Date.now() }).catch(function () {}); });
          attachEvent(ev.id);
        }
        defaultTasks(ev.type).forEach(function (t) { Store.put("tasks", { eventId: ev.id, title: t[0], weeksBefore: t[1], status: "pending" }, true); });
        Store.log(ev.id, "event", "Created the event " + ev.name);
      } else {
        Object.assign(cur, ev);
        if (online) { var o = stripEv(ev); delete o.members; delete o.memberUids; delete o.owner; evRef(cur.id).set(o, { merge: true }).catch(function (e) { console.warn(e); }); }
      }
      if (!online) lpersist(); changed(); return cur || ev;
    },
    setMember: function (ev, uidx, data) { // role changes and removing a member
      ev.members = ev.members || {}; if (data) ev.members[uidx] = Object.assign(ev.members[uidx] || {}, data); else { delete ev.members[uidx]; ev.memberUids = (ev.memberUids || []).filter(function (x) { return x !== uidx; }); }
      if (online) { var o = { members: clean(ev.members), memberUids: ev.memberUids }; evRef(ev.id).update(o).catch(function (e) { console.warn(e); }); } else lpersist(); changed();
    },
    joinEvent: async function (joinCode) {
      joinCode = String(joinCode || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!online) throw new Error("Joining a committee works when the app is online.");
      var j = await db.collection("cel_joins").doc(joinCode).get().catch(function () { return null; });
      if (!j || !j.exists) throw new Error("This code was not found. Check it and try again.");
      var evId = j.data().ev, ref = evRef(evId);
      var upd = { joinedWith: joinCode, memberUids: firebase.firestore.FieldValue.arrayUnion(me.id) };
      upd["members." + me.id] = { role: "member", name: me.name, phone: me.phone || "", joined: Date.now() };
      try { await ref.update(upd); } catch (e) { throw new Error("Could not join. The code may have changed: ask the organiser for the new one."); }
      return evId;
    },
    newJoinCode: function (ev) { var c = code(6); this.saveEvent({ id: ev.id, joinCode: c }); if (online) db.collection("cel_joins").doc(c).set({ ev: ev.id, by: me.id, at: Date.now() }).catch(function () {}); return c; },
    deleteEvent: function (id) {
      if (online) {
        KINDS.forEach(function (k) { D[k].filter(function (x) { return x.eventId === id; }).forEach(function (x) { if (k !== "payments") evRef(id).collection(k).doc(x.id).delete().catch(function () {}); }); });
        evRef(id).delete().catch(function (e) { console.warn(e); });
        detachEvent(id);
      } else KINDS.forEach(function (k) { D[k] = D[k].filter(function (x) { return x.eventId !== id; }); });
      D.events = D.events.filter(function (e) { return e.id !== id; });
      if (!online) lpersist(); changed();
    },
    leaveEvent: function (ev) { this.setMember(ev, me.id, null); D.events = D.events.filter(function (e) { return e.id !== ev.id; }); if (online) detachEvent(ev.id); changed(); },

    /* ---------- records inside an event ---------- */
    list: function (kind, eventId) { return (D[kind] || []).filter(function (x) { return !eventId || x.eventId === eventId; }); },
    put: function (kind, rec, quiet) {
      var arr = D[kind], i = arr.findIndex(function (x) { return x.id === rec.id; }), full;
      if (i < 0) { rec.id = rec.id || uid(); rec.created = rec.created || Date.now(); rec.by = rec.by || (me ? { uid: me.id, name: me.name } : null); arr.push(rec); full = rec; }
      else { full = Object.assign(arr[i], rec); }
      if (online && full.eventId) { var o = clean(i < 0 ? full : rec); delete o.id; evRef(full.eventId).collection(kind).doc(full.id).set(o, { merge: true }).catch(function (e) { console.warn(kind, e); Store.emit("error", e); }); }
      else lpersist();
      if (!quiet) changed(); return full;
    },
    remove: function (kind, id) {
      var r = D[kind].find(function (x) { return x.id === id; }); D[kind] = D[kind].filter(function (x) { return x.id !== id; });
      if (online && r) evRef(r.eventId).collection(kind).doc(id).delete().catch(function (e) { console.warn(e); }); else lpersist();
      changed();
    },

    /* ---------- audit history: added, never changed or deleted ---------- */
    log: function (eventId, type, text, amount) {
      var e = { at: Date.now(), type: type, text: text, amount: amount || 0, by: me ? { uid: me.id, name: me.name } : null };
      if (online) evRef(eventId).collection("log").add(e).catch(function () {});
      else { var d = L.data[me.id] = L.data[me.id] || {}; d.logs = d.logs || {}; (d.logs[eventId] = d.logs[eventId] || []).push(e); lsave(); }
    },
    loadLog: async function (eventId) {
      if (online) { var s = await evRef(eventId).collection("log").orderBy("at", "desc").limit(300).get(); return s.docs.map(function (d) { return d.data(); }); }
      var d = (L.data[me.id] || {}).logs || {}; return (d[eventId] || []).slice().reverse();
    },
    nextRef: function (prefix) { var d = new Date(); return (prefix || "CEL") + "-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + code(4); },

    /* ---------- subscriptions ---------- */
    redeem: async function (c) {
      c = String(c || "").trim().toUpperCase().replace(/\s+/g, "");
      if (!online) throw new Error("Codes work when the app is online.");
      var codeRef = db.collection("cel_codes").doc(c), licRef = db.collection("cel_licenses").doc(me.id);
      await db.runTransaction(async function (tx) {
        var cs = await tx.get(codeRef); if (!cs.exists) throw new Error("This code is not valid.");
        var cd = cs.data(); if (cd.used) throw new Error("This code has already been used.");
        var ls = await tx.get(licRef), base = Math.max(Date.now(), ls.exists && ls.data().until > Date.now() ? ls.data().until : 0);
        tx.update(codeRef, { used: me.id, usedAt: Date.now(), usedBy: me.name });
        tx.set(licRef, { until: base + (cd.days || 30) * 864e5, plan: cd.plan || "standard", code: c, at: Date.now(), name: me.name, login: me.login });
      });
    },
    requestPayment: function (r) {
      if (!online) throw new Error("Payments work when the app is online.");
      var o = Object.assign({ uid: me.id, name: me.name, login: me.login, phone: me.phone || "", at: Date.now(), status: "pending" }, r);
      return db.collection("cel_payreqs").add(clean(o));
    },
    tryPlan: function (k) { if (online) throw new Error("Online accounts upgrade by payment or code."); me.plan = k; license = k !== "free" ? { plan: k, until: Date.now() + 365 * 864e5 } : null; lpersist(); changed(); },
    myPayreqs: async function () { if (!online) return []; var s = await db.collection("cel_payreqs").where("uid", "==", me.id).get(); return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return b.at - a.at; }); },
    sendSupport: function (text, kind) {
      if (!online) throw new Error("Messages to support work when the app is online.");
      return db.collection("cel_support").add({ uid: me.id, name: me.name, login: me.login, phone: me.phone || "", text: text, kind: kind || "help", at: Date.now(), status: "open", replies: [] });
    },
    supportReply: function (id, text) { return db.collection("cel_support").doc(id).update({ replies: firebase.firestore.FieldValue.arrayUnion({ from: "user", text: text, at: Date.now() }), status: "open", seenAdmin: false }); },

    /* ---------- guest RSVP from the public page ---------- */
    sendRsvp: async function (eventId, r) {
      if (!online || !eventId) return false;
      try {
        if (!auth.currentUser) await auth.signInAnonymously();
        await evRef(eventId).collection("rsvps").add(clean(Object.assign({ at: Date.now() }, r)));
        return true;
      } catch (e) { console.warn("rsvp", e); return false; }
    },

    exportAll: function () { var o = { app: "celebrate", version: 2, exported: new Date().toISOString(), user: { name: me.name, login: me.login } }; KINDS.concat(["events"]).forEach(function (k) { o[k] = D[k]; }); return JSON.stringify(o, null, 1); },
    importAll: function (json) {
      var o = JSON.parse(json); if (!o || o.app !== "celebrate") throw new Error("This is not a Celebrate backup file.");
      var src = o.data || o, map = {};
      (src.events || []).forEach(function (ev) {
        var old = ev.id, c = Object.assign({}, ev); delete c.id; delete c.members; delete c.memberUids; delete c.owner;
        var n = Store.saveEvent(c); map[old] = n.id;
        Store.list("tasks", n.id).forEach(function (t) { Store.remove("tasks", t.id); });
      });
      KINDS.forEach(function (k) { (src[k] || []).forEach(function (r) { if (!map[r.eventId]) return; var c = Object.assign({}, r, { eventId: map[r.eventId] }); delete c.id; Store.put(k, c, true); }); });
      changed();
    }
  };

  function eventTime(e) { return new Date((e.date || "2100-01-01") + "T" + (e.time || "12:00")).getTime(); }
  Store.eventTime = eventTime;

  function defaultTasks(type) {
    var base = [["Set the date and book the venue", 16], ["Form the committee and agree on roles", 15], ["Set the budget", 15], ["Make the contributors list", 14], ["Make the guest list", 12],
      ["Design and send the invitations", 8], ["Book catering (food and drinks)", 8], ["Book decoration", 6], ["Book photographer / videographer", 6], ["Choose outfits", 5],
      ["Arrange transport", 4], ["Plan the programme (order of events)", 3], ["Collect outstanding pledges", 2], ["Confirm RSVPs and final numbers", 1], ["Pay all suppliers", 1], ["Send thank-you messages and final report", -1]];
    var extra = { engagement: [["Buy the ring and gifts", 10], ["Agree on the dowry / family visit plans", 12]], wedding: [["Book church / officiant", 20], ["Buy wedding rings", 10], ["Book MC and DJ", 8], ["Hold the send-off / kitchen party", 4]],
      kitchenparty: [["Plan games and teachings for the bride", 3], ["Make the gift list", 4]], sendoff: [["Plan the family introductions", 4], ["Book MC and DJ", 8]],
      dowry: [["Agree on the dowry with both families", 10], ["Choose the family representatives", 12], ["Prepare the gifts for the family", 4]],
      reunion: [["Contact every family branch", 10], ["Plan activities for children and elders", 4]], corporate: [["Send the agenda to speakers", 3], ["Arrange sound system and projector", 4], ["Prepare name badges", 2]],
      religious: [["Meet the religious leader", 8], ["Prepare the order of service", 3]], fundraising: [["Set the fundraising target", 12], ["Invite a guest of honour", 8], ["Prepare the pledge cards", 4]],
      funeral: [["Inform family and friends", 0], ["Arrange the service and burial", 0], ["Organise food for mourners", 0]],
      birthday: [["Order the cake", 2], ["Plan games and entertainment", 3]], graduation: [["Collect gown and plan photos", 3]], babyshower: [["Plan games and gift table", 3]], anniversary: [["Plan the surprise and gifts", 3]], bridalshower: [["Plan games and gifts for the bride", 3]] };
    return base.concat(extra[type] || []).sort(function (a, b) { return b[1] - a[1]; });
  }
  Store.defaultTasks = defaultTasks;
  window.Store = Store;
})();
