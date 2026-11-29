'use client';

import React from 'react';
import Image from 'next/image';
import { Header, SideLabels, Footer } from '@/components';
import PageTitle from '@/components/PageTitle';
import { useTranslation } from '@/i18n/LanguageContext';

export default function AboutPage() {
  const { t } = useTranslation();
  const po = t('pages.oMne') as Record<string, unknown>;
  const bio = po.bio as string[];
  const values = po.values as { title: string; description: string }[];

  return (
    <main className="min-h-screen bg-black text-white overflow-x-hidden">
      <PageTitle translationKey="pages.oMne.title" />
      <Header />
      <SideLabels />

      {/* Hero section */}
      <div id="main" tabIndex={-1} className="scroll-mt-28 pt-40 md:pt-32 pb-20 px-6 md:px-12 outline-none">
        <div className="max-w-7xl mx-auto">
          <h1 className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-white md:text-base">
            {po.h1 as string}
          </h1>
          <p className="text-white/60 text-sm uppercase tracking-wider mb-4">{po.briefHeading as string}</p>
          <p className="font-condensed text-5xl md:text-7xl lg:text-8xl text-white uppercase leading-none mb-4">
            {po.subheading1 as string}
          </p>
          <p className="font-condensed text-5xl md:text-7xl lg:text-8xl text-white uppercase leading-none mb-12">
            {po.subheading2 as string}
          </p>
        </div>
      </div>

      {/* About content */}
      <section className="py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Photo */}
            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <Image
                  src="/images/me.jpg"
                  alt={t('aboutMe.photoAlt') as string}
                  width={1280}
                  height={1920}
                  sizes="(max-width: 1024px) 100vw, 448px"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            </div>

            {/* Text content */}
            <div>
              <h2
                className="text-6xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-8"
                style={{
                  WebkitTextStroke: '1.5px rgba(255, 255, 255, 0.33)',
                  WebkitTextFillColor: 'transparent',
                  color: 'transparent',
                }}
              >
                {po.heading as string}
              </h2>

              {bio.map((paragraph, i) => (
                <p key={i} className={`text-white/70 leading-relaxed ${i < bio.length - 1 ? 'mb-6' : 'mb-8'}`}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values section */}
      <section className="py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-condensed text-3xl md:text-4xl text-white uppercase mb-12">
            {po.valuesHeading as string}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <div key={index} className="border border-white/10 rounded-lg p-6 hover:border-red-500/50 transition">
                <h3 className="text-white font-bold text-lg mb-3">{value.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
