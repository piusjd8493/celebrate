/* From Tanza (piusjd8493/tanza src/tz-emoji.js), reused in Celebrate unchanged. */
/* Tanza emoji picker, the same on phone and PC: a button with data-tzemoji="<css selector of the text box>" opens it.
   Tabs like WhatsApp (recent, smileys, people, animals, food, activities, travel, objects, symbols, flags).
   The chosen emoji goes in at the cursor; the text box gets an "input" event so Send shows. */
(function () {
  if (window.TzEmoji) return;
  var CATS = [
    ["🕘", "Recent", ""],
    ["😀", "Smileys", "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🥵 🥶 🥴 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 💩 🤡 👻 👽 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾 🙈 🙉 🙊"],
    ["👋", "People", "👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💅 💪 🦾 👀 👁️ 👅 👄 💋 👶 🧒 👦 👧 🧑 👨 👩 🧔 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🙇 🤦 🤷 👮 👷 💂 🕵️ 👩‍⚕️ 👨‍🌾 👩‍🍳 👨‍🔧 👩‍💼 👨‍💻 👩‍🏫 🤴 👸 👰 🤵 🤰 🤱 🎅 🤶 🦸 🧙 💃 🕺 👫 👭 👬 💏 💑 👪"],
    ["🐶", "Animals", "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🦟 🐢 🐍 🦎 🐙 🦑 🦐 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🐘 🦛 🦏 🐪 🐫 🦒 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🐐 🦌 🐕 🐈 🐓 🦃 🦚 🦜 🕊️ 🐇 🌵 🎄 🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🍁 🍂 🍃 🌺 🌻 🌹 🌷 🌼 🌸 💐 🌞 🌝 🌚 🌙 ⭐ 🌟 ✨ ⚡ 🔥 🌈 ☀️ ⛅ ☁️ 🌧️ ⛈️ ❄️ 💧 🌊"],
    ["🍔", "Food", "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🌽 🥕 🧄 🧅 🥔 🍠 🥐 🍞 🥖 🧀 🥚 🍳 🥞 🥓 🥩 🍗 🍖 🌭 🍔 🍟 🍕 🥪 🌮 🌯 🥗 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🍤 🍚 🍙 🍘 🍢 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🥜 🍯 🥛 ☕ 🍵 🧃 🥤 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🧊 🥄 🍴 🍽️"],
    ["⚽", "Activities", "⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🏒 🏏 🥅 ⛳ 🏹 🎣 🥊 🥋 🎽 🛹 ⛸️ 🎿 🏂 🏋️ 🤼 🤸 ⛹️ 🤺 🏌️ 🏇 🧘 🏄 🏊 🚴 🏆 🥇 🥈 🥉 🏅 🎖️ 🎗️ 🎫 🎟️ 🎪 🎭 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩 🎉 🎊 🎈 🎁 🎀"],
    ["🚗", "Travel", "🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🚚 🚛 🚜 🛵 🏍️ 🚲 🛴 🚨 🚔 🚍 🚘 🚖 ✈️ 🛫 🛬 🚀 🛸 🚁 ⛵ 🚤 🛳️ ⛴️ 🚢 ⚓ ⛽ 🚧 🚦 🚥 🗺️ 🗿 🗽 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🏕️ 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🕍 🕋 ⛩️ 🌅 🌄 🌠 🎇 🎆 🌇 🌆 🏙️ 🌃 🌌 🌉 🌁"],
    ["💡", "Objects", "⌚ 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 💽 💾 💿 📷 📸 📹 🎥 📞 ☎️ 📟 📠 📺 📻 🎙️ ⏰ ⏳ 📡 🔋 🔌 💡 🔦 🕯️ 🧯 🛢️ 💸 💵 💴 💶 💷 💰 💳 💎 ⚖️ 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🔩 ⚙️ 🧱 ⛓️ 🧲 🔫 💣 🔪 🗡️ ⚔️ 🛡️ 🚬 ⚰️ 🏺 🔮 📿 💈 ⚗️ 🔭 🔬 💊 💉 🩸 🧬 🌡️ 🧹 🧺 🧻 🚽 🚰 🚿 🛁 🧼 🧽 🛎️ 🔑 🗝️ 🚪 🛋️ 🛏️ 🧸 🖼️ 🛍️ 🛒 🎁 ✉️ 📩 📨 📧 💌 📦 🏷️ 📪 📬 📄 📃 📑 🧾 📊 📈 📉 🗒️ 📆 📅 🗑️ 📇 🗃️ 📋 📁 📂 🗂️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🔗 📎 🖇️ 📐 📏 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓"],
    ["❤️", "Symbols", "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☯️ 🔯 🛐 ⛎ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆔 ⚛️ 🉑 ☢️ ☣️ 📴 📳 🈶 🈚 🆚 💮 🉐 ㊙️ ㊗️ 🅰️ 🅱️ 🆎 🆑 🅾️ 🆘 ❌ ⭕ 🛑 ⛔ 📛 🚫 💯 💢 ♨️ 🚷 🚯 🚳 🚱 🔞 📵 🚭 ❗ ❕ ❓ ❔ ‼️ ⁉️ 🔅 🔆 〽️ ⚠️ 🚸 🔱 ⚜️ 🔰 ♻️ ✅ 🈯 💹 ❇️ ✳️ ❎ 🌐 💠 Ⓜ️ 🌀 💤 🏧 🚾 ♿ 🅿️ 🚹 🚺 🚼 🚻 🚮 🎦 📶 🈁 🔣 ℹ️ 🔤 🔡 🔠 🆖 🆗 🆙 🆒 🆕 🆓 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔢 #️⃣ *️⃣ ▶️ ⏸️ ⏯️ ⏹️ ⏺️ ⏭️ ⏮️ ⏩ ⏪ 🔀 🔁 🔂 ◀️ 🔼 🔽 ➡️ ⬅️ ⬆️ ⬇️ ↗️ ↘️ ↙️ ↖️ ↕️ ↔️ 🔄 ➕ ➖ ➗ ✖️ 💲 💱 ™️ ©️ ®️ ✔️ ☑️ 🔘 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 🔺 🔻 🔸 🔹 🔶 🔷"],
    ["🏳️", "Flags", "🇹🇿 🇰🇪 🇺🇬 🇷🇼 🇧🇮 🇨🇩 🇿🇲 🇲🇼 🇲🇿 🇪🇹 🇸🇸 🇸🇴 🇳🇬 🇬🇭 🇿🇦 🇪🇬 🇲🇦 🇸🇳 🇨🇮 🇨🇲 🇦🇴 🇿🇼 🇧🇼 🇳🇦 🇲🇬 🇺🇸 🇬🇧 🇨🇦 🇫🇷 🇩🇪 🇪🇸 🇵🇹 🇮🇹 🇳🇱 🇧🇪 🇨🇭 🇸🇪 🇳🇴 🇩🇰 🇫🇮 🇵🇱 🇷🇺 🇹🇷 🇸🇦 🇦🇪 🇶🇦 🇴🇲 🇮🇳 🇵🇰 🇧🇩 🇨🇳 🇯🇵 🇰🇷 🇮🇩 🇲🇾 🇸🇬 🇹🇭 🇻🇳 🇵🇭 🇦🇺 🇳🇿 🇧🇷 🇦🇷 🇲🇽 🇨🇴 🇯🇲 🏳️ 🏴 🏁 🚩 🏳️‍🌈 🇺🇳"]
  ];
  var KEY = "tz-emoji-recent", panel = null, target = null, cur = 1;
  function recent() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function addRecent(e) { var r = recent().filter(function (x) { return x !== e; }); r.unshift(e); try { localStorage.setItem(KEY, JSON.stringify(r.slice(0, 32))); } catch (er) {} }
  function tr(s) { try { return typeof window.T === "function" ? window.T(s) : s; } catch (e) { return s; } }
  function css() {
    if (document.getElementById("tz-emoji-css")) return;
    var st = document.createElement("style"); st.id = "tz-emoji-css";
    st.textContent = ".tze{position:fixed;z-index:2147480000;width:min(380px,calc(100vw - 16px));height:min(340px,55vh);background:#fff;color:#14203a;border:1px solid #DCE2EE;border-radius:18px;box-shadow:0 14px 40px rgba(10,20,50,.25);display:flex;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
      ".tze-tabs{display:flex;gap:2px;padding:6px;border-bottom:1px solid #EEF1F6;overflow-x:auto;scrollbar-width:none;flex:none}.tze-tabs::-webkit-scrollbar{display:none}" +
      ".tze-tab{flex:none;width:38px;height:36px;border:0;border-radius:10px;background:none;font-size:20px;cursor:pointer;padding:0;opacity:.6}.tze-tab.on{background:#EEF2FB;opacity:1}" +
      ".tze-h{font-size:12px;font-weight:700;color:#5D6964;padding:8px 10px 2px;flex:none}" +
      ".tze-g{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));padding:4px 6px 10px;align-content:start}" +
      ".tze-e{border:0;background:none;font-size:26px;line-height:1;height:44px;border-radius:10px;cursor:pointer;padding:0;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}.tze-e:hover{background:#F2F5FB}" +
      ".tze-empty{grid-column:1/-1;color:#5D6964;font-size:13px;padding:16px;text-align:center}" +
      "html.adm-dark .tze,html[data-theme=dark] .tze,html.dark .tze{background:#1A2333;color:#E8EDF7;border-color:#2A3650}html.adm-dark .tze-tab.on,html[data-theme=dark] .tze-tab.on,html.dark .tze-tab.on{background:#22304A}";
    document.head.appendChild(st);
  }
  function paint() {
    var c = CATS[cur], list = cur === 0 ? recent() : c[2].split(" ").filter(Boolean);
    panel.querySelectorAll(".tze-tab").forEach(function (b, i) { b.classList.toggle("on", i === cur); });
    panel.querySelector(".tze-h").textContent = tr(c[1]);
    var g = panel.querySelector(".tze-g");
    g.innerHTML = list.length ? list.map(function (e) { return '<button type="button" class="tze-e" data-e="' + e + '">' + e + '</button>'; }).join("") : '<div class="tze-empty">' + tr("Emojis you use show here.") + '</div>';
    g.scrollTop = 0;
  }
  function place(btn) {
    var r = btn.getBoundingClientRect(), w = panel.offsetWidth, h = panel.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(r.left - 8, vw - w - 8)), top = r.top - h - 10;
    if (top < 8) top = Math.min(vh - h - 8, r.bottom + 10);
    panel.style.left = left + "px"; panel.style.top = Math.max(8, top) + "px";
  }
  function close() { if (panel) { panel.remove(); panel = null; target = null; } }
  function open(btn, input) {
    css(); close(); target = input;
    panel = document.createElement("div"); panel.className = "tze"; panel.setAttribute("role", "dialog");
    panel.innerHTML = '<div class="tze-tabs">' + CATS.map(function (c, i) { return '<button type="button" class="tze-tab" data-t="' + i + '" title="' + tr(c[1]) + '">' + c[0] + '</button>'; }).join("") + '</div><div class="tze-h"></div><div class="tze-g"></div>';
    document.body.appendChild(panel);
    cur = recent().length ? 0 : 1; paint(); place(btn);
    panel.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
    panel.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-t]"); if (t) { cur = +t.getAttribute("data-t"); paint(); return; }
      var e = ev.target.closest("[data-e]"); if (!e || !target) return;
      if (!target.isConnected && panel._sel) { var t2 = document.querySelector(panel._sel); if (t2) target = t2; } /* the screen was drawn again: use the new text box */
      var s = e.getAttribute("data-e"), el = target, a = el.selectionStart != null ? el.selectionStart : el.value.length, b = el.selectionEnd != null ? el.selectionEnd : el.value.length;
      el.value = el.value.slice(0, a) + s + el.value.slice(b); el.selectionStart = el.selectionEnd = a + s.length;
      el.dispatchEvent(new Event("input", { bubbles: true })); addRecent(s);
      if (window.matchMedia && matchMedia("(pointer:fine)").matches) el.focus();
    });
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-tzemoji]");
    if (b) { ev.preventDefault(); if (panel && target && panel._btn === b) { close(); return; } var inp = document.querySelector(b.getAttribute("data-tzemoji")); if (inp) { open(b, inp); panel._btn = b; panel._sel = b.getAttribute("data-tzemoji"); } return; }
    if (panel && !ev.target.closest(".tze")) close();
  }, true);
  window.addEventListener("resize", close);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(); });
  window.TzEmoji = { open: open, close: close };
})();
