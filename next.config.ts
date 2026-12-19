import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images: { formats: ["image/webp"] },
  /* Hide the dev-tools indicator button/overlay in `npm run dev`. Note: the
     error overlay itself only appears in dev; the production build never
     shows dev overlays — run the live site with `npm run build && npm start`. */
  devIndicators: false,
};
export default nextConfig;
