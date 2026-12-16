import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif, Montserrat } from "next/font/google";
import { Analytics } from '@vercel/analytics/react';
import RecaptchaProvider from "@/components/RecaptchaProvider";
import "./globals.css";
import 'react-big-calendar/lib/css/react-big-calendar.css';

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.eastgatejax.com"),
  title: {
    default: "East Gate | Real. Different. Church",
    template: "%s | East Gate",
  },
  description: "East Gate is a Spirit-filled church family in Orange Park, Florida. Join us Sundays at 10 AM at 605 Wells Road.",
  keywords: ["East Gate", "East Gate Jax", "East Gate Revival Hub", "church", "Orange Park", "Jacksonville", "Sunday worship", "prayer", "inner healing", "Kingdom family"],
  authors: [{ name: "East Gate Kingdom Fellowship" }],
  openGraph: {
    title: "East Gate | Real. Different. Church",
    description: "Come worship with us this Sunday at 10 AM in Orange Park, Florida.",
    url: "https://www.eastgatejax.com",
    siteName: "East Gate",
    type: "website",
    images: [{ url: "/images/site/team-outdoor.webp", width: 2400, height: 1600, alt: "The East Gate church family" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "East Gate | Real. Different. Church",
    description: "Come worship with us this Sunday at 10 AM in Orange Park, Florida.",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${instrumentSerif.variable} ${montserrat.variable}`}>
      <body className="antialiased font-sans text-ink">
        <RecaptchaProvider>
          {children}
          <Analytics />
        </RecaptchaProvider>
      </body>
    </html>
  );
}
