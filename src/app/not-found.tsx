'use client';

import { Header, Footer } from '@/components';
import LocalizedLink from '@/components/LocalizedLink';
import { useTranslation } from '@/i18n/LanguageContext';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <main className="min-h-screen bg-black text-white">
      <Header />
      <div id="main" tabIndex={-1} className="scroll-mt-28 px-6 pb-24 pt-40 outline-none md:px-12 md:pt-32">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-condensed text-5xl uppercase leading-none text-white md:text-7xl">
            {t('notFound.title') as string}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/70">{t('notFound.text') as string}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <LocalizedLink
              href="/"
              className="inline-flex min-h-[44px] items-center bg-red-600 px-6 font-bold uppercase tracking-wider text-white"
            >
              {t('notFound.home') as string}
            </LocalizedLink>
            <LocalizedLink
              href="/kontakt"
              className="inline-flex min-h-[44px] items-center border border-white px-6 font-bold uppercase tracking-wider text-white"
            >
              {t('notFound.contact') as string}
            </LocalizedLink>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
