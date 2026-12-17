import type { MetadataRoute } from "next";

/**
 * Story 17.1 (AC 4). Lets TravelPlan be added to the home screen and opened without browser bars. On iPhone
 * and iPad the home-screen app is also the place where a saved trip is safe: Safari may delete a tab's data.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/trips",
    name: "TravelPlan",
    short_name: "TravelPlan",
    start_url: "/trips",
    scope: "/",
    display: "standalone",
    background_color: "#F7F4EC",
    theme_color: "#F7F4EC",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
