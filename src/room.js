/* Celebrate – Team room for each celebration, built like Tanza's chat and calls:
 *  - chat with the whole committee or with one person, with emoji, photos and voice notes
 *  - voice and video calls inside the app: call one person, or start a group meeting (up to 6 people)
 *  - meetings on the calendar, with a reminder, a Join button, an agenda and the minutes
 * Calls go straight between the phones and computers (WebRTC). Firebase only passes the connection details,
 * so it all fits the free Firebase plan. */
(function () {
  "use strict";
  var C = window.C, E = C.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function T(s, v) { return I18N.t(s, v); }
  if (!window.T) window.T = function (s) { return I18N.t(s); }; // the emoji picker from Tanza translates with window.T

  var ICE = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] }].concat(window.CELEBRATE_TURN || []);
  var MAX = 6;
  var SV = {
    mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    flip: '<path d="M4 7h11l-3-3M20 17H9l3 3"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    min: '<path d="M6 15l6-6 6 6"/>',
    send: '<path d="M4 12l16-8-6 16-2-7z"/>',
    photo: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    clip: '<path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (SV[n] || "") + "</svg>"; }
  function me() { return Store.user ? Store.user.id : ""; }
  function myName() { return (Store.user && Store.user.name) || T("Someone"); }
  function canCall() { return !!(Store.fire() && window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function hm(ms) { var d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function dayKey(ms) { var d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function dev() { var d = ""; try { d = sessionStorage.getItem("cel-dev") || ""; if (!d) { d = Math.random().toString(36).slice(2, 8); sessionStorage.setItem("cel-dev", d); } } catch (e) { d = "x"; } return d; }
  function curRoute() { var p = String(location.hash || "").replace(/^#\/?/, "").split("/").map(decodeURIComponent); return { name: p[0] || "home", args: p.slice(1) }; }
  function linkify(s) { return E(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, "<br>"); }

  /* =====================================================================
     CHAT, laid out like Tanza: a list of chats (everyone, groups, each person) with search and filters,
     and the open chat with a WhatsApp-style bar: attach menu, emoji, voice notes, reply and delete.
     ===================================================================== */
  var chan = {}, draft = {}, open = {}, ui = { q: "", f: "all" }, reply = {};
  function key2(a, b) { return [a, b].sort().join("~"); }
  function chatPeople(ev) { return C.people(ev).filter(function (p) { return p.app && p.uid && p.uid !== me(); }); }
  function groups(ev) { return Store.list("chatgroups", ev.id).filter(function (g) { return !g.gone; }).sort(function (a, b) { return String(a.name).localeCompare(b.name); }); }
  function groupOf(ev, c) { return String(c).indexOf("g:") === 0 ? Store.list("chatgroups", ev.id).find(function (g) { return g.id === c.slice(2); }) : null; }
  function inGroup(g) { return !!g && !g.gone && ((g.members || []).indexOf(me()) >= 0 || (g.by && g.by.uid === me())); }
  function mineChannel(c, ev) { if (c === "all") return true; if (String(c).indexOf("g:") === 0) { var evs = ev ? [ev] : Store.events(); return evs.some(function (e) { return inGroup(groupOf(e, c)); }); } return String(c).split("~").indexOf(me()) >= 0; }
  function msgs(ev, c) { return Store.list("chat", ev.id).filter(function (m) { return (m.c || "all") === c; }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }); }
  function seenMap() { var p = Store.prefs; return p.chatSeen || (p.chatSeen = {}); }
  function unread(ev, c) {
    var s = seenMap(), mine = me();
    return Store.list("chat", ev.id).filter(function (m) { var mc = m.c || "all"; return m.f !== mine && !m.del && (c ? mc === c : mineChannel(mc, ev)) && (m.at || 0) > (s[ev.id + "|" + mc] || 0); }).length;
  }
  C.chatUnread = function (ev) { return unread(ev); };
  function markSeen(ev, c) {
    var l = msgs(ev, c), last = l.length ? l[l.length - 1].at || 0 : 0, s = seenMap(), k = ev.id + "|" + c;
    if (last > (s[k] || 0)) { s[k] = last; Store.savePrefs(); }
  }
  function otherOf(c) { return String(c).split("~").filter(function (x) { return x !== me(); })[0]; }
  function chanName(ev, c) {
    if (c === "all") return T("Everyone in the committee");
    var g = groupOf(ev, c); if (g) return g.name;
    var p = chatPeople(ev).find(function (x) { return x.uid === otherOf(c); });
    return p ? p.name : personName(ev.id, otherOf(c));
  }
  function convos(ev) {
    var list = [{ k: "all", name: T("Everyone"), sub: T("Group chat for the whole committee"), group: true }]
      .concat(groups(ev).filter(inGroup).map(function (g) { return { k: "g:" + g.id, name: g.name, sub: T("{n} members", { n: (g.members || []).length }), group: true, cg: true }; }))
      .concat(chatPeople(ev).map(function (p) { return { k: key2(me(), p.uid), name: p.name, sub: T(C.roleName(p.role)) }; }));
    list.forEach(function (c) { var l = msgs(ev, c.k); c.last = l[l.length - 1]; c.n = unread(ev, c.k); });
    return list.sort(function (a, b) { if (a.k === "all") return -1; if (b.k === "all") return 1; return ((b.last && b.last.at) || 0) - ((a.last && a.last.at) || 0); });
  }
  function preview(m) { if (m.del) return "🚫 " + T("This message was deleted"); if (m.loc) return "📍 " + T("Location"); return m.text || (m.img ? "📷 " + T("Photo") : m.file ? "📎 " + (m.file.n || T("Document")) : m.voice ? "🎤 " + T("Voice note") : m.room ? "📞 " + T("Call") : ""); }
  function when(at) { var d = new Date(at); return dayKey(at) === dayKey(Date.now()) ? hm(at) : d.toLocaleDateString(I18N.locale ? I18N.locale() : undefined, { day: "numeric", month: "short" }); }
  function av(name, cls) { return '<span class="avatar ' + (cls || "") + '" data-noi18n>' + C.initials(name || "?") + "</span>"; }
  function listHtml(ev) {
    var cur = chan[ev.id] || "all", q = ui.q.toLowerCase(), f = ui.f;
    var top = '<div class="chat-find"><label class="chat-q">' + ic("search") + '<input id="chatQ" type="search" placeholder="' + E(T("Search chats")) + '" value="' + E(ui.q) + '" autocomplete="off"></label><div class="chat-fl">' +
      [["all", "All"], ["unread", "Unread"], ["groups", "Groups"]].map(function (x) { return '<button type="button" class="chat-fc' + (f === x[0] ? " on" : "") + '" data-cf="' + x[0] + '">' + E(T(x[1])) + "</button>"; }).join("") + "</div></div>";
    var rows = convos(ev).map(function (c) {
      var hide = (q && String(c.name).toLowerCase().indexOf(q) < 0) || (f === "unread" && !c.n) || (f === "groups" && !c.group);
      var last = c.last ? (c.last.f === me() ? T("You") + ": " : c.group ? (c.last.fn || "") + ": " : "") + preview(c.last) : c.sub;
      return '<button type="button" class="chat-c' + (c.k === cur ? " on" : "") + '" data-chan="' + E(c.k) + '"' + (hide ? " hidden" : "") + ">" + (c.group ? '<span class="avatar grp">' + (c.k === "all" ? "👥" : "💬") + "</span>" : av(c.name)) +
        '<span class="grow"><b data-noi18n>' + E(c.name) + '</b><span class="chat-last" data-noi18n>' + E(last) + "</span></span>" +
        '<span class="chat-side">' + (c.last ? '<span class="tiny">' + E(when(c.last.at)) + "</span>" : "") + (c.n ? '<span class="dot-n">' + c.n + "</span>" : "") + "</span></button>";
    }).join("");
    return top + '<button type="button" class="chat-c grp-new" id="grpNew"><span class="avatar grp">＋</span><span class="grow"><b>' + E(T("New group")) + '</b><span class="chat-last">' + E(T("Make a group chat and pick who is in it")) + "</span></span></button>" + rows;
  }
  function msgHtml(ev, m, prev, c) {
    var mine = m.f === me(), same = prev && prev.f === m.f && (m.at - prev.at) < 300000 && dayKey(prev.at) === dayKey(m.at), group = c === "all" || String(c).indexOf("g:") === 0, body = "";
    if (m.del) body = '<div class="msg-text gone">🚫 ' + E(T("This message was deleted")) + "</div>";
    else {
      if (m.rp) body += '<div class="msg-quote"><b data-noi18n>' + E(m.rp.n || "") + '</b><span data-noi18n>' + E(m.rp.t || "") + "</span></div>";
      if (m.img) body += '<img class="msg-img" src="' + E(m.img) + '" alt="" data-zoomimg>';
      if (m.voice && window.TzVoice) body += TzVoice.html(m.voice, T, m.id);
      if (m.file) body += '<button type="button" class="msg-file" data-file="' + E(m.id) + '"><span>📎</span><span class="grow"><b data-noi18n>' + E(m.file.n || T("Document")) + '</b><small>' + E(Math.max(1, Math.round((m.file.s || 0) / 1024)) + " KB") + "</small></span></button>";
      if (m.loc) body += '<a class="msg-file" href="https://www.google.com/maps?q=' + E(m.loc.lat + "," + m.loc.lng) + '" target="_blank" rel="noopener"><span>📍</span><span class="grow"><b>' + E(T("Location")) + "</b><small>" + E(T("Open in maps")) + "</small></span></a>";
      if (m.text) body += '<div class="msg-text">' + linkify(m.text) + "</div>";
      if (m.room) body += '<button type="button" class="btn sm gold" data-joinroom="' + E(m.room) + '" style="margin-top:6px">' + ic(m.rv === false ? "phone" : "video") + E(T("Join")) + "</button>";
    }
    var tools = m.del ? "" : '<span class="msg-tools"><button type="button" data-reply="' + E(m.id) + '" title="' + E(T("Reply")) + '">↩</button>' + (mine ? '<button type="button" data-del="' + E(m.id) + '" title="' + E(T("Delete")) + '">🗑</button>' : "") + "</span>";
    return '<div class="msg-row' + (mine ? " me" : "") + (same ? " same" : "") + '">' + (!mine ? (same ? '<span class="av-sp"></span>' : av(m.fn)) : "") +
      '<div class="msg' + (mine ? " me" : "") + '">' + tools + (!mine && group && !same ? '<b class="msg-n" data-noi18n>' + E(m.fn || "") + "</b>" : "") + body + '<span class="msg-t">' + hm(m.at) + "</span></div></div>";
  }
  function threadHtml(ev, c) {
    var l = msgs(ev, c), out = "", lastDay = "";
    if (!l.length) return '<div class="empty"><div class="art">💬</div><p>' + E(T(c === "all" ? "Say hello to the committee. Everyone in this celebration sees the messages here." : String(c).indexOf("g:") === 0 ? "No messages yet. Say hello!" : "Write the first message. Only the two of you see this chat.")) + "</p></div>";
    l.slice(-300).forEach(function (m, i, arr) {
      var dk = dayKey(m.at); if (dk !== lastDay) { lastDay = dk; out += '<div class="msg-day">' + E(new Date(m.at).toLocaleDateString(I18N.locale ? I18N.locale() : undefined, { weekday: "long", day: "numeric", month: "long" })) + "</div>"; }
      out += msgHtml(ev, m, arr[i - 1], c);
    });
    return out;
  }
  function paintChat(ev) {
    var box = $("#chatList"); if (!box || box.dataset.ev !== ev.id) return;
    var c = chan[ev.id] || "all", near = box.scrollHeight - box.scrollTop - box.clientHeight < 80 || !box.dataset.painted;
    box.innerHTML = threadHtml(ev, c); box.dataset.painted = "1";
    if (near) box.scrollTop = box.scrollHeight;
    if (open[ev.id] || window.innerWidth > 820) markSeen(ev, c);
    var pane = $("#chatPane"); if (pane && !pane.contains(document.activeElement)) { var st = pane.scrollTop; pane.innerHTML = listHtml(ev); pane.scrollTop = st; bindPane(ev); }
  }
  function send(ev, extra) {
    var c = chan[ev.id] || "all";
    var m = Object.assign({ eventId: ev.id, at: Date.now(), f: me(), fn: myName(), c: c }, extra);
    var r = reply[ev.id]; if (r && !extra.room) { m.rp = r; delete reply[ev.id]; var rb = $("#replyBar"); if (rb) rb.remove(); }
    Store.put("chat", m, true);
    paintChat(ev);
    return m;
  }
  function shrinkPhoto(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error(T("Please choose a photo.")));
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1000, w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h)), cv = document.createElement("canvas");
          cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          var q = 0.75, d = cv.toDataURL("image/jpeg", q);
          while (d.length > 600000 && q > 0.3) { q -= 0.15; d = cv.toDataURL("image/jpeg", q); }
          res(d);
        };
        img.onerror = function () { rej(new Error(T("Please choose a photo."))); };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  function readDoc(file) {
    return new Promise(function (res, rej) {
      if (!file) return rej(new Error(T("Choose a file.")));
      if (file.size > 700 * 1024) return rej(new Error(T("This file is too big. Send files under 700 KB, or share a link.")));
      var r = new FileReader(); r.onload = function () { res({ n: file.name, s: file.size, t: file.type || "application/octet-stream", d: r.result }); }; r.onerror = function () { rej(new Error(T("Could not read the file."))); }; r.readAsDataURL(file);
    });
  }
  function groupSheet(ev, g) {
    var ppl = chatPeople(ev), mem = (g && g.members) || [];
    C.sheet("<h2>" + E(T(g ? "Group" : "New group")) + '</h2><form id="gpf">' + C.field(T("Group name"), "name", g ? g.name : "", 'required placeholder="' + E(T("e.g. Food committee")) + '"') +
      '<div class="small muted" style="margin:4px 0 6px">' + E(T("Who is in the group")) + "</div>" +
      (ppl.length ? ppl.map(function (p) { return '<label class="list-item" style="cursor:pointer"><input type="checkbox" value="' + E(p.uid) + '"' + (mem.indexOf(p.uid) >= 0 ? " checked" : "") + ">" + av(p.name) + '<div class="grow"><b data-noi18n>' + E(p.name) + '</b><div class="tiny muted">' + E(T(C.roleName(p.role))) + "</div></div></label>"; }).join("") : '<p class="small muted">' + E(T("Everyone with the app is already here. Add members in Committee.")) + "</p>") +
      '<div class="actions">' + (g ? '<button type="button" class="btn danger" id="gpDel">' + E(T("Delete")) + "</button>" : "") + '<button type="button" class="btn" data-close>' + E(T("Cancel")) + '</button><button class="btn gold">' + E(T("Save")) + "</button></div></form>",
      function (s) {
        $("#gpf", s).onsubmit = function (e) {
          e.preventDefault(); var name = this.name.value.trim(), ids = $$("input[type=checkbox]:checked", s).map(function (i) { return i.value; });
          if (!ids.length) return C.toast(T("Pick at least one person."));
          ids.push(me());
          var rec = Store.put("chatgroups", Object.assign({ eventId: ev.id, name: name, members: ids.filter(function (x, i, a) { return a.indexOf(x) === i; }) }, g ? { id: g.id } : {}));
          C.closeSheet(); chan[ev.id] = "g:" + rec.id; open[ev.id] = true;
          if (!g) send(ev, { text: "👋 " + T("{n} made the group \"{g}\".", { n: myName(), g: name }) });
          C.render();
        };
        var d = $("#gpDel", s); if (d) d.onclick = function () { Store.put("chatgroups", { id: g.id, eventId: ev.id, gone: true }); C.closeSheet(); chan[ev.id] = "all"; C.render(); };
      });
  }
  /* =====================================================================
     CALLS AND MEETINGS (the way Tanza does it): every call is a "room".
     Calling one person = a room only for the two of you that rings their phone.
     A group meeting = a room for the whole committee. Up to 6 people, each connected to each.
     ===================================================================== */
  var live = {}, roomSubs = {}, M = null, RING = null, toldRoom = {};
  function liveMembers(r) { var t = Date.now(), out = {}; Object.keys((r && r.mem) || {}).forEach(function (k) { var x = r.mem[k]; if (x && t - (x.t || 0) < 45000) out[k] = x; }); return out; }
  function who(k) { return String(k).replace(/-[^-]+$/, ""); }
  function forMe(r) { return !r.inv || r.inv[me()]; }
  function openRooms(evId) {
    return Object.keys(live).map(function (id) { return live[id]; }).filter(function (r) { return r.on && (!evId || r.eventId === evId) && forMe(r) && Object.keys(liveMembers(r)).length; })
      .sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
  }
  function roomRef(evId, rid) { var F = Store.fire(); return F.ev(evId).collection("meets").doc(rid); }
  function watchRooms() {
    var F = Store.fire(); if (!F || !Store.user) { Object.keys(roomSubs).forEach(function (id) { roomSubs[id](); delete roomSubs[id]; }); return; }
    var ids = Store.events().map(function (e) { return e.id; });
    Object.keys(roomSubs).forEach(function (id) { if (ids.indexOf(id) < 0) { roomSubs[id](); delete roomSubs[id]; } });
    ids.forEach(function (id) {
      if (roomSubs[id]) return;
      roomSubs[id] = F.ev(id).collection("meets").where("on", "==", true).onSnapshot(function (snap) {
        snap.docChanges().forEach(function (c) { var r = Object.assign({}, c.doc.data(), { id: c.doc.id, eventId: id }); if (c.type === "removed") delete live[r.id]; else live[r.id] = r; });
        roomsChanged();
      }, function () {});
    });
  }
  function roomsChanged() {
    var mine = me(), t = Date.now();
    Object.keys(live).forEach(function (rid) {
      var r = live[rid]; if (!r.on || M) return;
      var mem = liveMembers(r);
      if (Object.keys(mem).some(function (k) { return who(k) === mine; })) return;
      // someone is calling me
      if (r.ring && r.ring[mine] && t - r.ring[mine] < 45000 && !(toldRoom[rid + "|" + r.ring[mine]])) { toldRoom[rid + "|" + r.ring[mine]] = 1; toldRoom[rid] = 1; incoming(r); return; }
      // a group meeting started
      if (!r.inv && Object.keys(mem).length && !toldRoom[rid] && t - (r.at || 0) < 90000 && r.by !== mine) {
        toldRoom[rid] = 1; beep(true);
        var ev = Store.event(r.eventId), txt = T(r.v === false ? "{n} started a group voice call. Tap to join." : "{n} started a video meeting. Tap to join.", { n: r.bn || T("Someone") });
        notifyOs((ev ? ev.name : "Celebrate"), txt);
        var tt = $(".toast"); if (tt) tt.remove(); tt = document.createElement("div"); tt.className = "toast room-toast"; tt.innerHTML = ic(r.v === false ? "phone" : "video") + "<span>" + E(txt) + "</span>";
        tt.onclick = function () { tt.remove(); joinRoom(r.eventId, rid); }; document.body.appendChild(tt); setTimeout(function () { tt.remove(); }, 15000);
      }
    });
    paintPill(); paintRoomCards();
    if (RING && (!live[RING.rid] || !live[RING.rid].ring || !live[RING.rid].ring[mine])) stopRing(T("Missed call"));
  }
  function notifyOs(title, body) {
    try {
      var Cap = C.Cap;
      if (Cap && Cap.LocalNotifications) Cap.LocalNotifications.schedule({ notifications: [{ id: Math.floor(Math.random() * 2e9), title: title, body: body }] });
      else if ("Notification" in window && Notification.permission === "granted" && document.hidden) new Notification(title, { body: body, icon: "icon-192.png" });
    } catch (e) {}
  }
  var actx = null;
  function beep(hi) {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = hi ? 880 : 660; g.gain.value = 0.08; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.25); } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) {}
  }

  /* ----- incoming call card ----- */
  function incoming(r) {
    var ev = Store.event(r.eventId);
    RING = { rid: r.id, evId: r.eventId, n: 0 };
    RING.timer = setInterval(function () { beep(RING && RING.n++ % 2 === 0); }, 1000);
    RING.stopT = setTimeout(function () { stopRing(T("Missed call")); }, 45000);
    notifyOs(r.bn || "Celebrate", T(r.v === false ? "is calling you…" : "is video calling you…"));
    var o = document.createElement("div"); o.className = "call-ov"; o.id = "ringOv";
    o.innerHTML = '<div class="call-card" role="dialog" aria-modal="true"><div class="avatar call-av" data-noi18n>' + C.initials(r.bn || "?") + '</div><b class="call-nm" data-noi18n>' + E(r.bn || T("Someone")) + '</b><div class="call-st">' + E(T(r.v === false ? "is calling you…" : "is video calling you…")) + '</div><div class="tiny" style="opacity:.75" data-noi18n>' + E(ev ? ev.name : "") + "</div>" +
      '<div class="call-btns"><button type="button" class="call-b no" data-ring="no">' + ic("phone") + "<span>" + E(T("Decline")) + '</span></button><button type="button" class="call-b yes" data-ring="yes">' + ic(r.v === false ? "phone" : "video") + "<span>" + E(T("Answer")) + "</span></button></div></div>";
    document.body.appendChild(o);
    o.querySelector('[data-ring="yes"]').onclick = function () { var x = RING; stopRing(); if (x) joinRoom(x.evId, x.rid); };
    o.querySelector('[data-ring="no"]').onclick = function () { var x = RING; stopRing(); if (!x) return; var u = {}; u["ring." + me()] = Store.fire().FV.delete(); u["dec." + me()] = Date.now(); roomRef(x.evId, x.rid).update(u).catch(function () {}); };
  }
  function stopRing(msg) {
    if (!RING) return; clearInterval(RING.timer); clearTimeout(RING.stopT); RING = null;
    var o = $("#ringOv"); if (o) o.remove();
    if (msg) C.toast(msg);
  }

  /* ----- start, join and leave ----- */
  async function getMedia(video) {
    var a = { echoCancellation: true, noiseSuppression: true };
    if (video) { try { return await navigator.mediaDevices.getUserMedia({ audio: a, video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } }); } catch (e) { C.toast(T("The camera could not start. Using voice only.")); } }
    try { return await navigator.mediaDevices.getUserMedia({ audio: a, video: false }); } catch (e) { C.toast(T("Allow the microphone to make calls.")); return null; }
  }
  function noCalls() { C.toast(Store.fire() ? T("This device cannot make calls inside the app. Use a phone call.") : T("Calls work when the app is online.")); }
  /* opts: {video, inv: [uids] or null for everyone, title, meeting, id} */
  async function startRoom(ev, opts) {
    if (M) return C.toast(T("You are already in a call."));
    if (!canCall()) return noCalls();
    if (!opts.inv && !opts.id) { var ex = openRooms(ev.id).filter(function (r) { return !r.inv; })[0]; if (ex) return joinRoom(ev.id, ex.id); }
    var F = Store.fire(), rid = opts.id || F.ev(ev.id).collection("meets").doc().id, t = Date.now();
    var doc = { by: me(), bn: myName(), at: t, on: true, v: opts.video !== false, mem: {}, title: opts.title || "", meeting: opts.meeting || "" };
    if (opts.inv) { doc.inv = {}; doc.ring = {}; doc.inv[me()] = 1; opts.inv.forEach(function (u) { doc.inv[u] = 1; doc.ring[u] = t; }); }
    try { await roomRef(ev.id, rid).set(doc); } catch (e) { return C.toast(T("Could not start the call. Check the internet and try again.")); }
    live[rid] = Object.assign({ id: rid, eventId: ev.id }, doc); toldRoom[rid] = 1;
    if (!opts.inv) {
      var cur = chan[ev.id]; chan[ev.id] = "all";
      send(ev, { text: (doc.v ? "🎥 " + T("I started a video meeting. Open the Team room and tap Join.") : "📞 " + T("I started a group voice call. Open the Team room and tap Join.")), room: rid, rv: doc.v });
      chan[ev.id] = cur || "all";
    }
    joinRoom(ev.id, rid, true);
  }
  async function joinRoom(evId, rid, mineStart) {
    stopRing();
    if (M) { if (M.rid === rid) { M.min = false; meetUI(); } else C.toast(T("You are already in a call.")); return; }
    if (!canCall()) return noCalls();
    var F = Store.fire(), r = live[rid];
    if (!r) { try { var s = await roomRef(evId, rid).get(); if (s.exists) r = live[rid] = Object.assign({}, s.data(), { id: rid, eventId: evId }); } catch (e) {} }
    if (!r || !r.on) return C.toast(T("This call has ended."));
    if (Object.keys(liveMembers(r)).length >= MAX) return C.toast(T("This meeting is full (6 people)."));
    var stream = await getMedia(r.v !== false); if (!stream) return;
    var mk = me() + "-" + dev();
    M = { rid: rid, evId: evId, me: mk, stream: stream, peers: {}, unsubs: [], start: Date.now(), video: stream.getVideoTracks().length > 0, names: {}, mine: !!mineStart, inv: r.inv || null, v: r.v !== false };
    meetUI();
    var beat = function () { if (!M) return; roomRef(evId, rid).update("mem." + mk, { n: myName(), t: Date.now(), cam: !M.camOff, mic: !M.muted }).catch(function () {}); };
    beat(); M.hb = setInterval(beat, 15000);
    if (r.inv && r.ring && r.ring[me()]) { var u0 = {}; u0["ring." + me()] = F.FV.delete(); roomRef(evId, rid).update(u0).catch(function () {}); }
    M.unsubs.push(roomRef(evId, rid).onSnapshot(function (s) {
      if (!M) return; var d = s.data && s.data(); if (!d) return; live[rid] = Object.assign({}, d, { id: rid, eventId: evId });
      var mem = liveMembers(d);
      Object.keys(mem).forEach(function (o) { if (o !== M.me && !M.peers[o] && M.me < o) connect(o, true); });
      Object.keys(M.peers).forEach(function (o) { if (!mem[o]) drop(o); });
      M.names = {}; M.state = {}; Object.keys(mem).forEach(function (k) { M.names[k] = mem[k].n; M.state[k] = mem[k]; });
      if (M.inv && d.dec) Object.keys(d.dec).forEach(function (u) { if (!M["told" + u] && d.dec[u] > M.start - 60000) { M["told" + u] = 1; C.toast(T("{n} declined the call.", { n: personName(evId, u) })); } });
      if (!d.on && M) { leaveRoom(true); return; }
      if (Object.keys(mem).length > 1) M.hadPeer = true;
      if (M.inv && Object.keys(M.inv).length === 2 && M.hadPeer && Object.keys(mem).length <= 1) { leaveRoom(true); return; }
      meetUI(); paintPill();
    }));
    M.unsubs.push(F.ev(evId).collection("rtc").where("room", "==", rid).onSnapshot(function (snap) {
      if (!M) return;
      var seen = {};
      snap.docs.slice().sort(function (a, b) { return ((b.data() || {}).t || 0) - ((a.data() || {}).t || 0); }).forEach(function (d) {
        var x = d.data(); if (!x) return;
        if (x.to === M.me) {
          if (seen[x.from]) return; seen[x.from] = 1;
          var pr = M.peers[x.from];
          if (x.offer && Date.now() - (x.t || 0) < 60000 && (!pr || (pr.doc !== d.id && !pr.answered))) { if (pr) { try { pr.pc.close(); } catch (e) {} } pr = connect(x.from, false, d.id, x.offer); pr.answered = true; }
          if (pr && pr.doc === d.id) cands(pr, x.ca);
        } else if (x.from === M.me) {
          var p2 = M.peers[x.to]; if (!p2 || p2.doc !== d.id) return;
          if (x.answer && !p2.pc.currentRemoteDescription) p2.pc.setRemoteDescription(x.answer).then(function () { cands(p2, x.cb); }).catch(function () {});
          else cands(p2, x.cb);
        }
      });
    }, function () {}));
    // nobody answers a call to one person
    if (M.inv && M.mine) M.noAns = setTimeout(function () { if (M && M.rid === rid && !Object.keys(M.peers).length) { C.toast(T("No answer")); leaveRoom(); } }, 45000);
  }
  function personName(evId, uid) { var ev = Store.event(evId), m = ev && ev.members && ev.members[uid]; return (m && m.name) || T("Someone"); }
  function cands(pr, map) { if (!pr.pc.currentRemoteDescription || !map) return; Object.keys(map).forEach(function (k) { if (pr.got[k]) return; pr.got[k] = 1; pr.pc.addIceCandidate(map[k]).catch(function () {}); }); }
  function connect(other, offerer, docId, offer) {
    var F = Store.fire(), pc = new RTCPeerConnection({ iceServers: ICE }), id = docId || (M.me + "_" + other + "_" + Date.now().toString(36)), pr = { pc: pc, doc: id, got: {}, stream: null };
    var ref = F.ev(M.evId).collection("rtc").doc(id);
    M.peers[other] = pr;
    M.stream.getTracks().forEach(function (t) { pc.addTrack(t, M.stream); });
    if (M.screen) { var vs = pc.getSenders().find(function (s) { return s.track && s.track.kind === "video"; }); if (vs) vs.replaceTrack(M.screen.getVideoTracks()[0]); }
    pc.ontrack = function (e) { pr.stream = e.streams[0]; meetUI(); };
    pc.onconnectionstatechange = function () { if (pc.connectionState === "failed") { pr.failed = true; meetUI(); } if (pc.connectionState === "connected") { pr.failed = false; clearTimeout(M && M.noAns); meetUI(); } };
    var field = offerer ? "ca" : "cb";
    pc.onicecandidate = function (e) { if (!e.candidate || !M) return; var u = {}; u[field + ".k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)] = e.candidate.toJSON(); ref.update(u).catch(function () {}); };
    (async function () {
      try {
        if (offerer) { var off = await pc.createOffer(); await pc.setLocalDescription(off); await ref.set({ room: M.rid, from: M.me, to: other, t: Date.now(), offer: { type: off.type, sdp: off.sdp }, ca: {}, cb: {} }); }
        else { await pc.setRemoteDescription(offer); var ans = await pc.createAnswer(); await pc.setLocalDescription(ans); await ref.update({ answer: { type: ans.type, sdp: ans.sdp } }); }
      } catch (e) { console.warn("call", e); }
    })();
    meetUI();
    return pr;
  }
  function drop(o) { var pr = M && M.peers[o]; if (!pr) return; try { pr.pc.close(); } catch (e) {} delete M.peers[o]; meetUI(); }
  function leaveRoom(ended) {
    var X = M; if (!X) return; M = null;
    clearInterval(X.hb); clearTimeout(X.noAns); X.unsubs.forEach(function (u) { try { u(); } catch (e) {} });
    Object.keys(X.peers).forEach(function (o) { try { X.peers[o].pc.close(); } catch (e) {} });
    X.stream.getTracks().forEach(function (t) { t.stop(); }); if (X.screen) X.screen.getTracks().forEach(function (t) { t.stop(); });
    var F = Store.fire();
    if (F) {
      var ref = roomRef(X.evId, X.rid), u = {}; u["mem." + X.me] = F.FV.delete();
      var r = live[X.rid], left = r ? Object.keys(liveMembers(r)).filter(function (k) { return k !== X.me; }) : [];
      if (!left.length) u.on = false;
      ref.update(u).catch(function () {});
      // clean up the connection notes this device wrote
      F.ev(X.evId).collection("rtc").where("room", "==", X.rid).get().then(function (s) { s.docs.forEach(function (d) { var x = d.data(); if (x.from === X.me || x.to === X.me || !left.length) d.ref.delete().catch(function () {}); }); }).catch(function () {});
      var mins = Math.round((Date.now() - X.start) / 60000);
      if (X.mine && Object.keys(X.names || {}).length > 1 && X.inv) { var ev = Store.event(X.evId); if (ev) { var cur = chan[ev.id], other = Object.keys(X.inv).filter(function (k) { return k !== me(); }); if (other.length === 1) { chan[ev.id] = key2(me(), other[0]); send(ev, { text: "📞 " + T("Call") + " · " + mmss((Date.now() - X.start) / 1000) }); chan[ev.id] = cur; } } }
      void mins;
    }
    var ov = $(".meet-ov"); if (ov) ov.remove();
    if (ended) C.toast(T("Call ended"));
    paintPill(); paintRoomCards();
  }
  window.addEventListener("pagehide", function () { if (M) leaveRoom(); });

  /* ----- the call screen ----- */
  function meetUI() {
    var o = $(".meet-ov");
    if (!M || M.min) { if (o) o.remove(); paintPill(); return; }
    var ev = Store.event(M.evId), r = live[M.rid] || {};
    if (!o) {
      o = document.createElement("div"); o.className = "meet-ov";
      o.innerHTML = '<div class="meet-top"><div><b>' + ic(M.v ? "video" : "phone") + "<span>" + E(r.title || T(M.inv && Object.keys(M.inv).length === 2 ? (M.v ? "Video call" : "Voice call") : (M.v ? "Video meeting" : "Group voice call"))) + '</span></b><div class="tiny" style="opacity:.75" data-noi18n>' + E(ev ? ev.name : "") + '</div></div><span id="meetT"></span><button type="button" class="meet-x" data-m="min" aria-label="' + E(T("Make small")) + '">' + ic("min") + '</button></div><div class="meet-grid" id="meetGrid"></div><div class="call-btns" id="meetBtns"></div>';
      document.body.appendChild(o);
      o.addEventListener("click", onMeetClick);
    }
    var grid = $("#meetGrid"), ids = ["me"].concat(Object.keys(M.peers));
    grid.className = "meet-grid n" + Math.min(ids.length, 6);
    $$(".meet-tile", grid).forEach(function (el) { if (ids.indexOf(el.dataset.p) < 0) el.remove(); });
    ids.forEach(function (id) {
      var tile = grid.querySelector('[data-p="' + id + '"]'), isMe = id === "me", pr = M.peers[id], nm = isMe ? T("You") : (M.names[id] || personName(M.evId, who(id)));
      if (!tile) { tile = document.createElement("div"); tile.className = "meet-tile"; tile.dataset.p = id; tile.innerHTML = "<video autoplay playsinline" + (isMe ? ' muted class="mine"' : "") + '></video><div class="meet-av"><div class="avatar" data-noi18n>' + C.initials(nm) + '</div></div><span class="meet-nm" data-noi18n></span>'; grid.appendChild(tile); }
      var st = !isMe && M.state && M.state[id];
      tile.querySelector(".meet-nm").textContent = nm + (st && st.mic === false ? " 🔇" : "") + (pr && pr.failed ? " · " + T("could not connect") : pr && !pr.stream ? " · " + T("Connecting…") : "");
      var v = tile.querySelector("video"), src = isMe ? (M.screen || M.stream) : pr && pr.stream;
      var camOff = isMe ? (M.camOff && !M.screen) : (st && st.cam === false);
      tile.classList.toggle("novid", !(src && src.getVideoTracks().some(function (t) { return t.readyState === "live"; })) || !!camOff);
      tile.classList.toggle("screen", isMe && !!M.screen);
      if (src && v.srcObject !== src) { v.srcObject = src; v.play().catch(function () {}); }
    });
    var hasVid = M.stream.getVideoTracks().length > 0;
    $("#meetBtns").innerHTML =
      '<button type="button" class="call-b' + (M.muted ? " on" : "") + '" data-m="mute">' + ic("mic") + "<span>" + E(T(M.muted ? "Unmute" : "Mute")) + "</span></button>" +
      (hasVid ? '<button type="button" class="call-b' + (M.camOff ? " on" : "") + '" data-m="cam">' + ic("video") + "<span>" + E(T(M.camOff ? "Camera on" : "Camera off")) + '</span></button><button type="button" class="call-b" data-m="flip">' + ic("flip") + "<span>" + E(T("Switch camera")) + "</span></button>" : "") +
      (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && hasVid ? '<button type="button" class="call-b' + (M.screen ? " on" : "") + '" data-m="screen">' + ic("screen") + "<span>" + E(T(M.screen ? "Stop sharing" : "Share screen")) + "</span></button>" : "") +
      '<button type="button" class="call-b" data-m="add">' + ic("plus") + "<span>" + E(T("Add people")) + "</span></button>" +
      '<button type="button" class="call-b no" data-m="leave">' + ic("phone") + "<span>" + E(T("Leave")) + "</span></button>";
  }
  setInterval(function () { var e = $("#meetT"); if (e && M) e.textContent = mmss((Date.now() - M.start) / 1000) + " · " + (1 + Object.keys(M.peers).length) + "/" + MAX; }, 1000);
  async function onMeetClick(e) {
    var b = e.target.closest("[data-m]"); if (!b || !M) return;
    var a = b.dataset.m;
    if (a === "leave") leaveRoom();
    else if (a === "min") { M.min = true; meetUI(); }
    else if (a === "mute") { M.muted = !M.muted; M.stream.getAudioTracks().forEach(function (t) { t.enabled = !M.muted; }); beatNow(); meetUI(); }
    else if (a === "cam") { M.camOff = !M.camOff; M.stream.getVideoTracks().forEach(function (t) { t.enabled = !M.camOff; }); beatNow(); meetUI(); }
    else if (a === "flip") flip();
    else if (a === "screen") shareScreen();
    else if (a === "add") addPeople();
  }
  function beatNow() { if (M) roomRef(M.evId, M.rid).update("mem." + M.me, { n: myName(), t: Date.now(), cam: !M.camOff, mic: !M.muted }).catch(function () {}); }
  function pcs() { return Object.keys(M.peers).map(function (k) { return M.peers[k].pc; }); }
  function setVideoTrack(track) { pcs().forEach(function (pc) { pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === "video") s.replaceTrack(track); }); }); }
  async function flip() {
    var cur = M.stream.getVideoTracks()[0]; if (!cur) return;
    M.facing = M.facing === "environment" ? "user" : "environment";
    try {
      var ns = await navigator.mediaDevices.getUserMedia({ video: { facingMode: M.facing, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }), nt = ns.getVideoTracks()[0];
      if (!M.screen) setVideoTrack(nt);
      M.stream.removeTrack(cur); cur.stop(); M.stream.addTrack(nt); nt.enabled = !M.camOff;
      var v = $('.meet-tile[data-p="me"] video'); if (v) { v.srcObject = null; v.srcObject = M.stream; }
    } catch (e) { C.toast(T("This device has only one camera.")); }
  }
  async function shareScreen() {
    if (M.screen) { M.screen.getTracks().forEach(function (t) { t.stop(); }); M.screen = null; setVideoTrack(M.stream.getVideoTracks()[0]); meetUI(); return; }
    try {
      var s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); M.screen = s;
      setVideoTrack(s.getVideoTracks()[0]);
      s.getVideoTracks()[0].onended = function () { if (M && M.screen === s) { M.screen = null; setVideoTrack(M.stream.getVideoTracks()[0]); meetUI(); } };
      meetUI();
    } catch (e) {}
  }
  function addPeople() {
    var ev = Store.event(M.evId); if (!ev) return;
    var inCall = Object.keys(M.names || {}).map(who);
    pickPeople(ev, T("Add people to the call"), T("Add to call"), inCall).then(function (ids) {
      if (!ids || !M) return;
      var u = {}, t = Date.now(); ids.forEach(function (x) { u["ring." + x] = t; if (M.inv) u["inv." + x] = 1; });
      roomRef(M.evId, M.rid).update(u).catch(function () {});
      if (M.inv) ids.forEach(function (x) { M.inv[x] = 1; });
      C.toast(T("Calling…"));
    });
  }
  function pickPeople(ev, title, btn, skip) {
    return new Promise(function (resolve) {
      var ppl = chatPeople(ev).filter(function (p) { return !skip || skip.indexOf(p.uid) < 0; }), done = false;
      if (!ppl.length) { C.toast(T("Everyone with the app is already here. Add members in Committee.")); return resolve(null); }
      var o = document.createElement("div"); o.className = "ppl-ov";
      o.innerHTML = '<div class="ppl-sh" role="dialog"><h3 style="margin:0 0 8px">' + E(title) + '</h3><div class="ppl-list">' + ppl.map(function (p) { return '<label class="list-item" style="cursor:pointer"><input type="checkbox" value="' + E(p.uid) + '"><div class="avatar" data-noi18n>' + C.initials(p.name) + '</div><div class="grow"><b data-noi18n>' + E(p.name) + '</b><div class="tiny muted">' + E(T(C.roleName(p.role))) + "</div></div></label>"; }).join("") +
        '</div><div class="actions"><button type="button" class="btn" data-pp="x">' + E(T("Cancel")) + '</button><button type="button" class="btn gold" data-pp="go">' + E(btn) + "</button></div></div>";
      document.body.appendChild(o);
      o.addEventListener("click", function (e) {
        var b = e.target.closest("[data-pp]"); if (!b && e.target !== o) return;
        var ids = b && b.dataset.pp === "go" ? $$("input:checked", o).map(function (i) { return i.value; }) : null;
        if (b && b.dataset.pp === "go" && !ids.length) return C.toast(T("Pick at least one person."));
        o.remove(); if (!done) { done = true; resolve(ids); }
      });
    });
  }

  /* ----- the small bar when a call is running somewhere else ----- */
  function paintPill() {
    var p = $("#roomPill");
    var r = !M ? openRooms()[0] : null;
    if (!M && !r) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement("div"); p.id = "roomPill"; p.className = "room-pill"; document.body.appendChild(p); p.addEventListener("click", function (e) { var b = e.target.closest("[data-pill]"); if (!b) return; if (M) { M.min = false; meetUI(); } else joinRoom(b.dataset.ev, b.dataset.pill); }); }
    if (M && !M.min) { p.hidden = true; return; }
    p.hidden = false;
    if (M) { p.innerHTML = '<span class="pulse"></span><span class="grow">' + E(T("You are in a call")) + " · " + (1 + Object.keys(M.peers).length) + '</span><button type="button" class="btn sm gold" data-pill="1">' + E(T("Back to the call")) + "</button>"; return; }
    var ev = Store.event(r.eventId), n = Object.keys(liveMembers(r)).length;
    p.innerHTML = ic(r.v === false ? "phone" : "video") + '<span class="grow"><b>' + E(T(r.inv ? (r.v === false ? "Voice call" : "Video call") : (r.v === false ? "Group voice call in progress" : "Video meeting in progress"))) + '</b> <span class="tiny" data-noi18n>' + E((ev ? ev.name : "") + " · " + n + "/" + MAX) + '</span></span><button type="button" class="btn sm gold" data-pill="' + E(r.id) + '" data-ev="' + E(r.eventId) + '">' + E(T("Join")) + "</button>";
  }
  function roomsCardHtml(ev) {
    var rs = openRooms(ev.id);
    if (!rs.length) return "";
    return rs.map(function (r) {
      var n = Object.keys(liveMembers(r)), inIt = M && M.rid === r.id;
      return '<div class="room-live"><span class="pulse"></span><div class="grow"><b>' + E(r.title || T(r.v === false ? "Group voice call in progress" : "Video meeting in progress")) + '</b><div class="tiny muted" data-noi18n>' + E(n.map(function (k) { return r.mem[k].n; }).join(", ")) + " · " + n.length + "/" + MAX + "</div></div>" +
        (inIt ? '<span class="badge ok">' + E(T("You are in it")) + "</span>" : '<button type="button" class="btn sm gold" data-joinroom="' + E(r.id) + '">' + E(T("Join")) + "</button>") + "</div>";
    }).join("");
  }
  function paintRoomCards() { var h = $("#roomLive"); if (!h) return; var ev = Store.event(h.dataset.ev); if (ev) h.innerHTML = roomsCardHtml(ev); }

  /* =====================================================================
     MEETINGS ON THE CALENDAR
     ===================================================================== */
  var MODES = [["video", "Video meeting in the app"], ["voice", "Voice call in the app"], ["place", "Meet in person"], ["link", "Zoom, Google Meet or another link"]];
  function meetings(ev) { return Store.list("meetings", ev.id).sort(function (a, b) { return String(a.date + a.time).localeCompare(String(b.date + b.time)); }); }
  function mStart(m) { return new Date((m.date || "") + "T" + (m.time || "00:00")).getTime() || 0; }
  function mOpen(m) { var s = mStart(m), t = Date.now(); return t >= s - 15 * 60000 && t <= s + ((+m.dur || 60) + 120) * 60000; }
  function mJoinBtn(ev, m) {
    if (m.mode === "place") return "";
    if (m.mode === "link") return m.link ? '<a class="btn sm gold" href="' + E(m.link) + '" target="_blank" rel="noopener">' + ic("link") + E(T("Open the link")) + "</a>" : "";
    return mOpen(m) ? '<button type="button" class="btn sm gold" data-mjoin="' + E(m.id) + '">' + ic(m.mode === "voice" ? "phone" : "video") + E(T("Join")) + "</button>" : "";
  }
  function meetingsHtml(ev) {
    var all = meetings(ev), now = Date.now(), up = all.filter(function (m) { return mStart(m) + ((+m.dur || 60) + 120) * 60000 >= now; }), past = all.filter(function (m) { return up.indexOf(m) < 0; }).reverse().slice(0, 5);
    var row = function (m) { var mo = MODES.find(function (x) { return x[0] === m.mode; }) || MODES[0]; return '<div class="list-item" data-meet="' + E(m.id) + '" style="cursor:pointer"><div class="mt-date"><b>' + E(String(new Date(mStart(m)).getDate())) + "</b><span>" + E(I18N.locale ? new Date(mStart(m)).toLocaleDateString(I18N.locale(), { month: "short" }) : "") + '</span></div><div class="grow"><b data-noi18n>' + E(m.title) + '</b><div class="tiny muted">' + E(C.niceTime(m.time)) + " · " + E(T(mo[1])) + (m.place ? " · " + E(m.place) : "") + (m.minutes ? " · 📝" : "") + "</div></div>" + mJoinBtn(ev, m) + "</div>"; };
    return '<div class="card"><div class="card-head"><h3>' + ic("cal") + E(T("Committee meetings")) + '</h3><button type="button" class="btn sm gold" id="mtAdd">' + ic("plus") + E(T("Schedule")) + "</button></div>" +
      (up.length ? up.map(row).join("") : '<p class="small muted" style="margin-top:0">' + E(T("Plan your committee meetings here. Everyone gets a reminder and a Join button when it starts.")) + "</p>") +
      (past.length ? '<div class="sep"></div><div class="tiny muted" style="margin-bottom:4px">' + E(T("Past meetings")) + "</div>" + past.map(row).join("") : "") + "</div>";
  }
  function meetingSheet(ev, m) {
    m = m || { mode: "video", date: new Date(Date.now() + 864e5).toISOString().slice(0, 10), time: "19:00", dur: 60 };
    C.sheet("<h2>" + E(T(m.id ? "Committee meeting" : "Schedule a meeting")) + '</h2><form id="mtf">' + C.field(T("Title"), "title", m.title || "", 'required placeholder="' + E(T("e.g. Weekly committee meeting")) + '"') +
      '<div class="grid g3" style="gap:0 12px">' + C.field(T("Date"), "date", m.date || "", 'type="date" required') + C.field(T("Time"), "time", m.time || "", 'type="time" required') + C.field(T("Minutes long"), "dur", m.dur || 60, 'type="number" min="10" step="5"') + "</div>" +
      '<label class="field"><span>' + E(T("How you meet")) + '</span><select class="input" name="mode">' + MODES.map(function (x) { return '<option value="' + x[0] + '"' + (m.mode === x[0] ? " selected" : "") + ">" + E(T(x[1])) + "</option>"; }).join("") + "</select></label>" +
      '<div id="mtPlace">' + C.field(T("Place"), "place", m.place || "", "") + '</div><div id="mtLink"><label class="field"><span>' + E(T("Meeting link")) + '</span><div class="row" style="gap:8px"><input class="input" name="link" value="' + E(m.link || "") + '" placeholder="https://" style="flex:1;min-width:0"><button type="button" class="btn sm" id="mtJitsi">' + E(T("Make a free Jitsi link")) + "</button></div></label></div>" +
      '<label class="field"><span>' + E(T("Agenda")) + '</span><textarea class="input" name="agenda" rows="3" placeholder="' + E(T("What you will talk about")) + '">' + E(m.agenda || "") + "</textarea></label>" +
      (m.id ? '<label class="field"><span>' + E(T("Minutes of the meeting")) + '</span><textarea class="input" name="minutes" rows="4" placeholder="' + E(T("What was decided, and who does what")) + '">' + E(m.minutes || "") + "</textarea></label>" : "") +
      '<div class="actions">' + (m.id ? '<button type="button" class="btn danger" id="mtDel">' + E(T("Delete")) + '</button><button type="button" class="btn" id="mtShare">' + C.ic("wa") + E(T("Share")) + "</button>" + (m.minutes ? '<button type="button" class="btn" id="mtMin">' + E(T("Send the minutes")) + "</button>" : "") : "") +
      '<button type="button" class="btn" data-close>' + E(T("Cancel")) + '</button><button class="btn gold">' + E(T("Save")) + "</button></div></form>",
      function (s) {
        var f = $("#mtf", s), sync = function () { var md = f.mode.value; $("#mtPlace", s).hidden = md !== "place"; $("#mtLink", s).hidden = md !== "link"; };
        f.mode.onchange = sync; sync();
        $("#mtJitsi", s).onclick = function () { f.link.value = "https://meet.jit.si/Celebrate-" + (ev.joinCode || "") + "-" + Math.random().toString(36).slice(2, 8).toUpperCase(); };
        f.onsubmit = function (e) {
          e.preventDefault(); var d = C.formData(f);
          var rec = { id: m.id, eventId: ev.id, title: d.title.trim(), date: d.date, time: d.time, dur: +d.dur || 60, mode: d.mode, place: d.place.trim(), link: d.link.trim(), agenda: d.agenda.trim() };
          if (m.id) rec.minutes = (d.minutes || "").trim();
          if (rec.mode === "link" && rec.link && !/^https?:\/\//.test(rec.link)) rec.link = "https://" + rec.link;
          var saved = Store.put("meetings", rec); C.closeSheet();
          if (!m.id) { var cur = chan[ev.id]; chan[ev.id] = "all"; send(ev, { text: "📅 " + T("New meeting: {t}, {d} at {h}.", { t: rec.title, d: C.niceDate(rec.date), h: C.niceTime(rec.time) }) + (rec.agenda ? "\n" + rec.agenda : "") }); chan[ev.id] = cur; }
          C.toast(T("Saved")); void saved;
        };
        var b;
        if ((b = $("#mtDel", s))) b.onclick = function () { C.confirmSheet(T("Delete this meeting?"), "", T("Delete"), function () { Store.remove("meetings", m.id); C.closeSheet(); }, true); };
        if ((b = $("#mtShare", s))) b.onclick = function () { shareMeeting(ev, m); };
        if ((b = $("#mtMin", s))) b.onclick = function () { var cur = chan[ev.id]; chan[ev.id] = "all"; send(ev, { text: "📝 " + T("Minutes: {t}", { t: m.title }) + "\n" + m.minutes }); chan[ev.id] = cur; C.closeSheet(); C.toast(T("Sent to the committee chat.")); };
      });
  }
  function meetingText(ev, m) {
    var L = C.msgLang ? C.msgLang(ev) : I18N.lang, tl = function (s, v) { return I18N.tl(L, s, v); };
    var how = m.mode === "place" ? (m.place || "") : m.mode === "link" ? (m.link || "") : tl("Open the Celebrate app, go to the Team room and tap Join.");
    return "📅 *" + ev.name + "* – " + tl("Committee meeting") + "\n" + m.title + "\n🕖 " + C.niceDate(m.date) + " · " + C.niceTime(m.time) + "\n📍 " + how + (m.agenda ? "\n\n" + tl("Agenda") + ":\n" + m.agenda : "");
  }
  function shareMeeting(ev, m) {
    var text = meetingText(ev, m), ppl = C.people(ev).filter(function (p) { return p.phone && p.uid !== me(); });
    if (ppl.length && C.sendQueue) C.sendQueue(ev, ppl.map(function (p) { return { name: p.name, phone: p.phone, text: text, kind: "message" }; }));
    else C.openUrl(C.waLink("", text));
  }
  function joinMeeting(ev, m) {
    var rid = "m_" + m.id, r = live[rid];
    if (r && r.on && Object.keys(liveMembers(r)).length) return joinRoom(ev.id, rid);
    startRoom(ev, { id: rid, video: m.mode !== "voice", title: m.title, meeting: m.id });
  }
  C.reminderHooks.push(function (ev) {
    var out = [], now = Date.now();
    meetings(ev).forEach(function (m) {
      var s = mStart(m), d = s - now;
      if (d > 0 && d < 864e5) out.push({ key: ev.id + ":mt:" + m.id + ":" + (d < 3600000 ? "h" : "d"), icon: "📅", text: T("Committee meeting \"{t}\" at {h}.", { t: m.title, h: C.niceTime(m.time) }), link: "#/event/" + ev.id + "/room", pri: d < 3600000 ? 1 : 2, at: s - 15 * 60000 });
    });
    return out;
  });

  /* =====================================================================
     THE TEAM ROOM TAB
     ===================================================================== */
  function bindPane(ev) {
    $$("#chatPane [data-chan]").forEach(function (b) { b.onclick = function () { chan[ev.id] = b.dataset.chan; open[ev.id] = true; C.render(); }; });
    $$("#chatPane [data-cf]").forEach(function (b) { b.onclick = function () { ui.f = b.dataset.cf; var p = $("#chatPane"); p.innerHTML = listHtml(ev); bindPane(ev); }; });
    var q = $("#chatQ"); if (q) q.oninput = function () { ui.q = q.value; var lo = q.value.toLowerCase(); $$("#chatPane [data-chan]").forEach(function (b) { var nm = (b.querySelector("b") || {}).textContent || ""; b.hidden = !!lo && nm.toLowerCase().indexOf(lo) < 0; }); };
    var gn = $("#grpNew"); if (gn) gn.onclick = function () { groupSheet(ev); };
  }
  function replyBar(ev) {
    var r = reply[ev.id], old = $("#replyBar"); if (old) old.remove(); if (!r) return;
    var d = document.createElement("div"); d.id = "replyBar"; d.className = "reply-bar"; d.innerHTML = '<div class="grow"><b data-noi18n></b><span data-noi18n></span></div><button type="button" class="icon-btn" aria-label="' + E(T("Cancel")) + '">' + ic("x") + "</button>";
    d.querySelector("b").textContent = r.n; d.querySelector("span").textContent = r.t;
    d.querySelector("button").onclick = function () { delete reply[ev.id]; d.remove(); };
    var bar = $("#composer"); bar.parentNode.insertBefore(d, bar);
  }
  C.tabs.room = function (ev) {
    var c = chan[ev.id] || "all"; if (!mineChannel(c, ev)) c = chan[ev.id] = "all";
    var dm = c !== "all" && c.indexOf("g:") !== 0, g = groupOf(ev, c), other = dm ? otherOf(c) : null;
    var sub = dm ? T("Private chat") : g ? T("{n} members", { n: (g.members || []).length }) : T("{n} people with the app", { n: chatPeople(ev).length + 1 });
    var head = '<div class="chat-h"><button type="button" class="icon-btn chat-back" id="chatBack" aria-label="' + E(T("Back")) + '">' + ic("back") + "</button>" + (dm ? av(chanName(ev, c)) : '<span class="avatar grp">' + (g ? "💬" : "👥") + "</span>") +
      '<div class="grow"><b data-noi18n>' + E(chanName(ev, c)) + '</b><div class="tiny muted">' + E(sub) + "</div></div>" +
      '<button type="button" class="icon-btn call-ic" data-call="voice" title="' + E(T(dm ? "Voice call" : "Group voice call")) + '">' + ic("phone") + '</button><button type="button" class="icon-btn call-ic" data-call="video" title="' + E(T(dm ? "Video call" : "Video meeting")) + '">' + ic("video") + "</button>" +
      (g ? '<button type="button" class="icon-btn" id="grpEdit" title="' + E(T("Group")) + '">' + ic("dots") + "</button>" : "") + "</div>";
    var menu = '<div class="wa-menu" id="waMenu" hidden>' + [["camera", "📷", "Camera", "c2"], ["gallery", "🖼️", "Gallery", "c3"], ["doc", "📄", "Document", "c1"], ["loc", "📍", "Location", "c4"]].map(function (x) { return '<button type="button" class="wa-mi" data-wa="' + x[0] + '"><span class="wa-mc ' + x[3] + '">' + x[1] + "</span><span>" + E(T(x[2])) + "</span></button>"; }).join("") + "</div>";
    var composer = '<div class="wa-bar" id="composer">' + menu + '<div class="wa-pill"><button type="button" class="wa-ib" data-tzemoji="#chatIn" title="' + E(T("Emoji")) + '">' + ic("smile") + '</button><textarea id="chatIn" rows="1" placeholder="' + E(T("Write a message…")) + '">' + E(draft[ev.id + c] || "") + '</textarea><button type="button" class="wa-ib" id="waAttach" title="' + E(T("Attach")) + '">' + ic("clip") + '</button><button type="button" class="wa-ib wa-cam" id="chatPic" title="' + E(T("Send a photo")) + '">' + ic("photo") + "</button></div>" +
      '<button type="button" class="wa-go" id="chatMic" title="' + E(T("Hold to record a voice note")) + '">' + ic("mic") + '</button><button type="button" class="wa-go" id="chatSend" title="' + E(T("Send")) + '" hidden>' + ic("send") + "</button></div>";
    var calls = '<div class="card"><h3 style="margin-top:0">' + E(T("Calls and meetings")) + '</h3><div id="roomLive" data-ev="' + E(ev.id) + '">' + roomsCardHtml(ev) + "</div>" +
      '<div class="grid g2" style="gap:8px"><button type="button" class="btn gold block" id="grpVideo">' + ic("video") + E(T("Video meeting")) + '</button><button type="button" class="btn block" id="grpVoice">' + ic("phone") + E(T("Group voice call")) + "</button></div>" +
      '<p class="tiny muted" style="margin-bottom:0">' + E(T("Up to 6 people, free, right inside the app. To call one person, open their chat and tap the phone or camera. For bigger meetings, schedule one with a Zoom, Google Meet or free Jitsi link.")) + "</p></div>";
    var html = '<div class="chat-wrap' + (open[ev.id] ? " open" : "") + '"><div class="chat-pane" id="chatPane">' + listHtml(ev) + '</div><div class="chat-thread">' + head + '<div class="chat-msgs" id="chatList" data-ev="' + E(ev.id) + '"></div>' + composer + "</div></div>" +
      '<div class="grid md-g2" style="margin-top:14px;align-items:start">' + calls + meetingsHtml(ev) + "</div>";
    return { html: html, mount: function () {
      paintChat(ev); bindPane(ev); replyBar(ev);
      var inp = $("#chatIn"), sendB = $("#chatSend"), mic = $("#chatMic"), bar = $("#composer");
      var sync = function () { var has = inp.value.trim().length > 0; sendB.hidden = !has; mic.hidden = has; bar.classList.toggle("has-t", has); draft[ev.id + (chan[ev.id] || "all")] = inp.value; inp.style.height = "auto"; inp.style.height = Math.min(140, inp.scrollHeight) + "px"; };
      inp.addEventListener("input", sync); sync();
      var go = function () { var v = inp.value.trim(); if (!v) return; send(ev, { text: v }); inp.value = ""; draft[ev.id + (chan[ev.id] || "all")] = ""; sync(); if (window.matchMedia("(pointer:fine)").matches) inp.focus(); };
      sendB.onclick = go;
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer:fine)").matches) { e.preventDefault(); go(); } });
      $("#chatBack").onclick = function () { open[ev.id] = false; C.render(); };
      var sendPhoto = function (file) { shrinkPhoto(file).then(function (d) { send(ev, { img: d }); }).catch(function (e) { C.toast(e.message); }); };
      $("#chatPic").onclick = function () { C.pickFile("image/*", sendPhoto); };
      var menuEl = $("#waMenu");
      $("#waAttach").onclick = function (e) { e.stopPropagation(); menuEl.hidden = !menuEl.hidden; };
      document.addEventListener("click", function close(e) { if (!menuEl.isConnected) return document.removeEventListener("click", close, true); if (!e.target.closest("#waMenu,#waAttach")) menuEl.hidden = true; }, true);
      $$("[data-wa]", menuEl).forEach(function (b) { b.onclick = function () {
        menuEl.hidden = true; var a = b.dataset.wa;
        if (a === "gallery") C.pickFile("image/*", sendPhoto);
        else if (a === "camera") { var i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment"); i.onchange = function () { if (i.files[0]) sendPhoto(i.files[0]); }; i.click(); }
        else if (a === "doc") C.pickFile("*/*", function (f) { readDoc(f).then(function (d) { send(ev, { file: d }); }).catch(function (e) { C.toast(e.message); }); });
        else if (a === "loc") { if (!navigator.geolocation) return C.toast(T("This device cannot share its location.")); C.toast(T("Finding your location…")); navigator.geolocation.getCurrentPosition(function (p) { send(ev, { loc: { lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) } }); }, function () { C.toast(T("Allow location to share where you are.")); }, { enableHighAccuracy: true, timeout: 15000 }); }
      }; });
      mic.onclick = async function () {
        if (!window.TzVoice || TzVoice.busy()) return;
        try {
          var fin = function (ok) { TzVoice.stop(ok).then(function (v) { if (v) send(ev, { voice: v }); }).catch(function (e) { C.toast(e.message); }); };
          await TzVoice.start({ max: 60, tr: T, onAuto: function () { fin(true); } });
          TzVoice.bar(bar, T, fin);
        } catch (e) { C.toast(e.message); }
      };
      $("#chatList").addEventListener("click", function (e) {
        var r = e.target.closest("[data-reply]"), d = e.target.closest("[data-del]"), f = e.target.closest("[data-file]");
        var find = function (id) { return Store.list("chat", ev.id).find(function (m) { return m.id === id; }); };
        if (r) { var m = find(r.dataset.reply); if (m) { reply[ev.id] = { id: m.id, n: m.f === me() ? T("You") : m.fn, t: preview(m).slice(0, 120) }; replyBar(ev); inp.focus(); } }
        if (d) { var m2 = find(d.dataset.del); if (m2) C.confirmSheet(T("Delete this message?"), T("It is deleted for everyone in this chat."), T("Delete"), function () { Store.put("chat", { id: m2.id, eventId: ev.id, del: true, text: "", img: null, voice: null, file: null, loc: null, rp: null }); paintChat(ev); }, true); }
        if (f) { var m3 = find(f.dataset.file); if (m3 && m3.file) { fetch(m3.file.d).then(function (x) { return x.blob(); }).then(function (bl) { C.saveFile(bl, m3.file.n || "file"); }); } }
      });
      $$(".chat-h [data-call]").forEach(function (b) { b.onclick = function () { var video = b.dataset.call === "video"; if (other) startRoom(ev, { video: video, inv: [other] }); else if (g) startRoom(ev, { video: video, inv: (g.members || []).filter(function (u) { return u !== me(); }), title: g.name }); else startRoom(ev, { video: video }); }; });
      var ge = $("#grpEdit"); if (ge) ge.onclick = function () { groupSheet(ev, g); };
      $("#grpVideo").onclick = function () { startRoom(ev, { video: true }); };
      $("#grpVoice").onclick = function () { startRoom(ev, { video: false }); };
      $("#mtAdd").onclick = function () { meetingSheet(ev); };
      $$("[data-meet]").forEach(function (el) { el.onclick = function (e) { if (e.target.closest("[data-mjoin],a")) return; meetingSheet(ev, Store.list("meetings", ev.id).find(function (m) { return m.id === el.dataset.meet; })); }; });
      $$("[data-mjoin]").forEach(function (b) { b.onclick = function () { var m = Store.list("meetings", ev.id).find(function (x) { return x.id === b.dataset.mjoin; }); if (m) joinMeeting(ev, m); }; });
    } };
  };
  /* Join buttons in chat messages and room cards, and tapping a photo to see it big */
  document.addEventListener("click", function (e) {
    var j = e.target.closest("[data-joinroom]");
    if (j) { e.preventDefault(); var ev = curRoute().name === "event" ? Store.event(curRoute().args[0]) : null; var r = live[j.dataset.joinroom]; joinRoom(r ? r.eventId : ev && ev.id, j.dataset.joinroom); return; }
    var im = e.target.closest("[data-zoomimg]");
    if (im) { C.sheet('<img src="' + E(im.src) + '" alt="" style="width:100%;border-radius:12px"><div class="actions"><button type="button" class="btn" data-close>' + E(T("Close")) + "</button></div>"); }
  });

  /* new messages: update the open chat at once, and tell the person when they are somewhere else */
  Store.on("chat", function (m) {
    if (!m || m.f === me() || Date.now() - (m.at || 0) > 120000 || !mineChannel(m.c || "all", Store.event(m.eventId))) return;
    var r = curRoute(), here = r && r.name === "event" && r.args[0] === m.eventId && r.args[1] === "room" && (chan[m.eventId] || "all") === (m.c || "all") && !document.hidden;
    if (here) return;
    var ev = Store.event(m.eventId), txt = (m.fn || "") + ": " + (m.text || (m.voice ? "🎤 " + T("Voice note") : m.img ? "📷 " + T("Photo") : ""));
    beep(false); notifyOs(ev ? ev.name : "Celebrate", txt);
    var tt = $(".toast"); if (tt) tt.remove(); tt = document.createElement("div"); tt.className = "toast room-toast"; tt.innerHTML = "💬 <span></span>"; tt.querySelector("span").textContent = txt.slice(0, 120);
    tt.onclick = function () { tt.remove(); chan[m.eventId] = m.c || "all"; C.go("#/event/" + m.eventId + "/room"); }; document.body.appendChild(tt); setTimeout(function () { tt.remove(); }, 6000);
  });
  Store.onChange(function () {
    watchRooms();
    var r = curRoute(); if (r && r.name === "event" && r.args[1] === "room") { var ev = Store.event(r.args[0]); if (ev) paintChat(ev); }
    paintPill();
  });
  setInterval(function () { if (Object.keys(live).length) { paintPill(); paintRoomCards(); } }, 15000);

  C.room = { start: startRoom, join: joinRoom, leave: leaveRoom, get current() { return M; }, live: live };
})();
