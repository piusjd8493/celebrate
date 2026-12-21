/* Celebrate – programme of the day, seating, suppliers, gifts, event-day control room, smart assistant,
 * cashbook and the automatic reminders that go with them. Everything here works without outside accounts. */
(function () {
  "use strict";
  var C = window.C, E = C.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function T(s, v) { return I18N.t(s, v); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function isToday(ev) { return ev.date === today(); }
  function hm(mins) { mins = ((mins % 1440) + 1440) % 1440; return String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0"); }
  function toMin(t) { var p = String(t || "").split(":"); return p.length < 2 ? null : (+p[0]) * 60 + (+p[1]); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function stars(n) { var s = ""; for (var i = 1; i <= 5; i++) s += i <= n ? "★" : "☆"; return s; }
  function msgL(ev) { return C.msgLang ? C.msgLang(ev) : I18N.lang; }
  function canEdit(ev) { return C.can(ev, "tasks") || C.can(ev, "guests"); }

  /* =====================================================================
     PROGRAMME OF THE DAY
     ===================================================================== */
  var PROG_TPL = {
    wedding: [[-60, "Guests arrive and are seated"], [0, "Entrance of the couple"], [15, "Opening prayer"], [25, "Welcome by the MC"], [40, "Introduction of the families"], [70, "Cutting the cake"], [90, "Dinner is served"], [150, "Presentation of gifts"], [180, "First dance"], [200, "Speeches and thanks"], [230, "Party and dancing"], [360, "Closing and farewell"]],
    sendoff: [[-30, "Guests arrive and are seated"], [0, "Entrance of the bride"], [15, "Opening prayer"], [25, "Welcome by the MC"], [40, "Introduction of the families"], [70, "Advice to the bride"], [100, "Dinner is served"], [150, "Presentation of gifts"], [190, "Speeches and thanks"], [220, "Party and dancing"], [330, "Closing and farewell"]],
    kitchenparty: [[-30, "Guests arrive and are seated"], [0, "Entrance of the bride"], [15, "Welcome by the MC"], [30, "Games and teachings"], [90, "Food and drinks"], [130, "Presentation of gifts"], [170, "Speeches and thanks"], [200, "Closing and farewell"]],
    birthday: [[-30, "Guests arrive"], [0, "Welcome"], [20, "Games and entertainment"], [80, "Food and drinks"], [120, "Cutting the cake"], [140, "Presentation of gifts"], [160, "Party and dancing"], [240, "Closing and farewell"]],
    corporate: [[-30, "Registration and welcome drinks"], [0, "Opening remarks"], [20, "Keynote speech"], [70, "Break"], [90, "Presentations"], [150, "Awards and recognition"], [180, "Dinner and networking"], [270, "Closing remarks"]],
    other: [[-30, "Guests arrive and are seated"], [0, "Opening"], [15, "Opening prayer"], [25, "Welcome by the MC"], [60, "Main ceremony"], [120, "Food and drinks"], [170, "Speeches and thanks"], [200, "Entertainment"], [300, "Closing and farewell"]]
  };
  function progTpl(type) { return PROG_TPL[type] || (type === "engagement" || type === "dowry" || type === "anniversary" ? PROG_TPL.sendoff : type === "graduation" || type === "babyshower" || type === "bridalshower" ? PROG_TPL.birthday : type === "reunion" || type === "religious" || type === "fundraising" ? PROG_TPL.other : PROG_TPL.other); }
  function prog(ev) { return Store.list("programme", ev.id).sort(function (a, b) { return (toMin(a.time) || 0) - (toMin(b.time) || 0); }); }
  C.prog = prog;
  function nowNext(ev) {
    var items = prog(ev).filter(function (x) { return !x.done; }), n = nowMin(), cur = null, next = null;
    if (!isToday(ev)) return { cur: null, next: items[0] || null };
    items.forEach(function (x) { var m = toMin(x.time); if (m <= n) cur = x; else if (!next) next = x; });
    return { cur: cur, next: next };
  }
  function whoName(ev, x) { var p = x.who && C.person(ev, x.who); return p ? p.name : (x.whoName || ""); }
  function whoPhone(ev, x) { var p = x.who && C.person(ev, x.who); return p ? p.phone : (x.whoPhone || ""); }

  C.tabs.programme = function (ev) {
    var items = prog(ev), ed = canEdit(ev), nn = nowNext(ev);
    var html = '<div class="grid lg-g3"><div style="grid-column:span 2">' +
      '<div class="card"><div class="card-head"><h3>Programme of the day</h3>' + (ed ? '<button class="btn gold sm" id="pAdd">' + C.ic("plus") + "Add item</button>" : "") + "</div>" +
      (items.length ? '<div class="timeline">' + items.map(function (x) {
        var on = nn.cur && nn.cur.id === x.id, nx = nn.next && nn.next.id === x.id;
        return '<div class="tl-item' + (x.done ? " done" : "") + (on ? " now" : "") + '" data-p="' + x.id + '"><div class="tl-time">' + E(C.niceTime(x.time)) + '</div><div class="tl-dot"></div><div class="grow"><b>' + E(x.title) + "</b>" + (on ? ' <span class="badge gold">' + E(T("Now")) + "</span>" : nx ? ' <span class="badge">' + E(T("Next")) + "</span>" : "") +
          '<div class="tiny muted">' + [whoName(ev, x) ? "🎤 " + E(whoName(ev, x)) : "", x.mins ? E(T("{n} min", { n: x.mins })) : ""].filter(Boolean).join(" · ") + "</div></div></div>";
      }).join("") + "</div>" : '<div class="empty"><div class="art">🗓️</div><p>' + E(T("No programme yet. Start with a ready-made one and change it as you like.")) + "</p></div>") +
      "</div></div><div>" +
      '<div class="card"><h3>Tools</h3><div class="stack">' +
      (ed ? '<button class="btn block" id="pTpl">✨ ' + E(T("Ready-made programme")) + "</button>" : "") +
      (ed && items.length ? '<button class="btn block" id="pLate">⏱️ ' + E(T("Running late? Move the rest")) + "</button>" : "") +
      (items.length ? '<button class="btn block" id="pNotify">' + C.ic("wa") + E(T("Tell each person their time")) + "</button>" : "") +
      (items.length ? '<button class="btn block" id="pScreen">📺 ' + E(T("Show on a big screen")) + "</button>" : "") +
      (items.length ? '<button class="btn block" id="pShare">' + C.ic("share") + E(T("Send the programme to the committee")) + "</button>" : "") +
      (items.length ? '<button class="btn block ghost" id="pPrint">' + C.ic("print") + E(T("Print")) + "</button>" : "") +
      "</div></div></div></div>";
    return { html: html, mount: function () {
      var b;
      if ((b = $("#pAdd"))) b.onclick = function () { itemSheet(ev, {}); };
      $$("[data-p]").forEach(function (el) { el.onclick = function () { if (ed) itemSheet(ev, items.find(function (x) { return x.id === el.dataset.p; })); }; });
      if ((b = $("#pTpl"))) b.onclick = function () {
        var start = toMin(ev.time) || 14 * 60;
        C.confirmSheet("Ready-made programme", T("We add a programme for this kind of celebration, starting at {t}. You can change every item afterwards.", { t: C.niceTime(hm(start)) }), "Add", function () {
          progTpl(ev.type).forEach(function (r) { Store.put("programme", { eventId: ev.id, time: hm(start + r[0]), title: T(r[1]), mins: 0 }, true); });
          Store.log(ev.id, "task", "Added task: " + T("Programme of the day")); C.render();
        });
      };
      if ((b = $("#pLate"))) b.onclick = function () {
        C.sheet("<h2>" + E(T("Running late? Move the rest")) + '</h2><p class="small muted">' + E(T("Every item that is not done moves later. Then you can tell everyone the new times.")) + '</p><div class="grid g3" style="gap:8px">' + [10, 15, 30, 45, 60, -15].map(function (m) { return '<button class="btn" data-m="' + m + '">' + (m > 0 ? "+" : "") + m + " " + E(T("min")) + "</button>"; }).join("") + '</div><div class="actions"><button class="btn" data-close>Cancel</button></div>', function (s) {
          $$("[data-m]", s).forEach(function (x) { x.onclick = function () { var m = +x.dataset.m; prog(ev).filter(function (i) { return !i.done; }).forEach(function (i) { Store.put("programme", { id: i.id, eventId: ev.id, time: hm(toMin(i.time) + m), notified: false }, true); }); C.closeSheet(); C.toast(T("Programme updated")); C.render(); }; });
        });
      };
      if ((b = $("#pNotify"))) b.onclick = function () {
        var L = msgL(ev), q = prog(ev).filter(function (x) { return !x.done && whoPhone(ev, x); }).map(function (x) {
          return { name: whoName(ev, x), phone: whoPhone(ev, x), kind: "task", text: I18N.tl(L, "Hello {n}, a reminder from the {c}: you lead “{i}” at {t} during {e}. Thank you!", { n: whoName(ev, x).split(" ")[0], c: C.fillMsg(ev, "committee", {}), i: x.title, t: Invite.fmtTime(x.time, L), e: ev.name }) };
        });
        if (!q.length) return C.toast(T("Choose a responsible person with a phone number for the items first."));
        C.sendQueue(ev, q);
      };
      if ((b = $("#pScreen"))) b.onclick = function () { bigScreen(ev); };
      if ((b = $("#pShare"))) b.onclick = function () { C.openUrl(C.waLink("", progText(ev, msgL(ev)))); };
      if ((b = $("#pPrint"))) b.onclick = function () {
        C.printHtml(ev.name + " – " + T("Programme of the day"), "<h1>" + E(ev.name) + "</h1><div>" + E(T("Programme of the day")) + " · " + C.niceDate(ev.date) + "</div><table><tr><th>" + E(T("Time")) + "</th><th>" + E(T("Activity")) + "</th><th>" + E(T("Responsible")) + "</th></tr>" + prog(ev).map(function (x) { return "<tr><td>" + E(C.niceTime(x.time)) + "</td><td>" + E(x.title) + "</td><td>" + E(whoName(ev, x)) + "</td></tr>"; }).join("") + "</table>");
      };
    } };
  };
  function progText(ev, L) { return "*" + ev.name + "* – " + I18N.tl(L, "Programme of the day") + "\n" + Invite.fmtDate(ev.date, L) + (ev.location ? "\n📍 " + ev.location : "") + "\n\n" + prog(ev).map(function (x) { return Invite.fmtTime(x.time, L) + " – " + x.title + (whoName(ev, x) ? " (" + whoName(ev, x) + ")" : ""); }).join("\n"); }
  C.progText = progText;
  function itemSheet(ev, x) {
    var ppl = C.people(ev);
    C.sheet("<h2>" + (x.id ? "Change item" : "Add item") + '</h2><form id="pf"><div class="grid g2" style="gap:0 12px">' + C.field("Time", "time", x.time || ev.time || "14:00", 'type="time" required') + C.field("Minutes", "mins", x.mins || "", 'type="number" min="0" inputmode="numeric"') + "</div>" +
      C.field("Activity", "title", x.title || "", 'required placeholder="' + E(T("e.g. Cutting the cake")) + '"') +
      '<label class="field"><span>Responsible (MC, speaker, family member…)</span><select class="input" name="who"><option value="">—</option>' + ppl.map(function (p) { return '<option value="' + p.id + '"' + (x.who === p.id ? " selected" : "") + ">" + E(p.name) + "</option>"; }).join("") + '<option value="_other"' + (x.whoName && !x.who ? " selected" : "") + ">" + E(T("Someone else")) + "</option></select></label>" +
      '<div id="oth"' + (x.whoName && !x.who ? "" : ' class="hidden"') + '><div class="grid g2" style="gap:0 12px">' + C.field("Name", "whoName", x.whoName || "") + C.field("Phone", "whoPhone", x.whoPhone || "", 'type="tel"') + "</div></div>" +
      '<label class="row" style="margin:8px 0"><input type="checkbox" name="done"' + (x.done ? " checked" : "") + ' style="width:20px;height:20px;accent-color:var(--gold)"> ' + E(T("Done")) + "</label>" +
      '<div class="actions">' + (x.id ? '<button type="button" class="btn danger" id="pDel">Delete</button>' : "") + '<button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save</button></div></form>',
      function (s) {
        var sel = $("[name=who]", s); sel.onchange = function () { $("#oth", s).classList.toggle("hidden", sel.value !== "_other"); };
        $("#pf", s).onsubmit = function (e) { e.preventDefault(); var f = C.formData(this); var rec = { eventId: ev.id, time: f.time, title: f.title.trim(), mins: +f.mins || 0, who: f.who === "_other" ? "" : f.who, whoName: f.who === "_other" ? f.whoName.trim() : "", whoPhone: f.who === "_other" ? f.whoPhone.trim() : "", done: !!f.done }; if (x.id) rec.id = x.id; Store.put("programme", rec); C.closeSheet(); };
        var d = $("#pDel", s); if (d) d.onclick = function () { Store.remove("programme", x.id); C.closeSheet(); C.render(); };
      });
  }
  function bigScreen(ev) {
    var o = document.createElement("div"); o.className = "bigscreen"; document.body.appendChild(o);
    function draw() {
      var nn = nowNext(ev), n = new Date();
      o.innerHTML = '<button class="btn sm" id="bsX" style="position:absolute;top:16px;right:16px">✕</button><div class="bs-clock">' + String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0") + '</div><div class="bs-name">' + E(ev.name) + "</div>" +
        (nn.cur ? '<div class="bs-lab">' + E(T("Now")) + '</div><div class="bs-now">' + E(nn.cur.title) + "</div>" + (whoName(ev, nn.cur) ? '<div class="bs-who">🎤 ' + E(whoName(ev, nn.cur)) + "</div>" : "") : "") +
        (nn.next ? '<div class="bs-lab">' + E(T("Next")) + '</div><div class="bs-next">' + E(C.niceTime(nn.next.time)) + " · " + E(nn.next.title) + "</div>" : "") +
        '<div class="bs-list">' + prog(ev).map(function (x) { return '<div class="' + (x.done ? "done" : "") + '"><b>' + E(C.niceTime(x.time)) + "</b> " + E(x.title) + "</div>"; }).join("") + "</div>";
      $("#bsX", o).onclick = close;
    }
    function close() { clearInterval(timer); o.remove(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} }
    var timer = setInterval(function () { if (!document.body.contains(o)) return clearInterval(timer); draw(); }, 20000);
    draw(); try { if (o.requestFullscreen) o.requestFullscreen().catch(function () {}); } catch (e) {}
  }

  /* =====================================================================
     SEATING
     ===================================================================== */
  var TKINDS = [["vip", "VIP"], ["family", "Family"], ["friends", "Friends"], ["general", "General"]];
  function tables(ev) { return Store.list("tables", ev.id).sort(function (a, b) { return (a.no || 0) - (b.no || 0); }); }
  function seatsOf(g) { return g.rsvp === "yes" ? (+g.coming || 1 + (+g.plusOnes || 0)) : 1 + (+g.plusOnes || 0); }
  function seatGuests(ev) { return Store.list("guests", ev.id).filter(function (g) { return g.rsvp !== "no"; }); }
  function kindFor(g) { return g.vip ? "vip" : g.category === "family" ? "family" : g.category === "friends" ? "friends" : "general"; }
  function used(ev, tb) { return seatGuests(ev).filter(function (g) { return g.table === tb.id; }).reduce(function (s, g) { return s + seatsOf(g); }, 0); }
  C.tableOf = function (ev, g) { return g && g.table && tables(ev).find(function (t) { return t.id === g.table; }); };
  C.tabs.seating = function (ev) {
    var tb = tables(ev), gs = seatGuests(ev), ed = C.can(ev, "guests");
    var seats = tb.reduce(function (s, t) { return s + (+t.seats || 0); }, 0), need = gs.reduce(function (s, g) { return s + seatsOf(g); }, 0);
    var unseated = gs.filter(function (g) { return !g.table || !tb.some(function (t) { return t.id === g.table; }); });
    var html = '<div class="grid g4"><div class="stat gold"><b>' + tb.length + "</b><span>" + E(T("Tables")) + '</span></div><div class="stat"><b>' + seats + "</b><span>" + E(T("Seats")) + '</span></div><div class="stat"><b>' + need + "</b><span>" + E(T("People to seat")) + '</span></div><div class="stat"><b style="color:' + (unseated.length ? "var(--warn)" : "var(--ok)") + '">' + unseated.length + "</b><span>" + E(T("Guests without a table")) + "</span></div></div>" +
      (need > seats && tb.length ? '<p class="small" style="color:var(--warn);font-weight:600">⚠️ ' + E(T("You need {n} more seats.", { n: need - seats })) + "</p>" : "") +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h3>Seating plan</h3><div class="row wrap">' +
      (ed ? '<button class="btn sm" id="sAuto">✨ ' + E(T("Create tables automatically")) + '</button><button class="btn sm" id="sSeat">🪑 ' + E(T("Seat everyone automatically")) + '</button><button class="btn gold sm" id="sAdd">' + C.ic("plus") + E(T("Add table")) + "</button>" : "") +
      '<button class="btn sm ghost" id="sFind">🔎 ' + E(T("Usher: find a guest")) + '</button>' + (tb.length ? '<button class="btn sm ghost" id="sPrint">' + C.ic("print") + E(T("Print")) + "</button>" : "") + "</div></div>" +
      (tb.length ? '<div class="tables">' + tb.map(function (t) {
        var u = used(ev, t), list = gs.filter(function (g) { return g.table === t.id; });
        return '<div class="table-card k-' + (t.kind || "general") + '" data-t="' + t.id + '"><div class="table-round"><b>' + E(t.name) + "</b><small>" + u + "/" + (+t.seats || 0) + '</small></div><div class="tiny muted" style="text-align:center">' + E(T((TKINDS.find(function (k) { return k[0] === t.kind; }) || TKINDS[3])[1])) + "</div>" +
          '<div class="tiny" style="margin-top:6px">' + (list.map(function (g) { return E(g.name) + (seatsOf(g) > 1 ? " +" + (seatsOf(g) - 1) : "") + (g.vip ? " ⭐" : ""); }).join("<br>") || '<span class="muted">' + E(T("Empty")) + "</span>") + "</div></div>";
      }).join("") + "</div>" : '<div class="empty"><div class="art">🪑</div><p>' + E(T("No tables yet. Let Celebrate create them from your guest list.")) + "</p></div>") + "</div>" +
      (unseated.length ? '<div class="card"><h3>' + E(T("Guests without a table")) + "</h3>" + unseated.map(function (g) { return '<div class="list-item"><div class="avatar">' + C.initials(g.name) + '</div><div class="grow"><b>' + E(g.name) + "</b>" + (g.vip ? " ⭐" : "") + '<div class="tiny muted">' + E(T((C.CATS.find(function (c) { return c[0] === g.category; }) || C.CATS[4])[1])) + " · " + seatsOf(g) + " " + E(T("seats")) + "</div></div>" + (ed ? '<button class="btn sm" data-gs="' + g.id + '">' + E(T("Choose table")) + "</button>" : "") + "</div>"; }).join("") + "</div>" : "");
    return { html: html, mount: function () {
      var b;
      if ((b = $("#sAdd"))) b.onclick = function () { tableSheet(ev, {}); };
      $$("[data-t]").forEach(function (el) { el.onclick = function () { if (ed) tableSheet(ev, tb.find(function (t) { return t.id === el.dataset.t; })); }; });
      $$("[data-gs]").forEach(function (el) { el.onclick = function () { guestTable(ev, gs.find(function (g) { return g.id === el.dataset.gs; })); }; });
      if ((b = $("#sAuto"))) b.onclick = function () {
        C.sheet("<h2>" + E(T("Create tables automatically")) + '</h2><form id="af">' + C.field("Seats per table", "per", 10, 'type="number" min="2" max="40" required') + '<p class="small muted">' + E(T("Tables are made for VIP, family, friends and other guests, by the number of people in each group.")) + '</p><div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Create</button></div></form>', function (s) {
          $("#af", s).onsubmit = function (e) {
            e.preventDefault(); var per = Math.max(2, +this.per.value || 10), no = tb.length;
            TKINDS.forEach(function (k) {
              var ppl = gs.filter(function (g) { return kindFor(g) === k[0]; }).reduce(function (s2, g) { return s2 + seatsOf(g); }, 0), have = tb.filter(function (t) { return t.kind === k[0]; }).reduce(function (s2, t) { return s2 + (+t.seats || 0); }, 0);
              for (var left = ppl - have; left > 0; left -= per) { no++; Store.put("tables", { eventId: ev.id, no: no, name: k[0] === "vip" ? "VIP " + no : String(no), seats: per, kind: k[0] }, true); }
            });
            C.closeSheet(); C.toast(T("Tables created")); C.render();
          };
        });
      };
      if ((b = $("#sSeat"))) b.onclick = function () { var n = autoSeat(ev); C.toast(T("{n} guests seated", { n: n })); C.render(); };
      if ((b = $("#sFind"))) b.onclick = function () { usherSheet(ev); };
      if ((b = $("#sPrint"))) b.onclick = function () {
        C.printHtml(ev.name + " – " + T("Seating plan"), "<h1>" + E(ev.name) + "</h1><div>" + E(T("Seating plan")) + "</div>" + tables(ev).map(function (t) { return "<h2>" + E(T("Table")) + " " + E(t.name) + " (" + E(T((TKINDS.find(function (k) { return k[0] === t.kind; }) || TKINDS[3])[1])) + ")</h2><table>" + seatGuests(ev).filter(function (g) { return g.table === t.id; }).map(function (g) { return "<tr><td>" + E(g.name) + (g.vip ? " ⭐" : "") + "</td><td class=\"r\">" + seatsOf(g) + "</td></tr>"; }).join("") + "</table>"; }).join("") +
          "<h2>" + E(T("Guests by name")) + "</h2><table>" + seatGuests(ev).sort(function (a, b2) { return a.name.localeCompare(b2.name); }).map(function (g) { var t = C.tableOf(ev, g); return "<tr><td>" + E(g.name) + "</td><td>" + (t ? E(t.name) : "—") + "</td></tr>"; }).join("") + "</table>");
      };
    } };
  };
  function autoSeat(ev) {
    var tb = tables(ev), free = {}, n = 0;
    tb.forEach(function (t) { free[t.id] = (+t.seats || 0) - used(ev, t); });
    var order = { vip: 0, family: 1, friends: 2, general: 3 };
    seatGuests(ev).filter(function (g) { return !g.table || !tb.some(function (t) { return t.id === g.table; }); })
      .sort(function (a, b) { return order[kindFor(a)] - order[kindFor(b)] || seatsOf(b) - seatsOf(a); })
      .forEach(function (g) {
        var need = seatsOf(g), k = kindFor(g);
        var pick = tb.find(function (t) { return t.kind === k && free[t.id] >= need; }) || tb.find(function (t) { return t.kind === "general" && free[t.id] >= need; }) || tb.find(function (t) { return t.kind !== "vip" && free[t.id] >= need; });
        if (pick) { free[pick.id] -= need; Store.put("guests", { id: g.id, eventId: ev.id, table: pick.id }, true); n++; }
      });
    return n;
  }
  function tableSheet(ev, t) {
    var gs = seatGuests(ev);
    C.sheet("<h2>" + (t.id ? E(T("Table")) + " " + E(t.name) : E(T("Add table"))) + '</h2><form id="tf"><div class="grid g3" style="gap:0 12px">' + C.field("Name or number", "name", t.name || String(tables(ev).length + 1), "required") + C.field("Seats", "seats", t.seats || 10, 'type="number" min="1" max="60" required') +
      '<label class="field"><span>Group</span><select class="input" name="kind">' + TKINDS.map(function (k) { return '<option value="' + k[0] + '"' + ((t.kind || "general") === k[0] ? " selected" : "") + ">" + E(T(k[1])) + "</option>"; }).join("") + "</select></label></div>" +
      (t.id ? '<h3>' + E(T("Guests at this table")) + '</h3><div class="stack">' + gs.map(function (g) { return '<label class="row small" style="cursor:pointer"><input type="checkbox" data-g="' + g.id + '"' + (g.table === t.id ? " checked" : "") + ' style="width:18px;height:18px;accent-color:var(--gold)"> ' + E(g.name) + ' <span class="muted">(' + seatsOf(g) + ")" + (g.table && g.table !== t.id ? " · " + E(T("Table")) + " " + E((C.tableOf(ev, g) || {}).name || "") : "") + "</span></label>"; }).join("") + "</div>" : "") +
      '<div class="actions">' + (t.id ? '<button type="button" class="btn danger" id="tDel">Delete</button>' : "") + '<button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save</button></div></form>',
      function (s) {
        $("#tf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this);
          var rec = Store.put("tables", Object.assign(t.id ? { id: t.id } : { no: tables(ev).length + 1 }, { eventId: ev.id, name: f.name.trim(), seats: +f.seats || 10, kind: f.kind }), true);
          $$("[data-g]", s).forEach(function (c) { var g = gs.find(function (x) { return x.id === c.dataset.g; }); if (c.checked && g.table !== rec.id) Store.put("guests", { id: g.id, eventId: ev.id, table: rec.id }, true); else if (!c.checked && g.table === rec.id) Store.put("guests", { id: g.id, eventId: ev.id, table: "" }, true); });
          C.closeSheet(); C.render();
        };
        var d = $("#tDel", s); if (d) d.onclick = function () { gs.filter(function (g) { return g.table === t.id; }).forEach(function (g) { Store.put("guests", { id: g.id, eventId: ev.id, table: "" }, true); }); Store.remove("tables", t.id); C.closeSheet(); C.render(); };
      });
  }
  function guestTable(ev, g) {
    var tb = tables(ev);
    C.sheet("<h2>" + E(g.name) + '</h2><label class="row" style="margin:6px 0 12px"><input type="checkbox" id="vip"' + (g.vip ? " checked" : "") + ' style="width:20px;height:20px;accent-color:var(--gold)"> ⭐ ' + E(T("VIP guest")) + '</label><div class="stack">' + tb.map(function (t) { var free = (+t.seats || 0) - used(ev, t); return '<button class="btn block' + (g.table === t.id ? " gold" : "") + '" data-tb="' + t.id + '"' + (free < seatsOf(g) && g.table !== t.id ? " disabled" : "") + ">" + E(T("Table")) + " " + E(t.name) + " · " + E(T("{n} free", { n: free })) + "</button>"; }).join("") + '</div><div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        $("#vip", s).onchange = function () { Store.put("guests", { id: g.id, eventId: ev.id, vip: this.checked }, true); g.vip = this.checked; };
        $$("[data-tb]", s).forEach(function (b) { b.onclick = function () { Store.put("guests", { id: g.id, eventId: ev.id, table: b.dataset.tb }); C.closeSheet(); }; });
      });
  }
  function usherSheet(ev) {
    C.sheet("<h2>" + E(T("Usher: find a guest")) + '</h2><input class="input" id="uq" placeholder="' + E(T("Type a name or phone")) + '" autofocus><div id="ur" style="margin-top:10px"></div><div class="actions"><button class="btn" data-close>Close</button></div>', function (s) {
      var q = $("#uq", s);
      function draw() {
        var v = q.value.trim().toLowerCase(), list = v ? Store.list("guests", ev.id).filter(function (g) { return g.name.toLowerCase().indexOf(v) >= 0 || (g.phone || "").replace(/\D/g, "").indexOf(v.replace(/\D/g, "") || "x") >= 0; }).slice(0, 12) : [];
        $("#ur", s).innerHTML = list.map(function (g) { var t = C.tableOf(ev, g); return '<div class="list-item"><div class="grow"><b>' + E(g.name) + "</b>" + (g.vip ? " ⭐" : "") + '<div class="tiny muted">' + seatsOf(g) + " " + E(T("seats")) + (g.arrivedAt ? " · ✅ " + E(T("Arrived")) : "") + '</div></div><div class="table-pill">' + (t ? E(T("Table")) + " " + E(t.name) : "—") + "</div></div>"; }).join("") || (v ? '<p class="small muted">' + E(T("Nobody found.")) + "</p>" : "");
      }
      q.oninput = draw;
    });
  }

  /* =====================================================================
     SUPPLIERS: quotes, booking, deposits, reminders, reviews
     ===================================================================== */
  function vendors(ev) { return Store.list("vendors", ev.id); }
  function vBal(v) { return Math.max(0, C.num(v.total || v.quote) - C.num(v.paid)); }
  function catName(id) { var c = C.EXP_CATS.find(function (x) { return x[0] === id; }); return c ? c[1] : (id || "Other"); }
  C.tabs.vendors = function (ev) {
    var list = vendors(ev), ed = C.can(ev, "expense"), booked = list.filter(function (v) { return v.status === "booked"; });
    var tot = booked.reduce(function (s, v) { return s + C.num(v.total || v.quote); }, 0), paid = booked.reduce(function (s, v) { return s + C.num(v.paid); }, 0), past = C.daysLeft(ev) < 0;
    var byCat = {}; list.forEach(function (v) { (byCat[v.cat || "misc"] = byCat[v.cat || "misc"] || []).push(v); });
    var html = '<div class="grid g4"><div class="stat gold"><b>' + booked.length + "</b><span>" + E(T("Booked")) + '</span></div><div class="stat"><b style="font-size:17px">' + C.money(tot) + "</b><span>" + E(T("Booked total")) + '</span></div><div class="stat"><b style="font-size:17px">' + C.money(paid) + "</b><span>" + E(T("Paid")) + '</span></div><div class="stat"><b style="font-size:17px;color:var(--warn)">' + C.money(tot - paid) + "</b><span>" + E(T("Still to pay")) + "</span></div></div>" +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h3>Suppliers and quotes</h3>' + (ed ? '<button class="btn gold sm" id="vAdd">' + C.ic("plus") + E(T("Add a quote")) + "</button>" : "") + "</div>" +
      '<p class="small muted" style="margin-top:0">' + E(T("Add the prices you get from photographers, caterers, decorators, DJs, MCs and venues. Celebrate shows the cheapest, and when you book one it goes into the budget.")) + "</p>" +
      (list.length ? Object.keys(byCat).map(function (k) {
        var arr = byCat[k].sort(function (a, b) { return C.num(a.quote) - C.num(b.quote); }), low = arr.filter(function (v) { return C.num(v.quote) > 0; })[0];
        return '<h4 class="vcat">' + E(T(catName(k))) + "</h4>" + arr.map(function (v) {
          return '<div class="list-item" data-v="' + v.id + '" style="cursor:pointer"><div class="avatar">' + C.initials(v.name) + '</div><div class="grow"><b>' + E(v.name) + "</b>" + (v.status === "booked" ? ' <span class="badge ok">' + E(T("Booked")) + "</span>" : "") + (low && low.id === v.id && arr.length > 1 ? ' <span class="badge gold">' + E(T("Lowest price")) + "</span>" : "") + (v.arrived ? ' <span class="badge ok">' + E(T("Arrived")) + "</span>" : "") +
            '<div class="tiny muted">' + [C.money(v.total || v.quote), v.status === "booked" ? E(T("paid")) + " " + C.money(v.paid) : "", v.dueDate && vBal(v) ? E(T("due")) + " " + C.niceDate(v.dueDate) : "", v.rating ? '<span style="color:var(--gold)">' + stars(v.rating) + "</span>" : ""].filter(Boolean).join(" · ") + "</div></div></div>";
        }).join("");
      }).join("") : '<div class="empty"><div class="art">🧑‍🍳</div><p>' + E(T("No suppliers yet.")) + "</p></div>") + "</div>" +
      (past && booked.length ? '<p class="small muted">⭐ ' + E(T("The celebration is over. Tap a supplier to give a review.")) + "</p>" : "");
    return { html: html, mount: function () {
      var b; if ((b = $("#vAdd"))) b.onclick = function () { vendorSheet(ev, {}); };
      $$("[data-v]").forEach(function (el) { el.onclick = function () { vendorSheet(ev, list.find(function (v) { return v.id === el.dataset.v; })); }; });
    } };
  };
  function vendorSheet(ev, v) {
    var ed = C.can(ev, "expense"), booked = v.status === "booked";
    C.sheet("<h2>" + (v.id ? E(v.name) : E(T("Add a quote"))) + '</h2><form id="vf">' +
      '<div class="grid g2" style="gap:0 12px"><label class="field"><span>Service</span><select class="input" name="cat">' + C.EXP_CATS.map(function (c) { return '<option value="' + c[0] + '"' + ((v.cat || "photo") === c[0] ? " selected" : "") + ">" + E(T(c[1])) + "</option>"; }).join("") + "</select></label>" + C.field("Name", "name", v.name || "", "required") + "</div>" +
      '<div class="grid g2" style="gap:0 12px">' + C.field("Phone", "phone", v.phone || "", 'type="tel"') + C.field("Price quoted", "quote", v.quote || "", 'type="number" min="0" inputmode="numeric"') + "</div>" +
      (booked ? '<div class="grid g2" style="gap:0 12px">' + C.field("Agreed total", "total", v.total || v.quote || "", 'type="number" min="0" inputmode="numeric"') + C.field("Balance due date", "dueDate", v.dueDate || "", 'type="date"') + "</div>" : "") +
      '<label class="field"><span>Contract or agreement notes</span><textarea class="input" name="notes" rows="2">' + E(v.notes || "") + "</textarea></label>" +
      (booked && C.daysLeft(ev) < 0 ? '<label class="field"><span>Review</span><div class="rate">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-r="' + n + '" class="' + (n <= (v.rating || 0) ? "on" : "") + '">★</button>'; }).join("") + '</div><textarea class="input" name="review" rows="2" placeholder="' + E(T("How was their service?")) + '">' + E(v.review || "") + "</textarea></label>" : "") +
      (booked ? '<div class="row wrap" style="gap:8px;margin:6px 0">' + (ed && vBal(v) ? '<button type="button" class="btn sm gold" id="vPay">' + E(T("Record a payment")) + "</button>" : "") + '<button type="button" class="btn sm" id="vArr">' + (v.arrived ? "✅ " + E(T("Arrived")) : E(T("Mark as arrived"))) + "</button>" + (v.phone ? '<button type="button" class="btn sm" id="vCall">' + C.ic("wa") + "WhatsApp</button>" : "") + "</div>" : "") +
      '<div class="actions">' + (v.id && ed ? '<button type="button" class="btn danger" id="vDel">Delete</button>' : "") + (v.id && !booked && ed ? '<button type="button" class="btn" id="vBook">✅ ' + E(T("Book this supplier")) + "</button>" : "") + '<button type="button" class="btn" data-close>Cancel</button>' + (ed ? '<button class="btn gold">Save</button>' : "") + "</div></form>",
      function (s) {
        var rating = v.rating || 0;
        $$("[data-r]", s).forEach(function (b) { b.onclick = function () { rating = +b.dataset.r; $$("[data-r]", s).forEach(function (x) { x.classList.toggle("on", +x.dataset.r <= rating); }); }; });
        function save(extra) { var f = C.formData($("#vf", s)); var rec = Object.assign({ eventId: ev.id, cat: f.cat, name: f.name.trim(), phone: f.phone.trim(), quote: C.num(f.quote), notes: f.notes || "" }, f.total != null ? { total: C.num(f.total), dueDate: f.dueDate || "" } : {}, f.review != null ? { review: f.review, rating: rating } : {}, extra || {}); if (v.id) rec.id = v.id; return Store.put("vendors", rec); }
        $("#vf", s).onsubmit = function (e) { e.preventDefault(); if (!this.name.value.trim()) return; var r = save(); syncExpense(ev, r); C.closeSheet(); };
        var b;
        if ((b = $("#vBook", s))) b.onclick = function () {
          var r = save({ status: "booked", total: C.num($("[name=quote]", s).value), bookedAt: Date.now() });
          var x = Store.put("expenses", { eventId: ev.id, category: r.cat, item: T(catName(r.cat)), vendor: r.name, estimated: C.num(r.quote), actual: C.num(r.quote), paid: 0, status: "approved" }, true);
          Store.put("vendors", { id: r.id, eventId: ev.id, expenseId: x.id }, true);
          Store.log(ev.id, "expense", "Added expense: " + r.name + " " + C.money(r.quote), C.num(r.quote));
          C.closeSheet(); C.toast(T("Booked and added to the budget")); C.render();
        };
        if ((b = $("#vPay", s))) b.onclick = function () {
          var amt = prompt(T("Amount paid to {n}", { n: v.name }), vBal(v)); amt = C.num(amt); if (!amt) return;
          var np = C.num(v.paid) + amt; Store.put("vendors", { id: v.id, eventId: ev.id, paid: np, lastPaid: Date.now() });
          var x = v.expenseId && Store.list("expenses", ev.id).find(function (y) { return y.id === v.expenseId; });
          if (x) Store.put("expenses", { id: x.id, eventId: ev.id, paid: C.num(x.paid) + amt });
          Store.log(ev.id, "supplier", "Paid supplier " + v.name + ": " + C.money(amt), amt); C.closeSheet();
        };
        if ((b = $("#vArr", s))) b.onclick = function () { Store.put("vendors", { id: v.id, eventId: ev.id, arrived: !v.arrived, arrivedAt: Date.now() }); C.closeSheet(); };
        if ((b = $("#vCall", s))) b.onclick = function () { C.openUrl(C.waLink(v.phone, I18N.tl(msgL(ev), "Hello {n},", { n: v.name.split(" ")[0] }))); };
        if ((b = $("#vDel", s))) b.onclick = function () { Store.remove("vendors", v.id); C.closeSheet(); C.render(); };
      });
  }
  function syncExpense(ev, v) {
    var x = v.expenseId && Store.list("expenses", ev.id).find(function (y) { return y.id === v.expenseId; });
    if (x && v.total) Store.put("expenses", { id: x.id, eventId: ev.id, actual: C.num(v.total), vendor: v.name, dueDate: v.dueDate || x.dueDate || "" }, true);
  }

  /* =====================================================================
     GIFTS: wish list, gifts received, thank-you messages
     ===================================================================== */
  function gifts(ev, type) { return Store.list("gifts", ev.id).filter(function (g) { return g.type === type; }); }
  function thanksText(ev, g) { var L = msgL(ev); return I18N.tl(L, "Hello {n},", { n: (g.from || "").split(" ")[0] }) + "\n\n" + I18N.tl(L, "Thank you so much for your gift ({g}) for {e}. It means a lot to us! 💛", { g: g.cash ? C.money(g.cash) : g.name, e: ev.name }) + "\n" + C.fillMsg(ev, "committee", {}); }
  C.tabs.gifts = function (ev) {
    var wish = gifts(ev, "wish"), got = gifts(ev, "got"), ed = canEdit(ev) || C.can(ev, "money");
    var cash = got.reduce(function (s, g) { return s + C.num(g.cash); }, 0), toThank = got.filter(function (g) { return !g.thanked; });
    var html = '<div class="grid g4"><div class="stat gold"><b>' + got.length + "</b><span>" + E(T("Gifts received")) + '</span></div><div class="stat"><b style="font-size:17px">' + C.money(cash) + "</b><span>" + E(T("Cash gifts")) + '</span></div><div class="stat"><b>' + wish.filter(function (w) { return w.takenBy; }).length + "/" + wish.length + "</b><span>" + E(T("Wish list taken")) + '</span></div><div class="stat"><b style="color:' + (toThank.length ? "var(--warn)" : "var(--ok)") + '">' + toThank.length + "</b><span>" + E(T("Still to thank")) + "</span></div></div>" +
      '<div class="grid md-g2" style="margin-top:14px"><div class="card"><div class="card-head"><h3>Gifts received</h3>' + (ed ? '<button class="btn gold sm" id="gAdd">' + C.ic("plus") + E(T("Add gift")) + "</button>" : "") + "</div>" +
      (got.length ? got.sort(function (a, b) { return (b.created || 0) - (a.created || 0); }).map(function (g) { return '<div class="list-item" data-gf="' + g.id + '" style="cursor:pointer"><span style="font-size:22px">' + (g.cash ? "💵" : "🎁") + '</span><div class="grow"><b>' + E(g.from || "") + '</b><div class="tiny muted">' + E(g.cash ? C.money(g.cash) : g.name) + "</div></div>" + (g.thanked ? '<span class="badge ok">' + E(T("Thanked")) + "</span>" : '<span class="badge warn">' + E(T("Say thank you")) + "</span>") + "</div>"; }).join("") : '<div class="empty"><div class="art">🎁</div><p>' + E(T("Record each gift so you can thank everyone.")) + "</p></div>") +
      (toThank.some(function (g) { return g.phone; }) ? '<button class="btn block gold" id="gThank" style="margin-top:10px">' + C.ic("wa") + E(T("Thank everyone ({n})", { n: toThank.filter(function (g) { return g.phone; }).length })) + "</button>" : "") + "</div>" +
      '<div class="card"><div class="card-head"><h3>Wish list</h3>' + (ed ? '<button class="btn sm" id="wAdd">' + C.ic("plus") + E(T("Add item")) + "</button>" : "") + "</div>" +
      (wish.length ? wish.map(function (w) { return '<div class="list-item" data-w="' + w.id + '" style="cursor:pointer"><span style="font-size:20px">' + (w.takenBy ? "✅" : "🎀") + '</span><div class="grow"><b' + (w.takenBy ? ' style="text-decoration:line-through;opacity:.6"' : "") + ">" + E(w.name) + '</b><div class="tiny muted">' + [w.price ? C.money(w.price) : "", w.takenBy ? E(T("Chosen by {n}", { n: w.takenBy })) : ""].filter(Boolean).join(" · ") + "</div></div></div>"; }).join("") : '<div class="empty"><div class="art">🎀</div><p>' + E(T("Make a wish list so guests know what you need, and nobody buys the same thing twice.")) + "</p></div>") +
      (wish.length ? '<button class="btn block" id="wShare" style="margin-top:10px">' + C.ic("wa") + E(T("Share the wish list")) + "</button>" : "") + "</div></div>";
    return { html: html, mount: function () {
      var b;
      if ((b = $("#gAdd"))) b.onclick = function () { giftSheet(ev, { type: "got" }); };
      if ((b = $("#wAdd"))) b.onclick = function () { giftSheet(ev, { type: "wish" }); };
      $$("[data-gf]").forEach(function (el) { el.onclick = function () { giftSheet(ev, got.find(function (g) { return g.id === el.dataset.gf; })); }; });
      $$("[data-w]").forEach(function (el) { el.onclick = function () { giftSheet(ev, wish.find(function (g) { return g.id === el.dataset.w; })); }; });
      if ((b = $("#gThank"))) b.onclick = function () { C.sendQueue(ev, toThank.filter(function (g) { return g.phone; }).map(function (g) { Store.put("gifts", { id: g.id, eventId: ev.id, thanked: true }, true); return { name: g.from, phone: g.phone, text: thanksText(ev, g), kind: "message" }; })); };
      if ((b = $("#wShare"))) b.onclick = function () { var L = msgL(ev); C.openUrl(C.waLink("", "🎁 *" + ev.name + "* – " + I18N.tl(L, "Wish list") + "\n\n" + wish.filter(function (w) { return !w.takenBy; }).map(function (w) { return "• " + w.name + (w.price ? " (" + C.money(w.price) + ")" : "") + (w.link ? " " + w.link : ""); }).join("\n") + "\n\n" + I18N.tl(L, "Tell us which one you choose, so nobody buys the same thing twice. Thank you! 💛"))); };
    } };
  };
  function giftSheet(ev, g) {
    var wish = g.type === "wish";
    C.sheet("<h2>" + E(T(wish ? (g.id ? "Wish list item" : "Add item") : (g.id ? "Gift" : "Add gift"))) + '</h2><form id="gf">' +
      (wish ? C.field("Item", "name", g.name || "", "required") + '<div class="grid g2" style="gap:0 12px">' + C.field("Price (about)", "price", g.price || "", 'type="number" min="0" inputmode="numeric"') + C.field("Shop link (optional)", "link", g.link || "") + "</div>" + C.field("Chosen by (name)", "takenBy", g.takenBy || "", 'placeholder="' + E(T("Leave empty while nobody has chosen it")) + '"')
        : '<div class="grid g2" style="gap:0 12px">' + C.field("From", "from", g.from || "", "required") + C.field("Phone", "phone", g.phone || "", 'type="tel"') + "</div>" + '<div class="grid g2" style="gap:0 12px">' + C.field("Gift", "name", g.name || "", 'placeholder="' + E(T("e.g. Fridge")) + '"') + C.field("Or cash amount", "cash", g.cash || "", 'type="number" min="0" inputmode="numeric"') + "</div>") +
      '<div class="actions">' + (g.id ? '<button type="button" class="btn danger" id="gDel">Delete</button>' : "") + (!wish && g.id && g.phone ? '<button type="button" class="btn" id="gTy">' + C.ic("wa") + E(T("Say thank you")) + "</button>" : "") + '<button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save</button></div></form>',
      function (s) {
        $("#gf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this), rec = { eventId: ev.id, type: g.type };
          if (wish) Object.assign(rec, { name: f.name.trim(), price: C.num(f.price), link: f.link.trim(), takenBy: f.takenBy.trim() });
          else { if (!f.name.trim() && !C.num(f.cash)) return C.toast(T("Write the gift or the cash amount.")); Object.assign(rec, { from: f.from.trim(), phone: f.phone.trim(), name: f.name.trim(), cash: C.num(f.cash) }); }
          if (g.id) rec.id = g.id; Store.put("gifts", rec); C.closeSheet();
        };
        var b;
        if ((b = $("#gDel", s))) b.onclick = function () { Store.remove("gifts", g.id); C.closeSheet(); C.render(); };
        if ((b = $("#gTy", s))) b.onclick = function () { C.openUrl(C.waLink(g.phone, thanksText(ev, g))); Store.put("gifts", { id: g.id, eventId: ev.id, thanked: true }); C.closeSheet(); };
      });
  }

  /* =====================================================================
     EVENT DAY: QR check-in, live counter, control room
     ===================================================================== */
  function guestByCode(ev, raw) {
    raw = String(raw || "").trim(); var id = "";
    var m = /CELEBRATE:([^:]+):([\w-]+)/.exec(raw); if (m) { if (m[1] !== ev.id && m[1] !== "x") return { wrong: true }; id = m[2]; }
    else if ((m = /#rsvp\/([\w-]+)/.exec(raw))) { try { var s = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var p = JSON.parse(decodeURIComponent(escape(atob(s)))); id = p.i || ""; } catch (e) {} }
    else id = raw.replace(/[^\w-]/g, "");
    if (!id) return null;
    id = id.toLowerCase(); return Store.list("guests", ev.id).find(function (g) { return g.id.toLowerCase() === id || g.id.slice(-6).toLowerCase() === id; }) || null;
  }
  function checkIn(ev, g) {
    if (!g) { C.toast(T("This pass was not found in the guest list.")); return; }
    if (g.wrong) { C.toast(T("This pass is for another celebration.")); return; }
    var t = C.tableOf(ev, g);
    if (g.arrivedAt) { C.sheet('<div class="pass bad"><div class="pass-ic">⚠️</div><h2>' + E(g.name) + "</h2><p>" + E(T("Already checked in at {t}.", { t: new Date(g.arrivedAt).toTimeString().slice(0, 5) })) + '</p></div><div class="actions"><button class="btn gold" data-close>OK</button></div>'); return; }
    Store.put("guests", { id: g.id, eventId: ev.id, arrivedAt: Date.now(), arrivedBy: Store.user ? Store.user.name : "" });
    C.sheet('<div class="pass ok"><div class="pass-ic">' + (g.vip ? "⭐" : "✅") + "</div><h2>" + E(T("Welcome, {n}!", { n: g.name })) + "</h2>" + (g.vip ? '<span class="badge gold">VIP</span>' : "") + '<p class="big-table">' + (t ? E(T("Table")) + " " + E(t.name) : E(T("No table yet"))) + '</p><p class="small muted">' + seatsOf(g) + " " + E(T("seats")) + '</p></div><div class="actions"><button class="btn gold" data-close>OK</button></div>');
  }
  function scanSheet(ev) {
    var stream = null, timer = null, det = null;
    try { if ("BarcodeDetector" in window) det = new window.BarcodeDetector({ formats: ["qr_code"] }); } catch (e) { det = null; }
    C.sheet("<h2>" + E(T("Scan entry pass")) + "</h2>" + (det ? '<video id="cam" playsinline muted style="width:100%;border-radius:16px;background:#000;aspect-ratio:1/1;object-fit:cover"></video>' : '<p class="small muted">' + E(T("This phone can't scan here. Type the guest's code or search the name instead.")) + "</p>") +
      '<div class="row" style="margin-top:10px"><input class="input" id="code" placeholder="' + E(T("Code or name")) + '"><button class="btn gold" id="go">' + E(T("Check in")) + '</button></div><div id="sr"></div><div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        function stop() { clearInterval(timer); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
        new MutationObserver(function (m, o) { if (!document.body.contains(s)) { stop(); o.disconnect(); } }).observe(document.body, { childList: true });
        $("#go", s).onclick = function () {
          var v = $("#code", s).value.trim(); if (!v) return;
          var g = guestByCode(ev, v);
          if (!g) { var byName = Store.list("guests", ev.id).filter(function (x) { return x.name.toLowerCase().indexOf(v.toLowerCase()) >= 0; }).slice(0, 8);
            $("#sr", s).innerHTML = byName.map(function (x) { return '<div class="list-item"><div class="grow"><b>' + E(x.name) + "</b>" + (x.arrivedAt ? ' <span class="badge ok">' + E(T("Arrived")) + "</span>" : "") + '</div><button class="btn sm gold" data-ci="' + x.id + '">' + E(T("Check in")) + "</button></div>"; }).join("") || '<p class="small muted">' + E(T("Nobody found.")) + "</p>";
            $$("[data-ci]", s).forEach(function (b) { b.onclick = function () { stop(); checkIn(ev, byName.find(function (x) { return x.id === b.dataset.ci; })); }; });
            return; }
          stop(); checkIn(ev, g);
        };
        if (!det || !navigator.mediaDevices) return;
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (st) {
          stream = st; var v = $("#cam", s); if (!v) return stop(); v.srcObject = st; v.play();
          timer = setInterval(function () { det.detect(v).then(function (codes) { if (codes && codes[0]) { stop(); checkIn(ev, guestByCode(ev, codes[0].rawValue)); } }).catch(function () {}); }, 400);
        }).catch(function () { C.toast(T("Allow the camera to scan passes.")); });
      });
  }
  C.tabs.day = function (ev) {
    var gs = Store.list("guests", ev.id), arrived = gs.filter(function (g) { return g.arrivedAt; }), exp = C.eventStats(ev).yesPeople || gs.reduce(function (s, g) { return s + seatsOf(g); }, 0);
    var ppl = arrived.reduce(function (s, g) { return s + seatsOf(g); }, 0), nn = nowNext(ev), vs = vendors(ev).filter(function (v) { return v.status === "booked"; });
    var issues = Store.list("issues", ev.id).sort(function (a, b) { return b.created - a.created; }), open = issues.filter(function (i) { return !i.solved; });
    var spentToday = Store.list("expenses", ev.id).filter(function (x) { return !x.deleted && new Date(x.created || 0).toISOString().slice(0, 10) === today(); }).reduce(function (s, x) { return s + C.num(x.actual || x.estimated); }, 0);
    var pct = exp ? Math.min(100, Math.round(ppl * 100 / exp)) : 0;
    var html = (isToday(ev) ? '<div class="live-banner">🔴 ' + E(T("Today is the day! The control room updates live for the whole committee.")) + "</div>" : '<p class="small muted">' + E(T("This page is for the celebration day: check guests in at the entrance and follow everything from one screen.")) + "</p>") +
      '<div class="grid lg-g3"><div>' +
      '<div class="card center"><h3>Guests arrived</h3><div class="ring-big">' + C.ring(pct, ppl + " / " + exp) + "</div>" +
      '<button class="btn gold block" id="dScan" style="margin-top:12px">📷 ' + E(T("Scan entry pass")) + '</button><button class="btn block" id="dFind" style="margin-top:6px">🔎 ' + E(T("Usher: find a guest")) + "</button>" +
      '<p class="tiny muted" style="margin-bottom:0">⭐ ' + E(T("VIP arrived: {a} of {b}", { a: arrived.filter(function (g) { return g.vip; }).length, b: gs.filter(function (g) { return g.vip; }).length })) + "</p></div>" +
      '<div class="card"><h3>Latest arrivals</h3>' + (arrived.length ? arrived.sort(function (a, b) { return b.arrivedAt - a.arrivedAt; }).slice(0, 8).map(function (g) { var t = C.tableOf(ev, g); return '<div class="list-item" style="padding:6px 0"><div class="grow small"><b>' + E(g.name) + "</b>" + (g.vip ? " ⭐" : "") + '</div><span class="tiny muted">' + new Date(g.arrivedAt).toTimeString().slice(0, 5) + (t ? " · " + E(T("Table")) + " " + E(t.name) : "") + "</span></div>"; }).join("") : '<p class="small muted">' + E(T("Nobody has arrived yet.")) + "</p>") + "</div></div>" +
      '<div><div class="card"><div class="card-head"><h3>Programme</h3><a class="small" href="#/event/' + ev.id + '/programme">' + E(T("Open")) + "</a></div>" +
      (nn.cur ? '<div class="now-box"><small>' + E(T("Now")) + "</small><b>" + E(nn.cur.title) + "</b>" + (whoName(ev, nn.cur) ? "<span>🎤 " + E(whoName(ev, nn.cur)) + "</span>" : "") + "</div>" : "") + (nn.next ? '<div class="now-box next"><small>' + E(T("Next")) + " · " + E(C.niceTime(nn.next.time)) + "</small><b>" + E(nn.next.title) + "</b></div>" : "") + (!nn.cur && !nn.next ? '<p class="small muted">' + E(T("No programme yet.")) + "</p>" : "") +
      (C.prog(ev).length ? '<button class="btn block" id="dScreen" style="margin-top:8px">📺 ' + E(T("Show on a big screen")) + "</button>" : "") + "</div>" +
      '<div class="card"><h3>Suppliers</h3>' + (vs.length ? vs.map(function (v) { return '<div class="list-item" style="padding:6px 0"><div class="grow small"><b>' + E(v.name) + '</b><div class="tiny muted">' + E(T(catName(v.cat))) + "</div></div>" + '<button class="btn sm' + (v.arrived ? " gold" : "") + '" data-va="' + v.id + '">' + (v.arrived ? "✅ " + E(T("Arrived")) : E(T("Not yet"))) + "</button>" + (v.phone ? '<a class="btn sm ghost" href="tel:' + E(v.phone) + '">📞</a>' : "") + "</div>"; }).join("") : '<p class="small muted">' + E(T("Book suppliers in the Suppliers page to follow them here.")) + "</p>") + "</div></div>" +
      '<div><div class="card"><div class="card-head"><h3>Issues</h3><button class="btn sm gold" id="dIss">' + C.ic("plus") + E(T("Report")) + "</button></div>" + (issues.length ? issues.slice(0, 8).map(function (i) { return '<div class="list-item" style="padding:6px 0"><span>' + (i.solved ? "✅" : "🚨") + '</span><div class="grow small"' + (i.solved ? ' style="opacity:.6"' : "") + ">" + E(i.text) + '<div class="tiny muted">' + new Date(i.created).toTimeString().slice(0, 5) + (i.by ? " · " + E(i.by.name) : "") + "</div></div>" + (i.solved ? "" : '<button class="btn sm" data-is="' + i.id + '">' + E(T("Solved")) + "</button>") + "</div>"; }).join("") : '<p class="small muted">' + E(T("No issues. 🎉")) + "</p>") + (open.length ? '<p class="tiny" style="color:var(--bad);font-weight:600">' + E(T("{n} open", { n: open.length })) + "</p>" : "") + "</div>" +
      '<div class="card"><h3>Money today</h3><div class="row between small"><span>' + E(T("Spent today")) + "</span><b>" + C.money(spentToday) + '</b></div><div class="row between small"><span>' + E(T("Cash gifts")) + "</span><b>" + C.money(gifts(ev, "got").reduce(function (s, g) { return s + C.num(g.cash); }, 0)) + '</b></div><a class="btn block sm" style="margin-top:8px" href="#/event/' + ev.id + '/budget">' + E(T("Add expense")) + "</a></div>" +
      '<div class="card"><h3>Emergency contacts</h3>' + C.people(ev).filter(function (p) { return p.phone; }).slice(0, 8).map(function (p) { return '<div class="list-item" style="padding:6px 0"><div class="grow small"><b>' + E(p.name) + '</b><div class="tiny muted">' + E(T(C.roleName(p.role))) + '</div></div><a class="btn sm" href="tel:' + E(p.phone) + '">📞</a><a class="btn sm ghost" href="' + E(C.waLink(p.phone, "")) + '" target="_blank">' + C.ic("wa") + "</a></div>"; }).join("") + "</div></div></div>";
    return { html: html, mount: function () {
      var b;
      if ((b = $("#dScan"))) b.onclick = function () { scanSheet(ev); };
      if ((b = $("#dFind"))) b.onclick = function () { usherSheet(ev); };
      if ((b = $("#dScreen"))) b.onclick = function () { bigScreen(ev); };
      $$("[data-va]").forEach(function (x) { x.onclick = function () { var v = vs.find(function (y) { return y.id === x.dataset.va; }); Store.put("vendors", { id: v.id, eventId: ev.id, arrived: !v.arrived, arrivedAt: Date.now() }); }; });
      $$("[data-is]").forEach(function (x) { x.onclick = function () { Store.put("issues", { id: x.dataset.is, eventId: ev.id, solved: true, solvedAt: Date.now() }); }; });
      if ((b = $("#dIss"))) b.onclick = function () {
        C.sheet("<h2>" + E(T("Report an issue")) + '</h2><textarea class="input" id="it" rows="3" placeholder="' + E(T("e.g. The generator is not working")) + '"></textarea><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn gold" id="iGo">' + E(T("Report")) + "</button></div>", function (s) {
          $("#iGo", s).onclick = function () { var v = $("#it", s).value.trim(); if (!v) return; Store.put("issues", { eventId: ev.id, text: v, solved: false }); C.closeSheet(); };
        });
      };
    } };
  };

  /* =====================================================================
     SMART ASSISTANT (rules that run on the phone, no account needed)
     ===================================================================== */
  var SHARE = { venue: 20, catering: 35, decoration: 12, photo: 8, clothing: 8, entertainment: 7, transport: 5, misc: 5 };
  var TIPS = { venue: "Ask the venue for a weekday or off-season price, or use a family compound or church hall.", catering: "Serve a buffet instead of plated meals, and confirm final numbers from the RSVPs before paying.", decoration: "Reuse ceremony flowers at the reception and rent decorations instead of buying.",
    photo: "Book one photographer with a second shooter instead of two companies, and ask for a digital album only.", clothing: "Rent outfits or ask a tailor for a package for the whole family group.", entertainment: "Book the DJ and MC together as one package.", transport: "Share cars between families and plan one trip route.", misc: "Set a small limit for extras and ask the treasurer to approve each one." };
  function money0(ev) { var s = C.eventStats(ev); return Math.max(C.num(ev.budget), s.pledged, s.collected); }
  function warnings(ev) {
    var s = C.eventStats(ev), d = C.daysLeft(ev), out = [], r = C.readiness(ev);
    if (s.budget && s.act > s.budget) out.push(["🔴", T("Planned costs are {m} above your budget.", { m: C.money(s.act - s.budget) })]);
    var cost = s.act || s.est; if (cost && s.collected + s.unpaidPledges < cost) out.push(["🟠", T("Even if every pledge is paid, you are {m} short. Find more contributors or reduce costs.", { m: C.money(cost - s.collected - s.unpaidPledges) })]);
    if (d >= 0 && d <= 30 && s.pledged && s.collectPct < 50) out.push(["🟠", T("Only {p}% of pledges are collected with {d} days left. Send payment reminders now.", { p: s.collectPct, d: d })]);
    var overdue = Store.list("tasks", ev.id).filter(function (x) { var due = C.taskDue(ev, x); return due && due < today() && (x.status || (x.done ? "done" : "")) !== "done"; }).length;
    if (overdue) out.push(["🟠", T("{n} tasks are late.", { n: overdue })]);
    if (d >= 0 && d <= 21 && s.notSent) out.push(["🟡", T("{n} guests have not received the invitation yet.", { n: s.notSent })]);
    var seats = tables(ev).reduce(function (a, t) { return a + (+t.seats || 0); }, 0), need = seatGuests(ev).reduce(function (a, g) { return a + seatsOf(g); }, 0);
    if (seats && need > seats) out.push(["🟡", T("You need {n} more seats.", { n: need - seats })]);
    var booked = vendors(ev).filter(function (v) { return v.status === "booked"; }).map(function (v) { return v.cat; });
    if (d >= 0 && d <= 42) ["venue", "catering", "photo"].forEach(function (c) { if (booked.indexOf(c) < 0 && !Store.list("expenses", ev.id).some(function (x) { return x.category === c && !x.deleted; })) out.push(["🟡", T("Nothing booked yet for {c}.", { c: T(catName(c)) })]); });
    if (!out.length) out.push(["🟢", T("Everything looks on track. Readiness {p}%.", { p: r.score })]);
    return out;
  }
  C.assistantWarnings = warnings;
  function missingTasks(ev) {
    var have = Store.list("tasks", ev.id).map(function (x) { return String(x.title).toLowerCase(); });
    return (Store.defaultTasks ? Store.defaultTasks(ev.type) : []).filter(function (t) { return have.indexOf(String(T(t[0])).toLowerCase()) < 0 && have.indexOf(t[0].toLowerCase()) < 0; });
  }
  var QA = [
    [["budget", "bajeti", "cost", "gharama", "money", "pesa"], "Start from the money you are sure of: contributions already paid plus pledges from close family. Use the budget plan above to split it, and keep 5% for surprises."],
    [["contribution", "mchango", "michango", "pledge", "ahadi"], "Add every contributor with a phone number and the amount they promised. Celebrate reminds only the people who still owe, and sends a receipt after every payment."],
    [["guest", "wageni", "invite", "mwaliko", "rsvp"], "Import your contacts in Guests, design the card in Invitation, then send it one by one so every guest gets their own reply link and entry pass."],
    [["seat", "table", "meza", "kiti"], "Open Seating, create tables automatically, then seat everyone automatically. Ushers can search any name to find the table."],
    [["programme", "program", "ratiba", "mc", "time"], "Open Programme, add a ready-made one, then choose who leads each item. If you run late, move the rest with one tap and tell everyone the new times."],
    [["supplier", "vendor", "photographer", "caterer", "dj", "venue", "ukumbi"], "Add every quote in Suppliers. Celebrate marks the cheapest, and when you book one it goes straight into the budget with its balance and due date."],
    [["gift", "zawadi", "present"], "Record gifts in Gifts as they arrive. After the celebration, thank everyone with one tap."],
    [["check", "entrance", "scan", "qr", "mlango"], "On the day, open Event day and scan the entry pass on each guest's phone. Celebrate stops the same pass from being used twice."],
    [["save", "reduce", "punguza", "cheap", "afford"], "Look at your two biggest costs first. The tips above show what usually saves the most."]
  ];
  function answer(q) {
    q = q.toLowerCase(); var best = null, score = 0;
    QA.forEach(function (a) { var n = a[0].filter(function (k) { return q.indexOf(k) >= 0; }).length; if (n > score) { score = n; best = a[1]; } });
    return best || "I could not find an answer to that. Try words like budget, contributions, guests, seating, programme, suppliers, gifts or check-in, or write to the Celebrate team from Help.";
  }
  C.tabs.assistant = function (ev) {
    var total = money0(ev), cats = C.budgetCats(ev), s = C.eventStats(ev), miss = missingTasks(ev);
    var spend = {}; Store.list("expenses", ev.id).filter(function (x) { return !x.deleted && x.status !== "rejected"; }).forEach(function (x) { spend[x.category] = (spend[x.category] || 0) + C.num(x.actual || x.estimated); });
    var top = Object.keys(spend).filter(function (k) { return TIPS[k]; }).sort(function (a, b) { return spend[b] - spend[a]; }).slice(0, 2);
    if (!top.length) top = ["catering", "venue"];
    var html = '<div class="assistant-hero"><div class="bot">🤖</div><div><b>' + E(T("Your celebration assistant")) + "</b><div class=\"small\">" + E(T("I watch your money, tasks, guests and suppliers and tell you what needs attention.")) + "</div></div></div>" +
      '<div class="grid lg-g3" style="margin-top:14px"><div><div class="card"><h3>What needs attention</h3>' + warnings(ev).map(function (w) { return '<div class="list-item" style="padding:8px 0"><span style="font-size:18px">' + w[0] + '</span><div class="grow small">' + E(w[1]) + "</div></div>"; }).join("") + "</div>" +
      '<div class="card"><h3>Ask me</h3><div class="row"><input class="input" id="aq" placeholder="' + E(T("e.g. How do I collect contributions?")) + '"><button class="btn gold" id="aGo">' + E(T("Ask")) + '</button></div><div id="aa" class="answer hidden"></div></div></div>' +
      '<div><div class="card"><h3>Budget plan</h3><p class="small muted" style="margin-top:0">' + E(T("A suggested split of {m}, the money you have or were promised.", { m: C.money(total) })) + "</p>" +
      (total ? C.EXP_CATS.map(function (c) { var amt = Math.round(total * (SHARE[c[0]] || 5) / 100 / 1000) * 1000, sp = spend[c[0]] || 0; return '<div style="margin:8px 0"><div class="row between small"><span>' + E(T(c[1])) + "</span><b>" + C.money(amt) + '</b></div><div class="bar' + (sp > amt ? " over" : "") + '" style="margin-top:4px"><i style="width:' + Math.min(100, amt ? Math.round(sp * 100 / amt) : 0) + '%"></i></div>' + (sp ? '<div class="tiny muted">' + E(T("Planned now: {m}", { m: C.money(sp) })) + "</div>" : "") + "</div>"; }).join("") +
        (C.can(ev, "settings") ? '<button class="btn block" id="aUse" style="margin-top:8px">' + E(T("Use these as budget limits")) + "</button>" : "") : '<p class="small muted">' + E(T("Set a budget or add contributions first.")) + "</p>") + "</div></div>" +
      '<div><div class="card"><h3>Missing activities</h3>' + (miss.length ? miss.map(function (m) { return '<div class="list-item" style="padding:6px 0"><span>➕</span><div class="grow small">' + E(T(m[0])) + "</div></div>"; }).join("") + (C.can(ev, "tasks") ? '<button class="btn block gold" id="aAdd" style="margin-top:8px">' + E(T("Add them to the checklist")) + "</button>" : "") : '<p class="small muted">✅ ' + E(T("Your checklist has everything for this kind of celebration.")) + "</p>") + "</div>" +
      '<div class="card"><h3>Ways to save money</h3>' + top.map(function (k) { return '<div style="margin:8px 0"><b class="small">' + E(T(catName(k))) + '</b><div class="small muted">' + E(T(TIPS[k])) + "</div></div>"; }).join("") + "</div></div></div>";
    return { html: html, mount: function () {
      var b;
      if ((b = $("#aGo"))) b.onclick = function () { var q = $("#aq").value.trim(); if (!q) return; var a = $("#aa"); a.textContent = T(answer(q)); a.classList.remove("hidden"); };
      $("#aq").onkeydown = function (e) { if (e.key === "Enter") $("#aGo").click(); };
      if ((b = $("#aUse"))) b.onclick = function () { var list = cats.map(function (c) { return Object.assign({}, c, { limit: Math.round(total * (SHARE[c.id] || 5) / 100 / 1000) * 1000 }); }); Store.saveEvent({ id: ev.id, budgetCats: list }); Store.log(ev.id, "budget", "Updated budget categories and limits"); C.toast(T("Budget limits saved")); C.render(); };
      if ((b = $("#aAdd"))) b.onclick = function () { miss.forEach(function (m) { Store.put("tasks", { eventId: ev.id, title: T(m[0]), weeksBefore: m[1], status: "pending" }, true); }); C.toast(T("Added to the checklist")); C.render(); };
    } };
  };

  /* =====================================================================
     CASHBOOK: every shilling in and out, with the running balance
     ===================================================================== */
  C.cashbook = function (ev) {
    var rows = [];
    Store.list("payments", ev.id).filter(function (p) { return p.status !== "voided" && p.status !== "pending"; }).forEach(function (p) { rows.push({ at: p.at || p.created || 0, d: p.date, text: (p.name || "") + " · " + T("Contribution"), inn: C.num(p.amount) }); });
    gifts(ev, "got").filter(function (g) { return C.num(g.cash); }).forEach(function (g) { rows.push({ at: g.created || 0, text: (g.from || "") + " · " + T("Cash gift"), inn: C.num(g.cash) }); });
    Store.list("expenses", ev.id).filter(function (x) { return !x.deleted && C.num(x.paid); }).forEach(function (x) { rows.push({ at: x.updated || x.created || 0, text: x.item + (x.vendor ? " · " + x.vendor : ""), out: C.num(x.paid) }); });
    rows.sort(function (a, b) { return a.at - b.at; }); var bal = 0; rows.forEach(function (r) { bal += (r.inn || 0) - (r.out || 0); r.bal = bal; });
    C.sheet("<h2>" + E(T("Cashbook")) + '</h2><div class="grid g3" style="gap:8px"><div class="stat"><b style="font-size:16px;color:var(--ok)">' + C.money(rows.reduce(function (s, r) { return s + (r.inn || 0); }, 0)) + "</b><span>" + E(T("Money in")) + '</span></div><div class="stat"><b style="font-size:16px;color:var(--bad)">' + C.money(rows.reduce(function (s, r) { return s + (r.out || 0); }, 0)) + "</b><span>" + E(T("Money out")) + '</span></div><div class="stat gold"><b style="font-size:16px">' + C.money(bal) + "</b><span>" + E(T("Available cash")) + "</span></div></div>" +
      '<div class="tw" style="margin-top:10px"><table class="cb"><tr><th>' + E(T("Date")) + "</th><th>" + E(T("Details")) + '</th><th class="r">' + E(T("In")) + '</th><th class="r">' + E(T("Out")) + '</th><th class="r">' + E(T("Balance")) + "</th></tr>" + rows.slice().reverse().map(function (r) { return "<tr><td>" + E(r.at ? new Date(r.at).toLocaleDateString(I18N.locale(), { day: "numeric", month: "short" }) : "") + "</td><td>" + E(r.text) + '</td><td class="r" style="color:var(--ok)">' + (r.inn ? C.money(r.inn) : "") + '</td><td class="r" style="color:var(--bad)">' + (r.out ? C.money(r.out) : "") + '</td><td class="r"><b>' + C.money(r.bal) + "</b></td></tr>"; }).join("") + "</table></div>" +
      '<div class="actions"><button class="btn" data-close>Close</button></div>');
  };

  /* =====================================================================
     THE BOXES on the event overview: every part of the celebration, one tap away
     ===================================================================== */
  C.featureTiles = function (ev) {
    var s = C.eventStats(ev), tb = tables(ev), vs = vendors(ev), gf = gifts(ev, "got"), arrived = Store.list("guests", ev.id).filter(function (g) { return g.arrivedAt; }).length, warn = warnings(ev).filter(function (w) { return w[0] !== "🟢"; }).length;
    var tiles = [
      ["contrib", "💰", "Contributions", C.money(s.collected), "t-gold"], ["budget", "📊", "Budget", s.budget ? Math.round(s.act * 100 / s.budget) + "%" : "—", "t-mint"],
      ["tasks", "✅", "Progress", s.progress + "%", "t-sky"], ["team", "👥", "Committee", String(C.people(ev).length), "t-lilac"],
      ["room", "💬", "Team room", (C.chatUnread && C.chatUnread(ev)) ? T("{n} new", { n: C.chatUnread(ev) }) : "", "t-mint"],
      ["guests", "💌", "Guests & RSVP", s.yesPeople + "/" + s.people, "t-rose"], ["invite", "🎨", "Invitation", ev.invite ? "✓" : "—", "t-peach"],
      ["programme", "🗓️", "Programme", String(C.prog(ev).length), "t-sky"], ["seating", "🪑", "Seating", String(tb.length), "t-mint"],
      ["vendors", "🧑‍🍳", "Suppliers", String(vs.filter(function (v) { return v.status === "booked"; }).length) + "/" + vs.length, "t-peach"], ["gifts", "🎁", "Gifts", String(gf.length), "t-rose"],
      ["day", "📷", "Event day", String(arrived), "t-gold"], ["assistant", "🤖", "Assistant", warn ? "⚠️ " + warn : "✓", "t-lilac"], ["reports", "📄", "Reminders & reports", "", "t-sand"]
    ];
    return '<div class="boxes">' + tiles.map(function (x, i) { return '<a class="box ' + x[4] + '" style="animation-delay:' + (i * 35) + 'ms" href="#/event/' + ev.id + "/" + x[0] + '"><span class="box-ic">' + x[1] + '</span><span class="box-t">' + E(T(x[2])) + "</span>" + (x[3] ? '<span class="box-v">' + E(x[3]) + "</span>" : "") + "</a>"; }).join("") + "</div>";
  };

  /* =====================================================================
     AUTOMATIC REMINDERS: RSVP follow-up, the day before, thank-you, suppliers, meetings
     ===================================================================== */
  C.reminderHooks.push(function (ev) {
    var out = [], d = C.daysLeft(ev), day = today(), gs = Store.list("guests", ev.id), L = msgL(ev);
    var noReply = gs.filter(function (g) { return g.phone && g.delivery && g.delivery !== "not_sent" && (!g.rsvp || g.rsvp === "pending") && (!g.sentAt || Date.now() - g.sentAt > 3 * 864e5) && (!g.rsvpRemindedAt || Date.now() - g.rsvpRemindedAt > 4 * 864e5); });
    if (d >= 1 && noReply.length && C.can(ev, "guests")) out.push({ key: ev.id + ":rsvp:" + noReply.length + ":" + day, icon: "💌", text: T("{n} guests have not replied to the invitation for {e}. Send a friendly reminder.", { n: noReply.length, e: ev.name }), link: "#/event/" + ev.id + "/guests", pri: 3 });
    if (d === 1 && C.can(ev, "guests")) out.push({ key: ev.id + ":eve:" + day, icon: "📍", text: T("{e} is tomorrow! Send the location and programme to the guests who are coming.", { e: ev.name }), link: "#/event/" + ev.id + "/day", pri: 2 });
    if (d < 0 && d >= -7 && C.can(ev, "guests")) out.push({ key: ev.id + ":thanks", icon: "💛", text: T("{e} is over. Send thank-you messages to guests and contributors.", { e: ev.name }), link: "#/event/" + ev.id + "/gifts", pri: 3 });
    if (C.can(ev, "money")) {
      var soon = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
      vendors(ev).filter(function (v) { return v.status === "booked" && vBal(v) && v.dueDate && v.dueDate <= soon; }).forEach(function (v) { out.push({ key: ev.id + ":vd:" + v.id + ":" + day, icon: "🏷️", text: T("Pay {n} the balance of {m} by {d}.", { n: v.name, m: C.money(vBal(v)), d: C.niceDate(v.dueDate) }), link: "#/event/" + ev.id + "/vendors", pri: 2 }); });
    }
    return out;
  });
  function noReplyList(ev) { return Store.list("guests", ev.id).filter(function (g) { return g.phone && g.delivery && g.delivery !== "not_sent" && (!g.rsvp || g.rsvp === "pending") && (!g.rsvpRemindedAt || Date.now() - g.rsvpRemindedAt > 864e5); }); }
  C.remindRsvp = function (ev) {
    var L = msgL(ev);
    C.sendQueue(ev, noReplyList(ev).map(function (g) { Store.put("guests", { id: g.id, eventId: ev.id, rsvpRemindedAt: Date.now() }, true); return { name: g.name, phone: g.phone, kind: "invite", text: I18N.tl(L, "Hello {n},", { n: g.name.split(" ")[0] }) + "\n\n" + I18N.tl(L, "A friendly reminder: please let us know if you can come to {e} on {d}.", { e: ev.name, d: Invite.fmtDate(ev.date, L) }) + "\n" + C.rsvpUrl(ev, g) }; }));
  };
  C.sendEve = function (ev) {
    var L = msgL(ev), yes = Store.list("guests", ev.id).filter(function (g) { return g.phone && g.rsvp === "yes"; });
    var body = function (g) { var t = C.tableOf(ev, g); return I18N.tl(L, "Hello {n},", { n: g.name.split(" ")[0] }) + "\n\n" + I18N.tl(L, "We look forward to seeing you tomorrow at {e}!", { e: ev.name }) + "\n📅 " + Invite.fmtDate(ev.date, L) + (ev.time ? " · ⏰ " + Invite.fmtTime(ev.time, L) : "") + (ev.location ? "\n📍 " + ev.location + "\nhttps://maps.google.com/?q=" + encodeURIComponent(ev.location) : "") + (t ? "\n🪑 " + I18N.tl(L, "Table") + " " + t.name : "") + (C.prog(ev).length ? "\n\n" + progText(ev, L) : "") + "\n\n" + I18N.tl(L, "Show your entry pass at the entrance: {u}", { u: C.rsvpUrl(ev, g) }); };
    C.sendQueue(ev, yes.map(function (g) { return { name: g.name, phone: g.phone, text: body(g), kind: "invite" }; }));
  };
})();
