import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Roboto } from 'next/font/google';
import { readSiteUrl } from '@/lib/env';
import './globals.css';

const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500', '700', '900'], variable: '--font-roboto', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-jetbrains', display: 'swap' });

const siteUrl = readSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Devis SEO sur mesure | capsule corp',
  description:
    "Comprenez le référencement naturel (SEO), la visibilité dans les IA (GEO) et la publicité Google, puis décrivez votre besoin et recevez un devis personnalisé.",
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_BE',
    siteName: 'capsule corp',
    title: 'Votre référencement, sur mesure',
    description: 'SEO, GEO et publicité Google : décrivez votre besoin en cinq minutes, recevez un devis personnalisé.',
  },
  icons: { icon: '/capsulecorp-symbole.png' },
};

export const viewport: Viewport = { themeColor: '#ededed', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Posée avant le premier affichage : sans JavaScript ou avec moins d'animations demandées, tout reste visible.
const motionScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-anim')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-BE" className={`${roboto.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
