import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

/**
 * Save a contact form submission to Supabase
 */
export async function saveContactSubmission(data: {
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  services: string[];
  message: string;
  fileName?: string;
}) {
  if (!supabase) {
    console.error('Supabase not configured — contact submission was not saved');
    return { saved: false };
  }

  // No `.select()`: the contacts table only has an INSERT policy, so asking
  // PostgREST to return the row fails the whole request and nothing is stored.
  const { error } = await supabase.from('contacts').insert([
    {
      name: data.name,
      email: data.email,
      phone: `${data.countryCode ?? ''}${data.phone ?? ''}`,
      services: Array.isArray(data.services) ? data.services.join(', ') : '',
      message: data.message,
      file_name: data.fileName,
      created_at: new Date().toISOString(),
    },
  ]);

  if (error) {
    console.error('Supabase insert error:', error);
    return { saved: false };
  }

  return { saved: true };
}

/**
 * Upload a file to Supabase Storage
 */
export async function uploadContactFile(file: File, contactId: string) {
  if (!supabase) {
    console.warn('Supabase not configured — file upload skipped');
    return { success: true, data: null };
  }

  const fileName = `contacts/${contactId}/${file.name}`;
  const { data, error } = await supabase.storage
    .from('contact-files')
    .upload(fileName, file);

  if (error) throw new Error(error.message);
  return { success: true, data };
}
