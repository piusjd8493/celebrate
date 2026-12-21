// Celebrate for Windows (and Mac/Linux): opens the same app as the website, from files on the computer.
const { app, BrowserWindow, shell, Menu, session, desktopCapturer } = require("electron");
const path = require("path");
// the same program opens the Celebrate app or Celebrate Admin, depending on what the build put in package.json
const pkg = require("../package.json");
const PAGE = pkg.celebratePage || "index.html", TITLE = pkg.celebrateTitle || "Celebrate – Events & Memories";

if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
if (process.platform === "win32") app.setAppUserModelId(PAGE === "admin.html" ? "com.celebrate.admin" : "com.celebrate.events");

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 840, minWidth: 360, minHeight: 560,
    title: TITLE,
    icon: path.join(__dirname, "..", "www", "icon-512.png"),
    backgroundColor: "#FFFDF7",
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: true }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, "..", "www", PAGE));
  // WhatsApp, SMS and other sites open outside the app; the guest report opens in a print window
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|sms|mailto|tel):/i.test(url)) { shell.openExternal(url); return { action: "deny" }; }
    return { action: "allow" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (/^(https?|sms|mailto|tel):/i.test(url)) { e.preventDefault(); shell.openExternal(url); }
  });
}
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(["notifications", "clipboard-sanitized-write", "media"].includes(perm)));
  // "Share screen" in team calls: share the whole main screen
  try { session.defaultSession.setDisplayMediaRequestHandler((req, cb) => { desktopCapturer.getSources({ types: ["screen"] }).then((src) => cb(src[0] ? { video: src[0] } : {})).catch(() => cb({})); }); } catch (e) {}
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
