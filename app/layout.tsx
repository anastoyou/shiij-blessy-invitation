import type { Metadata, Viewport } from "next";
import { Bellefair, Figtree } from "next/font/google";
import { wedding } from "@/lib/wedding";
import "./globals.css";

const display = Bellefair({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = `${wedding.groom} & ${wedding.bride} | Wedding Invitation`;
const description = `You are invited. ${wedding.date.weekday}, ${wedding.date.long}, at ${wedding.venueName}, ${wedding.venuePlace}.`;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    images: [{ url: "/images/share.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#9cc4e0", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
