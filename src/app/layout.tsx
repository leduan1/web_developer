import type { Metadata, Viewport } from 'next';
import { Inter, Oswald } from 'next/font/google';
import { headers } from 'next/headers';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { siteConfig } from '@/config/site';
import { getDictionary } from '@/i18n/dictionaries';
import { buildMetadata, parseLocale } from '@/lib/seo';
import { buildPersonJsonLd } from '@/lib/structured-data';

const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic', 'vietnamese'],
  weight: ['400', '500', '600', '700', '900'],
  display: 'swap',
  variable: '--font-inter',
});

const oswald = Oswald({
  subsets: ['latin', 'latin-ext', 'cyrillic', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-oswald',
});

export async function generateMetadata(): Promise<Metadata> {
  const headerList = headers();
  const locale = parseLocale(headerList.get('x-locale'));
  const pathname = headerList.get('x-pathname') || '/';
  return buildMetadata(locale, pathname);
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = headers();
  const locale = parseLocale(headerList.get('x-locale'));
  const dict = getDictionary(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    description: dict.meta.description,
    inLanguage: locale,
    sameAs: [siteConfig.social.instagram, siteConfig.social.linkedin],
    areaServed: {
      '@type': 'Country',
      name: 'Czech Republic',
    },
    knowsLanguage: ['cs', 'en', 'vi', 'ru'],
    serviceType: ['Web Development', 'Web Design', 'E-commerce', 'SEO', 'PPC', 'Graphic Design', 'Automation'],
  };

  const personJsonLd = buildPersonJsonLd(dict.person.jobTitle);

  return (
    <html lang={locale} className={`${inter.variable} ${oswald.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body className="bg-black text-white">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-black"
        >
          {dict.common.skipToContent}
        </a>
        <LanguageProvider initialLanguage={locale}>{children}</LanguageProvider>
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
