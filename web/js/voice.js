// MICROPHONE: the phone's free built-in speech first; if the browser has none, record audio and send it to the server (Groq/Sarvam).
export function createVoice({ onLive, onAutoFinish, onFail, serverSpeech, transcribe }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, buf = '', live = '', timer = null, active = false, mr = null, chunks = [], stream = null;
  const stopRec = () => { active = false; clearTimeout(timer); const r = rec; rec = null; try { r && r.stop(); } catch {} };
  return {
    mode: () => SR ? 'browser' : serverSpeech() ? 'server' : 'none',
    reset() { buf = ''; live = ''; chunks = []; },
    get text() { return (live || buf).trim(); },
    async start(lang, auto) {
      if (SR) { const r = rec = new SR(); r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; r.continuous = true; r.interimResults = true; active = true;
        r.onresult = e => { let it = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) buf += x[0].transcript + ' '; else it += x[0].transcript; }
          live = (buf + it).trim(); onLive(live); clearTimeout(timer); if (auto) timer = setTimeout(onAutoFinish, 2300); };
        r.onend = () => { if (active && rec === r) { try { r.start(); } catch {} } };
        r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { active = false; onFail(); } };
        try { r.start(); } catch {} return true; }
      if (serverSpeech() && navigator.mediaDevices) { try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); mr = new MediaRecorder(stream); chunks = []; mr.ondataavailable = e => chunks.push(e.data); mr.start(); return true; } catch { onFail(); return false; } }
      return false; },
    pause() { if (SR) stopRec(); else if (mr && mr.state === 'recording') mr.pause(); },
    async resume(lang, auto) { if (SR) return this.start(lang, auto); if (mr && mr.state === 'paused') { mr.resume(); return true; } return false; },
    async finish(lang) {
      if (SR) { stopRec(); return this.text; }
      if (mr) { const done = new Promise(r => { mr.onstop = r; }); try { mr.stop(); } catch {} stream?.getTracks().forEach(t => t.stop()); await done;
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); mr = null; return await transcribe(blob, lang); }
      return ''; },
    cancel() { stopRec(); try { mr?.stop(); } catch {} stream?.getTracks().forEach(t => t.stop()); mr = null; },
  };
}
