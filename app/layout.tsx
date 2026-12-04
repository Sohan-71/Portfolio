import { Nav } from "@/components/layout/nav";
import { Providers } from "@/components/layout/providers";
import { TerminalOverlay } from "@/components/layout/terminal-overlay";
import { SkipToContent } from "@/components/layout/skip-to-content";
import SceneStage from "@/components/scene/scene-stage";
import { baseMetadata } from "@/lib/metadata";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

/* Kage type system — Manrope carries the whole site (400 body / 500 display).
   One primary face only; Geist Mono is reserved for metadata. */
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  themeColor: "#0B1012",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  return (
    <html lang="en">
      <body        className={`${manrope.variable} ${geistMono.variable} min-h-screen antialiased`}
      >
        <Providers>
          <SkipToContent />
          <SceneStage />
          <Nav />
          {children}
          <TerminalOverlay />
        </Providers>
      </body>
    </html>
  );
}
