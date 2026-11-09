// Generates the app icons from one SVG design.
// Run with: node scripts/make-icons.mjs   (re-run after changing the design)
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const RED = "#c8102e";
const GOLD = "#eaaa00";

// 512×512, full-bleed red so it also works as an Android "maskable" icon:
// the car stays inside the central safe zone.
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${RED}"/>
  <!-- cabin -->
  <path d="M168 252 L206 196 Q212 188 222 188 L292 188 Q302 188 308 196 L346 252 Z" fill="#fff"/>
  <!-- windows -->
  <path d="M190 246 L216 208 L252 208 L252 246 Z" fill="${RED}"/>
  <path d="M264 246 L264 208 L298 208 L324 246 Z" fill="${RED}"/>
  <!-- body -->
  <rect x="118" y="244" width="276" height="86" rx="30" fill="#fff"/>
  <!-- headlight / taillight -->
  <rect x="368" y="270" width="16" height="12" rx="4" fill="${GOLD}"/>
  <rect x="128" y="270" width="14" height="12" rx="4" fill="${RED}"/>
  <!-- wheels -->
  <circle cx="190" cy="334" r="36" fill="${RED}"/>
  <circle cx="190" cy="334" r="27" fill="#fff"/>
  <circle cx="190" cy="334" r="11" fill="${RED}"/>
  <circle cx="322" cy="334" r="36" fill="${RED}"/>
  <circle cx="322" cy="334" r="27" fill="#fff"/>
  <circle cx="322" cy="334" r="11" fill="${RED}"/>
  <!-- road -->
  <rect x="104" y="382" width="304" height="12" rx="6" fill="${GOLD}"/>
</svg>`;

const out = [
  ["public/icons/icon-192.png", 192],
  ["public/icons/icon-512.png", 512],
  ["public/icons/maskable-512.png", 512],
  ["src/app/apple-icon.png", 180],
  ["src/app/icon.png", 64],
];

mkdirSync("public/icons", { recursive: true });
writeFileSync("public/icons/icon.svg", svg.trim());
for (const [file, size] of out) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
  console.log("wrote", file, `${size}×${size}`);
}
