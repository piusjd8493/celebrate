/* Celebrate – invitation designer: templates drawn on a canvas, QR code, PNG/PDF export. */
(function () {
  "use strict";
  var W = 1080, H = 1500; // 5 x 7 inch portrait

  var FONTS = [
    { id: "vibes", name: "Great Vibes", css: "'Great Vibes', cursive", w: 400 },
    { id: "dancing", name: "Dancing Script", css: "'Dancing Script', cursive", w: 600 },
    { id: "playfair", name: "Playfair Display", css: "'Playfair Display', serif", w: 700 },
    { id: "cinzel", name: "Cinzel", css: "'Cinzel', serif", w: 700 },
    { id: "cormorant", name: "Cormorant", css: "'Cormorant Garamond', serif", w: 700 },
    { id: "montserrat", name: "Montserrat", css: "'Montserrat', sans-serif", w: 600 }
  ];
  var COLORS = [
    ["Champagne gold", "#B08A4E"], ["Rose gold", "#B76E79"], ["Emerald", "#2F6B4F"], ["Navy", "#23345C"],
    ["Burgundy", "#7A2735"], ["Lavender", "#7D6B9E"], ["Terracotta", "#B5553A"], ["Classic black", "#2B2622"]
  ];
  var TEMPLATES = [
    { id: "golden", name: "Golden Elegance", premium: false, photo: "circle" },
    { id: "arch", name: "Champagne Arch", premium: false, photo: "arch" },
    { id: "photo", name: "Full Photo", premium: false, photo: "top" },
    { id: "confetti", name: "Confetti Party", premium: false, photo: "circle" },
    { id: "minimal", name: "Modern Minimal", premium: true, photo: "square" },
    { id: "floral", name: "Floral Blush", premium: true, photo: "circle" },
    { id: "royal", name: "Royal Night", premium: true, photo: "circle" },
    { id: "kitenge", name: "Kitenge Gold", premium: true, photo: "arch" }
  ];

  /* the words of an invitation, in every app language */
  var TITLES = {
    en: { kitchenparty: "Join us for the kitchen party of", sendoff: "Together with their families, invite you to the send-off of", dowry: "The families invite you to the traditional ceremony of", reunion: "You are warmly invited to the family reunion of", corporate: "You are cordially invited to", religious: "Join us in prayer and celebration for", fundraising: "Please join us and support", funeral: "With sorrow, we invite you to the memorial service of", engagement: "You are invited to the engagement of", wedding: "Together with their families, invite you to the wedding of",
      birthday: "Join us to celebrate the birthday of", graduation: "Please join us to celebrate the graduation of",
      babyshower: "Join us for a baby shower honouring", anniversary: "Join us to celebrate the anniversary of",
      bridalshower: "Join us for a bridal shower honouring", other: "You are warmly invited to celebrate with" },
    sw: { kitchenparty: "Karibu kwenye kitchen party ya", sendoff: "Pamoja na familia zao, wanakualika kwenye send-off ya", dowry: "Familia zinakualika kwenye sherehe ya kimila ya", reunion: "Unakaribishwa kwenye mkutano wa familia ya", corporate: "Unakaribishwa kwa heshima kwenye", religious: "Karibu tushiriki maombi na sherehe ya", fundraising: "Karibu kwenye harambee ya kuchangia", funeral: "Kwa masikitiko, tunakualika kwenye ibada ya kumbukumbu ya", engagement: "Unakaribishwa kwenye sherehe ya uchumba wa", wedding: "Pamoja na familia zao, wanakualika kwenye harusi ya",
      birthday: "Karibu tusherehekee siku ya kuzaliwa ya", graduation: "Karibu tusherehekee mahafali ya",
      babyshower: "Karibu kwenye sherehe ya kumtarajia mtoto wa", anniversary: "Karibu tusherehekee kumbukumbu ya ndoa ya",
      bridalshower: "Karibu kwenye send-off ya", other: "Unakaribishwa kusherehekea pamoja na" },
    fr: { kitchenparty: "Venez à la kitchen party de", sendoff: "Avec leurs familles, vous invitent au send-off de", dowry: "Les familles vous invitent à la cérémonie traditionnelle de", reunion: "Vous êtes chaleureusement invités à la réunion de famille de", corporate: "Vous êtes cordialement invités à", religious: "Rejoignez-nous dans la prière et la fête pour", fundraising: "Rejoignez-nous pour soutenir", funeral: "Avec tristesse, nous vous invitons à la cérémonie en mémoire de", engagement: "Vous êtes invités aux fiançailles de", wedding: "Avec leurs familles, vous invitent au mariage de",
      birthday: "Venez fêter l'anniversaire de", graduation: "Venez célébrer la remise de diplôme de",
      babyshower: "Venez à la fête prénatale en l'honneur de", anniversary: "Venez célébrer l'anniversaire de mariage de",
      bridalshower: "Venez à l'enterrement de vie de jeune fille de", other: "Vous êtes chaleureusement invités à célébrer avec" },
    es: { kitchenparty: "Acompáñanos a la kitchen party de", sendoff: "Junto con sus familias, te invitan a la despedida de", dowry: "Las familias te invitan a la ceremonia tradicional de", reunion: "Estás cordialmente invitado a la reunión familiar de", corporate: "Está cordialmente invitado a", religious: "Acompáñanos en oración y celebración por", fundraising: "Acompáñanos a apoyar", funeral: "Con tristeza, te invitamos al servicio en memoria de", engagement: "Estás invitado al compromiso de", wedding: "Junto con sus familias, te invitan a la boda de",
      birthday: "Acompáñanos a celebrar el cumpleaños de", graduation: "Acompáñanos a celebrar la graduación de",
      babyshower: "Acompáñanos al baby shower en honor a", anniversary: "Acompáñanos a celebrar el aniversario de",
      bridalshower: "Acompáñanos a la despedida de soltera de", other: "Estás cordialmente invitado a celebrar con" },
    pt: { kitchenparty: "Venha à kitchen party de", sendoff: "Juntamente com as suas famílias, convidam-no para a despedida de", dowry: "As famílias convidam-no para a cerimónia tradicional de", reunion: "Está calorosamente convidado para a reunião de família de", corporate: "Está cordialmente convidado para", religious: "Junte-se a nós em oração e celebração por", fundraising: "Junte-se a nós para apoiar", funeral: "Com tristeza, convidamo-lo para a cerimónia em memória de", engagement: "Está convidado para o noivado de", wedding: "Juntamente com as suas famílias, convidam-no para o casamento de",
      birthday: "Venha celebrar o aniversário de", graduation: "Venha celebrar a formatura de",
      babyshower: "Venha ao chá de bebé em honra de", anniversary: "Venha celebrar o aniversário de casamento de",
      bridalshower: "Venha à despedida de solteira de", other: "Está calorosamente convidado a celebrar com" },
    ar: { kitchenparty: "انضموا إلينا في حفل المطبخ لـ", sendoff: "مع عائلتيهما، يدعوانكم إلى حفل وداع", dowry: "تدعوكم العائلتان إلى الحفل التقليدي لـ", reunion: "أنتم مدعوون بحرارة إلى لقاء عائلة", corporate: "يسرّنا دعوتكم إلى", religious: "انضموا إلينا في الصلاة والاحتفال بـ", fundraising: "انضموا إلينا لدعم", funeral: "ببالغ الحزن، ندعوكم إلى حفل تأبين", engagement: "أنتم مدعوون إلى خطوبة", wedding: "مع عائلتيهما، يدعوانكم إلى حفل زفاف",
      birthday: "انضموا إلينا للاحتفال بعيد ميلاد", graduation: "انضموا إلينا للاحتفال بتخرج",
      babyshower: "انضموا إلينا في حفل استقبال مولود", anniversary: "انضموا إلينا للاحتفال بذكرى زواج",
      bridalshower: "انضموا إلينا في حفل توديع العزوبية لـ", other: "أنتم مدعوون بحرارة للاحتفال مع" }
  };
  var TITLES_SW = TITLES.sw;
  /* verses and messages: the same position means the same text in every language */
  var VERSES = {
    en: ["“Love is patient, love is kind.” – 1 Corinthians 13:4", "“Therefore what God has joined together, let no one separate.” – Mark 10:9", "“Two are better than one.” – Ecclesiastes 4:9", "“This is the day the Lord has made; let us rejoice and be glad in it.” – Psalm 118:24", "“For I know the plans I have for you,” declares the Lord. – Jeremiah 29:11"],
    sw: ["“Upendo huvumilia, hufadhili.” – 1 Wakorintho 13:4", "“Basi, aliowaunganisha Mungu, mwanadamu asiwatenganishe.” – Marko 10:9", "“Afadhali kuwa wawili kuliko mmoja.” – Mhubiri 4:9", "“Siku hii ndiyo aliyoifanya BWANA, tutashangilia na kuifurahia.” – Zaburi 118:24", "“Maana nayajua mawazo ninayowawazia, asema BWANA.” – Yeremia 29:11"],
    fr: ["« La charité est patiente, elle est pleine de bonté. » – 1 Corinthiens 13:4", "« Que l'homme ne sépare donc pas ce que Dieu a joint. » – Marc 10:9", "« Deux valent mieux qu'un. » – Ecclésiaste 4:9", "« C'est ici la journée que l'Éternel a faite : qu'elle soit pour nous un sujet d'allégresse et de joie ! » – Psaume 118:24", "« Car je connais les projets que j'ai formés sur vous, dit l'Éternel. » – Jérémie 29:11"],
    es: ["“El amor es sufrido, es benigno.” – 1 Corintios 13:4", "“Por tanto, lo que Dios juntó, no lo separe el hombre.” – Marcos 10:9", "“Mejores son dos que uno.” – Eclesiastés 4:9", "“Este es el día que hizo el Señor; nos gozaremos y alegraremos en él.” – Salmos 118:24", "“Porque yo sé los pensamientos que tengo acerca de vosotros, dice el Señor.” – Jeremías 29:11"],
    pt: ["“O amor é paciente, o amor é bondoso.” – 1 Coríntios 13:4", "“Portanto, o que Deus uniu, ninguém o separe.” – Marcos 10:9", "“Melhor é serem dois do que um.” – Eclesiastes 4:9", "“Este é o dia que o Senhor fez; regozijemo-nos e alegremo-nos nele.” – Salmos 118:24", "“Porque sou eu que conheço os planos que tenho para vocês, diz o Senhor.” – Jeremias 29:11"],
    ar: ["«المحبة تتأنى وترفق» – 1 كورنثوس 13:4", "«فالذي جمعه الله لا يفرقه إنسان» – مرقس 10:9", "«اثنان خير من واحد» – الجامعة 4:9", "«هذا هو اليوم الذي صنعه الرب، نبتهج ونفرح فيه» – مزمور 118:24", "«لأني عرفت الأفكار التي أنا مفتكر بها عنكم، يقول الرب» – إرميا 29:11"]
  };
  var MESSAGES = {
    en: ["Your presence will make our day complete.", "Come celebrate love, laughter and happily ever after.", "Let's eat, dance and celebrate together!"],
    sw: ["Uwepo wako ni zawadi kubwa kwetu.", "Njoo tusherehekee upendo, furaha na maisha mapya pamoja.", "Karibu tule, tucheze na tufurahi pamoja!"],
    fr: ["Votre présence rendra notre journée complète.", "Venez célébrer l'amour, les rires et le bonheur pour toujours.", "Mangeons, dansons et faisons la fête ensemble !"],
    es: ["Tu presencia hará nuestro día completo.", "Ven a celebrar el amor, la risa y la felicidad para siempre.", "¡Comamos, bailemos y celebremos juntos!"],
    pt: ["A sua presença tornará o nosso dia completo.", "Venha celebrar o amor, o riso e a felicidade para sempre.", "Vamos comer, dançar e celebrar juntos!"],
    ar: ["حضوركم يكتمل به يومنا.", "تعالوا نحتفل بالحب والضحك والسعادة الدائمة.", "لنأكل ونرقص ونحتفل معًا!"]
  };
  var LANGS = Object.keys(TITLES);
  function has(l) { return LANGS.indexOf(l) >= 0; }
  /* the invitation's language: the one chosen for it, otherwise the app language */
  function langOf(inv) { var l = inv && inv.langSet && inv.lang; return has(l) ? l : (window.I18N && has(I18N.lang) ? I18N.lang : "en"); }
  function findIn(table, text) { for (var i = 0; i < LANGS.length; i++) { var k = table[LANGS[i]].indexOf(text); if (k >= 0) return k; } return -1; }
  function isStdTitle(text) { return !text || LANGS.some(function (l) { return Object.keys(TITLES[l]).some(function (k) { return TITLES[l][k] === text; }); }); }
  function titleFor(type, l) { var T = TITLES[has(l) ? l : "en"]; return T[type] || T.other; }
  /* the standard words follow the language; words the person typed stay as they are */
  function resolve(ev, inv) {
    var o = Object.assign({}, inv), l = langOf(inv), i;
    o.lang = l;
    if (isStdTitle(o.title)) o.title = titleFor(ev.type, l);
    if ((i = findIn(MESSAGES, o.message)) >= 0) o.message = MESSAGES[l][i];
    if ((i = findIn(VERSES, o.verse)) >= 0) o.verse = VERSES[l][i];
    return o;
  }
  function word(l, s, v) { return window.I18N ? I18N.tl(l, s, v) : s.replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); }

  function fontOf(id) { return FONTS.find(function (f) { return f.id === id; }) || FONTS[0]; }
  function tplOf(id) { return TEMPLATES.find(function (t) { return t.id === id; }) || TEMPLATES[0]; }

  function defaults(ev) {
    return { template: "golden", title: "", names: ev.host || ev.name || "",
      message: MESSAGES.en[0], verse: "", font: "vibes", color: COLORS[0][1], photo: "", showQR: true, rsvpBy: "" };
  }

  /* ---------- helpers ---------- */
  var imgCache = {};
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache[src]) return imgCache[src];
    imgCache[src] = new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
    return imgCache[src];
  }
  function hexToRgb(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mix(h, t, a) { var c = hexToRgb(h), d = hexToRgb(t); return "rgb(" + c.map(function (v, i) { return Math.round(v + (d[i] - v) * a); }).join(",") + ")"; }
  function wrap(ctx, text, maxW) {
    var words = String(text || "").split(/\s+/).filter(Boolean), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function coverDraw(ctx, img, x, y, w, h) {
    var r = Math.max(w / img.width, h / img.height), iw = img.width * r, ih = img.height * r;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }
  function star(ctx, x, y, r, color) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * .28 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function fmtDate(d, lang) {
    if (!d) return "";
    var dt = new Date(d + "T12:00"); lang = has(lang) ? lang : "en";
    if (lang === "sw" || lang === "en") {
      var days = lang === "sw" ? ["Jumapili", "Jumatatu", "Jumanne", "Jumatano", "Alhamisi", "Ijumaa", "Jumamosi"] : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      var months = lang === "sw" ? ["Januari", "Februari", "Machi", "Aprili", "Mei", "Juni", "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba"] : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      return days[dt.getDay()] + " · " + dt.getDate() + " " + months[dt.getMonth()] + " " + dt.getFullYear();
    }
    var loc = lang === "ar" ? "ar-u-nu-latn" : lang;
    var wd = dt.toLocaleDateString(loc, { weekday: "long" }), rest = dt.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" });
    return wd.charAt(0).toUpperCase() + wd.slice(1) + " · " + rest;
  }
  function fmtTime(t, lang) {
    if (!t) return "";
    var p = t.split(":"), h = +p[0], m = p[1];
    if (lang === "sw") { // Swahili time: counted from 6 in the morning/evening
      var sh = (h + 18) % 12 || 12, part = h < 12 ? (h < 6 ? "usiku" : "asubuhi") : (h < 16 ? "mchana" : (h < 19 ? "jioni" : "usiku"));
      return "Saa " + sh + ":" + m + " " + part;
    }
    if (lang === "ar") return (h % 12 || 12) + ":" + m + (h < 12 ? " ص" : " م");
    if (has(lang) && lang !== "en") return String(h).padStart(2, "0") + ":" + m;
    return (h % 12 || 12) + ":" + m + (h < 12 ? " AM" : " PM");
  }

  function drawQR(ctx, text, x, y, size, dark, light) {
    if (!window.qrcode) return;
    if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    var q = qrcode(0, "L"); q.addData(text); q.make();
    var n = q.getModuleCount(), pad = size * .06, cell = (size - pad * 2) / n;
    ctx.save(); ctx.fillStyle = light; roundRect(ctx, x, y, size, size, size * .08); ctx.fill();
    ctx.fillStyle = dark;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* ---------- backgrounds per template ---------- */
  function background(ctx, t, c) {
    var g;
    switch (t.id) {
      case "royal":
        g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1D2847"); g.addColorStop(1, "#111A33");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = c.accent; ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80);
        ctx.lineWidth = 1.5; ctx.strokeRect(58, 58, W - 116, H - 116);
        [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]].forEach(function (p) { star(ctx, p[0], p[1], 26, c.accent); });
        break;
      case "minimal":
        ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = c.accent; ctx.fillRect(W / 2 - 40, 70, 80, 4); ctx.fillRect(W / 2 - 40, H - 74, 80, 4);
        break;
      case "photo":
        ctx.fillStyle = "#FFFDF7"; ctx.fillRect(0, 0, W, H);
        break;
      case "arch":
        ctx.fillStyle = "#F4ECDF"; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = c.accent; ctx.lineWidth = 2; roundRect(ctx, 36, 36, W - 72, H - 72, 30); ctx.stroke();
        break;
      case "kitenge":
        ctx.fillStyle = "#FBF5EA"; ctx.fillRect(0, 0, W, H);
        [0, H - 110].forEach(function (y0) {
          var cols = ["#B5553A", c.accent, "#2B2622", "#D9A441"];
          for (var i = 0; i < 24; i++) {
            ctx.fillStyle = cols[i % 4]; ctx.beginPath();
            var x0 = i * 45, up = y0 === 0;
            ctx.moveTo(x0, up ? 0 : H); ctx.lineTo(x0 + 45, up ? 0 : H); ctx.lineTo(x0 + 22.5, up ? 70 : H - 70); ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = c.accent; ctx.fillRect(0, y0 === 0 ? 84 : H - 92, W, 8);
          for (var j = 0; j < 36; j++) { ctx.fillStyle = j % 2 ? "#2B2622" : "#B5553A"; ctx.fillRect(j * 30 + 6, y0 === 0 ? 98 : H - 106, 18, 8); }
        });
        break;
      case "floral":
        ctx.fillStyle = "#FFFBF6"; ctx.fillRect(0, 0, W, H);
        flowers(ctx, 0, 0, 1, c); flowers(ctx, W, H, -1, c);
        break;
      case "confetti":
        g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#FFF8EC"); g.addColorStop(1, "#FBEEDC");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        var cols2 = [c.accent, "#E8A0A8", "#8FC1C9", "#F2C46D", "#B8A1D9"], seed = 7;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        for (var k = 0; k < 120; k++) {
          var x = rnd() * W, y = rnd() * H; if (x > 140 && x < W - 140 && y > 200 && y < H - 200) continue;
          ctx.save(); ctx.translate(x, y); ctx.rotate(rnd() * 6.28); ctx.fillStyle = cols2[k % 5];
          if (k % 3) ctx.fillRect(-9, -4, 18, 8); else { ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); }
          ctx.restore();
        }
        balloon(ctx, 120, 200, "#E8A0A8"); balloon(ctx, 190, 150, c.accent); balloon(ctx, W - 130, 210, "#8FC1C9"); balloon(ctx, W - 200, 160, "#F2C46D");
        break;
      default: // golden
        ctx.fillStyle = "#FFFDF7"; ctx.fillRect(0, 0, W, H);
        g = ctx.createRadialGradient(W / 2, H * .35, 50, W / 2, H * .4, H * .8); g.addColorStop(0, "rgba(244,236,223,0)"); g.addColorStop(1, "rgba(234,217,180,.55)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = c.accent; ctx.lineWidth = 4; ctx.strokeRect(44, 44, W - 88, H - 88);
        ctx.lineWidth = 1.5; ctx.strokeRect(62, 62, W - 124, H - 124);
        [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]].forEach(function (p) { star(ctx, p[0], p[1], 22, c.accent); });
    }
  }
  function flowers(ctx, ox, oy, s, c) {
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    var leaf = mix(c.accent, "#7A9A6A", .55), blush = "#E9B8B5", blush2 = "#F3D2CC";
    for (var i = 0; i < 7; i++) {
      ctx.save(); ctx.rotate(-0.1 + i * 0.27); ctx.fillStyle = i % 2 ? leaf : mix(leaf, "#FFFFFF", .3);
      ctx.beginPath(); ctx.ellipse(170 + i * 8, 0, 95, 24, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    [[120, 110, 70, blush], [230, 60, 48, blush2], [70, 230, 52, blush2], [180, 190, 36, c.accent]].forEach(function (f) {
      for (var p = 0; p < 6; p++) {
        ctx.save(); ctx.translate(f[0], f[1]); ctx.rotate(p * Math.PI / 3); ctx.fillStyle = f[3];
        ctx.globalAlpha = .9; ctx.beginPath(); ctx.ellipse(f[2] * .55, 0, f[2] * .55, f[2] * .33, 0, 0, 7); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = "#F7E3B5"; ctx.beginPath(); ctx.arc(f[0], f[1], f[2] * .2, 0, 7); ctx.fill();
    });
    ctx.restore();
  }
  function balloon(ctx, x, y, col) {
    ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 42, 52, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(x - 14, y - 18, 9, 14, -.4, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(90,70,40,.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 52); ctx.quadraticCurveTo(x + 14, y + 100, x - 4, y + 150); ctx.stroke();
    ctx.restore();
  }

  /* ---------- photo frames ---------- */
  function photoFrame(ctx, t, img, c) {
    var kind = t.photo, box;
    if (kind === "top") { box = { x: 0, y: 0, w: W, h: H * .43 }; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, box.h); ctx.clip(); coverDraw(ctx, img, 0, 0, W, box.h); ctx.restore();
      var g = ctx.createLinearGradient(0, box.h - 260, 0, box.h + 2); g.addColorStop(0, "rgba(255,253,247,0)"); g.addColorStop(1, "rgba(255,253,247,1)"); ctx.fillStyle = g; ctx.fillRect(0, box.h - 260, W, 262);
      return box.h - 40; }
    if (kind === "arch") {
      var aw = 400, ah = 480, ax = (W - aw) / 2, ay = t.id === "kitenge" ? 150 : 110;
      ctx.save(); ctx.beginPath(); ctx.moveTo(ax, ay + ah); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, ay + ah); ctx.closePath();
      ctx.save(); ctx.clip(); coverDraw(ctx, img, ax, ay, aw, ah); ctx.restore(); ctx.strokeStyle = c.accent; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
      return ay + ah + 30; }
    if (kind === "square") {
      var sw = 560, sh = 420, sx = (W - sw) / 2, sy = 130;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip(); coverDraw(ctx, img, sx, sy, sw, sh); ctx.restore();
      return sy + sh + 40; }
    var r = 190, cx = W / 2, cy = (t.id === "confetti" ? 140 : 120) + r;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.save(); ctx.clip(); coverDraw(ctx, img, cx - r, cy - r, r * 2, r * 2); ctx.restore();
    ctx.strokeStyle = c.accent; ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, 7); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    return cy + r + 40;
  }

  /* ---------- text block ---------- */
  function textBlock(ctx, inv, ev, c, top, bottom, qrSpace) {
    var lang = inv.lang || "en", f = fontOf(inv.font), maxW = W - 220;
    var blocks = [];
    function add(text, font, size, color, opts) { if (text) blocks.push(Object.assign({ text: text, font: font, size: size, color: color, gap: 18 }, opts || {})); }
    add((inv.title || "").toUpperCase(), "'Montserrat', sans-serif", 30, c.soft, { weight: 600, spacing: 4, gap: 26 });
    add(inv.names, f.css, f.id === "vibes" ? 150 : (f.id === "dancing" ? 120 : 96), c.accent, { weight: f.w, gap: 26, single: true });
    add(inv.message, "'Cormorant Garamond', serif", 44, c.text, { italic: true, weight: 500, gap: 30 });
    blocks.push({ divider: true, gap: 30 });
    add(fmtDate(ev.date, lang).toUpperCase(), "'Montserrat', sans-serif", 34, c.text, { weight: 600, spacing: 3, gap: 10 });
    add(fmtTime(ev.time, lang), "'Cormorant Garamond', serif", 44, c.text, { weight: 700, gap: 14 });
    add(ev.location, "'Cormorant Garamond', serif", 40, c.text, { weight: 500, gap: 28 });
    add(inv.verse, "'Cormorant Garamond', serif", 34, c.soft, { italic: true, weight: 500, gap: 18 });
    if (inv.rsvpBy) add(word(lang, "Kindly reply by {d}", { d: inv.rsvpBy }), "'Montserrat', sans-serif", 26, c.soft, { weight: 600, gap: 10 });

    var avail = bottom - top - qrSpace, scale = 1.3, layout;
    for (var tries = 0; tries < 12; tries++) {
      layout = []; var hTot = 0;
      blocks.forEach(function (b) {
        if (b.divider) { layout.push({ b: b, h: 20 }); hTot += 20 + b.gap * scale; return; }
        var size = b.size * scale;
        ctx.font = (b.italic ? "italic " : "") + (b.weight || 400) + " " + size + "px " + b.font;
        var lines;
        if (b.single) { var ww = ctx.measureText(b.text).width; if (ww > maxW) size = size * maxW / ww; lines = [b.text]; }
        else { if (b.spacing) ctx.letterSpacing = (b.spacing * scale) + "px"; lines = wrap(ctx, b.text, maxW); ctx.letterSpacing = "0px"; }
        var lh = size * (b.single ? 1.15 : 1.3), h = lines.length * lh;
        layout.push({ b: b, lines: lines, size: size, lh: lh, h: h }); hTot += h + b.gap * scale;
      });
      if (hTot <= avail) break; scale *= .93;
    }
    var y = top + Math.max(0, (avail - hTot) / 2);
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    layout.forEach(function (l) {
      var b = l.b;
      if (b.divider) {
        ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 160, y + 10); ctx.lineTo(W / 2 - 24, y + 10); ctx.moveTo(W / 2 + 24, y + 10); ctx.lineTo(W / 2 + 160, y + 10); ctx.stroke();
        star(ctx, W / 2, y + 10, 14, c.accent); y += l.h + b.gap * scale; return;
      }
      ctx.font = (b.italic ? "italic " : "") + (b.weight || 400) + " " + l.size + "px " + b.font;
      ctx.fillStyle = b.color; if (b.spacing) ctx.letterSpacing = (b.spacing * scale) + "px";
      l.lines.forEach(function (ln, i) { ctx.fillText(ln, W / 2, y + i * l.lh + (b.single ? l.size * .05 : 0)); });
      ctx.letterSpacing = "0px"; y += l.h + b.gap * scale;
    });
  }

  /* ---------- main render ---------- */
  async function render(canvas, ev, inv, opts) {
    opts = opts || {}; inv = resolve(ev, inv);
    var t = tplOf(inv.template), dark = t.id === "royal";
    var c = { accent: dark && inv.color === COLORS[0][1] ? "#D9B878" : inv.color, text: dark ? "#F4ECDF" : "#3A3128", soft: dark ? "#C9BFA8" : mix(inv.color, "#6E6253", .55) };
    var scale = opts.scale || 1;
    canvas.width = W * scale; canvas.height = H * scale;
    var ctx = canvas.getContext("2d"); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    try { await Promise.all(FONTS.map(function (f) { return document.fonts.load(f.w + " 40px " + f.css); }).concat([document.fonts.load("italic 500 40px 'Cormorant Garamond'"), document.fonts.load("600 30px Montserrat")])); } catch (e) {}
    background(ctx, t, c);
    var top = t.id === "kitenge" ? 160 : t.id === "confetti" ? 300 : 130, bottom = H - (t.id === "kitenge" ? 140 : 110);
    var img = await loadImg(inv.photo);
    if (img) top = photoFrame(ctx, t, img, c);
    var qr = inv.showQR && opts.rsvpUrl;
    textBlock(ctx, inv, ev, c, top, bottom, qr ? 240 : 0);
    if (qr) {
      var qs = 190; drawQR(ctx, opts.rsvpUrl, W / 2 - qs / 2, bottom - qs - 34, qs, dark ? "#111A33" : "#2B2622", "#FFFFFF");
      ctx.font = "600 22px Montserrat"; ctx.fillStyle = c.soft; ctx.textAlign = "center"; ctx.letterSpacing = "3px";
      ctx.fillText(word(inv.lang, "SCAN TO RSVP"), W / 2, bottom - 26); ctx.letterSpacing = "0px";
    }
    if (opts.watermark) {
      ctx.font = "600 20px Montserrat"; ctx.fillStyle = dark ? "rgba(255,255,255,.55)" : "rgba(58,49,40,.45)"; ctx.textAlign = "center";
      ctx.fillText(word(inv.lang, "Made with Celebrate – Events & Memories"), W / 2, H - (t.id === "kitenge" ? 128 : 30));
    }
    return canvas;
  }

  /* ---------- small thumbnails for the template picker ---------- */
  async function thumb(canvas, ev, inv, tplId) {
    var big = document.createElement("canvas");
    await render(big, ev, Object.assign({}, inv, { template: tplId, showQR: false }), { scale: .3 });
    canvas.width = big.width; canvas.height = big.height; canvas.getContext("2d").drawImage(big, 0, 0);
  }

  /* ---------- PDF (one page, the invitation as a JPEG) ---------- */
  function pdfFromCanvas(canvas) {
    var jpg = atob(canvas.toDataURL("image/jpeg", .92).split(",")[1]);
    var pw = 360, ph = 504, parts = [], offs = [], len = 0;
    function push(s) { parts.push(s); len += s.length; }
    function obj(n, body) { offs[n] = len; push(n + " 0 obj\n" + body + "\nendobj\n"); }
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
    obj(4, "<< /Type /XObject /Subtype /Image /Width " + canvas.width + " /Height " + canvas.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n" + jpg + "\nendstream");
    var content = "q " + pw + " 0 0 " + ph + " 0 0 cm /Im0 Do Q";
    obj(5, "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
    var xref = len, x = "xref\n0 6\n0000000000 65535 f \n";
    for (var i = 1; i <= 5; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
    push(x + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
    var s = parts.join(""), bytes = new Uint8Array(s.length);
    for (var j = 0; j < s.length; j++) bytes[j] = s.charCodeAt(j) & 255;
    return new Blob([bytes], { type: "application/pdf" });
  }

  window.Invite = { W: W, H: H, FONTS: FONTS, COLORS: COLORS, TEMPLATES: TEMPLATES, TITLES: TITLES, TITLES_SW: TITLES_SW, VERSES: VERSES, MESSAGES: MESSAGES, LANGS: LANGS,
    langOf: langOf, resolve: resolve, titleFor: titleFor, word: word, defaults: defaults, render: render, thumb: thumb, pdfFromCanvas: pdfFromCanvas, drawQR: drawQR, fmtDate: fmtDate, fmtTime: fmtTime, tplOf: tplOf };
})();
