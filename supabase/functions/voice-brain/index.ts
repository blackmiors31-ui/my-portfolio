// Supabase Edge Function: voice-brain (Smart voice mode)
// Needs the secret GEMINI_API_KEY in Supabase (Edge Functions > Secrets). Never put the key in code.
Deno.serve(async (req: Request) => {
  const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return new Response(JSON.stringify({ error: 'not set up' }), { status: 503, headers: { ...CORS, 'Content-Type': 'application/json' } });
  const body0 = await req.json().catch(() => ({}));
  const text = String(body0.text || '').slice(0, 500);
  const history = Array.isArray(body0.history) ? body0.history.slice(-8) : [];
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
  const system = 'You control a phone scanner page by voice. Reply ONLY with JSON: {"reply": "short spoken answer under 30 words", "action": null or one of start, stop, liveness, calibrate, fullscreen, finger_on, finger_off, eye_on, eye_off, settings, history, colour}. Use an action only when the user clearly asks for it.';
  const prompt = system + '\nRecent turns: ' + JSON.stringify(history) + '\nUser said: ' + text;
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
  });
  if (!r.ok) { const detail = (await r.text()).slice(0, 300); return new Response(JSON.stringify({ error: 'model error', status: r.status, detail: detail }), { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } }); }
  const j = await r.json();
  const raw = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts[0].text) || '{}';
  let out;
  try { out = JSON.parse(raw.replace(/```json|```/g, '').trim()); } catch (e) { out = { reply: raw.slice(0, 200), action: null }; }
  return new Response(JSON.stringify(out), { headers: { ...CORS, 'Content-Type': 'application/json' } });
});
