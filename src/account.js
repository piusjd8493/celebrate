/* Celebrate – subscriptions (plans, paying, codes) and the Help page (news from the team, support messages). */
(function () {
  "use strict";
  var C = window.C = window.C || {}; C.routes = C.routes || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var PAY_METHODS = [["mpesa", "M-Pesa"], ["airtel", "Airtel Money"], ["mixx", "Mixx by Yas"], ["halopesa", "HaloPesa"], ["bank", "Bank transfer"], ["card", "Card"], ["other", "Other"]];
  var STATUS = { pending: ["Waiting for approval", "warn"], approved: ["Approved", "ok"], rejected: ["Not approved", "bad"] };

  function price(k) { var p = Store.seller.prices[k]; return p ? "TSh " + Number(p).toLocaleString("en-US") + " " + t("/ month") : t("Free"); }
  function dateStr(ms) { return new Date(ms).toLocaleDateString(I18N.lang === "en" ? "en-GB" : I18N.lang, { day: "numeric", month: "long", year: "numeric" }); }

  /* ---------------------------------------------------------------- Plans */
  C.routes.plans = function () {
    var E = C.esc, cur = Store.planKey(), until = Store.planUntil(), seller = Store.seller, online = Store.online;
    var head = '<div style="text-align:center;margin-bottom:18px"><h1>Choose your plan</h1><p class="muted">Start free. Upgrade when your celebration grows.</p>' +
      (cur !== "free" && until ? '<p><span class="badge gold">' + E(t("{p} plan until {d}", { p: t(Store.plan().name), d: dateStr(until) })) + "</span></p>" : "") + "</div>";
    var cards = '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' + Object.keys(Store.PLANS).map(function (k) {
      var p = Store.PLANS[k];
      return '<div class="card plan' + (cur === k ? " cur" : "") + '" style="margin:0">' + (k === "premium" ? '<span class="badge gold" style="position:absolute;top:14px;right:14px">Most loved</span>' : "") +
        '<h3 style="margin:0">' + E(t(p.name)) + '</h3><div class="price">' + (Store.seller.prices[k] ? E("TSh " + Number(Store.seller.prices[k]).toLocaleString("en-US")) + '<small style="font-size:14px;font-weight:500;font-family:var(--sans)"> ' + E(t("/ month")) + "</small>" : E(t("Free"))) + "</div><ul>" + p.perks.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
        (k === "free" ? (cur === "free" ? '<button class="btn block" disabled>Your plan</button>' : "") :
          '<button class="btn ' + (cur === k ? "" : "gold") + ' block" data-plan="' + k + '">' + (cur === k ? E(t("Extend {p}", { p: t(p.name) })) : E(t("Choose {p}", { p: t(p.name) }))) + "</button>") + "</div>";
    }).join("") + "</div>";
    var extra = online ?
      '<div class="grid md-g2" style="margin-top:16px;align-items:start"><form class="card" id="redeemF" style="margin:0"><h3>Have a code?</h3><p class="small muted" style="margin-top:0">Codes come from the Celebrate team after you pay, or as a gift.</p>' +
      '<div class="row"><input class="input" name="code" placeholder="e.g. CEL-7KQ2-M9" style="text-transform:uppercase" required><button class="btn gold">Use code</button></div><div class="error" id="rErr"></div></form>' +
      '<div class="card" style="margin:0"><h3>My payments</h3><div id="myPays"><p class="small muted">Loading…</p></div></div></div>'
      : '<p class="small muted" style="text-align:center;margin-top:16px">This is the preview on this device: you can try any plan free. In the real app you pay by mobile money and the plan opens after approval.</p>';
    C.mount(C.shell("Plans", head + cards + extra, { back: "#/profile" }));

    $$("[data-plan]").forEach(function (b) { b.onclick = function () { online ? paySheet(b.dataset.plan) : trySheet(b.dataset.plan); }; });
    var rf = $("#redeemF"); if (rf) rf.onsubmit = async function (e) {
      e.preventDefault(); var f = C.formData(this), err = $("#rErr"), btn = this.querySelector("button"); err.textContent = ""; btn.disabled = true;
      try { await Store.redeem(f.code); C.toast("Code accepted. Your plan is on ✨"); setTimeout(C.render, 400); } catch (x) { err.textContent = t(x.message); }
      btn.disabled = false;
    };
    if (online) Store.myPayreqs().then(function (list) {
      var box = $("#myPays"); if (!box) return;
      box.innerHTML = list.length ? list.slice(0, 8).map(function (r) {
        var st = STATUS[r.status] || STATUS.pending;
        return '<div class="list-item"><div class="grow"><b>' + E(t(Store.PLANS[r.plan] ? Store.PLANS[r.plan].name : r.plan)) + " · " + r.months + " " + E(t(r.months > 1 ? "months" : "month")) + '</b><div class="small muted">' + dateStr(r.at) + " · " + E(r.method || "") + " " + E(r.txn || "") + '</div>' + (r.note ? '<div class="small">' + E(r.note) + "</div>" : "") + '</div><span class="badge ' + st[1] + '">' + E(t(st[0])) + "</span></div>";
      }).join("") : '<p class="small muted">No payments yet.</p>';
      I18N.apply(box);
    }).catch(function () { var box = $("#myPays"); if (box) box.innerHTML = '<p class="small muted">' + E(t("Could not load. Check the internet.")) + "</p>"; });
  };

  function trySheet(k) {
    var p = Store.PLANS[k];
    C.sheet("<h2>" + C.esc(t("{p} plan", { p: t(p.name) })) + '</h2><p class="muted">' + C.esc(price(k)) + "</p><p>" + C.esc(t("This preview keeps everything on this device, so you can try every {p} feature free.", { p: t(p.name) })) + '</p><div class="actions"><button class="btn" data-close>Not now</button><button class="btn gold" id="tryP">Try it free</button></div>',
      function (s) { $("#tryP", s).onclick = function () { Store.tryPlan(k); C.closeSheet(); C.toast(t("{p} plan is on ✨", { p: t(p.name) })); C.render(); }; });
  }

  function paySheet(k) {
    var p = Store.PLANS[k], seller = Store.seller, per = Number(seller.prices[k]) || 0, E = C.esc;
    var payTo = seller.payTo || "Ask the Celebrate team on WhatsApp for the payment number.";
    C.sheet("<h2>" + E(t("Pay for {p}", { p: t(p.name) })) + '</h2>' +
      '<div class="card" style="background:#FBF5EA;margin:0 0 12px"><b>1. Send the money</b><div class="small" style="white-space:pre-line;margin-top:4px">' + E(payTo) + '</div><div class="small muted" style="margin-top:6px">Amount</div><div style="font-family:var(--serif);font-size:24px;font-weight:700" id="amt"></div></div>' +
      '<form id="payF"><b>2. Tell us about the payment</b>' +
      '<label class="field"><span>Months</span><select class="input" name="months">' + [1, 3, 6, 12].map(function (m) { return '<option value="' + m + '">' + m + " " + (m > 1 ? "months" : "month") + (m === 12 ? " (−15%)" : m === 6 ? " (−10%)" : "") + "</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span>Paid with</span><select class="input" name="method">' + PAY_METHODS.map(function (m) { return '<option value="' + m[1] + '">' + m[1] + "</option>"; }).join("") + "</select></label>" +
      C.field("Transaction code from the payment message", "txn", "", 'required placeholder="e.g. QGH7X2LM9P" style="text-transform:uppercase"') +
      C.field("Phone number you paid from", "phone", Store.user.phone || "", 'type="tel"') +
      '<div class="error" id="pErr"></div><div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn gold">Send for approval</button></div></form>' +
      (seller.whatsapp ? '<p class="small muted" style="text-align:center">Need help? <a href="#" id="waHelp">WhatsApp the Celebrate team</a></p>' : ""),
      function (s) {
        var f = $("#payF", s);
        function total() { var m = +f.months.value, disc = m >= 12 ? .85 : m >= 6 ? .9 : 1; return Math.round(per * m * disc / 100) * 100; }
        function show() { $("#amt", s).textContent = "TSh " + total().toLocaleString("en-US"); }
        f.months.onchange = show; show();
        var wh = $("#waHelp", s); if (wh) wh.onclick = function (e) { e.preventDefault(); C.openUrl(C.waLink(seller.whatsapp, t("Hello, I need help paying for Celebrate {p}.", { p: p.name }))); };
        f.onsubmit = async function (e) {
          e.preventDefault(); var d = C.formData(f), err = $("#pErr", s);
          d.txn = String(d.txn || "").trim().toUpperCase();
          if (d.txn.length < 6) { err.textContent = t("Type the transaction code from the payment message."); return; }
          try {
            await Store.requestPayment({ plan: k, months: +d.months, amount: total(), method: d.method, txn: d.txn, payPhone: d.phone || "" });
            C.closeSheet(); C.toast("Sent. Your plan opens as soon as the team confirms the payment."); C.render();
          } catch (x) { err.textContent = t(x.message); }
        };
      });
  }

  /* ---------------------------------------------------------------- Help */
  var FAQ = [
    ["How do committee members join my event?", "Open the event, go to Committee and send the join code or link by WhatsApp. Each member creates an account and types the code."],
    ["Does Celebrate send WhatsApp messages by itself?", "Celebrate prepares every reminder with the name, amount and balance already filled in. You tap Send for each one and WhatsApp or SMS opens with the message ready."],
    ["Can a payment be deleted?", "No. A wrong payment can only be cancelled with a reason, and the history keeps who did it and when. This keeps the money records honest."],
    ["Does it work without internet?", "Yes. Changes are saved on the phone and sent when the internet returns."],
    ["How do I pay for a plan?", "Open Plans, choose a plan, send the money by mobile money and type the transaction code. The plan opens after the team confirms it."]
  ];
  C.routes.help = function () {
    var E = C.esc, online = Store.online, seller = Store.seller, ann = Store.announcements || [], sup = Store.support || [];
    var html = (ann.length ? ann.map(function (a) { return '<div class="card" style="background:#FBF5EA;margin:0 0 12px"><span class="badge gold">News</span><h3 style="margin:8px 0 4px">' + E(a.title || "") + '</h3><div class="small" style="white-space:pre-line">' + E(a.text || "") + "</div></div>"; }).join("") : "") +
      '<div class="grid md-g2" style="align-items:start"><div>' +
      (online ? '<form class="card" id="supF" style="margin:0 0 14px"><h3>Write to the Celebrate team</h3><div class="chips" id="kinds">' + [["help", "Question"], ["problem", "Problem"], ["complaint", "Complaint"], ["idea", "Idea"]].map(function (k, i) { return '<button type="button" class="chip' + (i === 0 ? " on" : "") + '" data-k="' + k[0] + '">' + k[1] + "</button>"; }).join("") + "</div>" +
        '<textarea class="input" name="text" rows="4" placeholder="Type your message" style="margin-top:10px" required></textarea><div class="error" id="sErr"></div><button class="btn gold" style="margin-top:8px">Send</button></form>' : "") +
      (seller.whatsapp ? '<a class="card" href="#" id="waSup" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;margin:0 0 14px">' + C.ic("wa", ' style="width:26px;color:#1FA855"') + '<div><b>Chat on WhatsApp</b><div class="small muted">' + E("+" + seller.whatsapp) + "</div></div></a>" : "") +
      (sup.length ? '<div class="card" style="margin:0"><h3>My messages</h3>' + sup.map(function (m) {
        return '<div class="list-item" style="display:block"><div class="row between"><b class="small">' + E(t(m.kind === "complaint" ? "Complaint" : m.kind === "problem" ? "Problem" : m.kind === "idea" ? "Idea" : "Question")) + '</b><span class="badge ' + (m.status === "closed" ? "ok" : (m.replies || []).some(function (r) { return r.from === "admin"; }) ? "gold" : "") + '">' + E(t(m.status === "closed" ? "Solved" : (m.replies || []).some(function (r) { return r.from === "admin"; }) ? "Answered" : "Open")) + "</span></div>" +
          '<div class="small" style="white-space:pre-line">' + E(m.text) + '</div><div class="tiny muted">' + dateStr(m.at) + "</div>" +
          (m.replies || []).map(function (r) { return '<div class="small" style="margin:6px 0 0;padding:8px 10px;border-radius:10px;background:' + (r.from === "admin" ? "#FBF5EA" : "var(--ivory)") + '"><b>' + E(t(r.from === "admin" ? "Celebrate team" : "You")) + ":</b> " + E(r.text) + "</div>"; }).join("") +
          (m.status !== "closed" ? '<div class="row" style="margin-top:6px"><input class="input" data-rin="' + m.id + '" placeholder="Reply"><button class="btn sm" data-rep="' + m.id + '">Send</button></div>' : "") + "</div>";
      }).join("") + "</div>" : "") +
      '</div><div class="card" style="margin:0"><h3>Questions people ask</h3>' + FAQ.map(function (q) { return '<details style="padding:8px 0;border-bottom:1px solid var(--line)"><summary style="cursor:pointer;font-weight:600">' + q[0] + '</summary><p class="small muted" style="margin:6px 0 0">' + q[1] + "</p></details>"; }).join("") + "</div></div>";
    C.mount(C.shell("Help", html));
    var kind = "help";
    $$("[data-k]").forEach(function (b) { b.onclick = function () { kind = b.dataset.k; $$("[data-k]").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
    var sf = $("#supF"); if (sf) sf.onsubmit = async function (e) {
      e.preventDefault(); var txt = this.text.value.trim(); if (!txt) return;
      try { await Store.sendSupport(txt, kind); this.text.value = ""; C.toast("Sent. The team will answer here."); } catch (x) { $("#sErr").textContent = t(x.message); }
    };
    var ws = $("#waSup"); if (ws) ws.onclick = function (e) { e.preventDefault(); C.openUrl(C.waLink(seller.whatsapp, t("Hello Celebrate team,"))); };
    $$("[data-rep]").forEach(function (b) { b.onclick = function () { var i = $('[data-rin="' + b.dataset.rep + '"]'), v = i.value.trim(); if (!v) return; Store.supportReply(b.dataset.rep, v).then(function () { C.toast("Sent"); }).catch(function (x) { C.toast(x.message); }); }; });
  };
})();
