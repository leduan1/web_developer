import { MetadataRoute } from 'next';
import { siteConfig, getCanonicalUrl, Locale } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  // Blog posts are noindex until they have a full article, so they stay out of the sitemap.
  const paths = [
    ...siteConfig.pages,
    ...siteConfig.servicePages,
  ];

  for (const page of paths) {
    // Build alternates for all locales
    const languages: Record<string, string> = {};
    for (const locale of siteConfig.locales) {
      // Use ISO 639-1 codes; for x-default use the default locale URL
      languages[locale] = getCanonicalUrl(page, locale);
    }
    languages['x-default'] = getCanonicalUrl(page, siteConfig.defaultLocale);

    // Add one entry per locale
    for (const locale of siteConfig.locales) {
      entries.push({
        url: getCanonicalUrl(page, locale as Locale),
        lastModified: new Date(),
        changeFrequency: page === '/' ? 'weekly' : 'monthly',
        priority: page === '/' ? 1.0 : page.startsWith('/blog/') ? 0.6 : 0.8,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
