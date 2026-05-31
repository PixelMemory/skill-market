import "./globals.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/site";

// Root layout: owns <html>/<body> + fonts so that top-level files (the global
// not-found) have a root layout. The localized chrome (nav/footer) and the
// per-locale `lang` live in app/[locale]/layout.tsx.
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-stone-50 text-stone-900 flex flex-col`}
      >
        {children}
      </body>
    </html>
  );
}
