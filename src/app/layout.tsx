import type { Metadata, Viewport } from "next";
import { Archivo, Cinzel, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/defaults";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Mohammad Maaz Wasi — ENTC & Systems Portfolio", template: "%s | WASI" },
  description: "Portfolio of Mohammad Maaz Wasi — ENTC engineering student building robotics, edge AI, sensor fusion, and full-stack systems.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "WASI",
    title: "Mohammad Maaz Wasi — ENTC & Systems Portfolio",
    description: "Portfolio of Mohammad Maaz Wasi — ENTC engineering student building robotics, edge AI, sensor fusion, and full-stack systems.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Maaz Wasi — ENTC & Systems Portfolio",
    description: "Portfolio of Mohammad Maaz Wasi — ENTC engineering student building robotics, edge AI, sensor fusion, and full-stack systems.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${cinzel.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
