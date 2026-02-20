import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Deriverse Analytics | Trading Journal & Performance Dashboard",
    template: "%s | Deriverse Analytics",
  },
  description:
    "Comprehensive trading journal and analytics platform for Deriverse — the decentralized perpetual exchange on Solana. Track PnL, Win Rate, Fees, Drawdown, and annotate your trade history.",
  keywords: [
    "Deriverse",
    "Solana",
    "Trading Analytics",
    "Perpetual Exchange",
    "DeFi",
    "Trading Journal",
    "PnL Tracker",
    "Web3",
  ],
  authors: [{ name: "Deriverse Analytics" }],
  openGraph: {
    title: "Deriverse Analytics",
    description:
      "Trading Journal & Performance Dashboard for Deriverse on Solana",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Deriverse Analytics",
    description:
      "Trading Journal & Performance Dashboard for Deriverse on Solana",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
