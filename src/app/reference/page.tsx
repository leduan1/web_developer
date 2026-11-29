'use client';

import { Header, SideLabels, Footer } from '@/components';
import References from '@/components/References';
import { allProjects } from '@/components/References';
import PageTitle from '@/components/PageTitle';
import { useTranslation } from '@/i18n/LanguageContext';

export default function ReferencePage() {
  const { t } = useTranslation();

  return (
    <main className="min-h-screen bg-black text-white" style={{ overflowX: 'clip' }}>
      <PageTitle translationKey="pages.reference.title" />
      <Header />
      <SideLabels />
      <div id="main" tabIndex={-1} className="scroll-mt-28 pt-40 md:pt-32 pb-12 px-6 md:px-12 outline-none">
        <div className="max-w-7xl mx-auto">
          <h1 className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-white md:text-base">
            {t('pages.reference.h1') as string}
          </h1>
          <p className="font-condensed text-5xl md:text-7xl lg:text-8xl text-white uppercase leading-none mb-4">
            {t('pages.reference.heading1') as string}
          </p>
          <p className="font-condensed text-5xl md:text-7xl lg:text-8xl text-white uppercase leading-none mb-12">
            {t('pages.reference.heading2') as string}
          </p>
        </div>
      </div>
      <References projects={allProjects} />
      <Footer />
    </main>
  );
}
