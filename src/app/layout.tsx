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

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://big-red-rides.vercel.app";
const DESCRIPTION = "Carpools, airport runs and Uber splits for Denison students. Find a ride off the Hill.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Big Red Rides", template: "%s · Big Red Rides" },
  description: DESCRIPTION,
  applicationName: "Big Red Rides",
  // Home-screen app on iPhone: full screen, red status bar, short name.
  appleWebApp: { capable: true, title: "Big Red Rides", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: "Big Red Rides",
    title: "Big Red Rides",
    description: DESCRIPTION,
    url: "/about",
  },
  twitter: { card: "summary_large_image", title: "Big Red Rides", description: DESCRIPTION },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets the tab bar sit above the iPhone home indicator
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
