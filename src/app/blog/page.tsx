'use client';

import { Header, SideLabels, Footer } from '@/components';
import LocalizedLink from '@/components/LocalizedLink';
import PageTitle from '@/components/PageTitle';
import { useTranslation } from '@/i18n/LanguageContext';

export default function BlogPage() {
  const { t } = useTranslation();
  const pb = t('pages.blog') as Record<string, unknown>;
  const posts = pb.posts as { title: string; date: string; excerpt: string; slug: string }[];
  const readMore = pb.readMoreButton as string;

  return (
    <main className="min-h-screen bg-black text-white overflow-x-hidden">
      <PageTitle translationKey="pages.blog.title" />
      <Header />
      <SideLabels />
      <div className="pt-40 md:pt-32 pb-20">
        <div id="main" tabIndex={-1} className="scroll-mt-28 max-w-6xl mx-auto px-6 md:px-12 outline-none">
          <h1 className="font-condensed text-5xl md:text-6xl text-white uppercase mb-4">{pb.h1 as string}</h1>
          <p className="text-white/70 mb-8 text-lg">
            {pb.description as string}
          </p>
          <nav aria-label={t('header.servicesLabel') as string} className="mb-16">
            <ul className="flex flex-wrap gap-x-6">
              {(t('header.services') as { href: string; label: string }[]).map((service) => (
                <li key={service.href}>
                  <LocalizedLink
                    href={service.href}
                    className="inline-flex items-center min-h-[44px] text-white/70 hover:text-white text-sm font-bold uppercase tracking-widest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {service.label}
                  </LocalizedLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <article
                key={index}
                className="bg-white/5 border border-white/10 rounded-lg p-8 hover:border-red-500/50 transition group"
              >
                <p className="text-white/60 text-xs uppercase mb-3">{post.date}</p>
                <h2 className="font-condensed text-2xl text-white uppercase mb-4 group-hover:text-red-500 transition">
                  {post.title}
                </h2>
                <p className="text-white/70 mb-6 leading-relaxed">{post.excerpt}</p>
                <LocalizedLink
                  href={`/blog/${post.slug}`}
                  className="text-red-500 hover:text-red-400 font-bold uppercase text-xs flex items-center gap-2 transition"
                >
                  {readMore}
                  <span>→</span>
                </LocalizedLink>
              </article>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
