// Makes the PNG icons (website, Android, Windows) from src/logo.svg. Run: npm run icons
import sharp from "sharp";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svg = readFileSync(join(root, "src", "logo.svg"));
mkdirSync(join(root, "resources"), { recursive: true });
await sharp(svg, { density: 300 }).resize(192, 192).png().toFile(join(root, "src", "icon-192.png"));
await sharp(svg, { density: 300 }).resize(512, 512).png().toFile(join(root, "src", "icon-512.png"));
// Android: icon (1024) and splash (2732), ivory background
await sharp(svg, { density: 400 }).resize(1024, 1024).png().toFile(join(root, "resources", "icon.png"));
const mark = await sharp(svg, { density: 400 }).resize(700, 700).png().toBuffer();
await sharp({ create: { width: 2732, height: 2732, channels: 4, background: "#FFFDF7" } }).composite([{ input: mark, gravity: "center" }]).png().toFile(join(root, "resources", "splash.png"));
console.log("icons done");
