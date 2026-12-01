import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

// Bricolage Grotesque is the main font of urgentbroker.ro; it carries headings and body text.
const sans = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${site.name} — Producție și editare video`,
  description: site.description,
  openGraph: {
    title: `${site.name} — Povești în mișcare`,
    description: site.description,
    type: "website",
  },
};

/** The hero's drawn intro plays once per visit; decided before first paint. */
const introOncePerSession = `try{if(sessionStorage.getItem("roby-intro"))document.documentElement.dataset.intro="seen";else sessionStorage.setItem("roby-intro","1")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ro"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introOncePerSession }} />
        {/* Reveals start hidden and need JS, so without it the content must simply show. */}
        <noscript>
          <style>{`.fade-content{opacity:1!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
