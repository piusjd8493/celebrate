/* Celebrate – reminder centre, message wording, reports for the committee, and sending one by one. */
(function () {
  "use strict";
  var C = window.C = window.C || {}; C.tabs = C.tabs || {}; C.reminderHooks = C.reminderHooks || [];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- send a list of personal messages, one tap each ---------- */
  C.sendQueue = function (ev, items) {
    items = (items || []).filter(function (x) { return x.phone; });
    if (!items.length) return C.toast("Nobody to send to.");
    var i = 0, ch = "wa";
    function step() {
      var x = items[i];
      if (!x) { C.closeSheet(); C.toast(t("All {n} messages sent 🎉", { n: items.length })); C.render(); return; }
      C.sheet('<h2>' + C.esc(t("Send messages")) + '</h2><p class="muted small">' + (i + 1) + " / " + items.length + '</p><div class="list-item"><div class="avatar">' + C.initials(x.name) + '</div><div class="grow"><b>' + C.esc(x.name) + '</b><div class="small muted">' + C.esc(x.phone) + "</div></div></div>" +
        '<textarea class="input" id="qt" rows="7">' + C.esc(x.text) + '</textarea><div class="chips" style="margin-top:8px"><button class="chip' + (ch === "wa" ? " on" : "") + '" data-ch="wa">WhatsApp</button><button class="chip' + (ch === "sms" ? " on" : "") + '" data-ch="sms">SMS</button></div>' +
        '<div class="actions"><button class="btn" data-close>Stop</button><button class="btn" id="skip">Skip</button><button class="btn gold" id="send">' + C.ic(ch === "wa" ? "wa" : "sms") + C.esc(t("Send to {n}", { n: x.name.split(" ")[0] })) + "</button></div>",
        function (s) {
          $$("[data-ch]", s).forEach(function (b) { b.onclick = function () { ch = b.dataset.ch; x.text = $("#qt", s).value; step(); }; });
          $("#skip", s).onclick = function () { i++; step(); };
          $("#send", s).onclick = function () {
            var txt = $("#qt", s).value;
            C.openUrl(ch === "wa" ? C.waLink(x.phone, txt) : C.smsLink(x.phone, txt));
            Store.put("msgs", { eventId: ev.id, kind: x.kind || "message", to: x.name, phone: x.phone, channel: ch, at: Date.now() }, true);
            if (x.contributorId) Store.put("contributors", { id: x.contributorId, eventId: ev.id, remindedAt: Date.now() }, true);
            if (x.taskId) Store.put("tasks", { id: x.taskId, eventId: ev.id, remindedAt: Date.now() }, true);
            i++; setTimeout(step, 350);
          };
        });
    }
    step();
  };

  /* ---------- task reminders to the responsible person ---------- */
  function taskText(ev, x, p) { return C.fillMsg(ev, "task", { name: (p.name || "").split(" ")[0], task: x.title, deadline: C.taskDue(ev, x) ? Invite.fmtDate(C.taskDue(ev, x), (ev.settings || {}).msgLang === "sw" ? "sw" : "en") : "—" }); }
  C.remindTask = function (ev, x) { var p = x.who && C.person(ev, x.who); if (!p || !p.phone) return C.toast("Add a phone number for the person responsible first."); C.sendChoice(p.phone, taskText(ev, x, p), function (ch) { Store.put("tasks", { id: x.id, eventId: ev.id, remindedAt: Date.now() }); Store.put("msgs", { eventId: ev.id, kind: "task", to: p.name, phone: p.phone, channel: ch, at: Date.now() }); }); };
  function dueTasks(ev) {
    var soon = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10), me = Store.user;
    return Store.list("tasks", ev.id).filter(function (x) {
      if ((x.status || (x.done ? "done" : "")) === "done" || !x.who) return false;
      var d = C.taskDue(ev, x); if (!d || d > soon) return false;
      if (x.remindedAt && Date.now() - x.remindedAt < 2 * 864e5) return false;
      var p = C.person(ev, x.who); return p && p.phone && !(me && p.uid === me.id);
    }).map(function (x) { var p = C.person(ev, x.who); return { name: p.name, phone: p.phone, text: taskText(ev, x, p), kind: "task", taskId: x.id, task: x.title }; });
  }
  C.dueTasks = dueTasks;
  C.reminderHooks.push(function (ev) {
    var n = dueTasks(ev).length; return n ? [{ key: ev.id + ":tr:" + n + ":" + new Date().toISOString().slice(0, 10), icon: "📋", text: t("{n} task reminders are ready to send for {e}.", { n: n, e: ev.name }), link: "#/event/" + ev.id + "/reports", pri: 3 }] : [];
  });

  /* ---------- reports ---------- */
  var PERIOD = { daily: 1, weekly: 7, monthly: 30 };
  function reportDue(ev) {
    var r = (ev.settings || {}).reports || "weekly"; if (r === "off" || r === "request") return false;
    var gap = r === "all" ? 7 : PERIOD[r] || 7; return Date.now() - (ev.lastReport || ev.created || 0) >= gap * 864e5;
  }
  C.reminderHooks.push(function (ev) { return reportDue(ev) && C.can(ev, "team") ? [{ key: ev.id + ":rep:" + new Date().toISOString().slice(0, 10), icon: "📄", text: t("Time to send the committee report for {e}.", { e: ev.name }), link: "#/event/" + ev.id + "/reports", pri: 3 }] : []; });

  C.reportText = function (ev, kind) {
    var s = C.eventStats(ev), r = C.readiness(ev), sw = (ev.settings || {}).msgLang === "sw", d = C.daysLeft(ev);
    var L = sw ? { t: "RIPOTI YA MAANDALIZI", c: "MICHANGO", pl: "Ahadi", co: "Zilizokusanywa", un: "Ahadi ambazo bado", f: "FEDHA", b: "Bajeti", sp: "Matumizi", pd: "Zilizolipwa kwa wauzaji", tp: "Deni kwa wauzaji", rem: "Bajeti iliyobaki", tk: "MAENDELEO", dn: "Kazi zilizokamilika", rd: "Utayari", g: "WAGENI", inv: "Walioalikwa", y: "Watakaohudhuria", days: "Siku zilizobaki", nx: "Kazi zinazofuata" }
      : { t: "PREPARATION REPORT", c: "CONTRIBUTIONS", pl: "Pledged", co: "Collected", un: "Unpaid pledges", f: "FINANCES", b: "Budget", sp: "Spending", pd: "Paid to suppliers", tp: "Still to pay suppliers", rem: "Budget remaining", tk: "PROGRESS", dn: "Tasks completed", rd: "Readiness", g: "GUESTS", inv: "Invited", y: "Attending", days: "Days left", nx: "Next tasks" };
    var lines = ["*" + ev.name + "* – " + L.t, new Date().toLocaleDateString(sw ? "sw-TZ" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) + (d >= 0 ? " · " + L.days + ": " + d : ""), ""];
    lines.push("💰 *" + L.c + "*", L.pl + ": " + C.money(s.pledged), L.co + ": " + C.money(s.collected) + " (" + s.collectPct + "%)", L.un + ": " + C.money(s.unpaidPledges), "");
    if (kind !== "contrib") {
      lines.push("📊 *" + L.f + "*", L.b + ": " + C.money(s.budget), L.sp + ": " + C.money(s.act), L.pd + ": " + C.money(s.paid), L.tp + ": " + C.money(s.outstanding), L.rem + ": " + C.money(s.budget - s.act), "");
      lines.push("✅ *" + L.tk + "*", L.dn + ": " + s.done + "/" + s.tasks + " (" + s.progress + "%)", L.rd + ": " + r.score + "%");
      var next = Store.list("tasks", ev.id).filter(function (x) { return (x.status || (x.done ? "done" : "")) !== "done"; }).sort(function (a, b) { return (C.taskDue(ev, a) || "9").localeCompare(C.taskDue(ev, b) || "9"); }).slice(0, 3);
      if (next.length) lines.push(L.nx + ": " + next.map(function (x) { var p = x.who && C.person(ev, x.who); return x.title + (p ? " (" + p.name + ")" : ""); }).join("; "));
      lines.push("", "💌 *" + L.g + "*", L.inv + ": " + s.guests + " · " + L.y + ": " + s.yesPeople);
    }
    lines.push("", "— Celebrate");
    return lines.join("\n");
  };
  C.printFullReport = function (ev) {
    var E = C.esc, s = C.eventStats(ev), r = C.readiness(ev);
    var contr = Store.list("contributors", ev.id).map(function (c) { return { c: c, i: C.contribInfo(c) }; }).sort(function (a, b) { return a.c.name.localeCompare(b.c.name); });
    var exps = Store.list("expenses", ev.id).filter(function (x) { return !x.deleted && x.status !== "rejected"; });
    var tasks = Store.list("tasks", ev.id);
    var body = "<h1>" + E(ev.name) + "</h1><div>" + E(t("Full report")) + " · " + C.niceDate(ev.date) + (ev.location ? " · " + E(ev.location) : "") + "</div>" +
      '<div class="k"><div><b>' + r.score + "%</b>" + E(t("Readiness")) + "</div><div><b>" + C.money(s.collected) + "</b>" + E(t("Collected")) + "</div><div><b>" + C.money(s.act) + "</b>" + E(t("Spending")) + "</div><div><b>" + C.money(s.budget - s.act) + "</b>" + E(t("Remaining budget")) + "</div><div><b>" + s.done + "/" + s.tasks + "</b>" + E(t("Tasks completed")) + "</div></div>" +
      "<h2>" + E(t("Contributions")) + "</h2><table><tr><th>" + E(t("Name")) + '</th><th class="r">' + E(t("Pledged")) + '</th><th class="r">' + E(t("Paid")) + '</th><th class="r">' + E(t("Balance")) + "</th></tr>" + contr.map(function (x) { return "<tr><td>" + E(x.c.name) + '</td><td class="r">' + C.money(x.i.pledged) + '</td><td class="r">' + C.money(x.i.paid) + '</td><td class="r">' + C.money(x.i.balance) + "</td></tr>"; }).join("") + '<tr><th>' + E(t("Total")) + '</th><th class="r">' + C.money(s.pledged) + '</th><th class="r">' + C.money(s.collected) + '</th><th class="r">' + C.money(s.unpaidPledges) + "</th></tr></table>" +
      "<h2>" + E(t("Expenses")) + "</h2><table><tr><th>" + E(t("Item")) + "</th><th>" + E(t("Supplier")) + '</th><th class="r">' + E(t("Estimated")) + '</th><th class="r">' + E(t("Actual")) + '</th><th class="r">' + E(t("Paid")) + "</th><th>" + E(t("Authorised by")) + "</th></tr>" + exps.map(function (x) { return "<tr><td>" + E(x.item) + "</td><td>" + E(x.vendor || "") + '</td><td class="r">' + C.money(x.estimated) + '</td><td class="r">' + C.money(x.actual || x.estimated) + '</td><td class="r">' + C.money(x.paid) + "</td><td>" + E((x.authorizedBy && x.authorizedBy.name) || "") + "</td></tr>"; }).join("") + '<tr><th>' + E(t("Total")) + '</th><th></th><th class="r">' + C.money(s.est) + '</th><th class="r">' + C.money(s.act) + '</th><th class="r">' + C.money(s.paid) + "</th><th></th></tr></table>" +
      "<h2>" + E(t("Tasks")) + "</h2><table><tr><th>" + E(t("Task")) + "</th><th>" + E(t("Responsible")) + "</th><th>" + E(t("Deadline")) + "</th><th>" + E(t("Status")) + "</th></tr>" + tasks.map(function (x) { var p = x.who && C.person(ev, x.who); return "<tr><td>" + E(x.title) + "</td><td>" + E(p ? p.name : "") + "</td><td>" + (C.taskDue(ev, x) ? C.niceDate(C.taskDue(ev, x)) : "") + "</td><td>" + E(t({ done: "Completed", progress: "In progress" }[x.status || (x.done ? "done" : "")] || "Pending")) + "</td></tr>"; }).join("") + "</table>";
    C.printHtml(ev.name + " – " + t("Report"), body);
  };

  /* ================= Reminders & reports tab ================= */
  C.tabs.reports = function (ev) {
    var E = C.esc, set = ev.settings || {}, dueP = C.dueReminders(ev), dueT = dueTasks(ev), rd = reportDue(ev), quiet = C.inQuiet(ev);
    var soon = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    var sup = Store.list("expenses", ev.id).filter(function (x) { return !x.deleted && x.status !== "rejected" && x.dueDate && x.dueDate <= soon && C.num(x.actual || x.estimated) > C.num(x.paid); });
    var msgs = Store.list("msgs", ev.id).sort(function (a, b) { return b.at - a.at; }).slice(0, 12);
    var tr = C.treasurer(ev);
    var html = '<div class="grid lg-g3"><div>' +
      '<div class="card"><h3>' + E(t("Ready to send now")) + "</h3>" + (quiet ? '<p class="small" style="color:var(--warn)">🌙 ' + E(t("Quiet hours ({a}–{b}). Messages wait until morning unless you send them yourself.", { a: set.quietFrom, b: set.quietTo })) + "</p>" : "") +
      row("💬", t("Payment reminders"), dueP.length, "rP") + row("📋", t("Task reminders to the people responsible"), dueT.length, "rT") + row("🏷️", t("Supplier payments due this week (tell the treasurer)"), sup.length, "rS") + row("📄", t("Committee report"), rd ? 1 : 0, "rR") +
      (!dueP.length && !dueT.length && !sup.length && !rd ? '<p class="small muted">' + E(t("Nothing to send right now. Celebrate checks again every time you open the app.")) + "</p>" : "") + "</div>" +
      '<div class="card"><h3>' + E(t("Reports")) + '</h3><div class="grid g2" style="gap:8px"><button class="btn gold" id="repWa">' + C.ic("wa") + 'Send report to WhatsApp</button><button class="btn" id="repPr">' + C.ic("print") + 'Full report (print/PDF)</button><button class="btn" id="repC">' + C.ic("list") + 'Contributions report</button><button class="btn" id="repH">' + C.ic("list") + "History</button></div>" +
      '<p class="tiny muted">' + (ev.lastReport ? E(t("Last report sent: {d}", { d: new Date(ev.lastReport).toLocaleString() })) : E(t("No report sent yet."))) + "</p></div>" +
      '<div class="card"><h3>' + E(t("Recent messages")) + "</h3>" + (msgs.length ? msgs.map(function (m) { return '<div class="list-item" style="padding:7px 0"><span>' + (m.channel === "sms" ? "✉️" : "🟢") + '</span><div class="grow small"><b>' + E(m.to || "") + "</b> · " + E(t({ reminder: "Payment reminder", receipt: "Receipt", statement: "Statement", task: "Task reminder", report: "Report", ask: "Contribution request", group: "Committee message", invite: "Invitation" }[m.kind] || "Message")) + '<div class="tiny muted">' + new Date(m.at).toLocaleString() + (m.by ? " · " + E(m.by.name) : "") + "</div></div></div>"; }).join("") : '<p class="small muted">' + E(t("Messages you send from Celebrate are listed here.")) + "</p>") + "</div></div>" +
      '<div><form class="card" id="rsf"><h3>' + E(t("Reminder settings")) + "</h3>" +
      C.field("Start reminding this many days before a pledge deadline", "reminderDays", set.reminderDays == null ? 3 : set.reminderDays, 'type="number" min="0" max="60"') +
      '<div class="grid g2" style="gap:0 12px">' + C.field("Repeat every (days)", "repeatDays", set.repeatDays || 7, 'type="number" min="1" max="60"') + C.field("After the deadline, every (days)", "overdueDays", set.overdueDays || 3, 'type="number" min="1" max="60"') + "</div>" +
      '<div class="grid g2" style="gap:0 12px">' + C.field("Quiet hours from", "quietFrom", set.quietFrom || "21:00", 'type="time"') + C.field("until", "quietTo", set.quietTo || "07:00", 'type="time"') + "</div>" +
      '<label class="field"><span>' + E(t("Committee reports")) + '</span><select class="input" name="reports">' + [["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["all", "Weekly and monthly"], ["request", "Only when I ask"], ["off", "Off"]].map(function (o) { return '<option value="' + o[0] + '"' + ((set.reports || "weekly") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span>' + E(t("Language of messages to contributors")) + '</span><select class="input" name="msgLang">' + [["en", "English"], ["sw", "Kiswahili"], ["fr", "Français"]].map(function (o) { return '<option value="' + o[0] + '"' + ((set.msgLang || "en") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" +
      C.field("Committee name (signs every message)", "committeeName", set.committeeName || "", 'placeholder="' + E(C.fillMsg(ev, "committee", {})) + '"') +
      '<label class="field"><span>' + E(t("How to pay (added to reminders)")) + '</span><textarea class="input" name="payInfo" rows="2" placeholder="e.g. M-Pesa 0712 345 678 (Asha Mushi)">' + E(set.payInfo || "") + "</textarea></label>" +
      (C.can(ev, "settings") ? '<div class="row wrap"><button class="btn gold">Save settings</button><button type="button" class="btn" id="tplB">Message wording</button></div>' : '<p class="small muted">' + E(t("Only the organiser or chairperson can change these settings.")) + "</p>") + "</form>" +
      '<div class="card"><h3>' + E(t("Fully automatic WhatsApp")) + '</h3><p class="small muted" style="margin:0">' + E(t("Right now each message opens in WhatsApp or SMS ready to send, with one tap. Sending with no tap at all needs the official WhatsApp Business Platform: a Meta business account, a business phone number and approved message templates. When you have them, Celebrate can send these same reminders and receipts by itself.")) + "</p></div></div></div>";
    function row(icon, label, n, id) { return '<div class="list-item"><span style="font-size:20px">' + icon + '</span><div class="grow small">' + E(label) + '</div><b style="min-width:24px;text-align:center">' + n + '</b><button class="btn sm' + (n ? " gold" : "") + '" id="' + id + '"' + (n ? "" : " disabled") + ">" + E(t("Send")) + "</button></div>"; }
    return { html: html, mount: function () {
      $("#rP").onclick = function () { C.sendQueue(ev, dueP); };
      $("#rT").onclick = function () { C.sendQueue(ev, dueT); };
      $("#rS").onclick = function () {
        var txt = t("Supplier payments due soon for {e}:", { e: ev.name }) + "\n" + sup.map(function (x) { return "• " + x.item + (x.vendor ? " (" + x.vendor + ")" : "") + ": " + C.money(C.num(x.actual || x.estimated) - C.num(x.paid)) + " – " + C.niceDate(x.dueDate); }).join("\n");
        if (tr && tr.phone && !(Store.user && tr.uid === Store.user.id)) C.sendChoice(tr.phone, txt, function (ch) { Store.put("msgs", { eventId: ev.id, kind: "message", to: tr.name, phone: tr.phone, channel: ch, at: Date.now() }); });
        else C.openUrl(C.waLink("", txt));
      };
      function sendReport() { C.openUrl(C.waLink("", C.reportText(ev))); Store.saveEvent({ id: ev.id, lastReport: Date.now() }); Store.put("msgs", { eventId: ev.id, kind: "report", to: t("Committee group"), channel: "wa", at: Date.now() }); Store.log(ev.id, "report", "Sent the committee report"); }
      $("#rR").onclick = sendReport; $("#repWa").onclick = sendReport;
      $("#repPr").onclick = function () { C.printFullReport(ev); };
      $("#repC").onclick = function () { C.contribReport(ev); };
      $("#repH").onclick = function () { C.historySheet(ev); };
      $("#rsf").onsubmit = function (e) {
        e.preventDefault(); if (!C.can(ev, "settings")) return; var f = C.formData(this);
        ["reminderDays", "repeatDays", "overdueDays"].forEach(function (k) { f[k] = Math.max(0, parseInt(f[k], 10) || 0); });
        Store.saveEvent({ id: ev.id, settings: Object.assign({}, ev.settings, f) }); C.toast("Saved"); C.render();
      };
      var tb = $("#tplB"); if (tb) tb.onclick = function () { tplSheet(ev); };
    } };
  };
  function tplSheet(ev) {
    var set = ev.settings || {}, L = (set.msgLang && ["en", "sw", "fr"].indexOf(set.msgLang) >= 0) ? set.msgLang : "en", mine = (set.tpl && set.tpl[L]) || {};
    var kinds = [["reminder", "Payment reminder"], ["receipt", "Payment receipt"], ["ask", "Asking for contributions"], ["task", "Task reminder"]];
    C.sheet('<h2>Message wording</h2><p class="small muted">' + C.esc(t("You can use: {name} {event} {pledged} {paid} {balance} {deadline} {amount} {ref} {payinfo} {committee} {task} {date}")) + "</p>" +
      kinds.map(function (k) { return '<label class="field"><span>' + C.esc(t(k[1])) + '</span><textarea class="input" rows="6" data-k="' + k[0] + '">' + C.esc(mine[k[0]] || C.defaultTpl(L, k[0])) + "</textarea></label>"; }).join("") +
      '<div class="actions"><button class="btn" id="tRes">Back to the standard wording</button><button class="btn" data-close>Cancel</button><button class="btn gold" id="tSave">Save</button></div>',
      function (s) {
        $("#tSave", s).onclick = function () { var o = {}; $$("[data-k]", s).forEach(function (a) { if (a.value.trim() !== C.defaultTpl(L, a.dataset.k)) o[a.dataset.k] = a.value; }); var tp = Object.assign({}, set.tpl); tp[L] = o; Store.saveEvent({ id: ev.id, settings: Object.assign({}, set, { tpl: tp }) }); C.closeSheet(); C.toast("Saved"); };
        $("#tRes", s).onclick = function () { $$("[data-k]", s).forEach(function (a) { a.value = C.defaultTpl(L, a.dataset.k); }); };
      });
  }
})();
