import { NextRequest } from 'next/server';
import { Resend } from 'resend';
import { handleContactPost } from '@/lib/handle-contact';
import { saveContactSubmission } from '@/lib/supabase';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function POST(request: NextRequest) {
  return handleContactPost(request, {
    saveContactSubmission,
    sendEmail: async (payload) => {
      const { error } = await getResend().emails.send(payload);
      return { error };
    },
  });
}
