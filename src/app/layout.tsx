import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Lora, Source_Sans_3 } from "next/font/google";
import "./globals.css";

// Free stand-ins for Denison's web fonts:
//   DIN Next (condensed caps headlines) → Barlow Condensed
//   Freight Sans (body text)             → Source Sans 3
//   Lora (serif accents)                 → Lora (same font denison.edu uses)
const display = Barlow_Condensed({
  variable: "--nf-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const sans = Source_Sans_3({
  variable: "--nf-body",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});
const serif = Lora({
  variable: "--nf-serif",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Big Red Rides",
  description: "Rides, carpools and Uber splits for Denison students",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c8102e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} ${serif.variable} antialiased`}>{children}</body>
    </html>
  );
}
