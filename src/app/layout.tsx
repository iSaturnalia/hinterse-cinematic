import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { sitePath } from '@/site-path';
import './globals.css';

const display = localFont({ src: '../../public/fonts/space-grotesk.woff2', variable: '--font-display', weight: '300 700', display: 'swap' });
const technical = localFont({ src: '../../public/fonts/source-sans-3.woff2', variable: '--font-technical', weight: '200 900', display: 'swap', preload: false });
const body = localFont({ src: '../../public/fonts/montserrat.woff2', variable: '--font-body', weight: '100 900', display: 'swap', preload: false });

const metadataBase = new URL(process.env.HINTERSE_SITE_URL || 'http://127.0.0.1:3001');
const title = 'HINTERSE — Cinematic Edition';
const description = 'Eine fotografische Fahrzeugstudie. HINTERSE — ein Konzept von UNTITLED LAB.';

export const metadata: Metadata = {
  metadataBase,
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: {
    title,
    description,
    type: 'website',
    locale: 'de_DE',
    images: [{
      url: new URL(sitePath('/cinematic/hero/porsche-front-1280.webp'), metadataBase),
      width: 1280,
      height: 720,
      alt: 'Porsche 911 GT3 RS von vorn in einem dunklen Studio',
    }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de" className={`${display.variable} ${technical.variable} ${body.variable}`}><body>{children}</body></html>;
}
