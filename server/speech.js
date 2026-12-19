// SPEECH-TO-TEXT. Free option: Groq (Whisper). Other option: Sarvam AI.
// NOTE: written from each provider's public API shape and NOT yet tested with a real key — check their docs if a call fails.
export const hasSpeech = env => !!(env.GROQ_API_KEY || env.SARVAM_API_KEY);
export async function transcribe(buf, { env, contentType = 'audio/webm', lang = 'hi-IN', fetchImpl = fetch }) {
  const fd = new FormData(); fd.append('file', new Blob([buf], { type: contentType }), 'speech.webm');
  if (env.GROQ_API_KEY) {
    fd.append('model', 'whisper-large-v3-turbo'); fd.append('language', lang.slice(0, 2)); fd.append('response_format', 'json');
    fd.append('prompt', 'Kirana dukaan: doodh, dahi, bread, butter, paneer, chini, aata, tel, ghee, pachas, sau, dhai sau, rupaye, rupees, udhaar, hai, nahi hai, dedo, दूध, दही, पचास, सौ, ढाई सौ, रुपये, उधार');   // teaches the speech engine our shop words
    const res = await fetchImpl('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: 'Bearer ' + env.GROQ_API_KEY }, body: fd, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error('Speech service error ' + res.status); return String((await res.json()).text || '');
  }
  if (env.SARVAM_API_KEY) {
    fd.append('model', 'saarika:v2.5'); fd.append('language_code', lang);
    const res = await fetchImpl('https://api.sarvam.ai/speech-to-text', { method: 'POST', headers: { 'api-subscription-key': env.SARVAM_API_KEY }, body: fd, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error('Speech service error ' + res.status); return String((await res.json()).transcript || '');
  }
  return null;
}
