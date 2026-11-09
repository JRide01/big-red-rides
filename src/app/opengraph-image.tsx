import { ImageResponse } from "next/og";

// The preview card shown when the link is texted or posted (iMessage, GroupMe, Instagram DMs…).
export const alt = "Big Red Rides: carpools, airport runs and Uber splits for Denison students";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const RED = "#c8102e";
const GOLD = "#eaaa00";
const PAPER = "#f0edeb";

function Tag({ label, color, text = "#fff" }: { label: string; color: string; text?: string }) {
  return (
    <div
      style={{
        display: "flex",
        background: color,
        color: text,
        fontFamily: "Barlow Condensed",
        fontSize: 34,
        fontWeight: 700,
        letterSpacing: 3,
        padding: "12px 22px",
        borderRadius: 4,
      }}
    >
      {label}
    </div>
  );
}

/** Fetch a Google Font as TTF (the format next/og can draw with). */
async function googleFont(family: string, weight: number) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`)).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error(`Couldn't load font ${family}`);
  return (await fetch(url)).arrayBuffer();
}

export default async function OpenGraphImage() {
  const [condensed, body] = await Promise.all([
    googleFont("Barlow+Condensed", 700),
    googleFont("Source+Sans+3", 400),
  ]);
  const fonts = [
    { name: "Barlow Condensed", data: condensed, weight: 700 as const, style: "normal" as const },
    { name: "Source Sans 3", data: body, weight: 400 as const, style: "normal" as const },
  ];
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, fontFamily: "Source Sans 3" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 720,
            background: RED,
            color: "#fff",
            padding: "64px 64px 56px",
          }}
        >
          <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontSize: 34, fontWeight: 700, letterSpacing: 6 }}>BIG RED RIDES</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontSize: 150, fontWeight: 700, lineHeight: 0.9, letterSpacing: 6 }}>
              GET OFF
            </div>
            <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontSize: 150, fontWeight: 700, lineHeight: 0.9, letterSpacing: 6 }}>
              THE HILL.
            </div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 34, opacity: 0.92 }}>
              Rides with other Denison students.
            </div>
          </div>
          <div style={{ display: "flex", height: 10, width: 260, background: GOLD, borderRadius: 5 }} />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 22,
            padding: "0 56px",
            color: "#262626",
          }}
        >
          <Tag label="OFFER A RIDE" color={RED} />
          <Tag label="REQUEST A RIDE" color={GOLD} text="#262626" />
          <Tag label="SPLIT AN UBER" color="#004772" />
          <div style={{ display: "flex", marginTop: 18, fontSize: 28, color: "#444" }}>@denison.edu only</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
