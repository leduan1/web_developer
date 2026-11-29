'use client';

import React from 'react';
import LocalizedLink from './LocalizedLink';
import { useTranslation } from '@/i18n/LanguageContext';
import ScrollReveal from './ScrollReveal';

const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="relative w-full bg-[#0a0a0a] py-20 md:py-32 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 items-start mb-16">
          {/* Left - Heading, email, availability */}
          <ScrollReveal animation="left">
            <h2 className="font-condensed text-5xl md:text-7xl lg:text-8xl text-white uppercase mb-4 leading-none">
              {t('footer.heading') as string}
            </h2>

            {/* Email in giant outline text */}
            <div className="mb-8">
              <a
                href="mailto:info@ledu.cz"
                className="block group"
              >
                <span
                  className="font-condensed text-4xl md:text-6xl lg:text-8xl uppercase leading-none transition-all duration-300"
                  style={{
                    WebkitTextStroke: '1px rgba(255, 255, 255, 0.2)',
                    WebkitTextFillColor: 'transparent',
                    color: 'transparent',
                  }}
                >
                  INFO@LEDU.CZ
                </span>
              </a>
            </div>

            {/* Phone - call me */}
            <div className="mb-8">
              <a
                href="tel:+420777224577"
                className="inline-flex items-baseline gap-3 group"
              >
                <span className="text-white/60 text-xs font-bold uppercase tracking-widest">
                  {t('footer.callMe') as string}
                </span>
                <span className="font-condensed text-2xl md:text-3xl text-white uppercase tracking-wide transition-colors duration-300 group-hover:text-red-400">
                  {t('footer.phone') as string}
                </span>
              </a>
            </div>

            {/* Availability indicator */}
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
              <p className="text-green-400 text-sm">
                {t('footer.availability') as string}
              </p>
            </div>
          </ScrollReveal>

          {/* Right - NAPIŠTE MI circle */}
          <ScrollReveal animation="scale" delay={2} className="flex justify-center lg:justify-end">
            <LocalizedLink
              href="/kontakt"
              className="relative w-44 h-44 md:w-52 md:h-52 rounded-full border border-white/20 flex items-center justify-center text-white font-bold uppercase hover:border-white/60 hover:scale-105 transition-all duration-300"
            >
              <span className="font-condensed text-sm md:text-base tracking-widest">
                {t('footer.writeMe') as string}
              </span>
            </LocalizedLink>
          </ScrollReveal>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col gap-6">
          <nav aria-label={t('header.servicesLabel') as string}>
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-2">
              {t('header.servicesLabel') as string}
            </p>
            <ul className="flex flex-wrap gap-x-6">
              {(t('header.services') as { href: string; label: string }[]).map((service) => (
                <li key={service.href}>
                  <LocalizedLink
                    href={service.href}
                    className="inline-flex items-center min-h-[44px] text-white/60 hover:text-white text-xs font-bold uppercase tracking-widest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {service.label}
                  </LocalizedLink>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-white/60 text-xs">
            {t('footer.companyId') as string}: TODO
            <span aria-hidden="true"> · </span>
            {t('footer.registeredOffice') as string}: TODO
          </p>
          <LocalizedLink
            href="/zasady-ochrany-osobnich-udaju"
            className="inline-flex min-h-[44px] items-center text-xs text-white/60 underline"
          >
            {t('footer.privacy') as string}
          </LocalizedLink>
          <p className="text-white/60 text-xs">
            {t('footer.copyright') as string}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
