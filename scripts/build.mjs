// Builds the ready-to-use app into www/ (used by the website, the Android app and the Windows app).
// Also writes www/celebrate-single.html: the whole app in one file (fonts and scripts inside), handy for sharing a preview.
// Run: npm run build
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src"), out = join(root, "www");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(src, out, { recursive: true });
// Firebase (the online database and sign-in), copied from the installed package so the app works without a CDN
for (const f of ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"]) cpSync(join(root, "node_modules/firebase", f), join(out, "vendor", f));

// a new cache name for each build, so the website updates on its own
const build = process.env.GITHUB_RUN_NUMBER || Date.now().toString(36);
const sw = join(out, "sw.js");
writeFileSync(sw, readFileSync(sw, "utf8").replace("__BUILD__", build));
if (!existsSync(join(out, "icon-192.png"))) console.warn("icons missing: run npm run icons");

// single-file version
let html = readFileSync(join(src, "index.html"), "utf8");
let css = readFileSync(join(src, "app.css"), "utf8").replace(/url\((fonts\/[^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${readFileSync(join(src, f)).toString("base64")})`);
const logo = `data:image/svg+xml;base64,${readFileSync(join(src, "logo.svg")).toString("base64")}`;
html = html.replace('<link rel="stylesheet" href="app.css">', () => `<style>${css}</style>`);
// the one-file preview runs in local mode (everything on the device), so Firebase is left out
html = html.replace(/<script src="(vendor\/firebase-[^"]+|firebase-config\.js)"><\/script>\n?/g, "");
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => `<script>${readFileSync(join(src, f), "utf8").replace(/<\/script/gi, "<\\/script")}</script>`);
html = html.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n?/g, "");
html = html.replace('href="logo.svg"', `href="${logo}"`);
html = html.replace(/<script>\s*if \("serviceWorker"[\s\S]*?<\/script>\n?/, "");
// logo.svg is used by <img> inside the app: point those at the inlined copy
const fix = `<script>(function(){var L=${JSON.stringify(logo)};new MutationObserver(function(){document.querySelectorAll('img[src="logo.svg"]').forEach(function(i){i.src=L;});}).observe(document.getElementById("app"),{childList:true,subtree:true});document.querySelectorAll('img[src="logo.svg"]').forEach(function(i){i.src=L;});})();</script>`;
const end = html.lastIndexOf("</body>");
html = html.slice(0, end) + fix + html.slice(end);
html = html.replace("</title>", '</title>\n<meta name="claude:search" content="Celebrate is an event planning app for engagements, weddings, birthdays and other celebrations. Create events, design invitations with photos and QR codes, manage guests and RSVPs, track the budget and follow a live countdown. Champagne gold, ivory and beige design, like a wedding planner app.">');
writeFileSync(join(out, "celebrate-single.html"), html);
console.log("Built www/ (build " + build + ")");
