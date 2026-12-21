/* Celebrate – committee, roles and permissions, tasks & achievements (Progress). */
(function () {
  "use strict";
  var C = window.C = window.C || {}; C.tabs = C.tabs || {}; C.routes = C.routes || {}; C.reminderHooks = C.reminderHooks || [];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var ROLES = [["owner", "Organiser"], ["chair", "Chairperson"], ["secretary", "Secretary"], ["treasurer", "Treasurer"], ["finance", "Finance committee"], ["food", "Food committee"],
    ["decoration", "Decoration committee"], ["transport", "Transport committee"], ["entertainment", "Entertainment committee"], ["member", "Member"]];
  var CAN = {
    all: ["owner", "chair"], settings: ["owner", "chair"], delete: ["owner"],
    money: ["owner", "chair", "treasurer", "finance"], confirmPay: ["owner", "chair", "treasurer"], approve: ["owner", "chair"],
    guests: ["owner", "chair", "secretary"], tasks: ["owner", "chair", "secretary"], team: ["owner", "chair", "secretary"], expense: ["owner", "chair", "treasurer", "finance", "food", "decoration", "transport", "entertainment"]
  };
  function roleName(r) { var x = ROLES.find(function (a) { return a[0] === r; }); return x ? x[1] : "Member"; }
  C.ROLES = ROLES; C.roleName = roleName;
  C.can = function (ev, act) { var r = Store.role(ev); return (CAN[act] || []).indexOf(r) >= 0; };

  /* ================= committee ================= */
  function people(ev) { // everyone on the committee: app members + people added by phone
    var list = [], seen = {};
    Object.keys(ev.members || {}).forEach(function (u) { var m = ev.members[u]; var k = m.phone ? Store.normPhone(m.phone) : "u:" + u; seen[k] = 1; list.push({ id: "u:" + u, uid: u, name: m.name, phone: m.phone || "", role: m.role, app: true }); });
    Store.list("committee", ev.id).forEach(function (c) { var k = c.phone ? Store.normPhone(c.phone) : "c:" + c.id; if (seen[k]) { var a = list.find(function (x) { return x.phone && Store.normPhone(x.phone) === k; }); if (a) { a.cid = c.id; if (a.role === "member" && c.role) a.role = c.role; a.name = a.name || c.name; } return; } list.push({ id: "c:" + c.id, cid: c.id, name: c.name, phone: c.phone || "", role: c.role || "member", app: false }); });
    var order = ROLES.map(function (r) { return r[0]; });
    return list.sort(function (a, b) { return order.indexOf(a.role) - order.indexOf(b.role) || String(a.name).localeCompare(b.name); });
  }
  C.people = people;
  C.person = function (ev, id) { return people(ev).find(function (p) { return p.id === id; }); };
  C.treasurer = function (ev) { return people(ev).find(function (p) { return p.role === "treasurer"; }); };
  function joinLink(ev) { return (window.CELEBRATE_SITE || "") + "#/join/" + ev.joinCode; }

  C.tabs.team = function (ev) {
    var E = C.esc, list = people(ev), canTeam = C.can(ev, "team"), canAll = C.can(ev, "all"), lim = C.planFor(ev).members;
    var html = '<div class="grid lg-g3"><div><div class="card"><div class="card-head"><h3>Committee</h3>' + (canTeam ? '<button class="btn gold sm" id="addM">' + C.ic("plus") + "Add member</button>" : "") + "</div>" +
      '<p class="small muted" style="margin-top:0">Everyone helping with the celebration. Members with the app see the event live; others get reminders by WhatsApp or SMS.</p>' +
      list.map(function (p) {
        return '<div class="list-item" data-p="' + E(p.id) + '" style="cursor:pointer"><div class="avatar">' + C.initials(p.name) + '</div><div class="grow"><b>' + E(p.name || "—") + '</b><div class="tiny muted">' + E(t(roleName(p.role))) + (p.phone ? " · " + E(p.phone) : "") + "</div></div>" + (p.app ? '<span class="badge ok">' + E(t("Uses the app")) + "</span>" : '<span class="badge">' + E(t("WhatsApp/SMS")) + "</span>") + "</div>";
      }).join("") + '<p class="tiny muted">' + E(t("Plan limit: {n} members.", { n: lim > 1e6 ? t("unlimited") : lim })) + "</p></div></div>" +
      '<div><div class="card"><h3>Invite to the app</h3><p class="small muted" style="margin-top:0">Committee members install Celebrate, then join with this code. Their role is set here.</p>' +
      '<div style="text-align:center;padding:12px;border-radius:14px;background:var(--beige);font-family:var(--serif);font-size:32px;letter-spacing:6px;font-weight:700" data-noi18n>' + E(ev.joinCode || "—") + "</div>" +
      '<div class="stack" style="margin-top:12px"><button class="btn gold block" id="shareJ">' + C.ic("wa") + 'Send the invite on WhatsApp</button><button class="btn block" id="copyJ">Copy invite link</button>' + (canAll ? '<button class="btn block ghost" id="newJ">Make a new code</button>' : "") + "</div></div>" +
      (canTeam ? '<div class="card"><h3>' + E(t("Team logins")) + '</h3><p class="small muted" style="margin-top:0">' + E(t("Make a username and password for a member. They log in with it on any phone or computer and see this celebration, the team chat and the calls.")) + '</p><button class="btn gold block" id="mkLogin">' + C.ic("plus") + E(t("Create a login for a member")) + "</button></div>" : "") +
      '<div class="card"><h3>Message the committee</h3><textarea class="input" id="gmsg" rows="3" placeholder="e.g. Meeting on Saturday at 4 PM"></textarea><div class="grid g2" style="gap:8px;margin-top:8px"><button class="btn" id="gWa">' + C.ic("wa") + 'WhatsApp group</button><button class="btn" id="gEach">' + C.ic("users") + "One by one</button></div></div></div></div>";
    return { html: html, mount: function () {
      var ml = $("#mkLogin"); if (ml) ml.onclick = function () { if (list.length >= lim) return C.upgradeSheet("Committee limit reached", t("Your {p} plan allows {n} committee members.", { p: t(C.planFor(ev).name), n: lim })); loginSheet(ev); };
      var a = $("#addM"); if (a) a.onclick = function () { if (list.length >= lim) return C.upgradeSheet("Committee limit reached", t("Your {p} plan allows {n} committee members.", { p: t(C.planFor(ev).name), n: lim })); memberSheet(ev); };
      $$("[data-p]").forEach(function (r) { r.onclick = function () { personSheet(ev, r.dataset.p); }; });
      var msg = function () { return t("Join the {e} committee on Celebrate. Install the app, then use code {c}: {l}", { e: ev.name, c: ev.joinCode, l: joinLink(ev) }); };
      $("#shareJ").onclick = function () { C.openUrl(C.waLink("", msg())); };
      $("#copyJ").onclick = function () { try { navigator.clipboard.writeText(msg()); C.toast("Copied"); } catch (e) { C.toast(msg()); } };
      var nj = $("#newJ"); if (nj) nj.onclick = function () { C.confirmSheet("Make a new code?", "The old code stops working. People who already joined stay.", "New code", function () { Store.newJoinCode(ev); C.render(); }); };
      $("#gWa").onclick = function () { var v = $("#gmsg").value.trim(); if (!v) return C.toast("Write the message first."); C.openUrl(C.waLink("", v)); Store.put("msgs", { eventId: ev.id, kind: "group", to: t("Committee group"), channel: "wa", at: Date.now(), text: v.slice(0, 200) }); };
      $("#gEach").onclick = function () { var v = $("#gmsg").value.trim(); if (!v) return C.toast("Write the message first."); C.sendQueue(ev, list.filter(function (p) { return p.phone && (!Store.user || p.uid !== Store.user.id); }).map(function (p) { return { name: p.name, phone: p.phone, text: v, kind: "group" }; })); };
    } };
  };
  /* a username and password for a committee member, already inside this celebration */
  function suggestUser(name) { var p = String(name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/); var u = (p[0] || "member") + (p[1] ? "." + p[1] : ""); if (!/^[a-z]/.test(u)) u = "m" + u; return (u + String(Math.floor(Math.random() * 90 + 10))).slice(0, 24); }
  function suggestPass() { var a = "abcdefghjkmnpqrstuvwxyz23456789", s = ""; for (var i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function loginSheet(ev) {
    var E = C.esc;
    C.sheet("<h2>" + E(t("Create a login for a member")) + '</h2><form id="lf">' + C.field("Full name", "name", "", 'required autocomplete="off"') +
      '<div class="grid g2" style="gap:0 12px">' + C.field("Username", "username", "", 'required autocomplete="off" autocapitalize="none" spellcheck="false"') + C.field("Password", "password", suggestPass(), 'required autocomplete="new-password" minlength="6"') + "</div>" +
      '<div class="grid g2" style="gap:0 12px">' + C.field("Phone (WhatsApp)", "phone", "", 'type="tel" inputmode="tel" placeholder="0712 345 678"') +
      '<label class="field"><span>Role</span><select class="input" name="role">' + ROLES.filter(function (r) { return r[0] !== "owner"; }).map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === "member" ? " selected" : "") + ">" + r[1] + "</option>"; }).join("") + "</select></label></div>" +
      '<p class="tiny muted">' + E(t("A username has 3 to 24 letters or numbers, starts with a letter, and has no spaces.")) + '</p><div class="error" id="err"></div><div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">' + E(t("Create login")) + "</button></div></form>",
      function (s) {
        var f0 = $("#lf", s), touched = false;
        f0.username.oninput = function () { touched = true; };
        f0.name.oninput = function () { if (!touched) f0.username.value = suggestUser(f0.name.value); };
        f0.onsubmit = async function (e) {
          e.preventDefault(); var f = C.formData(this), btn = this.querySelector("button.gold"), err = $("#err", s); err.textContent = ""; btn.disabled = true;
          try {
            var r = await Store.createTeamLogin(ev, f);
            Store.log(ev.id, "team", "Added committee member " + f.name.trim() + " (" + roleName(f.role) + ")");
            doneSheet(ev, { name: f.name.trim(), username: r.username, password: f.password, phone: f.phone.trim() });
          } catch (x) { err.textContent = t(x.message); btn.disabled = false; }
        };
      });
  }
  function doneSheet(ev, u) {
    var E = C.esc, L = C.msgLang ? C.msgLang(ev) : I18N.lang;
    var text = "🎉 " + I18N.tl(L, "You are on the committee for {e} in the Celebrate app.", { e: ev.name }) + "\n\n" + I18N.tl(L, "Download Celebrate:") + " " + (window.CELEBRATE_SITE || "") + "\n" + I18N.tl(L, "Username") + ": " + u.username + "\n" + I18N.tl(L, "Password") + ": " + u.password + "\n\n" + I18N.tl(L, "Log in, open the celebration and tap Team room to chat and join calls.");
    C.sheet("<h2>✅ " + E(t("Login ready")) + '</h2><p class="muted">' + E(t("Give these details to {n}. They can change the password later in Profile.", { n: u.name })) + '</p><div class="cred" data-noi18n><div><span>' + E(t("Username")) + "</span><b>" + E(u.username) + "</b></div><div><span>" + E(t("Password")) + "</span><b>" + E(u.password) + "</b></div></div>" +
      '<div class="stack" style="margin-top:12px">' + (u.phone ? '<button class="btn gold block" id="ldWa">' + C.ic("wa") + E(t("Send on WhatsApp")) + "</button>" : '<button class="btn gold block" id="ldWa">' + C.ic("wa") + E(t("Share")) + "</button>") + '<button class="btn block" id="ldCopy">' + E(t("Copy")) + '</button><button class="btn block ghost" data-close>' + E(t("Done")) + "</button></div>",
      function (s) {
        $("#ldWa", s).onclick = function () { C.openUrl(C.waLink(u.phone ? C.phoneDigits(u.phone) : "", text)); };
        $("#ldCopy", s).onclick = function () { try { navigator.clipboard.writeText(text); C.toast("Copied"); } catch (e) { C.toast(text); } };
      });
    C.render();
  }
  function memberSheet(ev, c) {
    c = c || { role: "member" };
    C.sheet("<h2>" + (c.id ? "Edit member" : "Add committee member") + '</h2><form id="mf">' + C.field("Full name", "name", c.name, "required") + C.field("Phone (WhatsApp)", "phone", c.phone, 'type="tel" inputmode="tel" placeholder="0712 345 678"') +
      '<label class="field"><span>Role</span><select class="input" name="role">' + ROLES.filter(function (r) { return r[0] !== "owner"; }).map(function (r) { return '<option value="' + r[0] + '"' + (c.role === r[0] ? " selected" : "") + ">" + r[1] + "</option>"; }).join("") + "</select></label>" +
      '<div class="error" id="err"></div><div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save</button></div></form>',
      function (s) {
        $("#mf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this); if (!f.name.trim()) { $("#err", s).textContent = t("Type the member's name."); return; }
          Store.put("committee", Object.assign({ eventId: ev.id }, c.id ? { id: c.id } : {}, { name: f.name.trim(), phone: f.phone.trim(), role: f.role }));
          // a member who already uses the app gets the same role
          Object.keys(ev.members || {}).forEach(function (u) { var m = ev.members[u]; if (m.phone && f.phone && Store.normPhone(m.phone) === Store.normPhone(f.phone) && m.role !== "owner") Store.setMember(ev, u, { role: f.role }); });
          Store.log(ev.id, "team", (c.id ? "Updated committee member " : "Added committee member ") + f.name.trim() + " (" + roleName(f.role) + ")");
          C.closeSheet(); C.toast("Saved"); C.render();
        };
      });
  }
  function personSheet(ev, pid) {
    var p = C.person(ev, pid); if (!p) return; var E = C.esc, canAll = C.can(ev, "all"), canTeam = C.can(ev, "team"), mine = Store.user && p.uid === Store.user.id;
    var tasks = Store.list("tasks", ev.id).filter(function (x) { return x.who === p.id || (p.cid && x.who === "c:" + p.cid); });
    C.sheet('<div class="row" style="margin-bottom:10px"><div class="avatar" style="width:52px;height:52px;flex-basis:52px">' + C.initials(p.name) + '</div><div class="grow"><h2 style="margin:0">' + E(p.name) + '</h2><div class="small muted">' + E(t(roleName(p.role))) + (p.phone ? " · " + E(p.phone) : "") + "</div></div></div>" +
      (canAll && p.app && p.role !== "owner" ? '<label class="field"><span>Role</span><select class="input" id="roleSel">' + ROLES.filter(function (r) { return r[0] !== "owner"; }).map(function (r) { return '<option value="' + r[0] + '"' + (p.role === r[0] ? " selected" : "") + ">" + r[1] + "</option>"; }).join("") + "</select></label>" : "") +
      "<h3>" + E(t("Tasks")) + " (" + tasks.length + ")</h3>" + (tasks.length ? tasks.map(function (x) { return '<div class="list-item" style="padding:7px 0"><div class="grow small">' + E(x.title) + "</div>" + statusBadge(x) + "</div>"; }).join("") : '<p class="small muted">' + E(t("No tasks yet.")) + "</p>") +
      '<div class="actions">' + (p.phone && !mine ? '<button class="btn sm" id="pWa">' + C.ic("wa") + "WhatsApp</button>" : "") +
      (canTeam && p.cid ? '<button class="btn sm" id="pEdit">' + C.ic("edit") + "Edit</button>" : "") +
      (canAll && p.role !== "owner" && !mine ? '<button class="btn sm danger" id="pDel">' + C.ic("trash") + "Remove</button>" : "") +
      (mine && p.role !== "owner" ? '<button class="btn sm danger" id="pLeave">Leave this event</button>' : "") + '<button class="btn sm" data-close>Close</button></div>',
      function (s) {
        var rs = $("#roleSel", s); if (rs) rs.onchange = function () { Store.setMember(ev, p.uid, { role: rs.value }); if (p.cid) Store.put("committee", { id: p.cid, eventId: ev.id, role: rs.value }); Store.log(ev.id, "team", p.name + " is now " + roleName(rs.value)); C.toast("Role updated"); };
        var w = $("#pWa", s); if (w) w.onclick = function () { C.openUrl(C.waLink(p.phone, t("Hello {n},", { n: p.name.split(" ")[0] }) + "\n\n")); };
        var ed = $("#pEdit", s); if (ed) ed.onclick = function () { memberSheet(ev, Store.list("committee", ev.id).find(function (x) { return x.id === p.cid; })); };
        var d = $("#pDel", s); if (d) d.onclick = function () { C.confirmSheet(t("Remove {n}?", { n: p.name }), "They will no longer see this event.", "Remove", function () { if (p.uid) Store.setMember(ev, p.uid, null); if (p.cid) Store.remove("committee", p.cid); Store.log(ev.id, "team", "Removed " + p.name + " from the committee"); C.render(); }, true); };
        var lv = $("#pLeave", s); if (lv) lv.onclick = function () { C.confirmSheet("Leave this event?", "You will no longer see it. The organiser can invite you again.", "Leave", function () { Store.leaveEvent(ev); C.go("#/events"); }, true); };
      });
  }

  /* join a committee with a code or link */
  C.joinFlow = function (code) {
    C.go("#/events");
    setTimeout(function () {
      C.sheet('<h2>Join a committee</h2><p class="muted small">Type the code the organiser sent you.</p><input class="input" id="jc" value="' + C.esc(code === "1" ? "" : code) + '" placeholder="ABC123" style="text-transform:uppercase;font-size:20px;letter-spacing:3px;text-align:center"><div class="error" id="err"></div><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn gold" id="jGo">Join</button></div>',
        function (s) { $("#jGo", s).onclick = async function () { var b = this; b.disabled = true; try { var id = await Store.joinEvent($("#jc", s).value); C.closeSheet(); C.toast("Welcome to the committee!"); setTimeout(function () { C.go("#/event/" + id); }, 800); } catch (e) { $("#err", s).textContent = t(e.message); b.disabled = false; } }; });
    }, 100);
  };
  C.routes.join = function () { C.joinFlow(C.route.args[0] || "1"); };

  /* ================= tasks & achievements ================= */
  var STATUS = { pending: ["Pending", ""], progress: ["In progress", "warn"], done: ["Completed", "ok"] };
  function st(x) { return x.status || (x.done ? "done" : "pending"); }
  function statusBadge(x) { var s = STATUS[st(x)]; return '<span class="badge ' + s[1] + '">' + C.esc(t(s[0])) + "</span>"; }
  C.taskDue = function (ev, x) {
    if (x.due) return x.due; if (!ev.date || x.weeksBefore == null) return "";
    var d = new Date(ev.date + "T12:00"); d.setDate(d.getDate() - x.weeksBefore * 7);
    var start = new Date(x.created || ev.created || Date.now()); start.setDate(start.getDate() + 7);
    if (d < start && x.weeksBefore > 0) return "";
    return d.toISOString().slice(0, 10);
  };
  C.toggleTask = function (x) {
    var ev = Store.event(x.eventId); if (!ev || !canEditTask(ev, x)) return C.toast("Only the organiser, secretary or the person responsible can change this task.");
    var done = st(x) !== "done";
    Store.put("tasks", { id: x.id, eventId: x.eventId, status: done ? "done" : "pending", done: done, doneAt: done ? Date.now() : null, doneBy: done ? { uid: Store.user.id, name: Store.user.name } : null });
    Store.log(x.eventId, "task", (done ? "Completed: " : "Reopened: ") + x.title);
    if (done) C.toast("Nice! Task done ✓");
  };
  function canEditTask(ev, x) { if (C.can(ev, "tasks")) return true; var me = Store.user; return !!(me && x.who && (x.who === "u:" + me.id || (function () { var p = C.person(ev, x.who); return p && p.phone && me.phone && Store.normPhone(p.phone) === Store.normPhone(me.phone); })())); }

  /* readiness: tasks, money, invitations and suppliers together */
  C.readiness = function (ev) {
    var s = C.eventStats(ev), plannedCost = s.act || s.est || s.budget;
    var fund = plannedCost ? Math.min(100, Math.round(s.collected * 100 / plannedCost)) : s.collectPct;
    var inv = s.guests ? Math.round((s.guests - s.notSent) * 100 / s.guests) : 0;
    var sup = s.act ? Math.min(100, Math.round(s.paid * 100 / s.act)) : 0;
    var score = Math.round(s.progress * .4 + fund * .3 + inv * .15 + sup * .15);
    return { score: score, tasks: s.progress, fund: fund, inv: inv, sup: sup, plannedCost: plannedCost, s: s };
  };
  C.achievements = function (ev) {
    var r = C.readiness(ev), s = r.s, out = [];
    Store.list("tasks", ev.id).filter(function (x) { return st(x) === "done"; }).sort(function (a, b) { return (b.doneAt || 0) - (a.doneAt || 0); }).forEach(function (x) { out.push({ icon: "✅", text: x.title, at: x.doneAt, by: x.doneBy && x.doneBy.name }); });
    [100, 75, 50, 25].some(function (p) { if (s.pledged && s.collectPct >= p) { out.unshift({ icon: "💰", text: t("{p}% of pledged contributions collected", { p: p }) }); return true; } });
    [100, 80, 50].some(function (p) { if (s.guests && r.inv >= p) { out.unshift({ icon: "💌", text: t("{p}% of invitations sent", { p: p }) }); return true; } });
    if (r.plannedCost && s.collected >= r.plannedCost) out.unshift({ icon: "🏆", text: t("Planned costs fully covered by contributions") });
    if (s.act && s.paid >= s.act) out.unshift({ icon: "🧾", text: t("All suppliers paid") });
    return out;
  };
  function ring(pct, label) { var deg = Math.round(pct * 3.6); return '<div style="text-align:center"><div style="width:110px;height:110px;margin:0 auto;border-radius:50%;background:conic-gradient(var(--gold) ' + deg + 'deg,var(--beige-2) 0);display:grid;place-items:center"><div style="width:86px;height:86px;border-radius:50%;background:#fff;display:grid;place-items:center;font-family:var(--serif);font-size:26px;font-weight:700">' + pct + '%</div></div><div class="small muted" style="margin-top:6px">' + C.esc(t(label)) + "</div></div>"; }
  C.ring = ring;

  var tf = "all";
  C.tabs.tasks = function (ev) {
    var E = C.esc, r = C.readiness(ev), all = Store.list("tasks", ev.id), today = new Date().toISOString().slice(0, 10), me = Store.user;
    function late(x) { var d = C.taskDue(ev, x); return st(x) !== "done" && d && d < today; }
    var list = all.filter(function (x) { return tf === "all" || (tf === "late" ? late(x) : tf === "mine" ? canEditTask(ev, x) && x.who : st(x) === tf); })
      .sort(function (a, b) { function k(x) { return (st(x) === "done" ? "2" : "1") + (C.taskDue(ev, x) || (x.weeksBefore > 0 ? "0" : "9")); } return k(a).localeCompare(k(b)); });
    var counts = { done: all.filter(function (x) { return st(x) === "done"; }).length, progress: all.filter(function (x) { return st(x) === "progress"; }).length, late: all.filter(late).length };
    var ach = C.achievements(ev).slice(0, 8);
    var html = '<div class="grid lg-g3"><div><div class="card"><div class="grid g4" style="align-items:center">' + ring(r.score, "Readiness score") +
      '<div class="stat gold"><b>' + counts.done + " / " + all.length + '</b><span>' + E(t("Tasks completed")) + '</span></div><div class="stat"><b>' + counts.progress + '</b><span>' + E(t("In progress")) + '</span></div><div class="stat"><b style="color:' + (counts.late ? "var(--bad)" : "inherit") + '">' + counts.late + '</b><span>' + E(t("Overdue")) + "</span></div></div>" +
      '<div class="grid g4 small" style="margin-top:12px;gap:8px">' + [["Tasks", r.tasks], ["Money collected", r.fund], ["Invitations sent", r.inv], ["Suppliers paid", r.sup]].map(function (x) { return '<div><div class="row between"><span class="muted">' + E(t(x[0])) + "</span><b>" + x[1] + '%</b></div><div class="bar" style="margin-top:4px"><i style="width:' + x[1] + '%"></i></div></div>'; }).join("") + "</div></div>" +
      '<div class="card"><div class="card-head"><h3>Tasks</h3>' + (C.can(ev, "tasks") ? '<button class="btn gold sm" id="addT">' + C.ic("plus") + "Add task</button>" : "") + "</div>" +
      '<div class="scroll-x" style="margin-bottom:6px">' + [["all", "All"], ["pending", "Pending"], ["progress", "In progress"], ["done", "Completed"], ["late", "Overdue"], ["mine", "Mine"]].map(function (f) { return '<button class="chip' + (tf === f[0] ? " on" : "") + '" data-tf="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? list.map(function (x) {
        var d = C.taskDue(ev, x), p = x.who && C.person(ev, x.who), lt = late(x);
        return '<div class="list-item"><span class="check' + (st(x) === "done" ? " on" : "") + '" data-task="' + x.id + '">' + C.ic("check") + '</span><div class="grow" data-t="' + x.id + '" style="cursor:pointer"><span class="' + (st(x) === "done" ? "task-done" : "") + '">' + E(x.title) + '</span><div class="tiny" style="color:' + (lt ? "var(--bad)" : "var(--ink-3)") + '">' +
          [p ? "👤 " + E(p.name) : "", d ? (lt ? E(t("Overdue")) + " · " : "") + C.niceDate(d) : (st(x) !== "done" && x.weeksBefore > 0 ? E(t("As soon as possible")) : ""), x.estCost ? C.money(x.actualCost || x.estCost) : "", x.photo ? "📎" : ""].filter(Boolean).join(" · ") + "</div></div>" + statusBadge(x) + "</div>";
      }).join("") : '<div class="empty">' + E(t("No tasks here.")) + "</div>") + "</div></div>" +
      '<div><div class="card"><h3>Achievements</h3>' + (ach.length ? ach.map(function (a) { return '<div class="list-item" style="padding:8px 0"><span style="font-size:20px">' + a.icon + '</span><div class="grow small">' + E(a.text) + (a.at ? '<div class="tiny muted">' + C.niceDate(new Date(a.at).toISOString().slice(0, 10)) + (a.by ? " · " + E(a.by) : "") + "</div>" : "") + "</div></div>"; }).join("") : '<p class="small muted">' + E(t("Completed tasks and milestones will show here.")) + "</p>") + "</div></div></div>";
    return { html: html, mount: function () {
      C.bindTaskChecks();
      $$("[data-tf]").forEach(function (b) { b.onclick = function () { tf = b.dataset.tf; C.render(); }; });
      var a = $("#addT"); if (a) a.onclick = function () { taskSheet(ev); };
      $$("[data-t]").forEach(function (el) { el.onclick = function () { taskSheet(ev, all.find(function (x) { return x.id === el.dataset.t; })); }; });
    } };
  };
  function taskSheet(ev, x) {
    x = x || { status: "pending" }; var E = C.esc, full = C.can(ev, "tasks"), own = x.id ? canEditTask(ev, x) : full;
    var ppl = people(ev);
    C.sheet("<h2>" + (x.id ? "Task" : "Add task") + '</h2><form id="tkf">' + C.field("Task name", "title", x.title, (full ? "" : "readonly ") + "required") +
      '<div class="grid md-g2" style="gap:0 12px"><label class="field"><span>Responsible person</span><select class="input" name="who"' + (full ? "" : " disabled") + '><option value="">—</option>' + ppl.map(function (p) { return '<option value="' + E(p.id) + '"' + (x.who === p.id ? " selected" : "") + ">" + E(p.name) + " (" + E(t(roleName(p.role))) + ")</option>"; }).join("") + "</select></label>" +
      C.field("Deadline", "due", C.taskDue(ev, x), 'type="date"' + (full ? "" : " readonly")) + "</div>" +
      '<div class="grid md-g2" style="gap:0 12px">' + C.field("Estimated cost (" + C.cur() + ")", "estCost", x.estCost || "", 'type="number" min="0" inputmode="numeric"' + (full ? "" : " readonly")) + C.field("Actual cost", "actualCost", x.actualCost || "", 'type="number" min="0" inputmode="numeric"') + "</div>" +
      '<div class="field"><span>Status</span><div class="chips">' + Object.keys(STATUS).map(function (k) { return '<button type="button" class="chip' + (st(x) === k ? " on" : "") + '" data-st="' + k + '">' + STATUS[k][0] + "</button>"; }).join("") + '</div><input type="hidden" name="status" value="' + st(x) + '"></div>' +
      '<label class="field"><span>Notes</span><textarea class="input" name="notes" rows="2">' + E(x.notes) + "</textarea></label>" +
      '<div class="photo-drop" id="tph">' + (x.photo ? '<img src="' + x.photo + '" alt="">' : '<span style="font-size:26px">📎</span>') + '<div style="flex:1"><b>' + E(t(x.photo ? "Change photo or document" : "Add a photo or document")) + '</b><div class="small muted">' + E(t("Receipt, contract or picture of the work")) + "</div></div></div>" +
      (x.doneAt ? '<p class="small muted">' + E(t("Completed on {d} by {p}", { d: C.niceDate(new Date(x.doneAt).toISOString().slice(0, 10)), p: (x.doneBy && x.doneBy.name) || "" })) + "</p>" : "") +
      '<div class="error" id="err"></div><div class="actions">' + (x.id && full ? '<button type="button" class="btn danger" id="tDel">Delete</button>' : "") + (x.id && x.who && st(x) !== "done" ? '<button type="button" class="btn" id="tRem">' + C.ic("wa") + "Remind</button>" : "") + '<button type="button" class="btn" data-close>Cancel</button>' + (own ? '<button class="btn gold">Save</button>' : "") + "</div></form>",
      function (s) {
        var photo = x.photo || "";
        $$("[data-st]", s).forEach(function (b) { b.onclick = function () { if (!own) return; $$("[data-st]", s).forEach(function (y) { y.classList.toggle("on", y === b); }); $("[name=status]", s).value = b.dataset.st; }; });
        $("#tph", s).onclick = function () { if (!own) return; C.pickFile("image/*", function (f) { C.readImage(f, 900).then(function (d) { photo = d; $("#tph", s).querySelector("span,img").outerHTML = '<img src="' + d + '" alt="">'; }).catch(function (e) { C.toast(e.message); }); }); };
        var rm = $("#tRem", s); if (rm) rm.onclick = function () { C.closeSheet(); C.remindTask(ev, x); };
        var dl = $("#tDel", s); if (dl) dl.onclick = function () { Store.remove("tasks", x.id); Store.log(ev.id, "task", "Deleted task: " + x.title); C.closeSheet(); C.render(); };
        $("#tkf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this); if (!f.title.trim()) { $("#err", s).textContent = t("Type the task name."); return; }
          var wasDone = st(x) === "done", nowDone = f.status === "done";
          var rec = Object.assign({ eventId: ev.id }, x.id ? { id: x.id } : {}, { title: f.title.trim(), status: f.status, done: nowDone, notes: f.notes, actualCost: C.num(f.actualCost), photo: photo });
          if (full) Object.assign(rec, { who: f.who || "", due: f.due || "", estCost: C.num(f.estCost) });
          if (nowDone && !wasDone) Object.assign(rec, { doneAt: Date.now(), doneBy: { uid: Store.user.id, name: Store.user.name } });
          if (!nowDone) Object.assign(rec, { doneAt: null, doneBy: null });
          Store.put("tasks", rec);
          Store.log(ev.id, "task", (x.id ? (nowDone && !wasDone ? "Completed: " : "Updated task: ") : "Added task: ") + rec.title);
          C.closeSheet(); C.toast(nowDone && !wasDone ? "Nice! Task done ✓" : "Saved"); C.render();
        };
      });
  }
  C.taskSheet = taskSheet;
  C.statusBadge = statusBadge;
})();
