import type { Metadata } from "next";
import { Geist, Sacramento, Bodoni_Moda } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Analytics from "@/components/Analytics";
import WebEventTracker from "@/components/WebEventTracker";
import WebMcpProvider from "@/components/WebMcpProvider";
import StylistDock from "@/components/explore/StylistDock";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const sacramento = Sacramento({
  variable: "--font-sacramento",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  weight: "variable",
  style: ["normal", "italic"],
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const BASE_URL = "https://www.slidez.social";
const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.Slidez.app&pcampaignid=web_share";
const CHROME_EXTENSION_URL = "https://chromewebstore.google.com/detail/kdcmgmfnnheiegkakcbkdolehlgdlaak?utm_source=item-share-cb";
const APP_STORE_URL = "https://apps.apple.com/us/app/slidez-ai-fashion-stylist/id6777857331";

const TITLE = "Slidez: AI Fashion Stylist & Clothing Discovery";
const DESCRIPTION =
  "Find outfit inspiration, create looks with an AI stylist, or share an outfit photo from Instagram, Pinterest, or TikTok. Shop the pieces from real brands.";
const OG_TITLE = TITLE;
const OG_DESCRIPTION = DESCRIPTION;
const TWITTER_TITLE = TITLE;
const OG_IMAGE = `${BASE_URL}/opengraph-image`;

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: TITLE,
  description: DESCRIPTION,
  icons: {
    icon: [{ url: "/tab-icon.png", type: "image/png" }],
    shortcut: "/tab-icon.png",
    apple: "/tab-icon.png",
  },
  keywords: [
    "AI stylist",
    "virtual try-on",
    "outfit generator",
    "AI fashion app",
    "virtual fitting room",
    "outfit ideas",
    "try clothes online",
    "Slidez",
  ],
  authors: [{ name: "Slidez", url: BASE_URL }],
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  verification: {
    google: "5a493f6e28990868",
  },
  openGraph: {
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    type: "website",
    url: BASE_URL,
    siteName: "Slidez",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TWITTER_TITLE,
    description: OG_DESCRIPTION,
    site: "@slidez_social",
    creator: "@slidez_social",
    images: [OG_IMAGE],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "Slidez",
      url: BASE_URL,
      description: DESCRIPTION,
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/logo.png`,
        width: 512,
        height: 512,
      },
      sameAs: [
        "https://www.instagram.com/slidez_ai_stylist/",
        "https://www.tiktok.com/@slidez._",
        "https://x.com/slidez_social",
        "https://www.linkedin.com/company/slidez-social/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: "Slidez",
      url: BASE_URL,
      publisher: { "@id": `${BASE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${BASE_URL}/#app`,
      name: TITLE,
      url: "https://linkly.link/2FWYm",
      downloadUrl: [GOOGLE_PLAY_URL, ...(APP_STORE_URL ? [APP_STORE_URL] : [])],
      description: DESCRIPTION,
      image: `${BASE_URL}/logo.png`,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "iOS, Android",
      installUrl: GOOGLE_PLAY_URL,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availableAtOrFrom: { "@type": "Place", name: "United States" },
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${BASE_URL}/#chrome-extension`,
      name: "Slidez Try-On Chrome Extension",
      url: CHROME_EXTENSION_URL,
      downloadUrl: CHROME_EXTENSION_URL,
      installUrl: CHROME_EXTENSION_URL,
      description: "Try on clothes virtually from any online store using the Slidez Chrome extension.",
      applicationCategory: "BrowserApplication",
      operatingSystem: "Chrome",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${sacramento.variable} ${bodoniModa.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks that scripts run, before first paint. Layouts that need JavaScript apply only under
            html[data-js]; without it (JavaScript off, or an app bundle that fails to load) pages stack
            and show everything. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.setAttribute('data-js','');function f(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&String(t.src).indexOf('/_next/static/')>-1)d.removeAttribute('data-js')}addEventListener('error',f,true);addEventListener('load',function(){removeEventListener('error',f,true)})})()",
          }}
        />
        {/* Device tier, set before first paint (override with ?perf=high, ?perf=low or ?perf=auto): "high" keeps the glass blur and custom cursor, everything else gets the cheap path. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var n=navigator,c=n.connection||{},m=n.deviceMemory,k=n.hardwareConcurrency||4,q=(location.search.match(/[?&]perf=(high|low|auto)/)||[])[1],L=localStorage;if(q==='auto')L.removeItem('perf');else if(q)L.setItem('perf',q);var o=L.getItem('perf'),f=matchMedia('(pointer:fine)').matches,h=f?k>=6&&(m===undefined||m>=4):k>=8&&(m===undefined||m>=8);document.documentElement.dataset.perf=o||(h&&!c.saveData?'high':'low')}catch(e){try{document.documentElement.dataset.perf='low'}catch(_){}}",
          }}
        />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="ai-catalog" href="/.well-known/ai-catalog.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-1J6K4QZJQ2"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());

              gtag('config', 'G-1J6K4QZJQ2');
            `,
          }}
        />
        <StylistDock>{children}</StylistDock>
        <Analytics />
        <WebEventTracker />
        <WebMcpProvider />
      </body>
    </html>
  );
}
