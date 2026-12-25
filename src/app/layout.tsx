import type { Metadata, Viewport } from "next";
import { Overpass } from "next/font/google";
import "./globals.css";

// Overpass is drawn from Highway Gothic, the lettering on US road signs.
const overpass = Overpass({ subsets: ["latin"], variable: "--font-overpass", display: "swap" });

const title = "Attentia: a dashboard camera that notices when you look away";
const description =
  "Attentia is a small camera for your dashboard. If your eyes leave the road for too long, it tells you.";

export const metadata: Metadata = {
  metadataBase: new URL("https://attentia.prahaasnukala.com"),
  title,
  description,
  authors: [{ name: "Prahaas Nukala" }],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Attentia", type: "website", locale: "en_US", images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "A highway at dusk from the driver's seat" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#16224a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={overpass.variable}>
      <body>{children}</body>
    </html>
  );
}
