// Builds the printable posters in /posters.
//
//   node scripts/make-posters.mjs          → posters/*.html (open to preview)
//   node scripts/make-posters.mjs --pdf    → also posters/*.pdf via Microsoft Edge
//
// Every page is US Letter (8.5 × 11 in). The QR codes point at the live site.
// Headlines use Bricolage Grotesque; small text uses Instrument Sans (both Google Fonts).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import QRCode from "qrcode";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "posters");
const SITE = "bigredrides.app";

const qr = async () =>
  (await QRCode.toString(`https://${SITE}`, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: "#161616", light: "#0000" } }))
    .replace("<svg ", '<svg class="qr-svg" ');

const css = `
@page { size: 8.5in 11in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red:#c8102e; --ink:#161616; --paper:#f6f3ef; --muted:#6f6a66; }
html { background:#8a8a8a; }
body { font-family:"Instrument Sans", Arial, sans-serif; color:var(--ink); -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.page { width:8.5in; height:11in; overflow:hidden; position:relative; margin:0.4in auto; break-after:page;
        display:flex; flex-direction:column; padding:0.6in 0.65in 0.45in; }
@media print { html { background:none; } .page { margin:0; } }
.h { font-family:"Bricolage Grotesque", sans-serif; font-optical-sizing:auto; font-weight:800; letter-spacing:-0.035em; line-height:0.92; }
.qr-svg { display:block; width:100%; height:auto; }

.top { display:flex; justify-content:space-between; align-items:center; font-size:12pt; font-weight:600; letter-spacing:0.02em; }
.brand { font-family:"Bricolage Grotesque", Arial, sans-serif; font-weight:800; font-size:17pt; letter-spacing:-0.02em; display:flex; align-items:center; gap:7pt; }
.dot { width:13pt; height:13pt; border-radius:50%; background:var(--red); display:inline-block; }

h1 { font-size:76pt; margin-top:0.5in; }
.use { font-size:34pt; margin-top:0.16in; }

.scan { margin-top:auto; display:flex; align-items:flex-end; gap:0.4in; }
.qrcard { width:4.4in; flex:none; background:#fff; padding:0.26in; border-radius:0.16in; }
.side { padding-bottom:0.08in; }
.side .arrow { font-family:"Bricolage Grotesque", Arial, sans-serif; font-weight:800; font-size:30pt; line-height:1; letter-spacing:-0.02em; }
.side .url { font-weight:600; font-size:15pt; margin-top:8pt; }
.side ul { list-style:none; margin-top:0.22in; font-size:12.5pt; line-height:1.7; }
.side li::before { content:"— "; }
.foot { margin-top:0.32in; font-size:8.5pt; line-height:1.35; }

/* Light version (off-white page, red accents) */
.light { background:var(--paper); }
.light .use, .light .side .arrow { color:var(--red); }
.light .qrcard { border:2.5px solid var(--ink); }
.light .foot { color:var(--muted); }

/* Red version (red page, white words) */
.red { background:var(--red); color:#fff; }
.red .dot { background:#fff; }
.red .use { color:#ffd9de; }
.red .foot { color:rgba(255,255,255,0.75); }

/* Combined version: both questions */
.both h1 { font-size:56pt; margin-top:0.4in; }
.both h1 + h1 { margin-top:0.14in; }
.both .use { margin-bottom:0.3in; }
.both h1 .q { color:var(--red); }
`;

const DISCLAIMER =
  "Big Red Rides is an independent student project, not affiliated with or endorsed by Denison University. Rides are arranged between students at their own risk.";

async function build() {
  const code = await qr();
  const top = `<div class="top"><span class="brand"><span class="dot"></span>Big Red Rides</span><span>Denison students only</span></div>`;
  const scan = (arrow) => `
  <div class="scan">
    <div class="qrcard">${code}</div>
    <div class="side">
      <p class="arrow">${arrow}</p>
      <p class="url">${SITE}</p>
      <ul><li>Free</li><li>@denison.edu only</li><li>No app to download</li></ul>
    </div>
  </div>
  <p class="foot">${DISCLAIMER}</p>`;

  const airport = `
<section class="page light">
  ${top}
  <h1 class="h">Split an Uber to the airport?</h1>
  <p class="h use">Use Big Red Rides.</p>
  ${scan("← Scan to<br>find a ride")}
</section>`;

  const home = `
<section class="page red">
  ${top}
  <h1 class="h">Rideshare back home?</h1>
  <p class="h use">Use Big Red Rides.</p>
  ${scan("← Scan to<br>find a ride")}
</section>`;

  const both = `
<section class="page light both">
  ${top}
  <h1 class="h">Split an Uber to the airport<span class="q">?</span></h1>
  <h1 class="h">Rideshare back home<span class="q">?</span></h1>
  <p class="h use">Use Big Red Rides.</p>
  ${scan("← Scan<br>to join")}
</section>`;

  const doc = (title, pages) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Instrument+Sans:wght@400;600&display=block" rel="stylesheet">
<style>${css}</style></head><body>${pages}</body></html>`;

  // Start clean so old designs don't linger next to the new ones.
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) if (/\.(html|pdf)$/.test(f)) rmSync(join(OUT, f));

  const files = {
    "all-posters.html": doc("Big Red Rides posters", airport + home + both),
    "1-airport.html": doc("Split an Uber to the airport", airport),
    "2-back-home.html": doc("Rideshare back home", home),
    "3-airport-and-home.html": doc("Airport and home", both),
  };
  for (const [name, html] of Object.entries(files)) writeFileSync(join(OUT, name), html);
  console.log("Wrote", Object.keys(files).join(", "));

  if (process.argv.includes("--pdf")) {
    const edge = [
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    ].find(existsSync);
    if (!edge) throw new Error("Microsoft Edge not found; open the .html files and Print → Save as PDF instead.");
    for (const name of Object.keys(files)) {
      const pdf = join(OUT, name.replace(/\.html$/, ".pdf"));
      execFileSync(edge, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000", `--print-to-pdf=${pdf}`, pathToFileURL(join(OUT, name)).href]);
      console.log("PDF", pdf);
    }
  }
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
