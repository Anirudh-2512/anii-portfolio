import type { Metadata, Viewport } from "next";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { assets, brandName, candidate } from "@/content/portfolio";
import { siteUrl } from "@/content/site-url";

const siteName = `${brandName} Engineering Portfolio`;
const title = `${candidate.name} | ${siteName}`;
const metadataBase = siteUrl();

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase,
  title: { default: title, template: `%s | ${candidate.name}` },
  description: candidate.summary,
  applicationName: siteName,
  openGraph: {
    type: "website",
    title,
    description: candidate.summary,
    siteName,
    images: metadataBase ? [{ url: assets.socialImage, width: 1200, height: 630, alt: `${candidate.name}’s ${brandName} engineering portfolio with the original number 27 race car` }] : undefined,
  },
  twitter: { card: "summary_large_image", title, description: candidate.summary, images: metadataBase ? [assets.socialImage] : undefined },
};

const initialPreferences = 'try{for(const key of ["recruiter","static"]){document.documentElement.dataset[key]=String(localStorage.getItem("apex-"+key)==="true")}}catch{}';

const initialSoundtrack = `
  (() => {
    const track = document.getElementById("apex-soundtrack");
    if (!(track instanceof HTMLAudioElement) || document.documentElement.dataset.recruiter === "true") return;
    track.play().catch(() => {});
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initialPreferences }} /></head>
      <body>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <noscript><style>{`
          .stage-controls, .header-actions { display: none !important; }
          @media (max-width: 930px), (max-width: 1024px) and (pointer: coarse) {
            .site-header { position: relative; height: auto; }
            .site-header-inner { display: flex; align-items: flex-start; flex-direction: column; gap: 2px; padding: 5px 0; }
            .main-nav { display: flex; flex-wrap: wrap; gap: 2px 15px; position: static; max-height: none; overflow: visible; border: 0; padding: 0; background: transparent; }
            .main-nav a { border: 0; min-height: 32px; }
          }
        `}</style></noscript>
        <SiteHeader />
        <script dangerouslySetInnerHTML={{ __html: initialSoundtrack }} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
