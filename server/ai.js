// AI FALLBACK: only used when the rule-based brain finds nothing in a sentence that looks relevant.
import { ITEMS } from '../core/lexicon.js'; import { validateActions } from '../core/validate.js';
const SYSTEM = `You convert a small-shop owner's spoken sentence (Hindi, Hinglish or English) into ledger actions. Reply with ONLY a JSON array, no prose.
Action shapes: {"type":"sale","item":ID,"qty":number,"amt":number|null} | {"type":"missed","item":ID} | {"type":"udhaar","name":string,"amt":number|null} | {"type":"settle","name":string,"amt":number|null} | {"type":"undo"}.
Known item IDs: ${ITEMS.map(i => i.id).join(', ')}. For other items use a short lowercase English word as ID.
Rules: "missed" = customer asked for something the shop did not have. "nahi chahiye" / "abhi nahi" (customer declines) => []. Never invent amounts: use null if the sentence has no price. If nothing should be logged reply [].
If several items share ONE total price ("2 doodh 1 dahi 120 hue", "dono 100"), return ONE sale action: {"type":"sale","lines":[{"item":ID,"qty":n},...],"amt":total}. A price quoted ("doodh 60 ka hai") is not a sale until the customer asks for a quantity. Questions ("doodh hai?", "kitne ka hai?") log nothing.
Pricing rules: "N rupees ki/ka/ke" right after an item means the TOTAL price for that quantity; it is per-unit only if "each", "per", "har", "prati" or "per kilo" is said. Quantities can be fractions: aadha=0.5, sawa=1.25, dedh=1.5, dhai=2.5, paune=0.75, saadhe teen=3.5, sau=100. If several items share one price, split it across them.
A request followed by "nahi tha / nahi hai" is a "missed" action, not a sale. "N customers asked for X" = N "missed" actions. Several items given on credit = ONE udhaar with the total.
Examples: "aadha kilo chini dedo, 25 rupees ki" => [{"type":"sale","item":"sugar","qty":0.5,"amt":25}] ; "sharma ji ko 2 doodh udhaar" => [{"type":"udhaar","name":"Sharma","amt":null}] ; "abhi nahi chahiye" => [].`;
export const hasAI = env => !!(env.GEMINI_API_KEY || env.ANTHROPIC_API_KEY);
const clean = raw => { try { return validateActions(JSON.parse(String(raw).replace(/```json|```/g, '').trim())); } catch { return []; } };
// Free option: Google Gemini. Paid option: Anthropic Claude. Gemini is used first if its key is present.
export async function aiUnderstand(text, { env, fetchImpl = fetch }) {
  const t = String(text).slice(0, 500);
  if (env.GEMINI_API_KEY) {
    const model = env.AI_MODEL || 'gemini-2.0-flash';
    const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(9000),
      headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: 'user', parts: [{ text: t }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 500, temperature: 0 } }) });
    if (!res.ok) throw new Error('AI service error ' + res.status);
    const j = await res.json(); return clean(j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '[]');
  }
  if (env.ANTHROPIC_API_KEY) {
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(9000),
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 500, system: SYSTEM, messages: [{ role: 'user', content: t }] }) });
    if (!res.ok) throw new Error('AI service error ' + res.status);
    const j = await res.json(); return clean((j.content || []).map(c => c.text || '').join(''));
  }
  return null;
}
