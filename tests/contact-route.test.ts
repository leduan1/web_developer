import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NextRequest } from 'next/server';
import {
  CONTACT_FAILURE_MESSAGE,
  MAX_ELAPSED_MS,
  MIN_ELAPSED_MS,
  handleContactPost,
  type ContactDeps,
  type ContactEmail,
} from '../src/lib/handle-contact';

let ipSeq = 0;

function nextIp(): string {
  ipSeq += 1;
  return `203.0.113.${ipSeq}`;
}

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Jana Nováková',
    email: 'jana@example.com',
    phone: '777111222',
    countryCode: '+420',
    services: ['Webová stránka'],
    message: 'Dobrý den, potřebuji nový web.',
    company: '',
    elapsed: 12_000,
    ...overrides,
  };
}

function recordingDeps(
  behavior: {
    saved?: boolean;
    saveError?: Error;
    emailError?: unknown;
    sendError?: Error;
  } = {}
) {
  const calls = {
    save: 0,
    send: 0,
    email: null as ContactEmail | null,
  };

  const deps: ContactDeps = {
    saveContactSubmission: async () => {
      calls.save += 1;
      if (behavior.saveError) throw behavior.saveError;
      return { saved: behavior.saved !== false };
    },
    sendEmail: async (payload) => {
      calls.send += 1;
      calls.email = payload;
      if (behavior.sendError) throw behavior.sendError;
      return { error: behavior.emailError ?? null };
    },
  };

  return { calls, deps };
}

async function post(
  body: unknown,
  deps: ContactDeps,
  ip = nextIp()
) {
  const request = new NextRequest('http://localhost/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const response = await handleContactPost(request, deps);
  const json = (await response.json()) as { success?: boolean; error?: string };
  return { status: response.status, json };
}

async function withCapturedErrors<T>(fn: () => Promise<T>) {
  const logs: unknown[][] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    logs.push(args);
  };
  try {
    return { result: await fn(), logs };
  } finally {
    console.error = original;
  }
}

describe('POST /api/contact', { concurrency: false }, () => {
  it('silently accepts a missing elapsed and does not deliver', async () => {
    const { calls, deps } = recordingDeps();
    const { status, json } = await post(validBody({ elapsed: undefined }), deps);

    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(calls.save, 0);
    assert.equal(calls.send, 0);
  });

  it('silently accepts a filled honeypot and does not deliver', async () => {
    const { calls, deps } = recordingDeps();
    const { status, json } = await post(
      validBody({ company: 'Spam Corp' }),
      deps
    );

    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(calls.save, 0);
    assert.equal(calls.send, 0);
  });

  it('delivers a human submission at and above the 3s threshold', async () => {
    assert.equal(MIN_ELAPSED_MS, 3_000);

    for (const elapsed of [MIN_ELAPSED_MS, 12_000]) {
      const { calls, deps } = recordingDeps();
      const { status, json } = await post(validBody({ elapsed }), deps);

      assert.equal(status, 200);
      assert.equal(json.success, true);
      assert.equal(calls.save, 1);
      assert.equal(calls.send, 1);
      assert.equal(calls.email?.replyTo, 'jana@example.com');
      assert.equal(calls.email?.subject, 'Nová zpráva z webu od Jana Nováková');
      assert.deepEqual(calls.email?.to, [
        'info@ledu.cz',
        'jirka.leanh@gmail.com',
      ]);
      assert.match(calls.email?.html ?? '', /Dobrý den, potřebuji nový web\./);
    }
  });

  it('treats a too-fast or timestamp elapsed as a bot', async () => {
    for (const elapsed of [MIN_ELAPSED_MS - 1, Date.now(), MAX_ELAPSED_MS + 1]) {
      const { calls, deps } = recordingDeps();
      const { status, json } = await post(validBody({ elapsed }), deps);

      assert.equal(status, 200);
      assert.equal(json.success, true);
      assert.equal(calls.save, 0);
      assert.equal(calls.send, 0);
    }
  });

  it('still delivers when the tab stayed open for hours', async () => {
    const threeHours = 3 * 60 * 60 * 1000;
    assert.ok(threeHours > 2 * 60 * 60 * 1000);
    assert.ok(threeHours < MAX_ELAPSED_MS);

    const { calls, deps } = recordingDeps();
    const { status, json } = await post(validBody({ elapsed: threeHours }), deps);

    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(calls.save, 1);
    assert.equal(calls.send, 1);
  });

  it('does not thank the sender when the message is mostly links', async () => {
    const allowed = recordingDeps();
    const twoLinks = await post(
      validBody({
        message: 'Podívejte se na https://a.example a https://b.example',
      }),
      allowed.deps
    );
    assert.equal(twoLinks.status, 200);
    assert.equal(twoLinks.json.success, true);
    assert.equal(allowed.calls.send, 1);

    const { calls, deps } = recordingDeps();
    const { status, json } = await post(
      validBody({
        message: 'Podívejte se na https://a.example https://b.example https://c.example',
      }),
      deps
    );

    assert.equal(status, 400);
    assert.equal(json.success, false);
    assert.equal(calls.save, 0);
    assert.equal(calls.send, 0);
  });

  it('returns a generic error when both save and send fail', async () => {
    const secret = 'sk_live_SUPER_SECRET';
    const { deps } = recordingDeps({
      saveError: new Error(`db down ${secret}`),
      sendError: new Error(`resend down ${secret}`),
    });

    const { result, logs } = await withCapturedErrors(() => post(validBody(), deps));

    assert.equal(result.status, 500);
    assert.equal(result.json.success, false);
    assert.equal(result.json.error, CONTACT_FAILURE_MESSAGE);
    assert.equal(JSON.stringify(result.json).includes(secret), false);
    assert.ok(logs.length > 0);
  });

  it('returns a generic error when Resend reports a failure and nothing was saved', async () => {
    const secret = 'Invalid API key details';
    const { deps } = recordingDeps({
      saved: false,
      emailError: { message: secret },
    });

    const { result } = await withCapturedErrors(() => post(validBody(), deps));

    assert.equal(result.status, 500);
    assert.equal(result.json.success, false);
    assert.equal(result.json.error, CONTACT_FAILURE_MESSAGE);
    assert.equal(JSON.stringify(result.json).includes(secret), false);
  });

  it('succeeds when the email is sent even if the database save fails', async () => {
    const { calls, deps } = recordingDeps({
      saveError: new Error('rls'),
    });

    const { result } = await withCapturedErrors(() => post(validBody(), deps));

    assert.equal(result.status, 200);
    assert.equal(result.json.success, true);
    assert.equal(calls.send, 1);
  });

  it('succeeds when the row is saved even if the email fails', async () => {
    const { calls, deps } = recordingDeps({
      emailError: { message: 'quota' },
    });

    const { result } = await withCapturedErrors(() => post(validBody(), deps));

    assert.equal(result.status, 200);
    assert.equal(result.json.success, true);
    assert.equal(calls.save, 1);
    assert.equal(calls.send, 1);
  });

  it('does not leak a JSON parse error to the client', async () => {
    const { deps } = recordingDeps();
    const { result } = await withCapturedErrors(() => post('{', deps));

    assert.equal(result.status, 500);
    assert.equal(result.json.success, false);
    assert.equal(result.json.error, CONTACT_FAILURE_MESSAGE);
    assert.equal(JSON.stringify(result.json).includes('SyntaxError'), false);
  });
});
