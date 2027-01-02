/**
 * Arcane Phonics Grimoire - Pure Phonics Phoneme & Magical Audio Engine (v2)
 *
 * Solves the #1 Web Speech API phonics bug (e.g. TTS reading "tuh" as "too", or spelling "st"/"nd" as letter names):
 * 1. Decomposes ALL 318 graphemes into exact sequences of 44 atomic English phonemes.
 * 2. Synthesizes crisp, authentic, vowel-free unvoiced plosives & fricatives (/t, p, k, s, ʃ, f, θ, h, tʃ, z, v, ð/)
 *    plus warm Rosenberg-glottal 3-formant short vowels (/æ, ɛ, ɪ, ɑ, ʌ, ʊ/) and voiced consonants (/b, d, g, j, m, n, ŋ, l, r, w, y/)
 *    directly via Web Audio API — ZERO "too", ZERO letter names!
 * 3. Uses natural Web Speech API for long vowels/diphthongs/Bossy R (exact real-word phonetic sounds) and full blended words.
 * 4. Optional drop-in hook: if audio/phonemes/<id>.mp3 exists (on HTTP server), plays studio recordings automatically.
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  let audioCtx = null;
  let glottalBuffer = null;
  let whiteNoiseBuffer = null;

  const settings = {
    sfxEnabled: true,
    voiceEnabled: true,
    rate: 0.9,
    pitch: 1.04,
    voiceURI: '',
    phonemeMode: 'phoneme' // 'phoneme' (pure phonics sound!) | 'anchor' (sound + example word)
  };

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // ==================== SHARED ACOUSTIC BUFFERS ====================
  function getWhiteNoiseBuffer(ctx) {
    if (whiteNoiseBuffer && whiteNoiseBuffer.sampleRate === ctx.sampleRate) {
      return whiteNoiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    whiteNoiseBuffer = buf;
    return buf;
  }

  /**
   * Generates a warm Rosenberg C glottal-flow derivative waveform at F0 = 185 Hz.
   * Sounds dramatically warmer and more human through vocal-tract formant filters than a raw sawtooth.
   */
  function getGlottalBuffer(ctx) {
    if (glottalBuffer && glottalBuffer.sampleRate === ctx.sampleRate) {
      return glottalBuffer;
    }
    const sr = ctx.sampleRate;
    const f0 = 185;
    const period = sr / f0;
    const len = Math.floor(sr * 1.0);
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);

    let prev = 0;
    const openEnd = 0.42;
    const closeEnd = 0.58;
    for (let i = 0; i < len; i++) {
      const phase = (i % period) / period;
      let flow = 0;
      if (phase < openEnd) {
        flow = 0.5 * (1 - Math.cos((Math.PI * phase) / openEnd));
      } else if (phase < closeEnd) {
        flow = Math.cos((Math.PI * (phase - openEnd)) / (2 * (closeEnd - openEnd)));
      }
      // Glottal flow derivative + subtle natural breath warmth
      const deriv = (flow - prev) * 3.8;
      prev = flow;
      data[i] = Math.max(-1, Math.min(1, deriv + (Math.random() * 2 - 1) * 0.018));
    }
    glottalBuffer = buf;
    return buf;
  }

  // ==================== PURE PHONEME ACOUSTIC SYNTHESIZER ====================
  function playNoiseBurst(ctx, opts) {
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.16;
    const src = ctx.createBufferSource();
    src.buffer = getWhiteNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 4000, now);
    if (opts.freqEnd) {
      filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, now + dur);
    }
    filter.Q.value = opts.q || 1.6;

    const gain = ctx.createGain();
    const atk = opts.attack || 0.012;
    const peak = opts.gain || 0.25;
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(peak, now + atk);
    if (opts.sustainEnd) {
      gain.gain.setValueAtTime(peak * 0.88, now + opts.sustainEnd);
    }
    gain.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, Math.random() * 0.3, dur + 0.02);
  }

  /**
   * 3-Formant Parallel Vocal Tract Synthesizer using warm Rosenberg glottal source.
   */
  function playFormantSound(ctx, opts) {
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.24;

    const src = ctx.createBufferSource();
    src.buffer = getGlottalBuffer(ctx);
    src.loop = true;

    // Natural gentle pitch contour (avoids flat robotic pitch)
    const rateStart = opts.pitchStart || 1.02;
    const rateEnd = opts.pitchEnd || 0.90;
    src.playbackRate.setValueAtTime(rateStart, now);
    src.playbackRate.linearRampToValueAtTime(rateEnd, now + dur);

    const masterGain = ctx.createGain();
    const atk = opts.attack || 0.022;
    const peak = opts.gain || 0.55;
    masterGain.gain.setValueAtTime(0.0005, now);
    masterGain.gain.linearRampToValueAtTime(peak, now + atk);
    masterGain.gain.setValueAtTime(peak * 0.88, now + Math.max(atk + 0.01, dur * 0.68));
    masterGain.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    masterGain.connect(ctx.destination);

    // Parallel formant filters (F1, F2, F3)
    const formants = opts.formants; // [{ f, fEnd?, q, g }]
    formants.forEach(fm => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(fm.f, now);
      if (fm.fEnd) {
        bp.frequency.exponentialRampToValueAtTime(fm.fEnd, now + dur * 0.85);
      }
      bp.Q.value = fm.q || 6.5;

      const fg = ctx.createGain();
      fg.gain.value = fm.g !== undefined ? fm.g : 0.7;

      src.connect(bp);
      bp.connect(fg);
      fg.connect(masterGain);
    });

    // Optional soft breathiness layer
    if (opts.breath) {
      playNoiseBurst(ctx, {
        delay: opts.delay || 0,
        duration: dur,
        freq: formants[1] ? formants[1].f : 1500,
        q: 1.4,
        gain: opts.breath,
        attack: atk
      });
    }

    src.start(now);
    src.stop(now + dur + 0.03);
  }

  /**
   * Plays a single crisp atomic English phoneme!
   * Priority #1: If teacher recorded this IPA phoneme (`p:<id>`) in the IPA Studio,
   *              play the teacher's trimmed recording immediately!
   * Priority #2: Pure Web Audio acoustic phoneme synthesizer / clean vowel TTS fallback.
   */
  async function playAtomicPhoneme(id, opts) {
    if (!settings.voiceEnabled) return;
    const skipCustom = Boolean(opts && opts.skipCustom);
    const tightBlend = Boolean(opts && opts.tightBlend);
    if (!skipCustom && ns.Recorder && ns.Recorder.hasVoice('p:' + id)) {
      const played = await ns.Recorder.playVoice('p:' + id, { tightBlend });
      if (played) return;
    }

    // If teacher hasn't recorded p:<id> in IPA Studio yet, also reuse unambiguous single-letter card recordings!
    const UNAMBIGUOUS_CARD_KEYS = {
      p: 'g:p', b: 'g:b', t: 'g:t', d: 'g:d', k: 'g:k', f: 'g:f', v: 'g:v',
      h: 'g:h', m: 'g:m', n: 'g:n', l: 'g:l', r: 'g:r', w: 'g:w', z: 'g:z',
      j: 'g:j', sh: 'g:sh', ng: 'g:ng'
    };
    if (!skipCustom && ns.Recorder && UNAMBIGUOUS_CARD_KEYS[id] && ns.Recorder.hasVoice(UNAMBIGUOUS_CARD_KEYS[id])) {
      const played = await ns.Recorder.playVoice(UNAMBIGUOUS_CARD_KEYS[id], { tightBlend });
      if (played) return;
    }

    const ctx = ensureAudioCtx();

    // Scale durations inversely with speech rate (0.9x default)
    const tempo = 0.9 / Math.max(0.6, Math.min(1.25, settings.rate));
    const waitMs = ms => new Promise(r => setTimeout(r, Math.round(ms * tempo)));

    // ---- 1. UNVOICED PLOSIVES (Crisp, ZERO extra vowel! Tight coarticulation in blends like chr, tr, pr, str!) ----
    if (id === 't' && ctx) {
      // Sharp alveolar click + bright high-frequency air release
      playNoiseBurst(ctx, { duration: 0.018, freq: 5200, q: 1.5, gain: 0.56, attack: 0.002 });
      playNoiseBurst(ctx, { delay: 0.012, duration: 0.062, freq: 4800, freqEnd: 3400, q: 1.4, gain: 0.32, attack: 0.003 });
      return waitMs(tightBlend ? 72 : 135);
    }
    if (id === 'p' && ctx) {
      // Soft bilabial burst (low-mid thump + light lip puff)
      playNoiseBurst(ctx, { duration: 0.020, freq: 900, q: 1.2, gain: 0.58, attack: 0.002 });
      playNoiseBurst(ctx, { delay: 0.012, duration: 0.056, freq: 1500, freqEnd: 920, q: 1.0, gain: 0.28, attack: 0.003 });
      return waitMs(tightBlend ? 68 : 130);
    }
    if (id === 'k' && ctx) {
      // Crisp, clearly audible velar burst (punches cleanly through phone speakers & blends tightly into /r/ /l/!)
      playNoiseBurst(ctx, { duration: 0.022, freq: 1950, q: 2.2, gain: 0.72, attack: 0.002 });
      playNoiseBurst(ctx, { delay: 0.014, duration: 0.062, freq: 2450, freqEnd: 1550, q: 1.5, gain: 0.40, attack: 0.003 });
      return waitMs(tightBlend ? 74 : 138);
    }

    // ---- 2. UNVOICED FRICATIVES & AFFRICATE (Ultra-clean continuous air sounds!) ----
    if (id === 's' && ctx) {
      playNoiseBurst(ctx, { duration: 0.23, freq: 6800, q: 2.1, gain: 0.22, attack: 0.025, sustainEnd: 0.15 });
      return waitMs(245);
    }
    if (id === 'sh' && ctx) {
      playNoiseBurst(ctx, { duration: 0.24, freq: 3100, q: 1.8, gain: 0.28, attack: 0.025, sustainEnd: 0.16 });
      return waitMs(255);
    }
    if (id === 'f' && ctx) {
      playNoiseBurst(ctx, { duration: 0.22, freq: 4200, filterType: 'highpass', q: 0.7, gain: 0.14, attack: 0.022, sustainEnd: 0.14 });
      playNoiseBurst(ctx, { duration: 0.22, freq: 2400, q: 1.1, gain: 0.12, attack: 0.022, sustainEnd: 0.14 });
      return waitMs(235);
    }
    if (id === 'th' && ctx) {
      playNoiseBurst(ctx, { duration: 0.22, freq: 5600, q: 1.2, gain: 0.11, attack: 0.025, sustainEnd: 0.14 });
      playNoiseBurst(ctx, { duration: 0.22, freq: 1850, q: 1.5, gain: 0.08, attack: 0.025, sustainEnd: 0.14 });
      return waitMs(235);
    }
    if (id === 'h' && ctx) {
      playNoiseBurst(ctx, { duration: 0.19, freq: 1250, q: 1.3, gain: 0.24, attack: 0.02, sustainEnd: 0.10 });
      playNoiseBurst(ctx, { duration: 0.19, freq: 2350, q: 1.6, gain: 0.12, attack: 0.02, sustainEnd: 0.10 });
      return waitMs(210);
    }
    if (id === 'ch' && ctx) {
      // Crisp /t/ burst seamlessly into /sh/
      playNoiseBurst(ctx, { duration: 0.018, freq: 4400, q: 1.8, gain: 0.42, attack: 0.002 });
      playNoiseBurst(ctx, { delay: 0.015, duration: 0.145, freq: 3300, freqEnd: 2800, q: 1.9, gain: 0.28, attack: 0.006, sustainEnd: 0.08 });
      return waitMs(195);
    }

    // ---- 3. VOICED FRICATIVES (/z/, /v/, /ð/) ----
    if (id === 'z' && ctx) {
      playFormantSound(ctx, {
        duration: 0.24, gain: 0.34, pitchStart: 0.96, pitchEnd: 0.90,
        formants: [{ f: 280, q: 4, g: 1.0 }, { f: 1650, q: 5, g: 0.25 }]
      });
      playNoiseBurst(ctx, { duration: 0.23, freq: 6600, q: 2.0, gain: 0.18, attack: 0.02, sustainEnd: 0.15 });
      return waitMs(255);
    }
    if (id === 'v' && ctx) {
      playFormantSound(ctx, {
        duration: 0.23, gain: 0.38, pitchStart: 0.94, pitchEnd: 0.88,
        formants: [{ f: 270, q: 4.5, g: 1.0 }, { f: 1200, q: 4.5, g: 0.3 }]
      });
      playNoiseBurst(ctx, { duration: 0.22, freq: 3600, q: 1.0, gain: 0.11, attack: 0.02, sustainEnd: 0.14 });
      return waitMs(245);
    }
    if (id === 'dh' && ctx) {
      playFormantSound(ctx, {
        duration: 0.22, gain: 0.36, pitchStart: 0.92, pitchEnd: 0.86,
        formants: [{ f: 300, q: 4.5, g: 1.0 }, { f: 1500, q: 5, g: 0.25 }]
      });
      playNoiseBurst(ctx, { duration: 0.20, freq: 5200, q: 1.2, gain: 0.08, attack: 0.02, sustainEnd: 0.12 });
      return waitMs(235);
    }
    if (id === 'zh' && ctx) {
      // Voiced palatal fricative /ʒ/ (measure, treasure, usual, vision)
      playFormantSound(ctx, {
        duration: 0.24, gain: 0.36, pitchStart: 0.95, pitchEnd: 0.88,
        formants: [{ f: 280, q: 4.2, g: 1.0 }, { f: 1850, q: 5.2, g: 0.28 }]
      });
      playNoiseBurst(ctx, { duration: 0.23, freq: 3000, q: 1.8, gain: 0.22, attack: 0.025, sustainEnd: 0.15 });
      return waitMs(255);
    }

    // ---- 4. VOICED STOPS & AFFRICATE (/b/, /d/, /g/, /dʒ/) — Crisp, clipped, NO heavy "boo/doo"! ----
    if (id === 'b' && ctx) {
      // Short voice-bar + bilabial burst + micro neutral release
      playFormantSound(ctx, {
        duration: 0.055, gain: 0.32, pitchStart: 0.86, pitchEnd: 0.92, attack: 0.01,
        formants: [{ f: 230, q: 4, g: 1.0 }]
      });
      playNoiseBurst(ctx, { delay: 0.048, duration: 0.016, freq: 720, q: 1.2, gain: 0.34, attack: 0.002 });
      playFormantSound(ctx, {
        delay: 0.052, duration: 0.095, gain: 0.45, pitchStart: 0.98, pitchEnd: 0.88, attack: 0.008,
        formants: [
          { f: 360, fEnd: 600, q: 5.5, g: 1.0 },
          { f: 920, fEnd: 1320, q: 6.5, g: 0.55 },
          { f: 2250, fEnd: 2520, q: 7.5, g: 0.22 }
        ]
      });
      return waitMs(175);
    }
    if (id === 'd' && ctx) {
      playFormantSound(ctx, {
        duration: 0.052, gain: 0.30, pitchStart: 0.88, pitchEnd: 0.94, attack: 0.01,
        formants: [{ f: 240, q: 4, g: 1.0 }]
      });
      playNoiseBurst(ctx, { delay: 0.045, duration: 0.016, freq: 3400, q: 1.6, gain: 0.32, attack: 0.002 });
      playFormantSound(ctx, {
        delay: 0.050, duration: 0.095, gain: 0.45, pitchStart: 1.0, pitchEnd: 0.88, attack: 0.008,
        formants: [
          { f: 380, fEnd: 600, q: 5.5, g: 1.0 },
          { f: 1850, fEnd: 1380, q: 6.5, g: 0.55 },
          { f: 2700, fEnd: 2520, q: 7.5, g: 0.25 }
        ]
      });
      return waitMs(175);
    }
    if (id === 'g' && ctx) {
      playFormantSound(ctx, {
        duration: 0.055, gain: 0.30, pitchStart: 0.86, pitchEnd: 0.92, attack: 0.01,
        formants: [{ f: 230, q: 4, g: 1.0 }]
      });
      playNoiseBurst(ctx, { delay: 0.048, duration: 0.018, freq: 1950, q: 2.4, gain: 0.34, attack: 0.002 });
      playFormantSound(ctx, {
        delay: 0.052, duration: 0.095, gain: 0.45, pitchStart: 0.98, pitchEnd: 0.88, attack: 0.008,
        formants: [
          { f: 380, fEnd: 600, q: 5.5, g: 1.0 },
          { f: 2150, fEnd: 1380, q: 6.5, g: 0.55 },
          { f: 2500, fEnd: 2520, q: 7.5, g: 0.24 }
        ]
      });
      return waitMs(175);
    }
    if (id === 'j' && ctx) {
      // Voiced affricate /dʒ/: brief voice-bar + burst + voiced /ʒ/ friction
      playFormantSound(ctx, {
        duration: 0.045, gain: 0.30, pitchStart: 0.9, pitchEnd: 0.95, attack: 0.008,
        formants: [{ f: 250, q: 4, g: 1.0 }]
      });
      playNoiseBurst(ctx, { delay: 0.04, duration: 0.016, freq: 3400, q: 1.8, gain: 0.35, attack: 0.002 });
      playNoiseBurst(ctx, { delay: 0.045, duration: 0.14, freq: 2950, q: 1.9, gain: 0.22, attack: 0.008, sustainEnd: 0.08 });
      playFormantSound(ctx, {
        delay: 0.045, duration: 0.15, gain: 0.38, pitchStart: 1.0, pitchEnd: 0.88, attack: 0.01,
        formants: [{ f: 320, fEnd: 500, q: 5, g: 1.0 }, { f: 1950, fEnd: 1650, q: 6, g: 0.45 }]
      });
      return waitMs(220);
    }

    // ---- 5. NASALS, LIQUIDS & GLIDES (/m, n, ŋ, l, r, w, j/) ----
    if (id === 'm' && ctx) {
      playFormantSound(ctx, {
        duration: 0.24, gain: 0.52, pitchStart: 0.98, pitchEnd: 0.92,
        formants: [
          { f: 270, q: 5.5, g: 1.0 },
          { f: 1080, q: 6, g: 0.22 },
          { f: 2250, q: 7, g: 0.10 }
        ]
      });
      return waitMs(255);
    }
    if (id === 'n' && ctx) {
      playFormantSound(ctx, {
        duration: 0.24, gain: 0.50, pitchStart: 1.0, pitchEnd: 0.93,
        formants: [
          { f: 290, q: 5.5, g: 1.0 },
          { f: 1650, q: 6.5, g: 0.34 },
          { f: 2550, q: 7, g: 0.16 }
        ]
      });
      return waitMs(255);
    }
    if (id === 'ng' && ctx) {
      playFormantSound(ctx, {
        duration: 0.25, gain: 0.50, pitchStart: 0.97, pitchEnd: 0.90,
        formants: [
          { f: 280, q: 5.5, g: 1.0 },
          { f: 2150, q: 7, g: 0.32 },
          { f: 2650, q: 7.5, g: 0.18 }
        ]
      });
      return waitMs(265);
    }
    if (id === 'l' && ctx) {
      playFormantSound(ctx, {
        duration: 0.24, gain: 0.56, pitchStart: 1.0, pitchEnd: 0.93,
        formants: [
          { f: 360, q: 6, g: 1.0 },
          { f: 1120, q: 6.5, g: 0.58 },
          { f: 2820, q: 8, g: 0.26 }
        ]
      });
      return waitMs(255);
    }
    if (id === 'r' && ctx) {
      // Authentic American onset retroflex /r/ (characteristic F3 glide down to ~1580 Hz, crisp & non-vowely!)
      const rDur = tightBlend ? 0.19 : 0.23;
      playFormantSound(ctx, {
        duration: rDur, gain: 0.54, pitchStart: 0.99, pitchEnd: 0.92, attack: 0.016,
        formants: [
          { f: 340, fEnd: 410, q: 6.5, g: 1.0 },
          { f: 1080, fEnd: 1320, q: 7.0, g: 0.62 },
          { f: 1820, fEnd: 1560, q: 8.0, g: 0.54 }
        ]
      });
      return waitMs(tightBlend ? 200 : 245);
    }
    if (id === 'w' && ctx) {
      playFormantSound(ctx, {
        duration: 0.20, gain: 0.56, pitchStart: 0.96, pitchEnd: 0.90,
        formants: [
          { f: 310, fEnd: 560, q: 5.5, g: 1.0 },
          { f: 680, fEnd: 1220, q: 6.5, g: 0.58 },
          { f: 2350, fEnd: 2520, q: 7.5, g: 0.18 }
        ]
      });
      return waitMs(215);
    }
    if (id === 'y' && ctx) {
      playFormantSound(ctx, {
        duration: 0.20, gain: 0.54, pitchStart: 1.04, pitchEnd: 0.92,
        formants: [
          { f: 300, fEnd: 560, q: 6, g: 1.0 },
          { f: 2380, fEnd: 1580, q: 7, g: 0.62 },
          { f: 3050, fEnd: 2580, q: 8, g: 0.28 }
        ]
      });
      return waitMs(215);
    }

    // ---- 6. SHORT VOWELS & SCHWA (/æ, ɛ, ɪ, ɑ, ʌ, ʊ, ə/) — Exact Peterson & Barney Formants! ----
    const SHORT_VOWEL_FORMANTS = {
      a_short:  [{ f: 770, q: 6, g: 1.0 }, { f: 1880, q: 7, g: 0.68 }, { f: 2680, q: 8, g: 0.28 }], // /æ/ cat
      e_short:  [{ f: 580, q: 6, g: 1.0 }, { f: 2020, q: 7, g: 0.66 }, { f: 2740, q: 8, g: 0.26 }], // /ɛ/ bed
      i_short:  [{ f: 420, q: 6, g: 1.0 }, { f: 2220, q: 7, g: 0.64 }, { f: 2840, q: 8, g: 0.26 }], // /ɪ/ pig
      o_short:  [{ f: 810, q: 6, g: 1.0 }, { f: 1180, q: 6.5, g: 0.68 }, { f: 2640, q: 8, g: 0.24 }], // /ɑ/ hot
      u_short:  [{ f: 670, q: 6, g: 1.0 }, { f: 1320, q: 6.5, g: 0.62 }, { f: 2600, q: 8, g: 0.24 }], // /ʌ/ cup
      oo_short: [{ f: 460, q: 6, g: 1.0 }, { f: 1080, q: 6.5, g: 0.56 }, { f: 2480, q: 8, g: 0.22 }], // /ʊ/ book
      schwa:    [{ f: 520, q: 5.5, g: 1.0 }, { f: 1420, q: 6.5, g: 0.54 }, { f: 2520, q: 8, g: 0.22 }] // /ə/ relaxed schwa (about, signature, banana)
    };

    if (SHORT_VOWEL_FORMANTS[id] && ctx) {
      const isSchwa = id === 'schwa';
      playFormantSound(ctx, {
        duration: isSchwa ? 0.19 : 0.27,
        gain: isSchwa ? 0.52 : 0.60,
        pitchStart: isSchwa ? 0.96 : 1.04,
        pitchEnd: isSchwa ? 0.87 : 0.91,
        breath: 0.015,
        formants: SHORT_VOWEL_FORMANTS[id]
      });
      return waitMs(isSchwa ? 205 : 285);
    }

    // ---- 7. LONG VOWELS, DIPHTHONGS & BOSSY R (Clean unmistakable single-sound English TTS words!) ----
    const CLEAN_VOWEL_TTS = {
      a_long:  'A',     // /eɪ/
      e_long:  'E',     // /iː/
      i_long:  'eye',   // /aɪ/
      o_long:  'oh',    // /oʊ/
      u_long:  'you',   // /juː/
      oo_long: 'ooh',   // /uː/
      aw:      'awe',   // /ɔː/
      oi:      'oy',    // /ɔɪ/
      ow:      'ow',    // /aʊ/
      ar:      'are',   // /ɑːr/
      er:      'err',   // /ɜːr/
      or:      'or',    // /ɔːr/
      air:     'air',   // /ɛər/
      ear:     'ear',   // /ɪər/
      ire:     'ire',   // /aɪər/
      our:     'hour',  // /aʊər/
      ure:     'your'   // /jʊər/
    };

    if (CLEAN_VOWEL_TTS[id]) {
      return speakText(CLEAN_VOWEL_TTS[id], { rate: settings.rate * 0.95, pitch: settings.pitch });
    }

    return Promise.resolve();
  }

  // ==================== COMPLETE 318-GRAPHEME -> ATOMIC PHONEMES MAP ====================
  const GRAPHEME_PHONEMES = {
    // Single consonants
    b: ['b'], c: ['k'], d: ['d'], f: ['f'], g: ['g'], h: ['h'], j: ['j'], k: ['k'],
    l: ['l'], m: ['m'], n: ['n'], p: ['p'], q: ['k'], qu: ['k', 'w'], r: ['r'],
    s: ['s'], t: ['t'], v: ['v'], w: ['w'], x: ['k', 's'], y: ['y'], z: ['z'],

    // Doubled consonants (FLOSS + all doubled)
    ff: ['f'], ll: ['l'], ss: ['s'], zz: ['z'],
    bb: ['b'], dd: ['d'], gg: ['g'], mm: ['m'], nn: ['n'], pp: ['p'], rr: ['r'], tt: ['t'],

    // Digraphs, Trigraphs & Special Pairs
    sh: ['sh'], ch: ['ch'], th: ['th'], wh: ['w'], ph: ['f'],
    gh: ['g'], gu: ['g'], ts: ['t', 's'], tz: ['t', 's'], kh: ['k'], cz: ['z'],
    ck: ['k'], ng: ['ng'], tch: ['ch'], dge: ['j'], gue: ['g'], que: ['k'],

    // Silent letter combos (initial & final)
    kn: ['n'], wr: ['r'], gn: ['n'], rh: ['r'], pn: ['n'], ps: ['s'], pt: ['t'], mn: ['m'],
    mb: ['m'], ght: ['t'], bt: ['t'], gm: ['m'], ln: ['l'],

    // Initial 2-letter blends
    bl: ['b', 'l'], cl: ['k', 'l'], fl: ['f', 'l'], gl: ['g', 'l'], pl: ['p', 'l'], sl: ['s', 'l'], kl: ['k', 'l'],
    br: ['b', 'r'], cr: ['k', 'r'], dr: ['d', 'r'], fr: ['f', 'r'], gr: ['g', 'r'], pr: ['p', 'r'], tr: ['t', 'r'], kr: ['k', 'r'], vr: ['v', 'r'],
    sc: ['s', 'k'], sk: ['s', 'k'], sm: ['s', 'm'], sn: ['s', 'n'], sp: ['s', 'p'], st: ['s', 't'], sw: ['s', 'w'], sv: ['s', 'v'],
    tw: ['t', 'w'], dw: ['d', 'w'],

    // Initial 3-letter & digraph blends
    scr: ['s', 'k', 'r'], spl: ['s', 'p', 'l'], spr: ['s', 'p', 'r'], str: ['s', 't', 'r'], squ: ['s', 'k', 'w'],
    shr: ['sh', 'r'], thr: ['th', 'r'], sch: ['s', 'k'], sph: ['s', 'f'], chr: ['k', 'r'], chl: ['k', 'l'],
    phr: ['f', 'r'], phl: ['f', 'l'], thw: ['th', 'w'], scl: ['s', 'k', 'l'], shl: ['sh', 'l'], shm: ['sh', 'm'], schw: ['sh', 'w'],

    // Final blends (N, L, S, M, P, K, F, T)
    nd: ['n', 'd'], nt: ['n', 't'], nk: ['ng', 'k'], nc: ['ng', 'k'], ns: ['n', 'z'], nch: ['n', 'ch'],
    lb: ['l', 'b'], ld: ['l', 'd'], lf: ['l', 'f'], lk: ['l', 'k'], lm: ['l', 'm'], lp: ['l', 'p'], lt: ['l', 't'], lch: ['l', 'ch'], lst: ['l', 's', 't'],
    mp: ['m', 'p'], mph: ['m', 'f'], mt: ['m', 't'],
    ct: ['k', 't'], ft: ['f', 't'], xt: ['k', 's', 't'],

    // Final R-blends
    rb: ['r', 'b'], rd: ['r', 'd'], rf: ['r', 'f'], rg: ['r', 'g'], rk: ['r', 'k'],
    rl: ['r', 'l'], rm: ['r', 'm'], rn: ['r', 'n'], rp: ['r', 'p'], rt: ['r', 't'],
    rch: ['r', 'ch'], rsh: ['r', 'sh'], rst: ['r', 's', 't'], rth: ['r', 'th'],
    rld: ['r', 'l', 'd'], rmth: ['r', 'm', 'th'], rnt: ['r', 'n', 't'], rpt: ['r', 'p', 't'], rtz: ['r', 't', 's'],

    // Final 3-4 letter blends
    lth: ['l', 'th'], nth: ['n', 'th'], fth: ['f', 'th'], dth: ['d', 'th'], pth: ['p', 'th'], xth: ['k', 's', 'th'],
    lfth: ['l', 'f', 'th'], ngth: ['ng', 'th'], mpt: ['m', 'p', 't'], nct: ['ng', 'k', 't'], lpt: ['l', 'p', 't'],
    ltz: ['l', 't', 's'], nks: ['ng', 'k', 's'], nst: ['n', 's', 't'],

    // Silent-e codas
    le: ['u_short', 'l'],
    ce: ['s'], ge: ['j'], se: ['s'], ve: ['v'], ze: ['z'], the: ['dh'], che: ['k'],
    be: ['b'], de: ['d'], fe: ['f'], ke: ['k'], me: ['m'], ne: ['n'], pe: ['p'], te: ['t'],
    nce: ['n', 's'], nge: ['n', 'j'], lge: ['l', 'j'], lve: ['l', 'v'], lse: ['l', 's'],
    nse: ['n', 's'], nze: ['n', 'z'], pse: ['p', 's'], ste: ['s', 't'],
    rce: ['r', 's'], rge: ['r', 'j'], rse: ['r', 's'], rve: ['r', 'v'], tte: ['t'],

    // Single short vowels
    a: ['a_short'], e: ['e_short'], i: ['i_short'], o: ['o_short'], u: ['u_short'],

    // Vowel teams, diphthongs & L-controlled
    ai: ['a_long'], ay: ['a_long'], aigh: ['a_long'], eigh: ['a_long'], ei: ['a_long'],
    ee: ['e_long'], ea: ['e_long'], ey: ['e_long'], ae: ['e_long'], eo: ['e_long'],
    ie: ['i_long'], igh: ['i_long'], uy: ['i_long'], ye: ['i_long'], ia: ['i_long', 'u_short'], io: ['i_long', 'u_short'], iou: ['schwa'],
    oa: ['o_long'], oe: ['o_long'], ough: ['o_long'], eau: ['o_long'],
    oo: ['oo_long'], ew: ['oo_long'], ue: ['oo_long'], ui: ['oo_long'], ua: ['oo_long', 'u_short'],
    eu: ['u_long'],
    au: ['aw'], aw: ['aw'], augh: ['aw'],
    oi: ['oi'], oy: ['oi'], uoy: ['oi'], oigh: ['oi'],
    ou: ['ow'], ow: ['ow'],
    al: ['aw', 'l'], ol: ['o_long', 'l'], ul: ['oo_short', 'l'],

    // Bossy R
    ar: ['ar'], uar: ['w', 'or'],
    er: ['er'], ir: ['er'], ur: ['er'], yr: ['er'],
    or: ['or'], oar: ['or'], oor: ['or'], ore: ['or'],
    air: ['air'], are: ['air'],
    ear: ['ear'], eer: ['ear'], ere: ['ear'], ier: ['ear'],
    ire: ['ire'], yre: ['ire'],
    our: ['our'], ure: ['ure'],

    // Suffixes & Consonant-le
    es: ['i_short', 'z'], ed: ['d'], ing: ['i_short', 'ng'], est: ['e_short', 's', 't'],
    ly: ['l', 'e_long'], ish: ['i_short', 'sh'], ic: ['i_short', 'k'],
    ble: ['b', 'u_short', 'l'], cle: ['k', 'u_short', 'l'], dle: ['d', 'u_short', 'l'],
    fle: ['f', 'u_short', 'l'], gle: ['g', 'u_short', 'l'], kle: ['k', 'u_short', 'l'],
    ple: ['p', 'u_short', 'l'], tle: ['t', 'u_short', 'l'], zle: ['z', 'u_short', 'l'],
    stle: ['s', 'u_short', 'l']
  };

  // Multi-phoneme IPA decompositions for derivational suffixes when teacher recorded IPA pack
  const SUFFIX_IPA_SEQS = {
    ful: ['f', 'oo_short', 'l'],
    less: ['l', 'e_short', 's'],
    ness: ['n', 'e_short', 's'],
    ment: ['m', 'e_short', 'n', 't'],
    al: ['schwa', 'l'],
    ous: ['schwa', 's'],
    tion: ['sh', 'schwa', 'n'],
    sion: ['zh', 'schwa', 'n'],
    ture: ['ch', 'er'],
    ship: ['sh', 'i_short', 'p'],
    hood: ['h', 'oo_short', 'd'],
    ward: ['w', 'er', 'd']
  };

  function hasAllIpaVoices(seq) {
    if (!ns.Recorder || !Array.isArray(seq) || !seq.length) return false;
    return seq.every(id => ns.Recorder.hasVoice('p:' + id));
  }

  function hasAnyCustomVoiceForCard(item, contextualOverride) {
    if (!ns.Recorder || !item || !item.text) return false;
    const voiceKey = ns.Recorder.getVoiceKey(item, contextualOverride);
    const fallbackKey = contextualOverride && contextualOverride.voiceFallback;
    if ((voiceKey && ns.Recorder.hasVoice(voiceKey)) || (fallbackKey && ns.Recorder.hasVoice(fallbackKey))) {
      return true;
    }
    const text = item.text.toLowerCase();
    if (item.cat === 'suffix' && SUFFIX_IPA_SEQS[text]) {
      return hasAllIpaVoices(SUFFIX_IPA_SEQS[text]);
    }
    const seq = resolvePhonemeSequence(item, contextualOverride);
    return hasAllIpaVoices(seq);
  }

  function playDefaultPhoneme(id) {
    return playAtomicPhoneme(id, { skipCustom: true });
  }

  // Multi-syllable derivational suffixes that English TTS already speaks cleanly as real morphemes
  const TTS_SUFFIX_WORDS = {
    ful: 'full', less: 'less', ness: 'ness', ment: 'ment', able: 'able', ible: 'ible',
    al: 'uhl', ive: 'iv', ous: 'us', tion: 'shun', sion: 'zhun', ture: 'chur',
    age: 'idge', ward: 'ward', hood: 'hood', ship: 'ship'
  };

  function resolvePhonemeSequence(item, contextualOverride) {
    if (!item || !item.text) return [];
    const text = item.text.toLowerCase();

    // Direct palatalization / contextual override (e.g. c->sh in cial, t->sh in tion, t->ch in ture, ia/io->schwa!)
    if (contextualOverride && Array.isArray(contextualOverride.phonemeOverride) && contextualOverride.phonemeOverride.length) {
      return contextualOverride.phonemeOverride;
    }

    // Contextual overrides (Magic E long vowels, Open Syllable long vowels, Soft C/G, initial x/pt/ps/mn/gh)
    if (contextualOverride && contextualOverride.boosted) {
      const longMap = { a: ['a_long'], e: ['e_long'], i: ['i_long'], o: ['o_long'], u: ['u_long'], y: ['i_long'] };
      if (longMap[text]) return longMap[text];
    }
    if (contextualOverride && contextualOverride.ipa === '/s/' && text === 'c') return ['s'];
    if (contextualOverride && contextualOverride.ipa === '/dʒ/' && text === 'g') return ['j'];

    // Position-specific distinctions
    if (item.cat === 'short_vowel' && text === 'y') return ['i_short'];
    if (item.cat === 'consonant' && text === 'x' && item.ipa === '/z/') return ['z'];
    if (item.cat === 'silent' && text === 'mn' && item.ipa === '/n/') return ['n'];
    if (item.cat === 'silent' && text === 'gh') return ['f'];
    if (item.cat === 'blend' && text === 'pt') return ['p', 't'];
    if (item.cat === 'blend' && text === 'ps') return ['p', 's'];
    if (item.cat === 'suffix' && text === 'y') return ['e_long'];

    return GRAPHEME_PHONEMES[text] || [];
  }

  // ==================== PROCEDURAL MAGICAL SFX ====================
  function playPageFlip() {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.085);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1174.66, now + 0.015);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.095);
    oscGain.gain.setValueAtTime(0.001, now + 0.015);
    oscGain.gain.linearRampToValueAtTime(0.032, now + 0.035);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now + 0.015);
    osc.stop(now + 0.13);
  }

  function playRuneTap(slotIndex) {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle low-volume chime so it never masks quiet unvoiced phonemes like /t/, /p/, /f/, /θ/
    const freqs = [523.25, 659.25, 783.99, 987.77];
    const base = freqs[slotIndex % freqs.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playMorphShimmer(isSchwa) {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = isSchwa ? [783.99, 659.25] : [1046.5, 1318.51, 1567.98];
    const peak = isSchwa ? 0.032 : 0.046;
    notes.forEach((freq, i) => {
      const t = now + i * 0.038;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.21);
    });
  }

  function playMagicZap() {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [659.25, 783.99, 987.77, 1318.51, 1567.98];
    notes.forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.068, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  function playSpellSuccess() {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const chord = [587.33, 739.99, 880.0, 1174.66, 1318.51, 1479.98];
    chord.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.8);

      const overGain = ctx.createGain();
      overGain.gain.value = 0.25;

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.85);
      overtone.stop(t + 0.85);
    });
  }

  function playMysticSpell() {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 739.99, 987.77, 1174.66];
    notes.forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  }

  function playDrawerOpen() {
    if (!settings.sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    [880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.036, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  // ==================== WEB SPEECH API VOICE (For Whole Words & Clean Vowels) ====================
  let cachedVoices = [];
  const voiceListeners = [];

  function loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices() || [];
    const enVoices = list.filter(v => /^en[-_]/i.test(v.lang));
    cachedVoices = enVoices.length ? enVoices : list;

    if (!settings.voiceURI && cachedVoices.length) {
      const preferredOrder = [
        /Aria Online|Aria/i,
        /Jenny Online|Jenny/i,
        /Google US English/i,
        /Samantha/i,
        /Microsoft Zira/i,
        /en-US/i,
        /en-GB/i
      ];
      let chosen = cachedVoices[0];
      for (const regex of preferredOrder) {
        const hit = cachedVoices.find(v => regex.test(v.name) || regex.test(v.lang));
        if (hit) {
          chosen = hit;
          break;
        }
      }
      settings.voiceURI = chosen.voiceURI;
    }

    voiceListeners.forEach(fn => fn(cachedVoices));
    return cachedVoices;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function getSelectedVoice() {
    if (!cachedVoices.length) loadVoices();
    return cachedVoices.find(v => v.voiceURI === settings.voiceURI) || cachedVoices[0] || null;
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakText(text, opts) {
    return new Promise(resolve => {
      if (!settings.voiceEnabled || !text || !('speechSynthesis' in window)) {
        setTimeout(resolve, 220);
        return;
      }
      const o = opts || {};
      try {
        if (o.cancelPrev !== false) window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voice = getSelectedVoice();
        if (voice) utter.voice = voice;
        utter.lang = voice ? voice.lang : 'en-US';
        utter.rate = o.rate || settings.rate;
        utter.pitch = o.pitch || settings.pitch;
        utter.volume = 1.0;

        let settled = false;
        const done = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        utter.onend = done;
        utter.onerror = done;
        setTimeout(done, o.timeout || 2200);
        window.speechSynthesis.speak(utter);
      } catch (e) {
        resolve();
      }
    });
  }

  /**
   * Pronounces a grapheme card:
   * 1. Priority #1: If teacher recorded a custom voice for this card, play it immediately!
   * 2. Fallback: Pure phonics acoustic phoneme engine (never letter names, never "too"!).
   */
  async function speakGrapheme(item, contextualOverride, opts) {
    if (!item || !item.text || !settings.voiceEnabled) return;
    const isBlending = Boolean(opts && opts.tightBlend);

    // Check Teacher Custom Recording first!
    // If this card is contextually morphed (e.g. c->/ʃ/ in cial, t->/ʃ/ in tion),
    // also automatically reuse the teacher's recorded target sound (e.g. g:sh / g:ch / g:s)!
    if (ns.Recorder) {
      const voiceKey = ns.Recorder.getVoiceKey(item, contextualOverride);
      const fallbackKey = contextualOverride && contextualOverride.voiceFallback;
      const playKey = (voiceKey && ns.Recorder.hasVoice(voiceKey))
        ? voiceKey
        : ((fallbackKey && ns.Recorder.hasVoice(fallbackKey)) ? fallbackKey : null);

      if (playKey) {
        const played = await ns.Recorder.playVoice(playKey, { tightBlend: isBlending });
        if (played) {
          if (!isBlending && settings.phonemeMode === 'anchor' && item.example) {
            const anchorWord = (contextualOverride && contextualOverride.boosted && item.longExample)
              ? item.longExample
              : item.example.split('/')[0].trim();
            if (anchorWord && /^[a-z]+$/i.test(anchorWord)) {
              await new Promise(r => setTimeout(r, 120));
              await speakText(anchorWord, { rate: settings.rate * 0.92 });
            }
          }
          return;
        }
      }
    }

    // Tiny 30ms pause only for quiet synthesized phonemes on single tap
    if (!isBlending) {
      await new Promise(r => setTimeout(r, 30));
    }

    if (item.cat === 'magic_e') {
      playMagicZap();
      return;
    }

    const text = item.text.toLowerCase();

    // Multi-syllable derivational suffixes (use teacher IPA recordings if all phonemes are recorded, else clean TTS)
    if (item.cat === 'suffix' && TTS_SUFFIX_WORDS[text]) {
      if (SUFFIX_IPA_SEQS[text] && hasAllIpaVoices(SUFFIX_IPA_SEQS[text])) {
        const sSeq = SUFFIX_IPA_SEQS[text];
        for (let i = 0; i < sSeq.length; i++) {
          await playAtomicPhoneme(sSeq[i], { tightBlend: true });
        }
      } else {
        await speakText(TTS_SUFFIX_WORDS[text], { rate: settings.rate * 0.96 });
      }
      return;
    }

    const seq = resolvePhonemeSequence(item, contextualOverride);
    if (seq.length) {
      for (let i = 0; i < seq.length; i++) {
        await playAtomicPhoneme(seq[i], { tightBlend: isBlending || seq.length > 1 });
      }
    } else if (text) {
      // Smart fallback for custom user-added graphemes not in built-in map
      await speakText(text, { rate: settings.rate * 0.94 });
    }

    // Optional Anchor Example mode: after pure phoneme sound, speak the anchor example word!
    if (settings.phonemeMode === 'anchor' && item.example) {
      const anchorWord = (contextualOverride && contextualOverride.boosted && item.longExample)
        ? item.longExample
        : item.example.split('/')[0].trim();
      if (anchorWord && /^[a-z]+$/i.test(anchorWord)) {
        await new Promise(r => setTimeout(r, 140));
        await speakText(anchorWord, { rate: settings.rate * 0.92 });
      }
    }
  }

  function speakFullWord(word) {
    if (!word) return Promise.resolve();
    return speakText(word, { rate: settings.rate * 0.92, pitch: settings.pitch });
  }

  ns.Audio = {
    settings,
    ensureAudioCtx,
    playPageFlip,
    playRuneTap,
    playMorphShimmer,
    playMagicZap,
    playSpellSuccess,
    playMysticSpell,
    playDrawerOpen,
    stopSpeech,
    speakText,
    speakGrapheme,
    speakFullWord,
    playAtomicPhoneme,
    playDefaultPhoneme,
    resolvePhonemeSequence,
    hasAnyCustomVoiceForCard,
    getVoices: () => cachedVoices.length ? cachedVoices : loadVoices(),
    onVoicesReady: fn => {
      voiceListeners.push(fn);
      if (cachedVoices.length) fn(cachedVoices);
    }
  };
})(window.ArcanePhonics);
