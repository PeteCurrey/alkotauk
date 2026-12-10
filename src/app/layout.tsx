import type { Metadata } from "next";
import { Work_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/SessionProvider";
import { CartProvider } from "@/context/CartContext";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400"],
  variable: "--font-work-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const SITE_URL = 'https://alkota.co.uk';
const SITE_NAME = 'Alkota UK';
const DEFAULT_TITLE = 'Alkota UK | The Platinum Standard in Industrial Cleaning';
const DEFAULT_DESCRIPTION =
  'Highest quality hot water pressure washers, custom trailers, and industrial cleaning equipment. Born in South Dakota, built for the UK.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_GB',
    url: SITE_URL,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ['/og-image.jpg'],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

import { PartsRequestProvider } from "@/components/parts/PartsRequestListContext";
import PartsRequestDrawer from "@/components/parts/PartsRequestDrawer";
import CartDrawer from "@/components/CartDrawer";
import { ComparisonProvider } from "@/lib/comparison/context";
import ComparisonDock from "@/components/comparison/ComparisonDock";
import PauseOnHidden from "@/components/motion/PauseOnHidden";

// Site-level entity data. Lives in the root layout so every route carries it,
// not just the homepage.
const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      description:
        'Premium American-built industrial pressure washers, steam cleaners, aqueous parts washers, and bespoke wash plant systems in the UK.',
      telephone: '+44-7912-506738',
      email: 'sales@alkota.co.uk',
      address: { '@type': 'PostalAddress', addressCountry: 'GB' },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: 'en-GB',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className={`${workSans.variable} ${ibmPlexMono.variable}`}>
      <body className="bg-alkota-bg text-alkota-black min-h-screen flex flex-col font-normal antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <a href="#main" className="skip-to-content">Skip to main content</a>
        <PauseOnHidden />
        <SessionProvider>
          <CartProvider>
            <PartsRequestProvider>
              <ComparisonProvider>
                <div className="flex-1 flex flex-col">
                  {children}
                </div>
                <PartsRequestDrawer />
                <CartDrawer />
                <ComparisonDock />
              </ComparisonProvider>
            </PartsRequestProvider>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
