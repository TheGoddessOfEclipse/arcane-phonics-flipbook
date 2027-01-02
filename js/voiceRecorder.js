/**
 * Arcane Phonics Grimoire - Teacher Custom Voice Recorder & Persistent Store (v2)
 *
 * Major Upgrades:
 * 1. Click-Proof RMS Energy Silence Trimmer: ignores start/stop mouse-click spikes and dead air,
 *    producing razor-sharp phoneme clips (typically 0.15s–0.45s) with zero trailing gap.
 * 2. Zero-Latency Web Audio AudioBuffer Playback: replaces slow HTML <audio> element startup &
 *    onended lag (~300ms per card) with <2ms Web Audio BufferSource scheduling!
 * 3. Compact 22.05kHz Mono WAV encoding (~10–18 KB per clip) — ideal for IndexedDB AND Firebase Firestore!
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  const DB_NAME = 'ArcanePhonicsVoiceDB';
  const STORE_NAME = 'voices';
  const DB_VERSION = 1;
  const TARGET_SR = 22050;

  let dbPromise = null;
  const memoryCache = new Map(); // voiceKey -> { blob, buffer, duration, updatedAt }
  const changeListeners = [];

  // ==================== VOICE KEY RESOLUTION ====================
  function getVoiceKey(item, contextualOverride) {
    if (!item || !item.text) return null;
    const t = item.text.toLowerCase();
    if (contextualOverride && contextualOverride.ipa === '/ə/') return 'g:schwa';
    if (t === 'ed' && contextualOverride) {
      if (contextualOverride.ipa === '/t/') return 'g:ed_t';
      if (contextualOverride.ipa === '/d/') return 'g:ed_d';
      if (contextualOverride.ipa === '/ɪd/') return 'g:ed_id';
    }
    if (t === 's' && contextualOverride && contextualOverride.ipa === '/z/') return 'g:s_z';
    if (contextualOverride && contextualOverride.boosted) return `g:${t}_long`;
    if (contextualOverride && contextualOverride.ipa === '/ʃ/' && (t === 'c' || t === 't' || t === 's' || t === 'sc')) return `g:${t}_sh`;
    if (contextualOverride && contextualOverride.ipa === '/s/' && t === 'sc') return 'g:sc_s';
    if (contextualOverride && contextualOverride.ipa === '/tʃ/' && t === 't') return 'g:t_ch';
    if (contextualOverride && contextualOverride.ipa === '/dʒ/' && t === 'd') return 'g:d_j';
    if (contextualOverride && contextualOverride.ipa === '/ʒ/' && t === 's') return 'g:s_zh';
    if (contextualOverride && contextualOverride.ipa === '/s/' && t === 'c') return 'g:c_soft';
    if (contextualOverride && contextualOverride.ipa === '/dʒ/' && t === 'g') return 'g:g_soft';
    if (t === 'ch' && contextualOverride) {
      if (contextualOverride.ipa === '/k/') return 'g:ch_k';
      if (contextualOverride.ipa === '/ʃ/') return 'g:ch_sh';
    }
    if (t === 'rch' && contextualOverride && contextualOverride.ipa === '/rk/') return 'g:rch_rk';
    if (item.cat === 'short_vowel' && t === 'y') return 'g:y_short';
    if (item.cat === 'suffix' && t === 'y') return 'g:y_suffix';
    if (item.cat === 'consonant' && t === 'x' && item.ipa === '/z/') return 'g:x_init';
    if (item.cat === 'silent' && t === 'mn' && item.ipa === '/n/') return 'g:mn_init';
    if (item.cat === 'blend' && t === 'pt') return 'g:pt_end';
    if (item.cat === 'blend' && t === 'ps') return 'g:ps_end';
    return `g:${t}`;
  }

  function getVoiceDisplayInfo(item, contextualOverride) {
    const key = getVoiceKey(item, contextualOverride);
    const t = item ? item.text : '';
    let label = t;
    let subtitle = item ? `${item.ipa} · ${item.example || ''}` : '';

    if (contextualOverride && contextualOverride.ipa === '/ə/') {
      label = '弱化母音 /ə/ (Schwa)';
      subtitle = '/ə/ · 錄製一次即套用於所有多音節弱化母音！';
    } else if (contextualOverride && contextualOverride.boosted && item) {
      label = `${t} (長母音)`;
      subtitle = `${item.longIpa || item.ipa} · Magic E / 開音節長音`;
    } else if (contextualOverride && contextualOverride.morphLabel) {
      label = `${t} (${contextualOverride.ipa})`;
      subtitle = `${contextualOverride.morphLabel} · 特殊情境變音`;
    } else if (contextualOverride && contextualOverride.ipa === '/s/' && t === 'c') {
      label = 'c (軟音)';
      subtitle = '/s/ · Soft C';
    } else if (contextualOverride && contextualOverride.ipa === '/dʒ/' && t === 'g') {
      label = 'g (軟音)';
      subtitle = '/dʒ/ · Soft G';
    }
    return { key, label, subtitle };
  }

  // ==================== INDEXEDDB PERSISTENCE ====================
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(resolve => {
      if (!('indexedDB' in window)) {
        resolve(null);
        return;
      }
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = e => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          }
        };
        req.onsuccess = e => resolve(e.target.result);
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  function notifyChange() {
    changeListeners.forEach(fn => {
      try { fn(memoryCache.size); } catch (e) {}
    });
  }

  async function initStore() {
    const db = await openDB();
    if (!db) return 0;

    return new Promise(resolve => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = req.result || [];
          rows.forEach(row => {
            if (row && row.key && row.blob) {
              memoryCache.set(row.key, {
                blob: row.blob,
                buffer: null,
                duration: row.duration || 0,
                updatedAt: row.updatedAt || Date.now()
              });
            }
          });
          notifyChange();
          resolve(rows.length);
        };
        req.onerror = () => resolve(0);
      } catch (err) {
        resolve(0);
      }
    });
  }

  async function saveVoice(key, blob, meta) {
    if (!key || !blob) return;
    const now = (meta && meta.updatedAt) || Date.now();
    const entry = {
      blob,
      buffer: (meta && meta.buffer) || null,
      duration: (meta && meta.duration) || 0,
      updatedAt: now
    };
    memoryCache.set(key, entry);
    notifyChange();

    const db = await openDB();
    if (!db) return;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put({ key, blob, duration: entry.duration, updatedAt: now });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function deleteVoice(key) {
    if (!key) return;
    memoryCache.delete(key);
    notifyChange();

    const db = await openDB();
    if (!db) return;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  function hasVoice(key) {
    return Boolean(key && memoryCache.has(key));
  }

  function getVoiceCount() {
    return memoryCache.size;
  }

  function getAllEntries() {
    return Array.from(memoryCache.entries());
  }

  // ==================== CLICK-PROOF RMS SILENCE TRIMMER & 22kHz WAV ENCODER ====================
  function downsampleToMono(audioBuf, targetRate) {
    const src = audioBuf.getChannelData(0);
    const srcRate = audioBuf.sampleRate;
    if (srcRate <= targetRate) {
      return { samples: new Float32Array(src), sampleRate: srcRate };
    }
    const ratio = srcRate / targetRate;
    const newLen = Math.max(1, Math.floor(src.length / ratio));
    const out = new Float32Array(newLen);
    for (let i = 0; i < newLen; i++) {
      const start = Math.floor(i * ratio);
      const end = Math.min(src.length, Math.floor((i + 1) * ratio));
      let sum = 0;
      for (let j = start; j < end; j++) sum += src[j];
      out[i] = sum / Math.max(1, end - start);
    }
    return { samples: out, sampleRate: targetRate };
  }

  /**
   * Trims dead silence AND isolates true speech from start/stop mouse clicks using 10ms RMS energy islands!
   */
  function trimSamplesTight(samples, sr) {
    const frameSize = Math.max(1, Math.floor(sr * 0.01)); // 10ms windows
    const numFrames = Math.floor(samples.length / frameSize);
    if (numFrames < 4) return samples;

    const rms = new Float32Array(numFrames);
    let maxRms = 0;
    for (let f = 0; f < numFrames; f++) {
      let sumSq = 0;
      const base = f * frameSize;
      for (let i = 0; i < frameSize; i++) {
        const v = samples[base + i];
        sumSq += v * v;
      }
      const val = Math.sqrt(sumSq / frameSize);
      rms[f] = val;
      // Ignore extreme 2-frame edges when computing speech peak if recording > 0.35s
      if (numFrames > 35 && (f < 2 || f >= numFrames - 3)) continue;
      if (val > maxRms) maxRms = val;
    }

    if (maxRms < 0.008) {
      // Fallback: check entire buffer peak
      for (let f = 0; f < numFrames; f++) if (rms[f] > maxRms) maxRms = rms[f];
      if (maxRms < 0.006) return samples;
    }

    // Energy threshold: 13% of peak RMS (cuts background fan/mic hiss cleanly!)
    const thresh = Math.max(0.018, maxRms * 0.13);

    // Group active frames into contiguous speech islands (bridging tiny <=50ms internal pauses)
    const active = new Uint8Array(numFrames);
    for (let f = 0; f < numFrames; f++) {
      if (rms[f] >= thresh) active[f] = 1;
    }

    const islands = [];
    let cur = null;
    for (let f = 0; f < numFrames; f++) {
      if (active[f]) {
        if (!cur) cur = { start: f, end: f, peak: rms[f] };
        else {
          cur.end = f;
          if (rms[f] > cur.peak) cur.peak = rms[f];
        }
      } else if (cur && f - cur.end > 6) {
        islands.push(cur);
        cur = null;
      }
    }
    if (cur) islands.push(cur);
    if (!islands.length) return samples;

    // Filter out isolated start/stop mouse-click islands (<= 40ms long, separated by >= 140ms silence from stronger speech)
    let kept = islands.slice();
    if (kept.length > 1) {
      // Drop trailing stop-button click in last 220ms
      const last = kept[kept.length - 1];
      const prev = kept[kept.length - 2];
      const lastLen = last.end - last.start + 1;
      const gapBeforeLast = last.start - prev.end;
      if (lastLen <= 4 && gapBeforeLast >= 12 && (numFrames - last.end) <= 22) {
        kept.pop();
      }
    }
    if (kept.length > 1) {
      // Drop leading start-button click in first 150ms
      const first = kept[0];
      const next = kept[1];
      const firstLen = first.end - first.start + 1;
      const gapAfterFirst = next.start - first.end;
      if (firstLen <= 4 && gapAfterFirst >= 12 && first.start <= 12) {
        kept.shift();
      }
    }

    const firstFrame = kept[0].start;
    const lastFrame = kept[kept.length - 1].end;

    // Tight padding: 12ms lead-in + 22ms release tail -> zero noticeable gap when chaining flashcards!
    const startIdx = Math.max(0, firstFrame * frameSize - Math.floor(sr * 0.012));
    const endIdx = Math.min(samples.length, (lastFrame + 1) * frameSize + Math.floor(sr * 0.022));

    const trimmed = samples.subarray(startIdx, endIdx);
    const out = new Float32Array(trimmed.length);

    let peakAmp = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const a = Math.abs(trimmed[i]);
      if (a > peakAmp) peakAmp = a;
    }
    const normGain = peakAmp > 0.005 ? Math.min(3.6, 0.88 / peakAmp) : 1;
    const fadeLen = Math.min(Math.floor(sr * 0.006), Math.floor(trimmed.length / 4));

    for (let i = 0; i < trimmed.length; i++) {
      let env = 1;
      if (i < fadeLen) env = i / fadeLen;
      else if (i > trimmed.length - fadeLen) env = (trimmed.length - i) / fadeLen;
      out[i] = Math.max(-1, Math.min(1, trimmed[i] * normGain * env));
    }
    return out;
  }

  function encodeMonoWav(samples, sampleRate) {
    const numSamples = samples.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  async function processRecordedBlob(rawBlob) {
    try {
      const ctx = ns.Audio && ns.Audio.ensureAudioCtx ? ns.Audio.ensureAudioCtx() : null;
      if (!ctx) return { blob: rawBlob, buffer: null, duration: 0 };

      const arrayBuf = await rawBlob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const { samples, sampleRate } = downsampleToMono(decoded, TARGET_SR);
      const tight = trimSamplesTight(samples, sampleRate);

      const wavBlob = encodeMonoWav(tight, sampleRate);
      // Create ready-to-play AudioBuffer immediately for <2ms playback latency!
      const playBuf = ctx.createBuffer(1, tight.length, sampleRate);
      playBuf.getChannelData(0).set(tight);

      return { blob: wavBlob, buffer: playBuf, duration: playBuf.duration };
    } catch (e) {
      return { blob: rawBlob, buffer: null, duration: 0 };
    }
  }

  // ==================== ZERO-LATENCY WEB AUDIO PLAYBACK ====================
  let activeSource = null;
  let activeFallbackAudio = null;

  function stopVoicePlayback() {
    if (activeSource) {
      try { activeSource.stop(); } catch (e) {}
      try { activeSource.disconnect(); } catch (e) {}
      activeSource = null;
    }
    if (activeFallbackAudio) {
      try {
        activeFallbackAudio.pause();
        activeFallbackAudio.currentTime = 0;
      } catch (e) {}
      activeFallbackAudio = null;
    }
  }

  function playAudioBufferNow(ctx, audioBuf, opts) {
    return new Promise(resolve => {
      stopVoicePlayback();
      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);
      activeSource = src;

      const tightTail = opts && opts.tightBlend ? 0.025 : 0;
      const playMs = Math.max(55, Math.round((audioBuf.duration - tightTail) * 1000));
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (activeSource === src) activeSource = null;
        resolve(true);
      };

      src.onended = finish;
      src.start(0);
      setTimeout(finish, playMs);
    });
  }

  async function ensureEntryBuffer(key, entry) {
    if (entry.buffer) return entry.buffer;
    const ctx = ns.Audio && ns.Audio.ensureAudioCtx ? ns.Audio.ensureAudioCtx() : null;
    if (!ctx || !entry.blob) return null;
    try {
      const ab = await entry.blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      // Automatically tighten older recordings saved before v2 RMS trimmer!
      const { samples, sampleRate } = downsampleToMono(decoded, TARGET_SR);
      const tight = trimSamplesTight(samples, sampleRate);
      const buf = ctx.createBuffer(1, tight.length, sampleRate);
      buf.getChannelData(0).set(tight);
      entry.buffer = buf;
      entry.duration = buf.duration;
      return buf;
    } catch (e) {
      return null;
    }
  }

  async function playVoice(key, opts) {
    const entry = memoryCache.get(key);
    if (!entry) return false;
    const ctx = ns.Audio && ns.Audio.ensureAudioCtx ? ns.Audio.ensureAudioCtx() : null;
    if (ctx) {
      const buf = await ensureEntryBuffer(key, entry);
      if (buf) return playAudioBufferNow(ctx, buf, opts);
    }
    return playBlobFallback(entry.blob);
  }

  async function playBlob(blob, predecodedBuffer) {
    const ctx = ns.Audio && ns.Audio.ensureAudioCtx ? ns.Audio.ensureAudioCtx() : null;
    if (ctx && predecodedBuffer) {
      return playAudioBufferNow(ctx, predecodedBuffer);
    }
    if (ctx && blob) {
      try {
        const ab = await blob.arrayBuffer();
        const buf = await ctx.decodeAudioData(ab.slice(0));
        return playAudioBufferNow(ctx, buf);
      } catch (e) {}
    }
    return playBlobFallback(blob);
  }

  function playBlobFallback(blob) {
    return new Promise(resolve => {
      if (!blob) { resolve(false); return; }
      stopVoicePlayback();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      activeFallbackAudio = audio;
      let settled = false;
      const finish = ok => {
        if (settled) return;
        settled = true;
        if (activeFallbackAudio === audio) activeFallbackAudio = null;
        try { URL.revokeObjectURL(url); } catch (e) {}
        resolve(ok);
      };
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      setTimeout(() => finish(true), 6000);
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => finish(false));
    });
  }

  // ==================== MICROPHONE CAPTURE SESSION ====================
  let activeStream = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let analyserNode = null;
  let micSourceNode = null;
  let autoStopTimer = null;

  function pickSupportedMime() {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus'
    ];
    return candidates.find(t => MediaRecorder.isTypeSupported(t)) || '';
  }

  async function startCapture(opts) {
    const o = opts || {};
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('NO_MEDIA_API');
    }

    await stopCapture();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    activeStream = stream;
    recordedChunks = [];

    const ctx = ns.Audio && ns.Audio.ensureAudioCtx ? ns.Audio.ensureAudioCtx() : null;
    if (ctx) {
      try {
        micSourceNode = ctx.createMediaStreamSource(stream);
        analyserNode = ctx.createAnalyser();
        analyserNode.fftSize = 256;
        micSourceNode.connect(analyserNode);
      } catch (e) {
        analyserNode = null;
      }
    }

    const mimeType = pickSupportedMime();
    mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.start();

    autoStopTimer = setTimeout(() => {
      if (o.onAutoStop) o.onAutoStop();
    }, o.maxMs || 5000);

    return { analyser: analyserNode };
  }

  function stopCapture() {
    clearTimeout(autoStopTimer);
    autoStopTimer = null;

    return new Promise(resolve => {
      const cleanupStream = () => {
        if (micSourceNode) {
          try { micSourceNode.disconnect(); } catch (e) {}
          micSourceNode = null;
        }
        analyserNode = null;
        if (activeStream) {
          activeStream.getTracks().forEach(t => t.stop());
          activeStream = null;
        }
      };

      if (!mediaRecorder || mediaRecorder.state === 'inactive') {
        cleanupStream();
        mediaRecorder = null;
        resolve(null);
        return;
      }

      const rec = mediaRecorder;
      mediaRecorder = null;

      rec.onstop = async () => {
        const mime = rec.mimeType || 'audio/webm';
        const rawBlob = new Blob(recordedChunks, { type: mime });
        recordedChunks = [];
        cleanupStream();

        if (!rawBlob.size) {
          resolve(null);
          return;
        }
        const processed = await processRecordedBlob(rawBlob);
        resolve(processed);
      };

      try {
        rec.stop();
      } catch (e) {
        cleanupStream();
        resolve(null);
      }
    });
  }

  function isRecording() {
    return Boolean(mediaRecorder && mediaRecorder.state === 'recording');
  }

  // ==================== EXPORT / IMPORT & BASE64 HELPERS (Also used by Firebase Sync) ====================
  function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function dataURLToBlob(dataUrl) {
    const res = await fetch(dataUrl);
    return res.blob();
  }

  async function exportVoicePack() {
    const pack = {
      format: 'arcane-phonics-voice-pack',
      version: 1,
      exportedAt: new Date().toISOString(),
      voices: {}
    };
    for (const [key, entry] of memoryCache.entries()) {
      pack.voices[key] = await blobToDataURL(entry.blob);
    }
    return JSON.stringify(pack);
  }

  async function importVoicePack(jsonText) {
    const data = JSON.parse(jsonText);
    if (!data || !data.voices || typeof data.voices !== 'object') {
      throw new Error('INVALID_PACK');
    }
    const entries = Object.entries(data.voices);
    let count = 0;
    for (const [key, dataUrl] of entries) {
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:audio/')) {
        const blob = await dataURLToBlob(dataUrl);
        await saveVoice(key, blob);
        count++;
      }
    }
    return count;
  }

  ns.Recorder = {
    initStore,
    getVoiceKey,
    getVoiceDisplayInfo,
    hasVoice,
    getVoiceCount,
    getAllEntries,
    saveVoice,
    deleteVoice,
    playVoice,
    playBlob,
    stopVoicePlayback,
    startCapture,
    stopCapture,
    isRecording,
    blobToDataURL,
    dataURLToBlob,
    exportVoicePack,
    importVoicePack,
    onChange: fn => changeListeners.push(fn)
  };
})(window.ArcanePhonics);
