/* Celebrate – data and accounts.
 * Phase 1 keeps everything on the device (localStorage). The rest of the app only talks to `Store`,
 * so an online backend (Firebase, as Tanza uses) can replace this file later without touching the screens. */
(function () {
  "use strict";
  var KEY = "celebrate.v1";
  var mem = null; // used when the browser blocks localStorage

  function load() {
    try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
    return mem || { users: {}, session: null, data: {} };
  }
  var db = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { mem = db; if (window.App && App.toast) App.toast("Storage is full. Use smaller photos or delete old events."); return false; }
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  async function hash(text) {
    try {
      var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    } catch (e) {
      var h = 5381; for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
      return "d" + (h >>> 0).toString(16);
    }
  }
  function normLogin(v) {
    v = String(v || "").trim().toLowerCase();
    if (/^[+\d][\d\s-]{6,}$/.test(v)) v = v.replace(/[\s-]/g, "");
    return v;
  }

  var PLANS = {
    free: { name: "Free", price: "TSh 0", events: 2, guests: 50, premiumTemplates: false, watermark: true,
      perks: ["2 active events", "Up to 50 guests per event", "4 free invitation designs", "Countdown, budget and reminders"] },
    standard: { name: "Standard", price: "TSh 9,900 / month", events: 10, guests: 300, premiumTemplates: true, watermark: false,
      perks: ["10 active events", "Up to 300 guests per event", "All invitation designs", "No Celebrate mark on downloads", "Attendance reports"] },
    premium: { name: "Premium", price: "TSh 24,900 / month", events: 1e9, guests: 1e9, premiumTemplates: true, watermark: false,
      perks: ["Unlimited events and guests", "All invitation designs", "Animated video invitations (Phase 2)", "Extra photo and video storage (Phase 3)", "Priority support"] },
    business: { name: "Business", price: "TSh 39,900 / month", events: 1e9, guests: 1e9, premiumTemplates: true, watermark: false, business: true,
      perks: ["Everything in Premium", "Business profile and portfolio", "Listed in the marketplace (Phase 2)", "Promotion tools for service providers"] }
  };

  function blank() { return { events: [], guests: [], expenses: [], tasks: [], notes: {}, dismissed: {}, settings: { currency: "TSh", notify: false } }; }

  var Store = {
    PLANS: PLANS,
    uid: uid,
    get user() { var s = db.session; return s && db.users[s] ? db.users[s] : null; },
    get data() { var u = this.user; if (!u) return null; if (!db.data[u.id]) db.data[u.id] = blank(); var d = db.data[u.id]; if (!d.settings) d.settings = blank().settings; if (!d.dismissed) d.dismissed = {}; return d; },
    plan: function () { var u = this.user; return PLANS[(u && u.plan) || "free"] || PLANS.free; },
    save: save,

    register: async function (f) {
      var login = normLogin(f.login);
      if (!f.name || f.name.trim().length < 2) throw new Error("Please type your full name.");
      if (!login || (login.indexOf("@") < 0 && !/^\+?\d{9,15}$/.test(login))) throw new Error("Type a valid phone number or email address.");
      if (!f.password || f.password.length < 6) throw new Error("The password must have at least 6 characters.");
      var exists = Object.keys(db.users).some(function (k) { return db.users[k].login === login; });
      if (exists) throw new Error("An account with this phone or email already exists. Log in instead.");
      var u = { id: uid(), name: f.name.trim(), login: login, phone: login.indexOf("@") < 0 ? login : "", email: login.indexOf("@") >= 0 ? login : "",
        role: f.role === "provider" ? "provider" : "customer", plan: "free", pass: await hash(login + "|" + f.password), created: Date.now() };
      if (u.role === "provider") { u.business = { name: "", category: "Decorator", location: "", prices: "", phone: u.phone, about: "", photos: [] }; }
      db.users[u.id] = u; db.session = u.id; db.data[u.id] = blank(); save();
      return u;
    },
    login: async function (loginRaw, password) {
      var login = normLogin(loginRaw), h = await hash(login + "|" + password);
      var u = Object.keys(db.users).map(function (k) { return db.users[k]; }).find(function (x) { return x.login === login; });
      if (!u) throw new Error("No account found with this phone or email on this device. Create an account first.");
      if (u.pass !== h) throw new Error("Wrong password. Try again.");
      db.session = u.id; save(); return u;
    },
    resetPassword: async function (loginRaw, name, password) {
      var login = normLogin(loginRaw);
      var u = Object.keys(db.users).map(function (k) { return db.users[k]; }).find(function (x) { return x.login === login; });
      if (!u || u.name.trim().toLowerCase() !== String(name || "").trim().toLowerCase()) throw new Error("The phone/email and full name don't match an account on this device.");
      if (!password || password.length < 6) throw new Error("The new password must have at least 6 characters.");
      u.pass = await hash(login + "|" + password); db.session = u.id; save(); return u;
    },
    logout: function () { db.session = null; save(); },
    updateUser: function (patch) { var u = this.user; Object.assign(u, patch); save(); return u; },
    deleteAccount: function () { var u = this.user; if (!u) return; delete db.data[u.id]; delete db.users[u.id]; db.session = null; save(); },

    /* ---------- events ---------- */
    events: function () { var d = this.data; return d ? d.events.slice().sort(function (a, b) { return eventTime(a) - eventTime(b); }) : []; },
    event: function (id) { var d = this.data; return d && d.events.find(function (e) { return e.id === id; }); },
    saveEvent: function (ev) {
      var d = this.data, i = d.events.findIndex(function (e) { return e.id === ev.id; });
      if (i < 0) {
        ev.id = ev.id || uid(); ev.created = Date.now(); d.events.push(ev);
        defaultTasks(ev.type).forEach(function (t) { d.tasks.push({ id: uid(), eventId: ev.id, title: t[0], weeksBefore: t[1], done: false }); });
      } else d.events[i] = Object.assign(d.events[i], ev);
      save(); return ev;
    },
    deleteEvent: function (id) {
      var d = this.data;
      d.events = d.events.filter(function (e) { return e.id !== id; });
      ["guests", "expenses", "tasks"].forEach(function (k) { d[k] = d[k].filter(function (x) { return x.eventId !== id; }); });
      save();
    },

    /* ---------- generic child records (guests, expenses, tasks) ---------- */
    list: function (kind, eventId) { var d = this.data; return d ? d[kind].filter(function (x) { return !eventId || x.eventId === eventId; }) : []; },
    put: function (kind, rec) {
      var d = this.data, i = d[kind].findIndex(function (x) { return x.id === rec.id; });
      if (i < 0) { rec.id = rec.id || uid(); rec.created = Date.now(); d[kind].push(rec); } else d[kind][i] = Object.assign(d[kind][i], rec);
      save(); return rec;
    },
    remove: function (kind, id) { var d = this.data; d[kind] = d[kind].filter(function (x) { return x.id !== id; }); save(); },

    exportAll: function () { return JSON.stringify({ app: "celebrate", version: 1, exported: new Date().toISOString(), user: Object.assign({}, this.user, { pass: undefined }), data: this.data }, null, 2); },
    importAll: function (json) {
      var o = JSON.parse(json); if (!o || o.app !== "celebrate" || !o.data) throw new Error("This is not a Celebrate backup file.");
      var u = this.user; db.data[u.id] = Object.assign(blank(), o.data); save();
    }
  };

  function eventTime(e) { return new Date((e.date || "2100-01-01") + "T" + (e.time || "12:00")).getTime(); }
  Store.eventTime = eventTime;

  function defaultTasks(type) {
    var base = [
      ["Set the date and book the venue", 16], ["Set the budget", 15], ["Make the guest list", 12],
      ["Design and send the invitations", 8], ["Book catering (food and drinks)", 8], ["Book decoration", 6],
      ["Book photographer / videographer", 6], ["Choose outfits", 5], ["Plan the programme (order of events)", 3],
      ["Confirm RSVPs and final numbers", 1], ["Send thank-you messages", -1]
    ];
    var extra = {
      engagement: [["Buy the ring and gifts", 10], ["Agree on the dowry / family visit plans", 12]],
      wedding: [["Book church / officiant", 20], ["Buy wedding rings", 10], ["Book MC and DJ", 8], ["Arrange transport", 4]],
      birthday: [["Order the cake", 2], ["Plan games and entertainment", 3]],
      graduation: [["Collect gown and plan photos", 3]],
      babyshower: [["Plan games and gift table", 3]],
      anniversary: [["Plan the surprise and gifts", 3]],
      bridalshower: [["Plan games and gifts for the bride", 3]]
    };
    return base.concat(extra[type] || []).sort(function (a, b) { return b[1] - a[1]; });
  }

  window.Store = Store;
})();
