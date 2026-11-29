'use client';

import React, { useState } from 'react';
import { Header, SideLabels, Footer } from '@/components';
import PageTitle from '@/components/PageTitle';
import { useTranslation } from '@/i18n/LanguageContext';

export default function ContactPage() {
  const { t } = useTranslation();
  const serviceOptions = t('contactForm.services') as string[];
  const pk = t('pages.kontakt') as Record<string, string>;
  const cf = t('contactForm') as Record<string, string>;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    services: [] as string[],
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  // Starts when /kontakt mounts. The API drops anything faster than 3s
  // (and a raw timestamp), so this has to be the page-open time.
  const [openedAt] = useState(() => Date.now());

  const handleServiceToggle = (service: string) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service],
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    const companyField = new FormData(e.currentTarget).get('company');
    const company = typeof companyField === 'string' ? companyField : '';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          countryCode: '',
          services: formData.services,
          message: formData.message,
          company,
          elapsed: Date.now() - openedAt,
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
      } | null;
      if (!response.ok || result?.success !== true) {
        throw new Error('Failed to send');
      }

      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', services: [], message: '' });
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white overflow-x-hidden">
      <PageTitle translationKey="pages.kontakt.title" />
      <Header />
      <SideLabels />

      <div className="pt-40 md:pt-32 pb-32 px-6 md:px-12">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-condensed text-5xl md:text-7xl text-white uppercase mb-8 leading-none">
            {pk.heading}<br />{pk.headingContinued}
          </h1>

          {/* Call me */}
          <a
            href="tel:+420777224577"
            className="group inline-flex items-center gap-3 mb-12 text-white hover:text-red-400 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <span className="text-sm uppercase tracking-wider text-white/50 group-hover:text-red-400">
              {pk.callLabel}
            </span>
            <span className="font-condensed text-2xl md:text-3xl uppercase tracking-wide">
              {pk.phone}
            </span>
          </a>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Honeypot: off-screen, not display:none, so bots still fill it. */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '-9999px',
                width: '1px',
                height: '1px',
                overflow: 'hidden',
              }}
            >
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                defaultValue=""
              />
            </div>

            {/* Name */}
            <div>
              <label htmlFor="contact-name" className="block text-white text-xs font-bold uppercase tracking-wider mb-2">
                {pk.nameLabel}
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-transparent border-b border-white/20 px-0 py-3 text-white placeholder-white/30 focus:outline-none focus:border-red-500 transition"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="contact-email" className="block text-white text-xs font-bold uppercase tracking-wider mb-2">
                {pk.emailLabel}
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                className="w-full bg-transparent border-b border-white/20 px-0 py-3 text-white placeholder-white/30 focus:outline-none focus:border-red-500 transition"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="contact-phone" className="block text-white text-xs font-bold uppercase tracking-wider mb-2">
                {pk.phoneLabel}
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={formData.phone}
                onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                className="w-full bg-transparent border-b border-white/20 px-0 py-3 text-white placeholder-white/30 focus:outline-none focus:border-red-500 transition"
              />
            </div>

            {/* Services */}
            <div>
              <p id="contact-services-label" className="block text-white text-xs font-bold uppercase tracking-wider mb-4">
                {pk.servicesLabel}
              </p>
              <div className="flex flex-wrap gap-3" role="group" aria-labelledby="contact-services-label">
                {serviceOptions.map((service) => {
                  const pressed = formData.services.includes(service);
                  return (
                    <button
                      key={service}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => handleServiceToggle(service)}
                      className={`px-4 py-2 min-h-[44px] border rounded-full text-sm font-semibold transition ${
                        pressed
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'border-white/30 text-[#e6e6e6] hover:border-white/60'
                      }`}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            <div>
              <label htmlFor="contact-message" className="block text-white text-xs font-bold uppercase tracking-wider mb-2">
                {pk.messageLabel}
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                className="w-full bg-transparent border-b border-white/20 px-0 py-3 text-white placeholder-white/30 focus:outline-none focus:border-red-500 transition resize-none"
                rows={4}
                required
              />
            </div>

            <p className="text-white/60 text-sm">{pk.attachmentsNote}</p>

            {/* Status messages */}
            {submitStatus === 'success' && (
              <div role="status" className="bg-green-500/20 border border-green-500 rounded p-4 text-green-400">
                {cf.successMessage}
              </div>
            )}
            {submitStatus === 'error' && (
              <div role="alert" className="bg-red-500/20 border border-red-500 rounded p-4 text-red-400">
                {cf.errorMessage}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-red-500 text-white px-8 py-3 font-bold uppercase hover:bg-red-600 transition tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? cf.submittingButton : pk.submitButton}
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </main>
  );
}
