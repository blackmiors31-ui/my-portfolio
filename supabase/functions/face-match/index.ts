// Supabase Edge Function: face-match (vendor: AWS Rekognition)
// OFF by default. It refuses every request until ALL of these are true:
//   1. Secrets AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and AWS_REGION are set in Supabase (never in code).
//   2. Secret FACE_FEATURE_ENABLED is set to "on" (admin decision).
//   3. Secret FACE_CONSENT_REVIEWED is set to "yes" (the consent wording has been legally reviewed).
// No face data is stored or processed by this file yet. It only checks the switches and the caller.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json(405, { error: 'method not allowed' });

  const enabled = Deno.env.get('FACE_FEATURE_ENABLED') === 'on';
  const reviewed = Deno.env.get('FACE_CONSENT_REVIEWED') === 'yes';
  const awsReady = !!(Deno.env.get('AWS_ACCESS_KEY_ID') && Deno.env.get('AWS_SECRET_ACCESS_KEY') && Deno.env.get('AWS_REGION'));
  if (!enabled || !reviewed || !awsReady) {
    return json(503, { error: 'face matching is switched off' });
  }

  const auth = req.headers.get('Authorization') || '';
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: userData, error: userErr } = await sb.auth.getUser();
  if (userErr || !userData.user) return json(401, { error: 'sign in first' });

  return json(501, { error: 'face matching is not built yet' });
});
