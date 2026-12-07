import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.brand} · ${site.product}`, template: `%s · ${site.brand}` },
  description: `${site.brand} creates knowledge graphs and knowledge bases for AI Engines. A product of ${site.parent.name}.`,
};

// The saved theme (Auto, Light or Dark) and folded sidebar, applied before first paint so nothing flashes.
const prePaint = `try{var t=localStorage.getItem('aie.theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(localStorage.getItem('aie.side')==='min')document.documentElement.classList.add('side-min')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
