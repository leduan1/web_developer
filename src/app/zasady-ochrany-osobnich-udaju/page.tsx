'use client';

import { Header, SideLabels, Footer } from '@/components';
import { useTranslation } from '@/i18n/LanguageContext';

type PrivacyCopy = {
  h1: string;
  intro: string;
  sections: { heading: string; body: string }[];
};

export default function PrivacyPage() {
  const { t } = useTranslation();
  const page = t('pages.privacy') as PrivacyCopy;

  return (
    <main className="min-h-screen bg-black text-white">
      <Header />
      <SideLabels />
      <article id="main" tabIndex={-1} className="scroll-mt-28 px-6 pb-24 pt-40 outline-none md:px-12 md:pt-32">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-condensed text-4xl uppercase leading-none text-white md:text-6xl">{page.h1}</h1>
          <p className="mt-8 text-lg leading-relaxed text-white/70">{page.intro}</p>
          {page.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="mb-3 text-xl font-bold text-white">{section.heading}</h2>
              <p className="leading-relaxed text-white/70">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
      <Footer />
    </main>
  );
}
