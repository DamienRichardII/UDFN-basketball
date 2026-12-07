import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { readData, isPreviewMode } from "@/lib/content";
import "./globals.css";

// Tungsten (brand font) has no web licence on file yet: Barlow Condensed ExtraBold Italic stands in for headlines.
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://udfnbasketball.com"),
  title: { default: "UDFN Basketball — Every Player Has A Road To The Top", template: "%s — UDFN Basketball" },
  description: "UDFN is the home of 1v1 basketball in the UK. A competitive pathway from unknown talent to the international stage, based in London.",
  robots: isPreviewMode() ? { index: false, follow: false } : undefined,
  openGraph: { siteName: "UDFN Basketball", type: "website", images: ["/images/photos/undisputed-03-drive.jpg"] },
  icons: { icon: "/images/brand/udfn-icon.png" },
};
export const viewport: Viewport = { themeColor: "#050505" };
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await readData();
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header settings={settings} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
