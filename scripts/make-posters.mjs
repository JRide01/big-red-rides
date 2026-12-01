// Builds the printable posters in /posters.
//
//   node scripts/make-posters.mjs          → posters/posters.html (open it to preview)
//   node scripts/make-posters.mjs --pdf    → also posters/*.pdf via Microsoft Edge
//
// Every page is US Letter (8.5 × 11 in). The QR codes point at the live site.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import QRCode from "qrcode";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "posters");
const SITE = "bigredrides.app";
const URL_FOR_QR = `https://${SITE}`;

const qr = async (color = "#262626") =>
  (await QRCode.toString(URL_FOR_QR, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: color, light: "#0000" } }))
    .replace("<svg ", '<svg class="qr-svg" ');

const DISCLAIMER =
  "Big Red Rides is an independent student project. It is not affiliated with, run by or endorsed by Denison University. Rides are arranged between students at their own risk.";

const css = `
@page { size: 8.5in 11in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --brand:#c8102e; --brand-dark:#a50d26; --deep:#9e1a1d; --gold:#eaaa00; --paper:#f0edeb; --ink:#262626; --line:#d9d3ce; }
html { background:#8a8a8a; }
body { font-family:"Source Sans 3", Arial, sans-serif; color:var(--ink); -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.page { width:8.5in; height:11in; overflow:hidden; position:relative; background:var(--paper); margin:0.4in auto; break-after:page; display:flex; flex-direction:column; }
@media print { html { background:none; } .page { margin:0; } }
.display { font-family:"Barlow Condensed", "Arial Narrow", sans-serif; font-weight:700; text-transform:uppercase; letter-spacing:0.01em; line-height:0.86; }
.serif { font-family:Lora, Georgia, serif; font-style:italic; }
.mark { display:inline-block; font-family:"Barlow Condensed", sans-serif; font-weight:700; text-transform:uppercase; letter-spacing:0.12em; }
.qr-svg { display:block; width:100%; height:auto; }
.rule { height:4px; width:0.9in; background:var(--gold); }
.disclaimer { font-size:9.5pt; line-height:1.3; color:#6b6b6b; }

/* ---------- 1. Main poster with tear-off tabs ---------- */
.p1 header { background:var(--brand); color:#fff; padding:0.36in 0.55in 0.32in; }
.p1 .top { display:flex; justify-content:space-between; align-items:center; }
.p1 .mark { background:#fff; color:var(--brand); font-size:22pt; padding:4pt 10pt; }
.p1 .kicker { font-family:"Barlow Condensed"; font-weight:600; letter-spacing:0.14em; text-transform:uppercase; font-size:13pt; opacity:0.92; }
.p1 h1 { font-size:100pt; margin-top:0.22in; }
.p1 .sub { font-size:19pt; margin-top:0.12in; color:#fff; opacity:0.95; }
.p1 main { flex:1; display:grid; grid-template-columns:1fr 2.75in; gap:0.45in; padding:0.3in 0.55in 0.14in; }
.p1 .uses { display:flex; flex-direction:column; gap:0.14in; }
.p1 .use h2 { font-size:30pt; color:var(--brand); }
.p1 .use p { font-size:14.5pt; line-height:1.3; margin-top:3pt; }
.p1 .use { border-top:2px solid var(--ink); padding-top:0.1in; }
.p1 .qrbox { background:#fff; padding:0.16in; border:2px solid var(--ink); align-self:start; }
.p1 .qrbox .cta { font-size:25pt; color:var(--ink); margin-top:0.14in; text-align:center; }
.p1 .qrbox .url { font-weight:700; font-size:15pt; text-align:center; color:var(--brand-dark); margin-top:3pt; }
.p1 .facts { margin-top:0.18in; font-size:12.5pt; line-height:1.45; }
.p1 .facts b { color:var(--brand-dark); }
.p1 .disclaimer { padding:0 0.55in 0.16in; }
.tabs { display:grid; grid-template-columns:repeat(9, 1fr); border-top:2px dashed #888; height:1.4in; background:#fff; }
.tab { border-right:2px dashed #bbb; display:flex; align-items:center; justify-content:center; }
.tab:last-child { border-right:0; }
.tab span { writing-mode:vertical-rl; transform:rotate(180deg); text-align:center; line-height:1.05; }
.tab .t1 { font-family:"Barlow Condensed"; font-weight:700; font-size:12pt; text-transform:uppercase; letter-spacing:0.04em; color:var(--brand); }
.tab .t2 { font-size:10pt; font-weight:700; }
.scissors { position:absolute; left:0.12in; bottom:1.3in; font-size:13pt; color:#888; background:var(--paper); padding:0 3pt; }

/* ---------- 2. Winter break / airport ---------- */
.p2 { background:var(--deep); color:#fff; }
.p2 .inner { padding:0.55in 0.6in 0.4in; flex:1; display:flex; flex-direction:column; }
.p2 .mark { background:#fff; color:var(--brand); font-size:20pt; padding:4pt 10pt; align-self:flex-start; }
.p2 .eyebrow { font-family:"Barlow Condensed"; font-weight:600; font-size:20pt; letter-spacing:0.16em; text-transform:uppercase; color:var(--gold); margin-top:0.4in; }
.p2 h1 { font-size:92pt; margin-top:0.12in; }
.p2 h1 em { font-style:normal; color:var(--gold); }
.p2 .sub { font-size:21pt; margin-top:0.22in; max-width:6.6in; line-height:1.3; }
.p2 .math { margin-top:0.34in; display:grid; grid-template-columns:repeat(3, 1fr); border-top:2px solid rgba(255,255,255,0.5); border-bottom:2px solid rgba(255,255,255,0.5); }
.p2 .math div { padding:0.16in 0.12in; border-right:1px solid rgba(255,255,255,0.3); }
.p2 .math div:last-child { border-right:0; }
.p2 .math b { display:block; font-family:"Barlow Condensed"; font-size:30pt; text-transform:uppercase; line-height:1; }
.p2 .math span { font-size:13pt; opacity:0.9; }
.p2 .bottom { margin-top:auto; display:flex; gap:0.4in; align-items:flex-end; }
.p2 .qrbox { background:#fff; padding:0.16in; width:2.45in; flex:none; }
.p2 .how { flex:1; }
.p2 .how .cta { font-size:40pt; }
.p2 .how .url { font-size:22pt; font-weight:700; color:var(--gold); margin-top:4pt; }
.p2 .how .note { font-size:13pt; margin-top:8pt; opacity:0.9; }
.p2 .disclaimer { color:rgba(255,255,255,0.7); margin-top:0.28in; }

/* ---------- 3. Drivers ---------- */
.p3 .inner { padding:0.55in 0.6in 0.4in; flex:1; display:flex; flex-direction:column; }
.p3 .mark { background:var(--brand); color:#fff; font-size:20pt; padding:4pt 10pt; align-self:flex-start; }
.p3 h1 { font-size:108pt; margin-top:0.3in; color:var(--ink); }
.p3 h1 span { color:var(--brand); }
.p3 .sub { font-size:21pt; margin-top:0.22in; max-width:6.8in; line-height:1.3; }
.p3 .steps { margin-bottom:0.24in; margin-top:0.26in; display:grid; grid-template-columns:repeat(3, 1fr); gap:0.25in; }
.p3 .step { border-top:5px solid var(--brand); padding-top:0.12in; }
.p3 .step .n { font-family:"Barlow Condensed"; font-weight:700; font-size:16pt; color:var(--brand); letter-spacing:0.1em; }
.p3 .step b { display:block; font-family:"Barlow Condensed"; font-size:25pt; text-transform:uppercase; line-height:1; margin-top:3pt; }
.p3 .step p { font-size:13pt; line-height:1.3; margin-top:5pt; }
.p3 .bottom { margin-top:auto; display:flex; gap:0.4in; align-items:center; background:#fff; border:2px solid var(--ink); padding:0.22in; }
.p3 .qrbox { width:2.2in; flex:none; }
.p3 .how .cta { font-size:38pt; }
.p3 .how .url { font-size:21pt; font-weight:700; color:var(--brand-dark); margin-top:4pt; }
.p3 .how .note { font-size:13pt; margin-top:8pt; }
.p3 .disclaimer { margin-top:0.2in; }

/* ---------- 4. Quarter-sheet handouts (cut along the lines) ---------- */
.p4 { display:grid; grid-template-columns:1fr 1fr; grid-template-rows:1fr 1fr; background:#fff; }
.card { border:1px dashed #aaa; padding:0.32in 0.3in; display:flex; flex-direction:column; background:var(--paper); margin:-0.5px; }
.card .mark { background:var(--brand); color:#fff; font-size:12pt; padding:2pt 6pt; align-self:flex-start; }
.card h1 { font-size:60pt; margin-top:0.16in; }
.card .sub { font-size:12pt; margin-top:0.08in; line-height:1.3; }
.card .row { margin-top:auto; display:flex; gap:0.18in; align-items:center; }
.card .qrbox { width:1.35in; flex:none; background:#fff; padding:0.07in; border:1.5px solid var(--ink); }
.card .cta { font-size:21pt; }
.card .url { font-size:12.5pt; font-weight:700; color:var(--brand-dark); }
.card .tiny { font-size:8pt; color:#777; margin-top:0.1in; line-height:1.25; }
`;

async function build() {
  const dark = await qr("#262626");

  const p1 = `
<section class="page p1">
  <header>
    <div class="top"><span class="mark">Big Red Rides</span><span class="kicker">For Denison students</span></div>
    <h1 class="display">Get off<br>the Hill.</h1>
    <p class="serif sub">Carpools, airport runs and Uber splits with other Denison students.</p>
  </header>
  <main>
    <div class="uses">
      <div class="use"><h2 class="display">Carpools</h2><p>Driving to Columbus, Easton or home? Post your empty seats. Riders request, you say yes.</p></div>
      <div class="use"><h2 class="display">Airport runs</h2><p>Find someone else headed to CMH at the same time and stop paying for the whole ride alone.</p></div>
      <div class="use"><h2 class="display">Uber splits</h2><p>Start a split, fill the car, and everyone pays their share. A group chat opens for every ride.</p></div>
    </div>
    <div>
      <div class="qrbox">${dark}<p class="display cta">Scan to join</p><p class="url">${SITE}</p></div>
      <p class="facts"><b>Free.</b> No app to download.<br><b>@denison.edu</b> emails only.<br>Works on any phone.</p>
    </div>
  </main>
  <p class="disclaimer">${DISCLAIMER}</p>
  <span class="scissors">✂</span>
  <div class="tabs">${Array.from({ length: 9 }, () => `<div class="tab"><span><span class="t1">Big Red Rides</span><br><span class="t2">${SITE}</span></span></div>`).join("")}</div>
</section>`;

  const p2 = `
<section class="page p2">
  <div class="inner">
    <span class="mark">Big Red Rides</span>
    <p class="eyebrow">Heading home for break?</p>
    <h1 class="display">Don't pay for<br>CMH <em>alone.</em></h1>
    <p class="serif sub">Find other Denison students leaving the same day and split the ride to the airport, the bus station or home.</p>
    <div class="math">
      <div><b>Post</b><span>where you're going and when</span></div>
      <div><b>Match</b><span>with students on the same trip</span></div>
      <div><b>Split</b><span>the Uber, the gas or the seat</span></div>
    </div>
    <div class="bottom">
      <div class="qrbox">${dark}</div>
      <div class="how">
        <p class="display cta">Scan to find a ride</p>
        <p class="url">${SITE}</p>
        <p class="note">Free · @denison.edu only · No download</p>
      </div>
    </div>
    <p class="disclaimer">${DISCLAIMER}</p>
  </div>
</section>`;

  const p3 = `
<section class="page p3">
  <div class="inner">
    <span class="mark">Big Red Rides</span>
    <h1 class="display">Got empty<br><span>seats?</span></h1>
    <p class="serif sub">Driving to Columbus, the airport or home? Somebody on the Hill is going exactly where you are. Bring them along and split the gas.</p>
    <div class="steps">
      <div class="step"><span class="n">01</span><b>Post your drive</b><p>Where, when and how many seats. Takes about 30 seconds.</p></div>
      <div class="step"><span class="n">02</span><b>Pick your riders</b><p>Students request a seat. You approve who comes. Nobody joins without your OK.</p></div>
      <div class="step"><span class="n">03</span><b>Chat and go</b><p>A private group chat opens for the ride to sort out pickup and gas money.</p></div>
    </div>
    <div class="bottom">
      <div class="qrbox">${dark}</div>
      <div class="how">
        <p class="display cta">Scan to post a ride</p>
        <p class="url">${SITE}</p>
        <p class="note">Free · Denison students only · Works on any phone</p>
      </div>
    </div>
    <p class="disclaimer">${DISCLAIMER}</p>
  </div>
</section>`;

  const card = `
<div class="card">
  <span class="mark">Big Red Rides</span>
  <h1 class="display">Get off<br>the Hill.</h1>
  <p class="sub">Carpools, airport runs and Uber splits with other Denison students. Free.</p>
  <div class="row">
    <div class="qrbox">${dark}</div>
    <div><p class="display cta">Scan to join</p><p class="url">${SITE}</p></div>
  </div>
  <p class="tiny">Independent student project, not affiliated with Denison University.</p>
</div>`;
  const p4 = `<section class="page p4">${card.repeat(4)}</section>`;

  const doc = (title, pages) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Lora:ital,wght@1,400&family=Source+Sans+3:wght@400;700&display=block" rel="stylesheet">
<style>${css}</style></head><body>${pages}</body></html>`;

  mkdirSync(OUT, { recursive: true });
  const files = {
    "posters.html": doc("Big Red Rides posters", p1 + p2 + p3 + p4),
    "1-get-off-the-hill.html": doc("Get off the Hill", p1),
    "2-winter-break.html": doc("Winter break", p2),
    "3-drivers.html": doc("Drivers", p3),
    "4-quarter-sheets.html": doc("Quarter sheets", p4),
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
      execFileSync(edge, [
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--virtual-time-budget=8000",
        `--print-to-pdf=${pdf}`,
        pathToFileURL(join(OUT, name)).href,
      ]);
      console.log("PDF", pdf);
    }
  }
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});
