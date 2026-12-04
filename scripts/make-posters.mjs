// Builds the printable posters in /posters.
//
//   node scripts/make-posters.mjs          → posters/*.html (open to preview)
//   node scripts/make-posters.mjs --pdf    → also PDFs (and the Instagram story PNG) via Microsoft Edge
//
// Posters are US Letter (8.5 × 11 in). The QR codes point at the live site.
// Headlines: Bricolage Grotesque. Small text: Instrument Sans (both Google Fonts).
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

const DISCLAIMER =
  "Independent student project, not affiliated with or endorsed by Denison University. Rides are arranged between students at their own risk.";

// Simple line icons (stroke = currentColor).
const ICON = {
  car: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 32h32M10 32l3-11h22l3 11M15 21l2-6h14l2 6"/><circle cx="15" cy="34" r="3.2"/><circle cx="33" cy="34" r="3.2"/></svg>`,
  plane: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 27l14-3 9-15c1-2 4-1 3 1l-3 13 11 2 3-4h3l-2 7 2 7h-3l-3-4-11 2 3 13c1 2-2 3-3 1l-9-15-14-3z"/></svg>`,
  home: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22 24 9l16 13M12 19v20h24V19M20 39V28h8v11"/></svg>`,
  seat: `<svg viewBox="0 0 48 48" fill="currentColor"><circle cx="24" cy="13" r="7"/><path d="M10 42c0-9 6-15 14-15s14 6 14 15z"/></svg>`,
};

const css = `
@page { size: 8.5in 11in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red:#c8102e; --red-dark:#9e1a1d; --ink:#161616; --paper:#f6f3ef; --muted:#6f6a66; --line:#e2dcd6; }
html { background:#8a8a8a; }
body { font-family:"Instrument Sans", Arial, sans-serif; color:var(--ink); -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.page { width:8.5in; height:11in; overflow:hidden; position:relative; margin:0.4in auto; break-after:page;
        display:flex; flex-direction:column; padding:0.55in 0.6in 0.4in; }
@media print { html { background:none; } .page { margin:0; } }
.h { font-family:"Bricolage Grotesque", Arial, sans-serif; font-optical-sizing:auto; font-weight:800; letter-spacing:-0.035em; line-height:0.92; }
.qr-svg { display:block; width:100%; height:auto; }
svg { display:block; }

/* Top bar */
.top { display:flex; justify-content:space-between; align-items:center; font-size:11.5pt; font-weight:600; letter-spacing:0.03em; text-transform:uppercase; }
.brand { font-family:"Bricolage Grotesque", Arial, sans-serif; font-weight:800; font-size:17pt; letter-spacing:-0.02em; text-transform:none; display:flex; align-items:center; gap:8pt; }
.dot { width:14pt; height:14pt; border-radius:50%; background:var(--red); }

/* Route graphic: A ——— car ——— B */
.route { display:flex; align-items:center; gap:10pt; margin-top:0.4in; }
.stop { display:flex; flex-direction:column; align-items:center; gap:5pt; font-weight:600; font-size:11pt; letter-spacing:0.04em; text-transform:uppercase; white-space:nowrap; }
.pin { width:0.62in; height:0.62in; border-radius:50%; display:grid; place-items:center; }
.pin svg { width:0.36in; height:0.36in; }
.road { flex:1; height:0; border-top:4px dashed var(--roadline); position:relative; margin-bottom:22pt; }
.road .car { position:absolute; left:50%; top:50%; transform:translate(-50%,-56%); width:0.62in; height:0.62in; border-radius:50%; display:grid; place-items:center; }
.road .car svg { width:0.44in; height:0.44in; }

h1 { font-size:76pt; margin-top:0.32in; }
.use { font-size:32pt; margin-top:0.14in; }
.sub { font-size:15pt; line-height:1.35; margin-top:0.16in; max-width:6.4in; }

/* Scan block */
.scan { margin-top:auto; padding-top:0.28in; display:flex; align-items:flex-end; gap:0.38in; }
.qrcard { width:3.85in; flex:none; background:#fff; padding:0.24in; border-radius:0.18in; }
.side { padding-bottom:0.05in; flex:1; }
.side .cta { font-family:"Bricolage Grotesque", Arial, sans-serif; font-weight:800; font-size:31pt; line-height:0.98; letter-spacing:-0.025em; }
.side .url { font-weight:700; font-size:16pt; margin-top:9pt; }
.steps { list-style:none; margin-top:0.24in; font-size:12pt; line-height:1.25; display:grid; gap:7pt; }
.steps li { display:flex; gap:8pt; align-items:baseline; }
.steps b { font-family:"Bricolage Grotesque", Arial, sans-serif; font-weight:800; font-size:12pt; min-width:14pt; }
.foot { margin-top:0.28in; font-size:8.5pt; line-height:1.35; }

/* Light poster */
.light { background:var(--paper); --roadline:#b9b2ab; }
.light .use, .light .side .cta, .light .steps b { color:var(--red); }
.light .qrcard { border:2.5px solid var(--ink); }
.light .foot { color:var(--muted); }
.light .route { color:var(--ink); }
.light .pin { background:var(--ink); color:#fff; }
.light .pin.end { background:var(--red); }
.light .road .car { background:var(--paper); color:var(--red); }

/* Red poster */
.red { background:var(--red); color:#fff; --roadline:rgba(255,255,255,0.55); }
.red .dot { background:#fff; }
.red .use { color:#ffd6dc; }
.red .foot { color:rgba(255,255,255,0.75); }
.red .steps b { color:#ffd6dc; }
.red .pin { background:#fff; color:var(--red); }
.red .road .car { background:var(--red); color:#fff; }
.cities { display:flex; flex-wrap:wrap; gap:6pt; margin-top:0.22in; }
.cities span { border:2px solid rgba(255,255,255,0.7); border-radius:99px; padding:3pt 10pt; font-weight:600; font-size:11pt; }

/* Driver poster: seat row */
.seats { display:flex; gap:12pt; margin-top:0.34in; align-items:flex-end; }
.seatbox { width:0.72in; height:0.72in; border-radius:0.16in; display:grid; place-items:center; }
.seatbox svg { width:0.42in; height:0.42in; }
.seatbox.you { background:var(--ink); color:#fff; }
.seatbox.open { border:3px dashed var(--red); color:var(--red); }
.seatlabel { font-weight:600; font-size:11pt; text-transform:uppercase; letter-spacing:0.04em; margin-top:5pt; text-align:center; }

/* Quarter-sheet cards (4 per page, cut on the dashed lines) */
.cards { display:grid; grid-template-columns:1fr 1fr; grid-template-rows:1fr 1fr; padding:0; background:#fff; }
.card { border:1px dashed #aaa; margin:-0.5px; padding:0.32in 0.3in 0.24in; display:flex; flex-direction:column; background:var(--paper); }
.card:nth-child(2), .card:nth-child(3) { background:var(--red); color:#fff; }
.card .brand { font-size:12pt; }
.card .dot { width:10pt; height:10pt; }
.card:nth-child(2) .dot, .card:nth-child(3) .dot { background:#fff; }
.card h2 { font-size:34pt; margin-top:0.18in; }
.card .use { font-size:16pt; margin-top:0.08in; }
.card:nth-child(1) .use, .card:nth-child(4) .use { color:var(--red); }
.card:nth-child(2) .use, .card:nth-child(3) .use { color:#ffd6dc; }
.card .row { margin-top:auto; display:flex; gap:0.16in; align-items:center; }
.card .qrcard { width:1.55in; padding:0.08in; border-radius:0.08in; border:1.5px solid var(--ink); }
.card .side .cta { font-size:17pt; }
.card .side .url { font-size:10.5pt; margin-top:4pt; }
.card .tiny { font-size:7pt; margin-top:0.1in; opacity:0.75; line-height:1.25; }

/* Instagram story (1080 × 1920 px) */
.story { width:1080px; height:1920px; margin:0 auto; padding:110px 90px 90px; display:flex; flex-direction:column; background:var(--red); color:#fff; overflow:hidden; }
.story .brand { font-size:44px; gap:18px; }
.story .dot { width:34px; height:34px; background:#fff; }
.story h1 { font-size:168px; margin-top:150px; }
.story .use { font-size:72px; margin-top:34px; color:#ffd6dc; }
.story .sub { font-size:38px; max-width:none; margin-top:40px; }
.story .qrcard { width:560px; padding:36px; border-radius:36px; margin-top:auto; align-self:center; }
.story .url { font-weight:700; font-size:52px; text-align:center; margin-top:34px; }
.story .foot { font-size:22px; text-align:center; color:rgba(255,255,255,0.75); margin-top:24px; }
`;

async function build() {
  const code = await qr();
  const top = `<div class="top"><span class="brand"><span class="dot"></span>Big Red Rides</span><span>Denison students only</span></div>`;
  const route = (from, to, endIcon) => `
  <div class="route">
    <div class="stop"><span class="pin">${ICON.home}</span>${from}</div>
    <div class="road"><span class="car">${ICON.car}</span></div>
    <div class="stop"><span class="pin end">${endIcon}</span>${to}</div>
  </div>`;
  const scan = (cta, steps) => `
  <div class="scan">
    <div class="qrcard">${code}</div>
    <div class="side">
      <p class="cta">${cta}</p>
      <p class="url">${SITE}</p>
      <ol class="steps">${steps.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join("")}</ol>
    </div>
  </div>
  <p class="foot">${DISCLAIMER}</p>`;

  const airport = `
<section class="page light">
  ${top}
  ${route("The Hill", "CMH", ICON.plane)}
  <h1 class="h">Split an Uber to the airport?</h1>
  <p class="h use">Use Big Red Rides.</p>
  <p class="sub">Find Denison students flying out the same day, share one car, and split the fare.</p>
  ${scan("Scan to find<br>your ride", ["Make an account with your @denison.edu email", "Join a ride or post your flight time", "Chat with your group and split the fare"])}
</section>`;

  const home = `
<section class="page red">
  ${top}
  ${route("The Hill", "Home", ICON.home)}
  <h1 class="h">Rideshare back home?</h1>
  <p class="h use">Use Big Red Rides.</p>
  <div class="cities"><span>Cleveland</span><span>Cincinnati</span><span>Chicago</span><span>Pittsburgh</span><span>Philly</span><span>NYC</span></div>
  ${scan("Scan to find<br>your ride", ["Sign up with your @denison.edu email", "Find a driver or split a car home", "Pick a pickup spot in the group chat"])}
</section>`;

  const seat = (cls, label) => `<div><div class="seatbox ${cls}">${ICON.seat}</div><p class="seatlabel">${label}</p></div>`;
  const drivers = `
<section class="page light">
  ${top}
  <div class="seats">${seat("you", "You")}${seat("open", "Open")}${seat("open", "Open")}${seat("open", "Open")}</div>
  <h1 class="h">Driving home? Fill your seats.</h1>
  <p class="h use">Use Big Red Rides.</p>
  <p class="sub">Post your drive, pick who rides with you, and split the gas. Nobody joins without your OK.</p>
  ${scan("Scan to post<br>your drive", ["Post where you're going and when", "Accept the riders you want", "Split gas money in the group chat"])}
</section>`;

  const card = (title, use) => `
  <div class="card">
    <span class="brand"><span class="dot"></span>Big Red Rides</span>
    <h2 class="h">${title}</h2>
    <p class="h use">Use Big Red Rides.</p>
    <div class="row">
      <div class="qrcard">${code}</div>
      <div class="side"><p class="cta">Scan to join</p><p class="url">${SITE}</p></div>
    </div>
    <p class="tiny">Free · @denison.edu only · Not affiliated with Denison University.</p>
  </div>`;
  const cards = `<section class="page cards">${card("Split an Uber to the airport?")}${card("Rideshare back home?")}${card("Driving home? Fill your seats.")}${card("Split an Uber to the airport?")}</section>`;

  const story = `
<section class="story">
  <span class="brand"><span class="dot"></span>Big Red Rides</span>
  <h1 class="h">Split an Uber to the airport?</h1>
  <p class="h use">Rideshare back home?</p>
  <p class="sub">Free carpools and Uber splits for Denison students. Find people going your way.</p>
  <div class="qrcard">${code}</div>
  <p class="url">${SITE}</p>
  <p class="foot">Independent student project, not affiliated with Denison University.</p>
</section>`;

  const doc = (title, pages, extra = "") => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Instrument+Sans:wght@400;600;700&display=block" rel="stylesheet">
<style>${css}${extra}</style></head><body>${pages}</body></html>`;

  // Start clean so old designs don't linger next to the new ones.
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) if (/\.(html|pdf|png)$/.test(f)) rmSync(join(OUT, f));

  const files = {
    "all-posters.html": doc("Big Red Rides posters", airport + home + drivers + cards),
    "1-airport.html": doc("Split an Uber to the airport", airport),
    "2-back-home.html": doc("Rideshare back home", home),
    "3-drivers.html": doc("Driving home? Fill your seats", drivers),
    "4-flyers-4-per-page.html": doc("Cut-out flyers", cards),
    "instagram-story.html": doc("Instagram story", story, "html{background:none} body{margin:0}"),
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
      const src = pathToFileURL(join(OUT, name)).href;
      const common = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=8000"];
      if (name === "instagram-story.html") {
        execFileSync(edge, [...common, "--window-size=1080,1920", `--screenshot=${join(OUT, "instagram-story.png")}`, src]);
        console.log("PNG instagram-story.png");
        continue;
      }
      execFileSync(edge, [...common, "--no-pdf-header-footer", `--print-to-pdf=${join(OUT, name.replace(/\.html$/, ".pdf"))}`, src]);
      console.log("PDF", name.replace(/\.html$/, ".pdf"));
    }
  }
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
