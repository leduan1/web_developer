import { NextRequest, NextResponse } from 'next/server';

/**
 * Real visitors need longer than this to open /kontakt and fill the form.
 * `openedAt` is captured when the page mounts, so a person clearing the
 * fields is past this threshold. Anything faster is treated as a bot.
 */
export const MIN_ELAPSED_MS = 3_000;

/**
 * A person can leave the tab open and come back. A bot that sends
 * `Date.now()` as `elapsed` is still far above this (a timestamp is ~1e12).
 */
export const MAX_ELAPSED_MS = 7 * 24 * 60 * 60 * 1000;

export const CONTACT_FAILURE_MESSAGE =
  'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, nebo napište na info@ledu.cz.';

const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactSubmission = {
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  services: string[];
  message: string;
};

export type ContactEmail = {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  html: string;
};

export type ContactDeps = {
  saveContactSubmission: (
    data: ContactSubmission
  ) => Promise<{ saved: boolean }>;
  sendEmail: (payload: ContactEmail) => Promise<{ error: unknown }>;
};

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function failure() {
  return NextResponse.json(
    { success: false, error: CONTACT_FAILURE_MESSAGE },
    { status: 500 }
  );
}

export async function handleContactPost(
  request: NextRequest,
  deps: ContactDeps
) {
  try {
    const data = await request.json();
    const { name, email, phone, countryCode, services, message } = data;
    const { company: honeypot, elapsed } = data;

    // Bots fill the hidden company field. Humans never see it.
    if (honeypot) {
      return NextResponse.json({ success: true });
    }

    // Missing, too fast, or absurd (a raw timestamp) — fail closed, quietly.
    if (
      typeof elapsed !== 'number' ||
      !Number.isFinite(elapsed) ||
      elapsed < MIN_ELAPSED_MS ||
      elapsed > MAX_ELAPSED_MS
    ) {
      return NextResponse.json({ success: true });
    }

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      name.trim().length < 2 ||
      name.length > 100 ||
      !EMAIL_RE.test(email) ||
      email.length > 150 ||
      message.trim().length < 2 ||
      message.length > 5000
    ) {
      return NextResponse.json(
        { success: false, error: 'Neplatný formulář.' },
        { status: 400 }
      );
    }

    // Several links are usually spam. Tell the sender it did not go through
    // instead of answering with a fake thank-you.
    const linkCount = (message.match(/https?:\/\/|www\./gi) || []).length;
    if (linkCount > 2) {
      return NextResponse.json(
        { success: false, error: 'Neplatný formulář.' },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: 'Příliš mnoho odeslání. Zkuste to později.' },
        { status: 429 }
      );
    }

    const submission: ContactSubmission = {
      name,
      email,
      phone: typeof phone === 'string' ? phone : '',
      countryCode: typeof countryCode === 'string' ? countryCode : '',
      services: Array.isArray(services)
        ? services.filter((item): item is string => typeof item === 'string')
        : [],
      message,
    };

    let saved = false;
    try {
      const result = await deps.saveContactSubmission(submission);
      saved = result.saved === true;
    } catch (dbError) {
      console.error('Supabase save error:', dbError);
    }

    let sent = false;
    try {
      const { error: emailError } = await deps.sendEmail({
        from: 'LEDU web <web@ledu.cz>',
        to: ['info@ledu.cz', 'jirka.leanh@gmail.com'],
        replyTo: email,
        subject: `Nová zpráva z webu od ${name}`,
        html: `
        <h2>Nová zpráva z kontaktního formuláře</h2>
        <table style="border-collapse: collapse; width: 100%;">
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Jméno</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${esc(name)}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Email</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${esc(email)}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Telefon</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${esc(submission.countryCode)}${esc(submission.phone)}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Služby</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${esc(submission.services.join(', '))}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Zpráva</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${esc(message).replace(/\n/g, '<br>')}</td></tr>
        </table>
      `,
      });

      if (emailError) {
        console.error('Resend error:', emailError);
      } else {
        sent = true;
      }
    } catch (emailException) {
      console.error('Resend exception:', emailException);
    }

    // The visitor may see "thank you" only when the message landed somewhere:
    // the database, the inbox, or both. If neither worked, say so.
    if (!saved && !sent) {
      console.error('Contact submission was neither saved nor emailed', {
        name,
        email,
      });
      return failure();
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return failure();
  }
}
