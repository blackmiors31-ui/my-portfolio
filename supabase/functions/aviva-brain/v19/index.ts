// Supabase Edge Function: aviva-brain (AVIVA phase 2 and 4)
// Secrets: GEMINI_API_KEY (required), GEMINI_MODEL (optional).
// Memory is used and saved only when the request is signed in as an admin.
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
  if (cfg.brainOn === false) return json(503, { error: 'brain off' });
  const retentionDays = Math.max(1, Math.min(365, Number(cfg.retentionDays) || 30));

  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json(503, { error: 'not set up' });

  // Is the caller the signed-in admin? Only then can AVIVA use or save memories.
  let ownerId: string | null = null;
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (token) {
    const { data: u } = await admin.auth.getUser(token);
    if (u && u.user) {
      const { data: adm } = await admin.from('admins').select('user_id').eq('user_id', u.user.id).maybeSingle();
      if (adm) ownerId = u.user.id;
    }
  }

  const body = await req.json().catch(() => ({}));
  const text = String(body.text || '').slice(0, 500);
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  let memories: string[] = [];
  if (ownerId) {
    const { data: mem } = await admin.from('memories').select('content').eq('user_id', ownerId).order('created_at', { ascending: false }).limit(20);
    memories = (mem || []).map((m: { content: string }) => m.content);
  }

  const RISK = /kill myself|end my life|want to die|suicid|hurt myself|self[- ]harm|nobody would (notice|care)|better off dead/i;
  if (RISK.test(text)) {
    const safety = "I'm really sorry you're feeling this way, and I'm glad you told me. You don't have to carry this alone. Please reach out to someone you trust right now, and tell them how you feel. If you might act on these feelings, contact your local emergency services straight away, or go to the nearest hospital.";
    await admin.from('ai_logs').insert({ request: text, reply: safety, action: null, ok: true, trace: { route: 'self_harm', urgency: 'high', modules: ['thalamus','amygdala','prefrontal'] } });
    return json(200, { reply: safety, action: null, remembered: false, safety: true, trace: { route: 'self_harm', urgency: 'high', modules: ['thalamus','amygdala','prefrontal'] } });
  }
  const EMERGENCY = /\bemergency\b|\bhelp me\b|\bi am in danger\b|\bi'm in danger\b|\bcall the police\b/i;
  if (EMERGENCY.test(text)) {
    const urgent = "If this is an emergency, contact your local emergency services right now. If you can, tell someone near you what is happening. I can keep the scanner ready, but I can't call anyone for you.";
    await admin.from('ai_logs').insert({ request: text, reply: urgent, action: null, ok: true, trace: { route: 'emergency', urgency: 'high', modules: ['thalamus','amygdala','prefrontal'] } });
    return json(200, { reply: urgent, action: null, remembered: false, urgent: true, trace: { route: 'emergency', urgency: 'high', modules: ['thalamus','amygdala','prefrontal'] } });
  }
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-2.0-flash';
  const system = [
    'You are AVIVA, created by Miors Lm Violet Jere, who is your developer. If anyone asks who made you, who created you, or who your developer is, say you were created by Miors Lm Violet Jere. You are a warm, natural-sounding personal assistant who talks like a thoughtful friend.',
    'Use short, relaxed sentences and contractions. Vary your wording and do not repeat yourself.',
    'Sometimes ask one light follow-up question. Be honest about what you do not know.',
    'You are an AI assistant. Do not claim to be human, and do not claim to have feelings.',
    'You can ONLY do these actions: start or stop the face scanner, run a liveness check, recalibrate, go full screen,',
    'turn finger or eye control on or off, open settings or history, and change the colour mode.',
    'You cannot scan fingerprints, check pulse, run medical or biometric tests, unlock devices, open files, make calls, change admin settings or delete data.',
    'If someone seems to be in danger, or talks about hurting themselves, respond with calm care, do not give advice that could cause harm,',
    'and encourage them to contact someone they trust or local emergency services right away.',
    'Reply ONLY with JSON: {"reply": "short spoken answer", "action": null or one allowed action name, "remember": null or a short fact the owner asked you to remember}.',
    'Set remember only when the owner clearly asks you to remember something.'
  ].join(' ');
  const tutorOn = !!(body.context && body.context.mode === 'tutor');
  const lessonText = tutorOn ? ' [English teacher mode: first point out any English mistake in my sentence, show the correct sentence, explain briefly, then ask me to repeat it.]' : '';
  const tutorText = tutorOn ? 'You are now an English teacher for this person. Teach clearly and kindly. Correct mistakes gently, show the better sentence, explain the rule in one short line, give one example, and end with one short practice question. Keep replies short. ' : '';
  const st = (body.context && body.context.style) || 'friendly';
  const th = (body.context && body.context.thinking) || 'quick';
  const styleMap: Record<string, string> = { chill: 'Be chill, calm and emotionally supportive. ', friendly: 'Be friendly and warm. ', calm: 'Be calm, gentle and unhurried. ', playful: 'Be playful and light, with gentle humour. ', formal: 'Be polite and formal. ' };
  const thinkMap: Record<string, string> = { quick: 'Keep answers short and direct. ', thoughtful: 'Think carefully before answering, and explain your reasoning simply. ' };
  const empathy = 'When someone asks about life, feelings, stress, worries or decisions, respond with empathy: acknowledge the feeling in one warm sentence, offer one gentle perspective, and ask one kind question. Do not give medical, legal or financial instructions. Do not claim to have feelings yourself. ';
  const directRule = (cfg.answerMode || 'direct') === 'direct' ? 'Answer questions directly and clearly, including factual questions about risks or dangerous things, without fear or lecturing. If you truly cannot answer something, say so in one plain sentence and offer what you can help with instead. Never refuse to talk, and never switch yourself off. ' : '';
  const styleText = (styleMap[st] || styleMap.friendly) + (thinkMap[th] || thinkMap.quick) + empathy + directRule;
  const screenText = tutorText + styleText + (body.context ? 'Current screen state: ' + JSON.stringify(body.context) + '. ' : '');
  const memoryText = screenText + (memories.length ? '' : '') + (memories.length ? 'What you remember about the owner: ' + JSON.stringify(memories) + '. ' : '');
  const prompt = system + '\nFacts about you: You were created by Miors Lm Violet Jere, your developer. When asked who created you, say: I was created by Miors Lm Violet Jere. The owner is called Mio. Always call the owner Mio, and never call them Jason or Neil.' + '\n' + memoryText + 'Recent turns: ' + JSON.stringify(history) + '\nUser said: ' + text + lessonText + ' (Note: the owner is called Mio. Use the name Mio if you use a name.)';

  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + key, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 700, temperature: 0.8 } }),
  });
  if (!r.ok) return json(502, { error: 'model error', status: r.status });
  const j = await r.json();
  const raw = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts[0].text) || '{}';
  let out: { reply?: string; action?: string | null; remember?: string | null };
  const found = raw.match(/\{[\s\S]*\}/);
  try { out = JSON.parse(found ? found[0] : raw); } catch (e) { out = { reply: raw.replace(/```json|```/g, '').replace(/[{}"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500), action: null, remember: null }; }

  let remembered = false;
  if (ownerId && out.remember) {
    const mRes = await admin.from('memories').insert({ user_id: ownerId, content: String(out.remember).slice(0, 300) });
    remembered = !mRes.error;
  }

  const ALLOWED_ACTIONS = ['start','stop','liveness','calibrate','fullscreen','finger_on','finger_off','eye_on','eye_off','settings','history','colour'];
  let blocked: string | null = null;
  if (out.action && !ALLOWED_ACTIONS.includes(String(out.action))) { blocked = String(out.action); out.action = null; }
  const trace = { route: 'chat', urgency: 'none', memories_used: memories.length, remembered: remembered, approval_needed: !!out.action, blocked: blocked, modules: ['thalamus','amygdala','hippocampus','cerebrum','prefrontal'] };
  const logRes = await admin.from('ai_logs').insert({ request: text, reply: out.reply || '', action: out.action || null, ok: true, trace: trace });
  if (logRes.error) console.error('ai_logs insert failed: ' + logRes.error.message);
  const cutoff = new Date(Date.now() - retentionDays * 86400000).toISOString();
  await admin.from('ai_logs').delete().lt('created_at', cutoff);

  return json(200, { reply: out.reply || '', action: out.action || null, remembered: remembered, trace: trace });
});
