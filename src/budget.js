/* Celebrate – budget: categories with limits, every expense with supplier, receipt and approval, supplier payments, history. */
(function () {
  "use strict";
  var C = window.C = window.C || {}; C.tabs = C.tabs || {}; C.reminderHooks = C.reminderHooks || [];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function cats(ev) { return ev.budgetCats && ev.budgetCats.length ? ev.budgetCats : C.EXP_CATS.map(function (c) { return { id: c[0], name: c[1], hint: c[2], limit: 0 }; }); }
  C.budgetCats = cats;
  function live(ev) { return Store.list("expenses", ev.id).filter(function (x) { return !x.deleted && x.status !== "rejected"; }); }
  function cost(x) { return C.num(x.actual || x.estimated); }
  function canApprove(ev, amount) { if (C.can(ev, "approve")) return true; var lim = C.num((ev.settings || {}).approvalLimit); return Store.role(ev) === "treasurer" && (!lim || amount <= lim); }
  function needsApproval(ev, amount) { var lim = C.num((ev.settings || {}).approvalLimit); return lim > 0 && amount > lim && !C.can(ev, "approve"); }

  C.reminderHooks.push(function (ev, d) {
    var out = [], link = "#/event/" + ev.id + "/budget", today = new Date(), soon = new Date(today.getTime() + 7 * 864e5).toISOString().slice(0, 10);
    var dueSup = live(ev).filter(function (x) { return x.dueDate && x.dueDate <= soon && cost(x) > C.num(x.paid); });
    if (dueSup.length) out.push({ key: ev.id + ":sup:" + dueSup.length + ":" + dueSup[0].dueDate, icon: "🏷️", text: t("{n} supplier payments due within a week for {e} (e.g. {s}).", { n: dueSup.length, e: ev.name, s: dueSup[0].item }), link: link, pri: 2 });
    var pend = Store.list("expenses", ev.id).filter(function (x) { return x.status === "pending" && !x.deleted; });
    if (pend.length && C.can(ev, "approve")) out.push({ key: ev.id + ":appr:" + pend.length, icon: "✋", text: t("{n} expenses are waiting for your approval in {e}.", { n: pend.length, e: ev.name }), link: link, pri: 2 });
    var s = C.eventStats(ev);
    if (s.budget && s.act > s.budget) out.push({ key: ev.id + ":over:" + Math.round(s.act), icon: "⚠️", text: t("{e} is {m} over budget.", { e: ev.name, m: C.money(s.act - s.budget) }), link: link, pri: 1 });
    cats(ev).forEach(function (c) { var spent = live(ev).filter(function (x) { return x.category === c.id; }).reduce(function (a, x) { return a + cost(x); }, 0); if (c.limit && spent > c.limit) out.push({ key: ev.id + ":cat:" + c.id + ":" + spent, icon: "⚠️", text: t("{c} is over its limit by {m} ({e}).", { c: t(c.name), m: C.money(spent - c.limit), e: ev.name }), link: link, pri: 2 }); });
    return out;
  });

  C.tabs.budget = function (ev) {
    var E = C.esc, s = C.eventStats(ev), items = live(ev), pend = Store.list("expenses", ev.id).filter(function (x) { return x.status === "pending" && !x.deleted; }), money = C.can(ev, "expense");
    var cl = cats(ev).map(function (c) {
      var it = items.filter(function (x) { return x.category === c.id; });
      return { c: c, items: it, est: it.reduce(function (a, x) { return a + C.num(x.estimated); }, 0), act: it.reduce(function (a, x) { return a + cost(x); }, 0), paid: it.reduce(function (a, x) { return a + C.num(x.paid); }, 0) };
    });
    var orphan = items.filter(function (x) { return !cats(ev).some(function (c) { return c.id === x.category; }); });
    if (orphan.length) cl.push({ c: { id: "_", name: "Other", limit: 0 }, items: orphan, est: 0, act: orphan.reduce(function (a, x) { return a + cost(x); }, 0), paid: orphan.reduce(function (a, x) { return a + C.num(x.paid); }, 0) });
    var maxAct = Math.max.apply(null, cl.map(function (c) { return Math.max(c.act, c.c.limit || 0); }).concat([1]));
    var used = s.budget ? Math.round(s.act * 100 / s.budget) : 0, fund = s.act ? Math.round(s.collected * 100 / s.act) : 0;
    function sum(label, v, color, cls) { return '<div class="stat ' + (cls || "") + '"><b style="font-size:17px;white-space:nowrap' + (color ? ";color:" + color : "") + '">' + C.money(v) + "</b><span>" + E(t(label)) + "</span></div>"; }
    var html = '<div class="grid lg-g3"><div>' +
      '<div class="card"><div class="card-head"><h3>Budget summary</h3>' + (C.can(ev, "settings") ? '<button class="btn sm" id="setB">' + C.ic("edit") + "Set budget</button>" : "") + "</div>" +
      '<div class="grid g2 md-g3" style="gap:10px">' + sum("Total budget", s.budget, "", "gold") + sum("Estimated costs", s.est) + sum("Actual spending", s.act) + sum("Paid to suppliers", s.paid) + sum("Still to pay", s.outstanding, "var(--warn)") + sum("Remaining budget", s.budget - s.act, s.budget - s.act < 0 ? "var(--bad)" : "var(--ok)") + "</div>" +
      '<div style="margin-top:12px"><div class="row between small"><span>' + E(t("Budget used")) + "</span><b>" + used + '%</b></div><div class="bar' + (used > 100 ? " over" : "") + '" style="margin-top:5px"><i style="width:' + Math.min(100, used) + '%"></i></div></div>' +
      (s.budget && s.act > s.budget ? '<p class="small" style="color:var(--bad);font-weight:600;margin-bottom:0">⚠️ ' + E(t("You are {m} over budget.", { m: C.money(s.act - s.budget) })) + "</p>" : "") +
      '<div class="sep"></div><div class="row between small"><span>' + E(t("Contributions collected")) + " <b>" + C.money(s.collected) + "</b> · " + E(t("unpaid pledges")) + " <b>" + C.money(s.unpaidPledges) + "</b></span><b>" + E(t("Covers {p}% of costs", { p: fund })) + "</b></div></div>" +
      (pend.length ? '<div class="card" style="border-color:var(--warn);background:#FFF9EC"><h3>' + E(t("Waiting for approval")) + "</h3>" + pend.map(function (x) { return '<div class="list-item"><div class="grow"><b>' + E(x.item) + " · " + C.money(cost(x)) + '</b><div class="tiny muted">' + E(t("requested by {p}", { p: (x.by && x.by.name) || "" })) + (x.vendor ? " · " + E(x.vendor) : "") + "</div></div>" + (canApprove(ev, cost(x)) ? '<button class="btn sm gold" data-ap="' + x.id + '">' + E(t("Approve")) + '</button><button class="btn sm danger" data-rj="' + x.id + '">' + E(t("Reject")) + "</button>" : '<span class="badge warn">' + E(t("Pending")) + "</span>") + "</div>"; }).join("") + "</div>" : "") +
      '<div class="card"><div class="card-head"><h3>Expenses</h3><div class="row">' + '<button class="btn sm ghost" id="cbk">📒 ' + C.esc(t("Cashbook")) + '</button><button class="btn sm ghost" id="hist">' + C.ic("list") + "History</button>" + (money ? '<button class="btn gold sm" id="addX">' + C.ic("plus") + "Add expense</button>" : "") + "</div></div>" +
      (items.length ? cl.filter(function (c) { return c.items.length; }).map(function (c) {
        var over = c.c.limit && c.act > c.c.limit;
        return '<div style="margin-top:12px"><div class="row between"><b>' + E(t(c.c.name)) + '</b><span class="small" style="color:' + (over ? "var(--bad)" : "var(--ink-2)") + '">' + C.money(c.act) + (c.c.limit ? " / " + C.money(c.c.limit) : "") + "</span></div>" + c.items.map(function (x) {
          var a = cost(x), p = C.num(x.paid), due = Math.max(0, a - p);
          return '<div class="list-item" data-x="' + x.id + '" style="cursor:pointer"><div class="grow"><b>' + E(x.item) + (x.receipt ? " 📎" : "") + '</b><div class="tiny muted">' + [x.vendor ? E(x.vendor) : "", E(t("Est.")) + " " + C.money(x.estimated), x.actual ? E(t("Actual")) + " " + C.money(x.actual) : "", x.dueDate && due ? E(t("due")) + " " + C.niceDate(x.dueDate) : "", x.authorizedBy ? "✔ " + E(x.authorizedBy.name) : ""].filter(Boolean).join(" · ") + '</div></div><div style="text-align:right"><div class="small"><b>' + C.money(p) + "</b> " + E(t("paid")) + "</div>" + (x.status === "pending" ? '<span class="badge warn">' + E(t("Awaiting approval")) + "</span>" : due ? '<span class="badge warn">' + C.money(due) + " " + E(t("due")) + "</span>" : '<span class="badge ok">' + E(t("Paid")) + "</span>") + "</div></div>";
        }).join("") + "</div>";
      }).join("") : '<div class="empty"><div class="art">🧾</div>' + E(t("No expenses yet. Add the venue, food, decoration and more.")) + "</div>") + "</div></div>" +
      '<div><div class="card"><div class="card-head"><h3>By category</h3>' + (C.can(ev, "settings") ? '<button class="btn sm" id="cats">' + E(t("Categories & limits")) + "</button>" : "") + "</div>" + cl.map(function (c) {
        var over = c.c.limit && c.act > c.c.limit;
        return '<div style="margin:10px 0"><div class="row between small"><span>' + E(t(c.c.name)) + '</span><b style="color:' + (over ? "var(--bad)" : "inherit") + '">' + C.money(c.act) + "</b></div>" + '<div class="bar' + (over ? " over" : "") + '" style="margin-top:5px;position:relative"><i style="width:' + Math.round(c.act * 100 / maxAct) + '%"></i></div>' + (c.c.limit ? '<div class="tiny muted">' + E(t("Limit")) + " " + C.money(c.c.limit) + (over ? ' · <b style="color:var(--bad)">' + E(t("over by {m}", { m: C.money(c.act - c.c.limit) })) + "</b>" : "") + "</div>" : "") + "</div>";
      }).join("") + "</div>" +
      '<div class="card"><h3>Estimated vs actual</h3><div class="row between small"><span>' + E(t("Estimated")) + "</span><b>" + C.money(s.est) + '</b></div><div class="row between small"><span>' + E(t("Actual / expected")) + "</span><b>" + C.money(s.act) + '</b></div><div class="row between small"><span>' + E(t("Difference")) + '</span><b style="color:' + (s.act > s.est ? "var(--bad)" : "var(--ok)") + '">' + (s.act > s.est ? "+" : "") + C.money(s.act - s.est) + "</b></div></div></div></div>";
    return { html: html, mount: function () {
      var b;
      if ((b = $("#setB"))) b.onclick = function () {
        C.sheet('<h2>Total budget</h2><form id="bf">' + C.field("Budget (" + C.cur() + ")", "budget", ev.budget || "", 'type="number" min="0" inputmode="numeric"') + C.field("Expenses above this amount need the organiser's approval (0 = no approval)", "lim", (ev.settings || {}).approvalLimit || "", 'type="number" min="0" inputmode="numeric"') + '<div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save</button></div></form>',
          function (s2) { $("#bf", s2).onsubmit = function (e) { e.preventDefault(); var f = C.formData(this); var old = C.num(ev.budget); Store.saveEvent({ id: ev.id, budget: C.num(f.budget), settings: Object.assign({}, ev.settings, { approvalLimit: C.num(f.lim) }) }); if (old !== C.num(f.budget)) Store.log(ev.id, "budget", "Budget changed: " + C.money(old) + " → " + C.money(f.budget)); C.closeSheet(); C.render(); }; });
      };
      if ((b = $("#addX"))) b.onclick = function () { expenseSheet(ev); };
      if ((b = $("#cats"))) b.onclick = function () { catSheet(ev); };
      $("#hist").onclick = function () { C.historySheet(ev); };
      $("#cbk").onclick = function () { C.cashbook(ev); };
      $$("[data-x]").forEach(function (r) { r.onclick = function () { expenseSheet(ev, Store.list("expenses", ev.id).find(function (x) { return x.id === r.dataset.x; })); }; });
      $$("[data-ap]").forEach(function (x) { x.onclick = function () { approve(ev, x.dataset.ap, true); }; });
      $$("[data-rj]").forEach(function (x) { x.onclick = function () { approve(ev, x.dataset.rj, false); }; });
    } };
  };
  function approve(ev, id, ok) {
    var x = Store.list("expenses", ev.id).find(function (y) { return y.id === id; }); if (!x) return;
    Store.put("expenses", { id: x.id, eventId: ev.id, status: ok ? "approved" : "rejected", authorizedBy: { uid: Store.user.id, name: Store.user.name }, authorizedAt: Date.now() });
    Store.log(ev.id, "expense", (ok ? "Approved expense: " : "Rejected expense: ") + x.item + " " + C.money(cost(x)), ok ? cost(x) : 0);
    C.toast(ok ? "Approved ✓" : "Rejected"); C.render();
  }
  function expenseSheet(ev, x) {
    var E = C.esc, edit = !x || C.can(ev, "money") || (x.by && Store.user && x.by.uid === Store.user.id && x.status === "pending");
    x = x || { category: cats(ev)[0].id };
    C.sheet("<h2>" + (x.id ? "Expense" : "Add expense") + '</h2><form id="xf"><label class="field"><span>Category</span><select class="input" name="category">' + cats(ev).map(function (c) { return '<option value="' + E(c.id) + '"' + (x.category === c.id ? " selected" : "") + ">" + E(t(c.name)) + (c.hint ? " – " + E(t(c.hint)) : "") + "</option>"; }).join("") + "</select></label>" +
      C.field("What is it?", "item", x.item, 'required placeholder="e.g. Garden hire, 200 plates of food"') +
      '<div class="grid md-g2" style="gap:0 12px">' + C.field("Supplier / vendor", "vendor", x.vendor, "") + C.field("Supplier phone", "vendorPhone", x.vendorPhone, 'type="tel"') + "</div>" +
      '<div class="grid md-g3" style="gap:0 12px">' + C.field("Estimated (" + C.cur() + ")", "estimated", x.estimated || "", 'type="number" min="0" inputmode="numeric"') + C.field("Actual cost", "actual", x.actual || "", 'type="number" min="0" inputmode="numeric" placeholder="If known"') + C.field("Paid so far", "paid", x.paid || "", 'type="number" min="0" inputmode="numeric"') + "</div>" +
      '<div class="grid md-g2" style="gap:0 12px">' + C.field("Payment due date", "dueDate", x.dueDate, 'type="date"') + '<label class="field"><span>Paid by</span><select class="input" name="method">' + C.METHODS.map(function (m) { return '<option value="' + m[0] + '"' + (x.method === m[0] ? " selected" : "") + ">" + m[1] + "</option>"; }).join("") + "</select></label></div>" +
      '<div class="photo-drop" id="xr">' + (x.receipt ? '<img src="' + x.receipt + '" alt="">' : '<span style="font-size:24px">🧾</span>') + '<div style="flex:1"><b>' + E(t(x.receipt ? "Change receipt / contract" : "Add receipt or contract photo")) + "</b></div></div>" +
      C.field("Note", "note", x.note, "") +
      (x.authorizedBy ? '<p class="tiny muted">' + E(t("Authorised by {p}", { p: x.authorizedBy.name })) + (x.by ? " · " + E(t("added by {p}", { p: x.by.name })) : "") + "</p>" : x.by ? '<p class="tiny muted">' + E(t("added by {p}", { p: x.by.name })) + "</p>" : "") +
      '<div class="error" id="err"></div><div class="actions">' + (x.id && C.can(ev, "approve") ? '<button type="button" class="btn danger" id="xDel">Delete</button>' : "") + (x.vendorPhone ? '<button type="button" class="btn" id="xWa">' + C.ic("wa") + "Supplier</button>" : "") + '<button type="button" class="btn" data-close>Cancel</button>' + (edit ? '<button class="btn gold">Save</button>' : "") + "</div></form>",
      function (s) {
        var receipt = x.receipt || "";
        $("#xr", s).onclick = function () { if (!edit) return; C.pickFile("image/*", function (f) { C.readImage(f, 1000).then(function (d) { receipt = d; $("#xr", s).querySelector("span,img").outerHTML = '<img src="' + d + '" alt="">'; }).catch(function (e) { C.toast(e.message); }); }); };
        var w = $("#xWa", s); if (w) w.onclick = function () { C.openUrl(C.waLink(x.vendorPhone, t("Hello {n},", { n: x.vendor || "" }) + "\n\n")); };
        var d = $("#xDel", s); if (d) d.onclick = function () { C.confirmSheet("Delete this expense?", "It stays in the history as deleted.", "Delete", function () { Store.put("expenses", { id: x.id, eventId: ev.id, deleted: true, deletedBy: { uid: Store.user.id, name: Store.user.name }, deletedAt: Date.now() }); Store.log(ev.id, "expense", "Deleted expense: " + x.item + " " + C.money(cost(x)), -cost(x)); C.render(); }, true); };
        $("#xf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this); if (!f.item.trim()) { $("#err", s).textContent = t("Say what the expense is."); return; }
          f.item = f.item.trim(); f.estimated = C.num(f.estimated); f.actual = C.num(f.actual); f.paid = C.num(f.paid); f.receipt = receipt;
          var amount = f.actual || f.estimated, rec;
          if (!x.id) {
            var pend = needsApproval(ev, amount);
            rec = Store.put("expenses", Object.assign({ eventId: ev.id, status: pend ? "pending" : "approved", authorizedBy: pend ? null : { uid: Store.user.id, name: Store.user.name } }, f));
            Store.log(ev.id, "expense", "Added expense: " + f.item + " " + C.money(amount) + (pend ? " (waiting for approval)" : ""), amount);
            if (f.paid) Store.log(ev.id, "supplier", "Paid supplier " + (f.vendor || f.item) + ": " + C.money(f.paid), f.paid);
            C.toast(pend ? "Sent for approval" : "Saved");
          } else {
            var changes = [];
            if (C.num(x.actual || x.estimated) !== amount) changes.push(t("cost") + " " + C.money(cost(x)) + " → " + C.money(amount));
            if (C.num(x.paid) !== f.paid) { changes.push(t("paid") + " " + C.money(x.paid) + " → " + C.money(f.paid)); if (f.paid > C.num(x.paid)) Store.log(ev.id, "supplier", "Paid supplier " + (f.vendor || f.item) + ": " + C.money(f.paid - C.num(x.paid)), f.paid - C.num(x.paid)); }
            rec = Store.put("expenses", Object.assign({ id: x.id, eventId: ev.id }, f));
            if (changes.length) Store.log(ev.id, "expense", "Changed expense " + f.item + ": " + changes.join(", "));
            C.toast("Saved");
          }
          C.closeSheet(); C.render();
        };
      });
  }
  function catSheet(ev) {
    var list = cats(ev).map(function (c) { return Object.assign({}, c); });
    function draw(s) {
      $("#cl", s).innerHTML = list.map(function (c, i) { return '<div class="row" style="margin-bottom:8px"><input class="input" data-n="' + i + '" value="' + C.esc(t(c.name)) + '" style="flex:2"><input class="input" data-l="' + i + '" type="number" min="0" inputmode="numeric" placeholder="' + C.esc(t("Limit")) + '" value="' + (c.limit || "") + '" style="flex:1"><button type="button" class="icon-btn" data-d="' + i + '">' + C.ic("trash", ' style="width:18px"') + "</button></div>"; }).join("");
      $$("[data-d]", s).forEach(function (b) { b.onclick = function () { var c = list[+b.dataset.d]; if (live(ev).some(function (x) { return x.category === c.id; })) return C.toast("This category has expenses. Move them first."); list.splice(+b.dataset.d, 1); draw(s); }; });
      $$("[data-n]", s).forEach(function (i) { i.oninput = function () { list[+i.dataset.n].name = i.value; }; });
      $$("[data-l]", s).forEach(function (i) { i.oninput = function () { list[+i.dataset.l].limit = C.num(i.value); }; });
    }
    C.sheet('<h2>Categories & limits</h2><p class="small muted">' + C.esc(t("Set a spending limit for any category. Celebrate warns you when spending goes over it.")) + '</p><div id="cl"></div><button class="btn sm" id="addCat">' + C.ic("plus") + 'Add category</button><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn gold" id="saveCat">Save</button></div>',
      function (s) {
        draw(s);
        $("#addCat", s).onclick = function () { list.push({ id: Store.uid(), name: "", limit: 0 }); draw(s); };
        $("#saveCat", s).onclick = function () { list = list.filter(function (c) { return String(c.name).trim(); }); Store.saveEvent({ id: ev.id, budgetCats: list }); Store.log(ev.id, "budget", "Updated budget categories and limits"); C.closeSheet(); C.render(); };
      });
  }

  /* ---------- history (audit trail) ---------- */
  /* history entries are kept as written (in English); show them in the app language */
  var LOGS = ["Created the event {a}", "Budget changed: {a} → {b}", "Approved expense: {a}", "Rejected expense: {a}", "Deleted expense: {a}",
    "Added expense: {a} (waiting for approval)", "Added expense: {a}", "Paid supplier {a}: {b}", "Changed expense {a}: {b}", "Updated budget categories and limits",
    "Pledge changed for {a}: {b}", "New pledge: {a}", "Removed contributor {a}", "Payment recorded (waiting for confirmation): {a} via {m} · {b}", "Payment recorded: {a} via {m} · {b}",
    "Confirmed payment {a}: {b}", "Cancelled payment {a} ({b}): {c}", "Sent the committee report", "Updated committee member {a} ({r})", "Added committee member {a} ({r})",
    "Removed {a} from the committee", "{a} is now {r}", "Completed: {a}", "Reopened: {a}", "Deleted task: {a}", "Updated task: {a}", "Added task: {a}"];
  var LOGRX = LOGS.map(function (k) { var names = []; var rx = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w)\}/g, function (m, n) { names.push(n); return "([\\s\\S]+?)"; }); return { k: k, rx: new RegExp("^" + rx + "$"), names: names }; });
  C.logText = function (text) {
    for (var i = 0; i < LOGRX.length; i++) {
      var m = LOGRX[i].rx.exec(text || ""); if (!m) continue;
      var v = {}; LOGRX[i].names.forEach(function (n, j) { v[n] = n === "m" || n === "r" ? t(m[j + 1]) : m[j + 1]; });
      return t(LOGRX[i].k, v);
    }
    return text;
  };
  C.historySheet = function (ev) {
    C.sheet('<h2>History</h2><p class="small muted">' + C.esc(t("Every money change and committee action, with who did it and when. Entries can't be edited or deleted.")) + '</p><div id="hl"><p class="muted small">…</p></div><div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        Store.loadLog(ev.id).then(function (rows) {
          var icon = { payment: "💰", pledge: "🤝", expense: "🧾", supplier: "🏷️", budget: "📊", task: "✅", team: "👥", event: "🎉", report: "📄" };
          $("#hl", s).innerHTML = rows.length ? rows.map(function (r) { return '<div class="list-item" style="padding:8px 0"><span style="font-size:18px">' + (icon[r.type] || "•") + '</span><div class="grow small">' + C.esc(C.logText(r.text)) + '<div class="tiny muted">' + I18N.stamp(r.at) + (r.by ? " · " + C.esc(r.by.name) : "") + "</div></div></div>"; }).join("") : '<p class="small muted">' + C.esc(t("Nothing yet.")) + "</p>";
        }).catch(function () { $("#hl", s).innerHTML = '<p class="small muted">' + C.esc(t("History could not be loaded. Check the internet.")) + "</p>"; });
      });
  };
})();
