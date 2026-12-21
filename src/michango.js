/* Celebrate – michango (contributions): pledges, payments in installments, balances, receipts and reminders. */
(function () {
  "use strict";
  var C = window.C = window.C || {}; C.tabs = C.tabs || {}; C.reminderHooks = C.reminderHooks || [];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var METHODS = [["mpesa", "M-Pesa"], ["airtel", "Airtel Money"], ["mixx", "Mixx by Yas"], ["halopesa", "HaloPesa"], ["bank", "Bank transfer"], ["cash", "Cash"], ["card", "Card"], ["other", "Other"]];
  C.METHODS = METHODS;
  function methodName(k) { var m = METHODS.find(function (x) { return x[0] === k; }); return m ? m[1] : k || ""; }
  C.methodName = methodName;

  /* ---------- numbers for one contributor and for the whole event ---------- */
  function paysOf(c) { return Store.list("payments", c.eventId).filter(function (p) { return p.contributorId === c.id; }); }
  function paidOf(c) { return paysOf(c).filter(function (p) { return p.status !== "voided" && p.status !== "pending"; }).reduce(function (s, p) { return s + C.num(p.amount); }, 0); }
  function info(c) {
    var paid = paidOf(c), pledged = C.num(c.pledged), bal = Math.max(0, pledged - paid), today = new Date().toISOString().slice(0, 10);
    var status = pledged === 0 ? (paid ? "gift" : "none") : paid >= pledged ? "paid" : paid > 0 ? "partial" : "unpaid";
    return { paid: paid, pledged: pledged, balance: bal, status: status, overdue: bal > 0 && c.deadline && c.deadline < today, over: Math.max(0, paid - pledged) };
  }
  C.contribInfo = info;
  var SB = { paid: ["Fully paid", "ok"], partial: ["Partly paid", "warn"], unpaid: ["Not paid", "bad"], gift: ["Gave without pledge", "ok"], none: ["No pledge yet", ""] };
  function badge(i) { var b = SB[i.status]; return '<span class="badge ' + b[1] + '">' + C.esc(t(b[0])) + "</span>" + (i.overdue ? ' <span class="badge bad">' + C.esc(t("Overdue")) + "</span>" : ""); }

  /* ---------- message templates ---------- */
  var TPL = {
    en: {
      reminder: "Hello {name},\n\nGreetings from the {committee}.\n\nThis is a friendly reminder about your pledged contribution of {pledged} towards {event}.\n\nAmount paid: {paid}\nOutstanding balance: {balance}\nPayment deadline: {deadline}.\n\n{payinfo}\n\nThank you for your continued support.\n{committee}",
      receipt: "Hello {name},\n\nThank you! We have recorded your contribution of {amount} towards {event}.\nReference: {ref}\n\nYour total pledge: {pledged}\nTotal paid: {paid}\nRemaining balance: {balance}.\n\nThank you for supporting our celebration!\n{committee}",
      ask: "Hello {name},\n\nGreetings from the {committee}. We are preparing {event} on {date} and we warmly invite you to support us with a contribution.\n\n{payinfo}\n\nPlease reply with the amount you pledge. Thank you!\n{committee}",
      task: "Hello {name},\n\nA reminder from the {committee}: the task \"{task}\" for {event} is due on {deadline}.\n\nPlease let the committee know when it is done. Thank you!",
      committee: "{event} Committee"
    },
    sw: {
      reminder: "Habari {name},\n\nSalamu kutoka {committee}.\n\nHuu ni ukumbusho wa kirafiki kuhusu ahadi yako ya mchango wa {pledged} kwa ajili ya {event}.\n\nUlicholipa: {paid}\nKilichobaki: {balance}\nMwisho wa malipo: {deadline}.\n\n{payinfo}\n\nAsante kwa ushirikiano wako.\n{committee}",
      receipt: "Habari {name},\n\nAsante! Tumepokea mchango wako wa {amount} kwa ajili ya {event}.\nKumbukumbu: {ref}\n\nAhadi yako: {pledged}\nJumla uliyolipa: {paid}\nKilichobaki: {balance}.\n\nAsante kwa kufanikisha sherehe yetu!\n{committee}",
      ask: "Habari {name},\n\nSalamu kutoka {committee}. Tunaandaa {event} tarehe {date}, na tunakukaribisha kwa moyo mkunjufu kutuunga mkono kwa mchango wako.\n\n{payinfo}\n\nTafadhali tujibu kiasi unachoahidi. Asante!\n{committee}",
      task: "Habari {name},\n\nUkumbusho kutoka {committee}: kazi \"{task}\" ya {event} inatakiwa kukamilika tarehe {deadline}.\n\nTafadhali ijulishe kamati ikikamilika. Asante!",
      committee: "Kamati ya {event}"
    },
    fr: {
      reminder: "Bonjour {name},\n\nSalutations du {committee}.\n\nCeci est un rappel amical concernant votre contribution promise de {pledged} pour {event}.\n\nMontant payé : {paid}\nSolde restant : {balance}\nDate limite : {deadline}.\n\n{payinfo}\n\nMerci pour votre soutien.\n{committee}",
      receipt: "Bonjour {name},\n\nMerci ! Nous avons enregistré votre contribution de {amount} pour {event}.\nRéférence : {ref}\n\nPromesse totale : {pledged}\nTotal payé : {paid}\nSolde restant : {balance}.\n\nMerci de soutenir notre fête !\n{committee}",
      ask: "Bonjour {name},\n\nSalutations du {committee}. Nous préparons {event} le {date} et nous vous invitons à nous soutenir par une contribution.\n\n{payinfo}\n\nMerci de nous indiquer le montant promis.\n{committee}",
      task: "Bonjour {name},\n\nRappel du {committee} : la tâche « {task} » pour {event} est prévue pour le {deadline}.\n\nMerci d'informer le comité une fois terminée.",
      committee: "Comité de {event}"
    },
    es: {
      reminder: "Hola {name},\n\nSaludos del {committee}.\n\nEste es un recordatorio amistoso sobre tu contribución prometida de {pledged} para {event}.\n\nMonto pagado: {paid}\nSaldo pendiente: {balance}\nFecha límite: {deadline}.\n\n{payinfo}\n\nGracias por tu apoyo.\n{committee}",
      receipt: "Hola {name},\n\n¡Gracias! Hemos registrado tu contribución de {amount} para {event}.\nReferencia: {ref}\n\nTu promesa total: {pledged}\nTotal pagado: {paid}\nSaldo pendiente: {balance}.\n\n¡Gracias por apoyar nuestra celebración!\n{committee}",
      ask: "Hola {name},\n\nSaludos del {committee}. Estamos preparando {event} el {date} y te invitamos con cariño a apoyarnos con una contribución.\n\n{payinfo}\n\nPor favor, responde con el monto que prometes. ¡Gracias!\n{committee}",
      task: "Hola {name},\n\nUn recordatorio del {committee}: la tarea «{task}» para {event} vence el {deadline}.\n\nPor favor, avisa al comité cuando esté hecha. ¡Gracias!",
      committee: "Comité de {event}"
    },
    pt: {
      reminder: "Olá {name},\n\nSaudações da {committee}.\n\nEste é um lembrete amigável sobre a sua contribuição prometida de {pledged} para {event}.\n\nValor pago: {paid}\nSaldo em falta: {balance}\nPrazo de pagamento: {deadline}.\n\n{payinfo}\n\nObrigado pelo seu apoio.\n{committee}",
      receipt: "Olá {name},\n\nObrigado! Registámos a sua contribuição de {amount} para {event}.\nReferência: {ref}\n\nA sua promessa total: {pledged}\nTotal pago: {paid}\nSaldo em falta: {balance}.\n\nObrigado por apoiar a nossa celebração!\n{committee}",
      ask: "Olá {name},\n\nSaudações da {committee}. Estamos a preparar {event} no dia {date} e convidamo-lo calorosamente a apoiar-nos com uma contribuição.\n\n{payinfo}\n\nPor favor, responda com o valor que promete. Obrigado!\n{committee}",
      task: "Olá {name},\n\nUm lembrete da {committee}: a tarefa «{task}» para {event} termina em {deadline}.\n\nPor favor, avise a comissão quando estiver feita. Obrigado!",
      committee: "Comissão de {event}"
    },
    ar: {
      reminder: "مرحبًا {name}،\n\nتحية من {committee}.\n\nهذا تذكير ودي بمساهمتك الموعودة بقيمة {pledged} من أجل {event}.\n\nالمبلغ المدفوع: {paid}\nالمبلغ المتبقي: {balance}\nآخر موعد للدفع: {deadline}.\n\n{payinfo}\n\nشكرًا لدعمك المستمر.\n{committee}",
      receipt: "مرحبًا {name}،\n\nشكرًا لك! سجّلنا مساهمتك بقيمة {amount} من أجل {event}.\nالمرجع: {ref}\n\nإجمالي وعدك: {pledged}\nإجمالي المدفوع: {paid}\nالمبلغ المتبقي: {balance}.\n\nشكرًا لدعمك احتفالنا!\n{committee}",
      ask: "مرحبًا {name}،\n\nتحية من {committee}. نحن نستعد لـ {event} يوم {date} ويسعدنا أن ندعوك لدعمنا بمساهمة.\n\n{payinfo}\n\nيرجى الرد بالمبلغ الذي تعد به. شكرًا لك!\n{committee}",
      task: "مرحبًا {name}،\n\nتذكير من {committee}: المهمة «{task}» الخاصة بـ {event} موعدها {deadline}.\n\nيرجى إبلاغ اللجنة عند إنجازها. شكرًا لك!",
      committee: "لجنة {event}"
    }
  };
  /* messages go out in the app language, unless the committee picked a language for this event */
  function lang(ev) { var s = ev.settings || {}, l = s.msgLangSet && s.msgLang; return TPL[l] ? l : (TPL[I18N.lang] ? I18N.lang : "en"); }
  C.msgLang = lang;
  C.tpl = function (ev, kind) { var s = ev.settings || {}; return (s.tpl && s.tpl[lang(ev)] && s.tpl[lang(ev)][kind]) || TPL[lang(ev)][kind] || TPL.en[kind]; };
  C.defaultTpl = function (l, kind) { return (TPL[l] || TPL.en)[kind]; };
  C.fillMsg = function (ev, kind, vars) {
    var s = ev.settings || {}, L = lang(ev);
    var committee = s.committeeName || TPL[L].committee.replace("{event}", ev.name);
    var v = Object.assign({ event: ev.name, committee: committee, date: Invite.fmtDate(ev.date, L), payinfo: s.payInfo || "" }, vars);
    return C.tpl(ev, kind).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }).replace(/\n{3,}/g, "\n\n").trim();
  };
  function fmtDeadline(ev, d) { return d ? Invite.fmtDate(d, lang(ev)) : I18N.tl(lang(ev), "before the celebration"); }
  function reminderText(ev, c) { var i = info(c); return C.fillMsg(ev, "reminder", { name: c.name.split(" ")[0], pledged: C.money(i.pledged), paid: C.money(i.paid), balance: C.money(i.balance), deadline: fmtDeadline(ev, c.deadline) }); }
  function receiptText(ev, c, p) { var i = info(c); return C.fillMsg(ev, "receipt", { name: c.name.split(" ")[0], amount: C.money(p.amount), ref: p.ref, pledged: C.money(i.pledged), paid: C.money(i.paid), balance: C.money(i.balance) }); }
  C.reminderText = reminderText;

  /* ---------- which pledges need a reminder now ---------- */
  C.dueReminders = function (ev) {
    var s = ev.settings || {}, now = Date.now(), today = new Date().toISOString().slice(0, 10), days = C.daysLeft(ev);
    return Store.list("contributors", ev.id).filter(function (c) {
      if (!c.phone || c.noRemind) return false;
      var i = info(c); if (i.balance <= 0) return false;
      var last = c.remindedAt || 0, gap = (now - last) / 864e5;
      if (c.deadline) {
        var until = (new Date(c.deadline + "T12:00") - new Date(today + "T12:00")) / 864e5;
        if (until > (+s.reminderDays || 3)) return false;
        return gap >= (until < 0 ? (+s.overdueDays || 3) : (+s.repeatDays || 7)) || !last;
      }
      return days >= 0 && days <= 30 && (gap >= (+s.repeatDays || 7) || !last);
    }).map(function (c) { return { name: c.name, phone: c.phone, text: reminderText(ev, c), kind: "reminder", contributorId: c.id }; });
  };
  C.inQuiet = function (ev) {
    var s = ev.settings || {}; if (!s.quietFrom || !s.quietTo) return false;
    var n = new Date(), m = n.getHours() * 60 + n.getMinutes(), a = toMin(s.quietFrom), b = toMin(s.quietTo);
    return a < b ? m >= a && m < b : m >= a || m < b;
    function toMin(x) { var p = String(x).split(":"); return (+p[0]) * 60 + (+p[1] || 0); }
  };
  C.reminderHooks.push(function (ev, d, st) {
    var out = [], due = C.dueReminders(ev).length, link = "#/event/" + ev.id;
    if (due) out.push({ key: ev.id + ":rem:" + due + ":" + new Date().toISOString().slice(0, 10), icon: "💬", text: t("{n} payment reminders are ready to send for {e}.", { n: due, e: ev.name }), link: link + "/reports", pri: 2 });
    var pend = Store.list("payments", ev.id).filter(function (p) { return p.status === "pending"; }).length;
    if (pend && C.can(ev, "confirmPay")) out.push({ key: ev.id + ":pp:" + pend, icon: "🧾", text: t("{n} payments are waiting for the treasurer to confirm.", { n: pend }), link: link + "/contrib", pri: 2 });
    return out;
  });

  /* ================= the Michango tab ================= */
  var flt = "all", q = "";
  /* family contribution groups */
  var GROUPS = [["bride", "Bride's family"], ["groom", "Groom's family"], ["family", "Family"], ["friends", "Friends"], ["colleagues", "Colleagues"], ["church", "Church / Community"], ["other", "Other"]];
  C.GROUPS = GROUPS;
  function groupCard(ev, rows) {
    var by = GROUPS.map(function (g) { var r = rows.filter(function (x) { return (x.c.group || "other") === g[0]; }); return { g: g, n: r.length, pl: r.reduce(function (a, x) { return a + x.i.pledged; }, 0), pd: r.reduce(function (a, x) { return a + x.i.paid; }, 0) }; }).filter(function (x) { return x.n; });
    if (by.length < 2) return "";
    return '<div class="card"><h3>' + C.esc(t("By family group")) + "</h3>" + by.map(function (x) { var p = x.pl ? Math.round(x.pd * 100 / x.pl) : 0; return '<div style="margin:8px 0"><div class="row between small"><span>' + C.esc(t(x.g[1])) + " · " + x.n + "</span><b>" + C.money(x.pd) + " / " + C.money(x.pl) + '</b></div><div class="bar" style="margin-top:4px"><i style="width:' + Math.min(100, p) + '%"></i></div></div>'; }).join("") + "</div>";
  }
  C.tabs.contrib = function (ev) {
    var E = C.esc, s = C.eventStats(ev), money = C.can(ev, "money"), all = Store.list("contributors", ev.id);
    var rows = all.map(function (c) { return { c: c, i: info(c) }; });
    var counts = { paid: 0, partial: 0, unpaid: 0, overdue: 0 }; rows.forEach(function (r) { if (counts[r.i.status] != null) counts[r.i.status]++; if (r.i.overdue) counts.overdue++; });
    var list = rows.filter(function (r) { return (flt === "all" || (flt === "overdue" ? r.i.overdue : r.i.status === flt)) && (!q || (r.c.name + " " + (r.c.phone || "")).toLowerCase().indexOf(q.toLowerCase()) >= 0); })
      .sort(function (a, b) { return b.i.balance - a.i.balance || a.c.name.localeCompare(b.c.name); });
    var pending = Store.list("payments", ev.id).filter(function (p) { return p.status === "pending"; });
    var cost = s.act || s.est, cover = cost ? Math.round((s.collected) * 100 / cost) : 0, coverAll = cost ? Math.round((s.collected + s.unpaidPledges) * 100 / cost) : 0;
    var due = C.dueReminders(ev).length;
    var html = '<div class="grid g4"><div class="stat gold"><b>' + C.money(s.pledged) + '</b><span>' + E(t("Total pledged")) + '</span></div><div class="stat"><b style="color:var(--ok)">' + C.money(s.collected) + '</b><span>' + E(t("Collected")) + '</span></div><div class="stat"><b style="color:var(--warn)">' + C.money(s.unpaidPledges) + '</b><span>' + E(t("Unpaid pledges")) + '</span></div><div class="stat"><b>' + s.contributors + '</b><span>' + E(t("Contributors")) + "</span></div></div>" +
      '<div class="card" style="margin-top:14px"><div class="row between"><b>' + E(t("Collection progress")) + '</b><b style="color:var(--gold-dark)">' + s.collectPct + '%</b></div><div class="bar" style="margin:8px 0"><i style="width:' + s.collectPct + '%"></i></div>' +
      '<div class="row wrap small" style="gap:6px 14px"><span>✅ ' + E(t("Fully paid")) + ": <b>" + counts.paid + "</b></span><span>🟡 " + E(t("Partly paid")) + ": <b>" + counts.partial + "</b></span><span>🔴 " + E(t("Not paid")) + ": <b>" + counts.unpaid + "</b></span>" + (counts.overdue ? "<span>⏰ " + E(t("Overdue")) + ': <b style="color:var(--bad)">' + counts.overdue + "</b></span>" : "") + "</div>" +
      (cost ? '<p class="small" style="margin:10px 0 0">' + E(t("Money collected covers {a}% of planned costs ({b}% if every pledge is paid).", { a: cover, b: coverAll })) + (s.collected + s.unpaidPledges < cost ? ' <b style="color:var(--bad)">' + E(t("Shortfall: {m}", { m: C.money(cost - s.collected - s.unpaidPledges) })) + "</b>" : "") + "</p>" : "") + "</div>" +
      (pending.length && C.can(ev, "confirmPay") ? '<div class="card" style="border-color:var(--warn);background:#FFF9EC"><h3>' + E(t("Payments waiting for confirmation")) + "</h3>" + pending.map(function (p) { var c = all.find(function (x) { return x.id === p.contributorId; }); return '<div class="list-item"><div class="grow"><b>' + E(c ? c.name : p.name || "—") + " · " + C.money(p.amount) + '</b><div class="tiny muted">' + E(methodName(p.method)) + (p.txn ? " · " + E(p.txn) : "") + " · " + E(t("recorded by {p}", { p: (p.by && p.by.name) || "" })) + '</div></div><button class="btn sm gold" data-okp="' + p.id + '">' + E(t("Confirm")) + '</button><button class="btn sm danger" data-nop="' + p.id + '">' + E(t("Reject")) + "</button></div>"; }).join("") + "</div>" : "") +
      groupCard(ev, rows) +
      '<div class="row wrap" style="margin:14px 0;gap:8px">' + (money ? '<button class="btn gold" id="payC">' + C.ic("wallet") + "Record payment</button>" : "") + (C.can(ev, "money") || C.can(ev, "team") ? '<button class="btn" id="addC">' + C.ic("plus") + 'Add contributor</button><button class="btn" id="impC">' + C.ic("upload") + "Import</button>" : "") +
      '<button class="btn" id="remC">' + C.ic("wa") + E(t("Reminders")) + (due ? ' <span class="badge bad">' + due + "</span>" : "") + '</button><button class="btn" id="askC">' + C.ic("mail") + 'Ask for contributions</button><button class="btn" id="repC">' + C.ic("list") + "Report</button></div>" +
      '<div class="card"><input class="input" id="cq" placeholder="Search contributors" value="' + E(q) + '" style="margin-bottom:10px">' +
      '<div class="scroll-x">' + [["all", "All"], ["unpaid", "Not paid"], ["partial", "Partly paid"], ["paid", "Fully paid"], ["overdue", "Overdue"]].map(function (f) { return '<button class="chip' + (flt === f[0] ? " on" : "") + '" data-cf="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? '<div class="tbl">' + list.map(function (r) {
        var c = r.c, i = r.i;
        return '<div class="list-item" data-c="' + c.id + '" style="cursor:pointer"><div class="avatar">' + C.initials(c.name) + '</div><div class="grow"><b>' + E(c.name) + '</b><div class="tiny muted">' + E(t("Pledged")) + " " + C.money(i.pledged) + " · " + E(t("Paid")) + " " + C.money(i.paid) + (c.deadline ? " · " + E(t("by")) + " " + C.niceDate(c.deadline) : "") + '</div></div><div style="text-align:right;display:flex;flex-direction:column;gap:4px;align-items:flex-end"><b class="small" style="color:' + (i.balance ? "var(--warn)" : "var(--ok)") + '">' + (i.balance ? C.money(i.balance) : "✓") + "</b>" + badge(i) + "</div></div>";
      }).join("") + "</div>" : '<div class="empty"><div class="art">🤝</div>' + E(t(all.length ? "No contributors match." : "No contributors yet. Add the people who pledged to support the celebration.")) + "</div>") + "</div>";
    return { html: html, mount: function () {
      var inp = $("#cq"); inp.oninput = function () { q = this.value; var p = this.selectionStart; C.render(); var n = $("#cq"); n.focus(); n.setSelectionRange(p, p); };
      $$("[data-cf]").forEach(function (b) { b.onclick = function () { flt = b.dataset.cf; C.render(); }; });
      var a = $("#addC"); if (a) a.onclick = function () { contribSheet(ev); };
      var im = $("#impC"); if (im) im.onclick = function () { importSheet(ev); };
      var pc = $("#payC"); if (pc) pc.onclick = function () { paySheet(ev); };
      $("#remC").onclick = function () { remindersSheet(ev); };
      $("#askC").onclick = function () { askSheet(ev); };
      $("#repC").onclick = function () { C.contribReport(ev); };
      $$("[data-c]").forEach(function (r) { r.onclick = function () { detail(ev, r.dataset.c); }; });
      $$("[data-okp]").forEach(function (b) { b.onclick = function () { confirmPay(ev, b.dataset.okp, true); }; });
      $$("[data-nop]").forEach(function (b) { b.onclick = function () { confirmPay(ev, b.dataset.nop, false); }; });
    } };
  };

  function limitOk(ev, n) { var pl = C.planFor(ev), lim = pl.contributors; if (Store.list("contributors", ev.id).length + (n || 1) > lim) { C.upgradeSheet("Contributor limit reached", t("Your {p} plan allows {n} contributors per event.", { p: t(pl.name), n: lim })); return false; } return true; }
  function contribSheet(ev, c, after) {
    if (!c && !limitOk(ev)) return;
    c = c || { group: "friends" };
    C.sheet("<h2>" + (c.id ? "Edit contributor" : "Add contributor") + '</h2><form id="cf">' + C.field("Full name", "name", c.name, "required") + C.field("Phone (WhatsApp)", "phone", c.phone, 'type="tel" inputmode="tel" placeholder="0712 345 678"') +
      '<div class="grid md-g2" style="gap:0 12px">' + C.field("Amount pledged (" + C.cur() + ")", "pledged", c.pledged || "", 'type="number" min="0" inputmode="numeric" placeholder="e.g. 100000"') + C.field("Payment deadline", "deadline", c.deadline, 'type="date"') + "</div>" +
      '<label class="field"><span>Group</span><select class="input" name="group">' + GROUPS.map(function (x) { return '<option value="' + x[0] + '"' + (c.group === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label>" +
      C.field("Note", "note", c.note, 'placeholder="e.g. Will pay in two parts"') +
      '<label class="row small" style="margin-bottom:10px;cursor:pointer"><input type="checkbox" name="noRemind"' + (c.noRemind ? " checked" : "") + ' style="width:18px;height:18px;accent-color:var(--gold)"> ' + C.esc(t("Don't send this person automatic reminders")) + "</label>" +
      '<div class="error" id="err"></div><div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save</button></div></form>',
      function (s) {
        $("#cf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this); if (!f.name.trim()) { $("#err", s).textContent = t("Type the contributor's name."); return; }
          var dup = !c.id && f.phone && Store.list("contributors", ev.id).find(function (x) { return x.phone && Store.normPhone(x.phone) === Store.normPhone(f.phone); });
          if (dup) { $("#err", s).textContent = t("{n} already has this phone number. Open their record to add a payment.", { n: dup.name }); return; }
          var old = C.num(c.pledged), nw = C.num(f.pledged);
          var rec = Store.put("contributors", Object.assign({ eventId: ev.id }, c.id ? { id: c.id } : {}, { name: f.name.trim(), phone: f.phone.trim(), pledged: nw, deadline: f.deadline, group: f.group, note: f.note, noRemind: !!f.noRemind }));
          if (!c.id) Store.log(ev.id, "pledge", "New pledge: " + rec.name + " " + C.money(nw), nw);
          else if (old !== nw) Store.log(ev.id, "pledge", "Pledge changed for " + rec.name + ": " + C.money(old) + " → " + C.money(nw), nw - old);
          C.closeSheet(); C.toast("Saved"); C.render(); if (after) after(rec);
        };
      });
  }
  function importSheet(ev) {
    C.sheet('<h2>Import contributors</h2><p class="small muted">One per line: name, phone and the amount pledged. Example: <b>John Mollel, 0754 111 222, 100000</b></p><textarea class="input" id="ip" rows="7" placeholder="Mary Kimaro 0713 222 333 200000"></textarea>' +
      '<div class="grid md-g2" style="gap:0 12px;margin-top:10px">' + C.field("Payment deadline for all", "dl", "", 'type="date" id="idl"') + '<label class="field"><span>Group</span><select class="input" id="ig">' + C.CATS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + "</select></label></div>" +
      '<div class="actions"><button class="btn" id="fromG">Copy from guest list</button><button class="btn" id="fileI">' + C.ic("upload") + 'File (.vcf/.csv)</button><button class="btn gold" id="doI">Add</button></div>',
      function (s) {
        function add(rows) {
          rows = rows.filter(function (r) { return r.name; }); if (!rows.length) return C.toast("No names found.");
          if (!limitOk(ev, rows.length)) return;
          var have = Store.list("contributors", ev.id).map(function (x) { return x.phone ? Store.normPhone(x.phone) : x.name.toLowerCase(); }), n = 0;
          rows.forEach(function (r) { var k = r.phone ? Store.normPhone(r.phone) : r.name.toLowerCase(); if (have.indexOf(k) >= 0) return; have.push(k); Store.put("contributors", { eventId: ev.id, name: r.name, phone: r.phone || "", pledged: r.amount || 0, deadline: $("#idl", s).value, group: $("#ig", s).value }, true); if (r.amount) Store.log(ev.id, "pledge", "New pledge: " + r.name + " " + C.money(r.amount), r.amount); n++; });
          C.closeSheet(); C.toast(t("{n} contributors added", { n: n })); C.render();
        }
        function parse(txt) {
          return txt.split(/\r?\n/).map(function (line) {
            line = line.trim(); if (!line) return {};
            var ph = line.match(/(\+?\d[\d\s-]{7,}\d)/), phone = ph ? ph[1] : "", rest = line.replace(phone, " ");
            var am = rest.match(/(\d[\d,.]*)\s*$/) || rest.match(/(\d[\d,.]{2,})/), amount = am ? C.num(am[1]) : 0; if (am) rest = rest.replace(am[1], " ");
            return { name: rest.replace(/[,;\t"]+/g, " ").replace(/\s+/g, " ").trim(), phone: phone.trim(), amount: amount };
          });
        }
        $("#doI", s).onclick = function () { add(parse($("#ip", s).value)); };
        $("#fromG", s).onclick = function () { add(Store.list("guests", ev.id).map(function (g) { return { name: g.name, phone: g.phone }; })); };
        $("#fileI", s).onclick = function () { C.pickFile(".vcf,.csv,.txt", function (f) { var r = new FileReader(); r.onload = function () { var txt = String(r.result); add(/BEGIN:VCARD/i.test(txt) ? C.parseContacts(txt) : parse(txt)); }; r.readAsText(f); }); };
      });
  }

  function detail(ev, id) {
    var c = Store.list("contributors", ev.id).find(function (x) { return x.id === id; }); if (!c) return;
    var E = C.esc, i = info(c), pays = paysOf(c).sort(function (a, b) { return (b.date || "").localeCompare(a.date || "") || b.created - a.created; }), money = C.can(ev, "money");
    C.sheet('<div class="row" style="margin-bottom:10px"><div class="avatar" style="width:52px;height:52px;flex-basis:52px">' + C.initials(c.name) + '</div><div class="grow"><h2 style="margin:0">' + E(c.name) + '</h2><div class="small muted">' + E(c.phone || t("No phone")) + "</div></div>" + badge(i) + "</div>" +
      '<div class="grid g2" style="gap:8px"><div class="stat"><b style="font-size:17px">' + C.money(i.pledged) + '</b><span>' + E(t("Pledged")) + '</span></div><div class="stat"><b style="font-size:17px;color:var(--ok)">' + C.money(i.paid) + '</b><span>' + E(t("Paid")) + '</span></div><div class="stat"><b style="font-size:17px;color:var(--warn)">' + C.money(i.balance) + '</b><span>' + E(t("Balance")) + '</span></div><div class="stat"><b style="font-size:17px">' + (c.deadline ? C.niceDate(c.deadline) : "—") + '</b><span>' + E(t("Deadline")) + "</span></div></div>" +
      (c.remindedAt ? '<p class="tiny muted">' + E(t("Last reminder: {d}", { d: I18N.stamp(c.remindedAt) })) + "</p>" : "") +
      "<h3 style=\"margin-top:14px\">" + E(t("Payments")) + " (" + pays.length + ")</h3>" + (pays.length ? pays.map(function (p) {
        return '<div class="list-item" style="padding:8px 0' + (p.status === "voided" ? ";opacity:.5" : "") + '"><div class="grow"><b class="small">' + C.money(p.amount) + " · " + E(methodName(p.method)) + '</b><div class="tiny muted">' + E(p.ref) + " · " + C.niceDate(p.date) + (p.txn ? " · " + E(p.txn) : "") + (p.status === "voided" ? " · " + E(t("Cancelled")) + ": " + E(p.voidReason || "") : p.status === "pending" ? " · " + E(t("Waiting for confirmation")) : "") + "</div></div>" +
          (p.receipt ? '<a class="btn sm ghost" data-rc="' + p.id + '">📎</a>' : "") + (p.status !== "voided" && C.can(ev, "confirmPay") ? '<button class="btn sm ghost" data-void="' + p.id + '" title="Cancel this payment">✕</button>' : "") + (p.status === "confirmed" ? '<button class="btn sm ghost" data-rcpt="' + p.id + '" title="Send receipt">' + C.ic("wa") + "</button>" : "") + "</div>";
      }).join("") : '<p class="small muted">' + E(t("No payments yet.")) + "</p>") +
      '<div class="grid g2" style="gap:8px;margin-top:12px">' + (money ? '<button class="btn gold" id="dPay">' + C.ic("wallet") + "Record payment</button>" : "") + (c.phone && i.balance ? '<button class="btn" id="dRem">' + C.ic("wa") + "Send reminder</button>" : "") + (c.phone ? '<button class="btn" id="dStm">' + C.ic("sms") + "Send statement</button>" : "") + "</div>" +
      '<div class="actions">' + (money ? '<button class="btn sm" id="dEdit">' + C.ic("edit") + "Edit</button>" : "") + (money && !pays.length ? '<button class="btn sm danger" id="dDel">' + C.ic("trash") + "Remove</button>" : "") + '<button class="btn sm" data-close>Close</button></div>',
      function (s) {
        var b;
        if ((b = $("#dPay", s))) b.onclick = function () { paySheet(ev, c); };
        if ((b = $("#dRem", s))) b.onclick = function () { sendChoice(c.phone, reminderText(ev, c), function (ch) { Store.put("contributors", { id: c.id, eventId: ev.id, remindedAt: Date.now() }); logMsg(ev, c, "reminder", ch); }); };
        if ((b = $("#dStm", s))) b.onclick = function () { sendChoice(c.phone, statementText(ev, c), function (ch) { logMsg(ev, c, "statement", ch); }); };
        if ((b = $("#dEdit", s))) b.onclick = function () { contribSheet(ev, c); };
        if ((b = $("#dDel", s))) b.onclick = function () { C.confirmSheet(t("Remove {n}?", { n: c.name }), "This contributor has no payments, so they can be removed.", "Remove", function () { Store.remove("contributors", c.id); Store.log(ev.id, "pledge", "Removed contributor " + c.name, -C.num(c.pledged)); C.render(); }, true); };
        $$("[data-void]", s).forEach(function (x) { x.onclick = function () { voidSheet(ev, pays.find(function (p) { return p.id === x.dataset.void; })); }; });
        $$("[data-rcpt]", s).forEach(function (x) { x.onclick = function () { var p = pays.find(function (y) { return y.id === x.dataset.rcpt; }); sendChoice(c.phone, receiptText(ev, c, p), function (ch) { logMsg(ev, c, "receipt", ch); }); }; });
        $$("[data-rc]", s).forEach(function (x) { x.onclick = function () { var p = pays.find(function (y) { return y.id === x.dataset.rc; }); C.sheet('<img src="' + p.receipt + '" style="width:100%;border-radius:12px"><div class="actions"><button class="btn" data-close>Close</button></div>'); }; });
      });
  }
  function statementText(ev, c) {
    var i = info(c), L = lang(ev), lines = paysOf(c).filter(function (p) { return p.status === "confirmed"; }).map(function (p) { return "• " + Invite.fmtDate(p.date, L).split(" · ")[1] + ": " + C.money(p.amount) + " (" + I18N.tl(L, methodName(p.method)) + ")"; });
    var head = I18N.tl(L, "Contribution statement") + " – ";
    var lab = [I18N.tl(L, "Pledged"), I18N.tl(L, "Paid"), I18N.tl(L, "Balance")];
    return head + ev.name + "\n" + c.name + "\n\n" + (lines.join("\n") || "—") + "\n\n" + lab[0] + ": " + C.money(i.pledged) + "\n" + lab[1] + ": " + C.money(i.paid) + "\n" + lab[2] + ": " + C.money(i.balance) + "\n\n" + C.fillMsg(ev, "committee", {});
  }
  function logMsg(ev, c, kind, channel) { Store.put("msgs", { eventId: ev.id, kind: kind, to: c.name, phone: c.phone, channel: channel, at: Date.now() }); }
  C.logMsg = logMsg;
  function sendChoice(phone, text, done) {
    C.sheet('<h2>Send message</h2><textarea class="input" id="mt" rows="9">' + C.esc(text) + '</textarea><div class="grid g2" style="gap:8px;margin-top:10px"><button class="btn gold" id="sWa">' + C.ic("wa") + 'WhatsApp</button><button class="btn" id="sSms">' + C.ic("sms") + 'SMS</button></div><div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        $("#sWa", s).onclick = function () { C.openUrl(C.waLink(phone, $("#mt", s).value)); C.closeSheet(); if (done) done("wa"); };
        $("#sSms", s).onclick = function () { C.openUrl(C.smsLink(phone, $("#mt", s).value)); C.closeSheet(); if (done) done("sms"); };
      });
  }
  C.sendChoice = sendChoice;

  /* ---------- record a payment ---------- */
  function paySheet(ev, c) {
    var E = C.esc, list = Store.list("contributors", ev.id).sort(function (a, b) { return a.name.localeCompare(b.name); }), confirmNow = C.can(ev, "confirmPay");
    var today = new Date(); today = new Date(today.getTime() - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    C.sheet('<h2>Record payment</h2><form id="pf"><label class="field"><span>Contributor</span><select class="input" name="cid"><option value="">' + E(t("Choose…")) + '</option><option value="__new">+ ' + E(t("New contributor / gave without pledge")) + "</option>" + list.map(function (x) { var i = info(x); return '<option value="' + x.id + '"' + (c && c.id === x.id ? " selected" : "") + ">" + E(x.name) + (i.balance ? " – " + E(t("balance")) + " " + C.money(i.balance) : "") + "</option>"; }).join("") + "</select></label>" +
      '<div id="newC" class="hidden">' + C.field("Name", "nname", "", "") + C.field("Phone", "nphone", "", 'type="tel"') + "</div>" +
      '<div class="grid md-g2" style="gap:0 12px">' + C.field("Amount (" + C.cur() + ")", "amount", c ? (info(c).balance || "") : "", 'type="number" min="1" inputmode="numeric" required') + C.field("Date", "date", today, 'type="date"') + "</div>" +
      '<label class="field"><span>How was it paid?</span><select class="input" name="method">' + METHODS.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + "</option>"; }).join("") + "</select></label>" +
      C.field("Transaction code (from the SMS)", "txn", "", 'placeholder="e.g. QFR7XK2L1P" style="text-transform:uppercase"') +
      '<div class="photo-drop" id="rcp"><span style="font-size:24px">🧾</span><div style="flex:1"><b>' + E(t("Add receipt photo (optional)")) + "</b></div></div>" +
      C.field("Note", "note", "", "") +
      (confirmNow ? "" : '<p class="small" style="color:var(--warn)">' + E(t("The treasurer will confirm this payment before it counts.")) + "</p>") +
      '<label class="row small" style="margin:8px 0;cursor:pointer"><input type="checkbox" name="send" checked style="width:18px;height:18px;accent-color:var(--gold)"> ' + E(t("Send a thank-you receipt after saving")) + "</label>" +
      '<div class="error" id="err"></div><div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Save payment</button></div></form>',
      function (s) {
        var receipt = "";
        $("[name=cid]", s).onchange = function () { $("#newC", s).classList.toggle("hidden", this.value !== "__new"); var x = list.find(function (y) { return y.id === $("[name=cid]", s).value; }); if (x && info(x).balance) $("[name=amount]", s).value = info(x).balance; };
        $("#rcp", s).onclick = function () { C.pickFile("image/*", function (f) { C.readImage(f, 900).then(function (d) { receipt = d; $("#rcp", s).querySelector("span,img").outerHTML = '<img src="' + d + '" alt="">'; }).catch(function (e) { C.toast(e.message); }); }); };
        $("#pf", s).onsubmit = function (e) {
          e.preventDefault(); var f = C.formData(this), amount = C.num(f.amount), err = $("#err", s);
          if (!f.cid) { err.textContent = t("Choose who paid."); return; }
          if (!amount) { err.textContent = t("Type the amount."); return; }
          var who = list.find(function (x) { return x.id === f.cid; });
          if (f.cid === "__new") { if (!f.nname.trim()) { err.textContent = t("Type the name."); return; } if (!limitOk(ev)) return; who = Store.put("contributors", { eventId: ev.id, name: f.nname.trim(), phone: f.nphone.trim(), pledged: 0, group: "friends" }); }
          var txn = f.txn.trim().toUpperCase();
          if (txn && Store.list("payments", ev.id).some(function (p) { return p.txn === txn && p.status !== "voided"; })) { err.textContent = t("This transaction code was already recorded."); return; }
          var p = Store.put("payments", { eventId: ev.id, contributorId: who.id, name: who.name, amount: amount, method: f.method, txn: txn, date: f.date, note: f.note, receipt: receipt, ref: Store.nextRef("CEL"), status: confirmNow ? "confirmed" : "pending", confirmedBy: confirmNow ? { uid: Store.user.id, name: Store.user.name } : null });
          Store.log(ev.id, "payment", (confirmNow ? "Payment recorded: " : "Payment recorded (waiting for confirmation): ") + who.name + " " + C.money(amount) + " via " + methodName(f.method) + " · " + p.ref, amount);
          C.closeSheet(); C.toast(confirmNow ? "Payment saved ✓" : "Saved. Waiting for the treasurer."); C.render();
          if (f.send && confirmNow && who.phone) setTimeout(function () { sendChoice(who.phone, receiptText(ev, who, p), function (ch) { logMsg(ev, who, "receipt", ch); }); }, 300);
        };
      });
  }
  C.paySheet = paySheet;
  function confirmPay(ev, id, ok) {
    var p = Store.list("payments", ev.id).find(function (x) { return x.id === id; }); if (!p) return;
    if (!ok) return voidSheet(ev, p, "Rejected");
    Store.put("payments", { id: p.id, eventId: ev.id, status: "confirmed", confirmedBy: { uid: Store.user.id, name: Store.user.name }, confirmedAt: Date.now() });
    Store.log(ev.id, "payment", "Confirmed payment " + p.ref + ": " + (p.name || "") + " " + C.money(p.amount), 0);
    C.toast("Payment confirmed ✓"); C.render();
    var c = Store.list("contributors", ev.id).find(function (x) { return x.id === p.contributorId; });
    if (c && c.phone) setTimeout(function () { sendChoice(c.phone, receiptText(ev, c, p), function (ch) { logMsg(ev, c, "receipt", ch); }); }, 300);
  }
  function voidSheet(ev, p, title) {
    C.sheet("<h2>" + C.esc(t(title || "Cancel this payment?")) + '</h2><p class="small muted">' + C.esc(t("Payments are never deleted. It stays in the history marked as cancelled, with your reason.")) + "</p>" + C.field("Reason", "r", "", 'id="vr" placeholder="e.g. Recorded twice"') + '<div class="actions"><button class="btn" data-close>Back</button><button class="btn danger" id="vGo">Cancel payment</button></div>',
      function (s) { $("#vGo", s).onclick = function () { var r = $("#vr", s).value.trim(); if (!r) return C.toast("Type the reason."); Store.put("payments", { id: p.id, eventId: ev.id, status: "voided", voidReason: r, voidBy: { uid: Store.user.id, name: Store.user.name }, voidAt: Date.now() }); Store.log(ev.id, "payment", "Cancelled payment " + p.ref + " (" + C.money(p.amount) + "): " + r, -C.num(p.amount)); C.closeSheet(); C.render(); }; });
  }

  /* ---------- reminders one by one ---------- */
  function remindersSheet(ev) {
    var due = C.dueReminders(ev), all = Store.list("contributors", ev.id).filter(function (c) { return c.phone && info(c).balance > 0; });
    var quiet = C.inQuiet(ev);
    C.sheet('<h2>Payment reminders</h2><p class="small muted">' + C.esc(t("Celebrate picks who needs a reminder from each deadline and your reminder settings, and writes each message with the person's own balance.")) + "</p>" +
      (quiet ? '<p class="small" style="color:var(--warn)">🌙 ' + C.esc(t("It is quiet hours now. You can still send, but people may be resting.")) + "</p>" : "") +
      '<div class="stack"><button class="btn gold block" id="rDue"' + (due.length ? "" : " disabled") + ">" + C.esc(t("Send the {n} due reminders", { n: due.length })) + '</button><button class="btn block" id="rAll"' + (all.length ? "" : " disabled") + ">" + C.esc(t("Remind everyone with a balance ({n})", { n: all.length })) + '</button><a class="btn block ghost" href="#/event/' + ev.id + '/reports">' + C.esc(t("Reminder settings and message wording")) + "</a></div>" +
      '<p class="tiny muted">' + C.esc(t("Each message opens in WhatsApp (or SMS) ready to send. Fully automatic sending needs a WhatsApp Business account; see Reminders & reports.")) + '</p><div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        $("#rDue", s).onclick = function () { C.sendQueue(ev, due); };
        $("#rAll", s).onclick = function () { C.sendQueue(ev, all.map(function (c) { return { name: c.name, phone: c.phone, text: reminderText(ev, c), kind: "reminder", contributorId: c.id }; })); };
      });
  }
  C.remindersSheet = remindersSheet;
  function askSheet(ev) {
    var noPledge = Store.list("contributors", ev.id).filter(function (c) { return c.phone && !C.num(c.pledged) && !info(c).paid; });
    var guests = Store.list("guests", ev.id).filter(function (g) { return g.phone; });
    var text = C.fillMsg(ev, "ask", { name: "" }).replace(/^(\S+) ,/, "$1,");
    C.sheet('<h2>Ask for contributions</h2><textarea class="input" id="at" rows="8">' + C.esc(text) + '</textarea><div class="stack" style="margin-top:10px"><button class="btn gold block" id="aGrp">' + C.ic("wa") + 'Share to a WhatsApp group</button><button class="btn block" id="aCon"' + (noPledge.length ? "" : " disabled") + ">" + C.esc(t("Send to contributors without a pledge ({n})", { n: noPledge.length })) + '</button><button class="btn block" id="aGst"' + (guests.length ? "" : " disabled") + ">" + C.esc(t("Send to guests ({n})", { n: guests.length })) + '</button></div><div class="actions"><button class="btn" data-close>Close</button></div>',
      function (s) {
        function personal(n) { return $("#at", s).value.replace(/^(\S+)\s*,/, "$1 " + n.split(" ")[0] + ","); }
        $("#aGrp", s).onclick = function () { C.openUrl(C.waLink("", $("#at", s).value)); Store.put("msgs", { eventId: ev.id, kind: "ask", to: t("WhatsApp group"), channel: "wa", at: Date.now() }); };
        $("#aCon", s).onclick = function () { C.sendQueue(ev, noPledge.map(function (c) { return { name: c.name, phone: c.phone, text: personal(c.name), kind: "ask" }; })); };
        $("#aGst", s).onclick = function () { C.sendQueue(ev, guests.map(function (g) { return { name: g.name, phone: g.phone, text: personal(g.name), kind: "ask" }; })); };
      });
  }

  /* ---------- contributions report ---------- */
  C.contribReport = function (ev) {
    var s = C.eventStats(ev), rows = Store.list("contributors", ev.id).map(function (c) { return { c: c, i: info(c) }; }).sort(function (a, b) { return a.c.name.localeCompare(b.c.name); });
    C.sheet('<h2>Contributions report</h2><div class="grid g2" style="gap:8px"><div class="stat"><b style="font-size:17px">' + C.money(s.pledged) + '</b><span>' + C.esc(t("Total pledged")) + '</span></div><div class="stat"><b style="font-size:17px">' + C.money(s.collected) + '</b><span>' + C.esc(t("Collected")) + '</span></div><div class="stat"><b style="font-size:17px">' + C.money(s.unpaidPledges) + '</b><span>' + C.esc(t("Unpaid pledges")) + '</span></div><div class="stat"><b style="font-size:17px">' + s.collectPct + '%</b><span>' + C.esc(t("Collection")) + "</span></div></div>" +
      '<div class="actions"><button class="btn" id="cCsv">' + C.ic("download") + 'Excel/CSV</button><button class="btn" id="cWa">' + C.ic("wa") + 'Summary to WhatsApp</button><button class="btn gold" id="cPrt">' + C.ic("print") + "Print / PDF</button></div>",
      function (sh) {
        $("#cCsv", sh).onclick = function () {
          var head = ["Name", "Phone", "Pledged", "Paid", "Balance", "Status", "Deadline"], lines = [head].concat(rows.map(function (r) { return [r.c.name, r.c.phone || "", r.i.pledged, r.i.paid, r.i.balance, t(SB[r.i.status][0]), r.c.deadline || ""]; }));
          lines.push(["TOTAL", "", s.pledged, s.collected, s.unpaidPledges, "", ""]);
          var pays = Store.list("payments", ev.id).filter(function (p) { return p.status !== "voided"; }).sort(function (a, b) { return (a.date || "").localeCompare(b.date || ""); });
          lines.push([]); lines.push(["Reference", "Date", "Name", "Amount", "Method", "Transaction", "Status"]);
          pays.forEach(function (p) { lines.push([p.ref, p.date, p.name || "", p.amount, methodName(p.method), p.txn || "", p.status]); });
          C.saveFile(new Blob(["\ufeff" + lines.map(function (r) { return r.map(function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n")], { type: "text/csv" }), (ev.name || "event").replace(/[^\w\- ]+/g, "").replace(/\s+/g, "-") + "-michango.csv");
        };
        $("#cWa", sh).onclick = function () { C.openUrl(C.waLink("", C.reportText(ev, "contrib"))); };
        $("#cPrt", sh).onclick = function () {
          C.printHtml(ev.name + " – " + t("Contributions"), "<h1>" + C.esc(ev.name) + "</h1><div>" + C.esc(t("Contributions report")) + " · " + C.niceDate(new Date().toISOString().slice(0, 10)) + '</div><div class="k"><div><b>' + C.money(s.pledged) + "</b>" + C.esc(t("Total pledged")) + "</div><div><b>" + C.money(s.collected) + "</b>" + C.esc(t("Collected")) + "</div><div><b>" + C.money(s.unpaidPledges) + "</b>" + C.esc(t("Unpaid pledges")) + "</div><div><b>" + s.collectPct + "%</b>" + C.esc(t("Collection")) + "</div></div>" +
            "<table><tr><th>#</th><th>" + C.esc(t("Name")) + "</th><th>" + C.esc(t("Phone")) + '</th><th class="r">' + C.esc(t("Pledged")) + '</th><th class="r">' + C.esc(t("Paid")) + '</th><th class="r">' + C.esc(t("Balance")) + "</th><th>" + C.esc(t("Status")) + "</th></tr>" +
            rows.map(function (r, n) { return "<tr><td>" + (n + 1) + "</td><td>" + C.esc(r.c.name) + "</td><td>" + C.esc(r.c.phone || "") + '</td><td class="r">' + C.money(r.i.pledged) + '</td><td class="r">' + C.money(r.i.paid) + '</td><td class="r">' + C.money(r.i.balance) + "</td><td>" + C.esc(t(SB[r.i.status][0])) + "</td></tr>"; }).join("") +
            '<tr><th></th><th>' + C.esc(t("Total")) + '</th><th></th><th class="r">' + C.money(s.pledged) + '</th><th class="r">' + C.money(s.collected) + '</th><th class="r">' + C.money(s.unpaidPledges) + "</th><th></th></tr></table>");
        };
      });
  };
})();
