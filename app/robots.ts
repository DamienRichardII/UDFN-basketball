import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
import { isPreviewMode } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewMode()) return { rules: { userAgent: "*", disallow: "/" } };
  const base = process.env.SITE_URL || "https://udfnbasketball.com";
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: `${base}/sitemap.xml` };
}
