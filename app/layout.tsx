import type { Metadata, Viewport } from "next";
import { Alegreya, Alegreya_Sans, Pinyon_Script } from "next/font/google";
import { wedding } from "@/lib/wedding";
import "./globals.css";

const script = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--font-script" });
const serif = Alegreya({ subsets: ["latin"], variable: "--font-serif" });
const sans = Alegreya_Sans({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-sans" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = `${wedding.groom} & ${wedding.bride} | Wedding Invitation`;
const description = `You are invited. ${wedding.date.weekday}, ${wedding.date.long}, ${wedding.time}, at ${wedding.venueName}, ${wedding.venuePlace}.`;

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

export const viewport: Viewport = { themeColor: "#1c2b23", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${script.variable} ${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
