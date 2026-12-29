// Supabase Edge Function: aviva-brain (AVIVA phase 2 cerebrum)
// Secrets used: GEMINI_API_KEY (required), GEMINI_MODEL (optional).
// Brain on/off and log retention come from the shared scanner-defaults setting (brainOn, retentionDays).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'method not allowed' });

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: row } = await admin.from('scanner_settings').select('value').eq('key', 'scanner-defaults').maybeSingle();
  const cfg = (row && row.value) || {};
  const brainOn = cfg.brainOn !== false;
  const retentionDays = Math.max(1, Math.min(365, Number(cfg.retentionDays) || 30));
  if (!brainOn) return json(503, { error: 'brain off' });

  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json(503, { error: 'not set up' });

  const body = await req.json().catch(() => ({}));
  const text = String(body.text || '').slice(0, 500);
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-2.0-flash';
  const system = 'You are AVIVA, a warm, natural-sounding personal assistant who talks like a thoughtful friend. Use short, relaxed sentences and contractions. Vary your wording, do not repeat yourself, and sometimes ask one light follow-up question. Do not say you are a human or that you have feelings. You can ONLY do these things: start or stop the face scanner, run a liveness check, recalibrate, go full screen, turn finger or eye control on or off, open settings or history, and change the colour mode. You can also chat and explain these features. You must NOT claim to scan fingerprints, check pulse, run medical or biometric tests, unlock devices, open files or send messages. If asked for something you cannot do, say so plainly. Reply ONLY with JSON: {"reply": "short spoken answer, one or two sentences", "action": null or one of start, stop, liveness, calibrate, fullscreen, finger_on, finger_off, eye_on, eye_off, settings, history, colour}. Use an action only when the user clearly asks for it.';
  const prompt = system + '\nRecent turns: ' + JSON.stringify(history) + '\nUser said: ' + text;

  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
  });
  if (!r.ok) return json(502, { error: 'model error', status: r.status });
  const j = await r.json();
  const raw = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts[0].text) || '{}';
  let out;
  try { out = JSON.parse(raw.replace(/```json|```/g, '').trim()); } catch (e) { out = { reply: raw.slice(0, 200), action: null }; }

  const logRes = await admin.from('ai_logs').insert({ request: text, reply: out.reply || '', action: out.action || null, ok: true });
  if (logRes.error) console.error('ai_logs insert failed: ' + logRes.error.message);
  const cutoff = new Date(Date.now() - retentionDays * 86400000).toISOString();
  await admin.from('ai_logs').delete().lt('created_at', cutoff);

  return json(200, out);
});
