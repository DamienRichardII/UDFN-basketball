import type { NextConfig } from "next";

const preview = (process.env.SITE_MODE || "preview") !== "live";

const config: NextConfig = {
  images: { formats: ["image/avif", "image/webp"], localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }], remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }] },
  poweredByHeader: false,
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ];
    if (preview) base.push({ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" });
    return [
      { source: "/:path*", headers: base },
    ];
  },
};
export default config;
