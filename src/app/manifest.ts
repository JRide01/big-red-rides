import type { MetadataRoute } from "next";

/**
 * Makes the site installable ("Add to Home Screen"): it opens full-screen
 * with its own icon, like a native app. Phase 1 of the mobile app plan.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Big Red Rides",
    short_name: "Big Red Rides",
    description: "Carpools, airport runs and Uber splits for Denison students.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f0edeb",
    theme_color: "#c8102e",
    categories: ["travel", "social", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
