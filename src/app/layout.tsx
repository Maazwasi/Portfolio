import type { Metadata } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/defaults";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "WASI — Engineering Portfolio", template: "%s | WASI" },
  description: "Engineering projects across robotics, navigation, edge AI, embedded systems and software.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "WASI", title: "WASI — Engineering Portfolio", description: "Engineering projects across robotics, navigation, edge AI, embedded systems and software.", url: siteUrl },
  twitter: { card: "summary_large_image", title: "WASI — Engineering Portfolio", description: "Engineering projects across robotics, navigation, edge AI, embedded systems and software." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
