/**
 * Arcane Phonics Grimoire - Firebase Cloud Firestore Real-Time Voice Sync
 * Syncs custom phoneme recordings across all devices (Laptop, iPad, Phone, GitHub Pages)
 * using Cloud Firestore `/phonemeVoices/{voiceKey}`. Latest recording overwrites previous.
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDApL3j2Jr2Fk4-_G1hurac76VWigIq38c',
    authDomain: 'arcane-phonics-grimoire.firebaseapp.com',
    projectId: 'arcane-phonics-grimoire',
    storageBucket: 'arcane-phonics-grimoire.firebasestorage.app',
    messagingSenderId: '204473005508',
    appId: '1:204473005508:web:bdaefdadb2dae28800a091'
  };

  const COLLECTION = 'phonemeVoices';
  const DECK_COLLECTION = 'deckConfigs';
  const MAX_DATAURL_LEN = 240000; // Stay safely within 250,000-byte security rule cap
  const MAX_DECK_JSON_LEN = 175000;

  let db = null;
  let unsub = null;
  let deckUnsub = null;
  let status = 'offline'; // 'offline' | 'connecting' | 'synced' | 'uploading' | 'error'
  let lastError = '';
  const statusListeners = [];
  const cloudTimestamps = new Map(); // voiceKey -> updatedAt (prevents echo loops)
  const deckCloudTimestamps = new Map(); // slot -> updatedAt
  let initialSnapshotDone = false;
  let initialDeckSnapshotDone = false;

  function emitStatus(newStatus, errMsg) {
    status = newStatus;
    if (errMsg !== undefined) lastError = errMsg;
    statusListeners.forEach(fn => {
      try { fn(status, lastError); } catch (e) {}
    });
  }

  function isReady() {
    return Boolean(db);
  }

  /**
   * Ensures a WAV blob's base64 data URL stays comfortably below 240 KB
   * (downsamples to 11.025 kHz mono WAV if a teacher records a very long clip).
   */
  async function encodeForFirestore(blob) {
    let dataUrl = await ns.Recorder.blobToDataURL(blob);
    if (dataUrl.length <= MAX_DATAURL_LEN) return dataUrl;

    try {
      const ctx = ns.Audio && ns.Audio.ensureAudioCtx ? ns.Audio.ensureAudioCtx() : null;
      if (!ctx) return dataUrl;
      const ab = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const src = decoded.getChannelData(0);
      const targetSr = 11025;
      const ratio = Math.max(1, decoded.sampleRate / targetSr);
      const maxSamples = Math.min(Math.floor(src.length / ratio), targetSr * 4);
      const out = new Float32Array(maxSamples);
      for (let i = 0; i < maxSamples; i++) {
        out[i] = src[Math.floor(i * ratio)] || 0;
      }

      // Encode 11.025kHz 16-bit mono WAV
      const buf = new ArrayBuffer(44 + out.length * 2);
      const v = new DataView(buf);
      const ws = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
      ws(0, 'RIFF'); v.setUint32(4, 36 + out.length * 2, true);
      ws(8, 'WAVE'); ws(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, targetSr, true); v.setUint32(28, targetSr * 2, true);
      v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      ws(36, 'data'); v.setUint32(40, out.length * 2, true);
      let off = 44;
      for (let i = 0; i < out.length; i++) {
        const s = Math.max(-1, Math.min(1, out[i]));
        v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
      dataUrl = await ns.Recorder.blobToDataURL(new Blob([buf], { type: 'audio/wav' }));
    } catch (e) {}
    return dataUrl;
  }

  async function uploadVoice(key, blob, duration, updatedAt) {
    if (!db || !key || !blob) return false;
    emitStatus('uploading', '');
    try {
      const audioDataUrl = await encodeForFirestore(blob);
      if (audioDataUrl.length > 250000) {
        emitStatus('error', '錄音檔過長（超過 250KB），請縮短至 3 秒內再試');
        return false;
      }
      const ts = Math.floor(updatedAt || Date.now());
      const dur = Number((duration || 0).toFixed(3));
      cloudTimestamps.set(key, ts);

      await db.collection(COLLECTION).doc(key).set({
        audioDataUrl,
        duration: Math.max(0, Math.min(6.5, dur)),
        updatedAt: ts
      });

      emitStatus('synced', '');
      return true;
    } catch (err) {
      console.warn('[FirebaseSync] Upload failed:', err);
      emitStatus('error', (err && err.message) || '雲端上傳失敗');
      return false;
    }
  }

  async function deleteCloudVoice(key) {
    if (!db || !key) return false;
    emitStatus('uploading', '');
    try {
      cloudTimestamps.delete(key);
      await db.collection(COLLECTION).doc(key).delete();
      emitStatus('synced', '');
      return true;
    } catch (err) {
      console.warn('[FirebaseSync] Delete failed:', err);
      emitStatus('error', (err && err.message) || '雲端刪除失敗');
      return false;
    }
  }

  /**
   * Push any recordings created locally before Firebase was connected up to the cloud!
   */
  async function pushLocalOnlyVoices() {
    if (!db || !ns.Recorder) return;
    const localEntries = ns.Recorder.getAllEntries();
    for (const [key, entry] of localEntries) {
      if (!cloudTimestamps.has(key) && entry && entry.blob) {
        await uploadVoice(key, entry.blob, entry.duration || 0, entry.updatedAt || Date.now());
      }
    }
  }

  async function uploadDeckConfig(slot, cfg) {
    if (!db || !slot || !cfg) return false;
    try {
      const payloadJson = JSON.stringify({
        added: cfg.added || [],
        edited: cfg.edited || {},
        deleted: cfg.deleted || []
      });
      if (payloadJson.length > MAX_DECK_JSON_LEN) {
        console.warn('[FirebaseSync] Deck config too large for', slot);
        return false;
      }
      const ts = Math.floor(cfg.updatedAt || Date.now());
      deckCloudTimestamps.set(slot, ts);
      await db.collection(DECK_COLLECTION).doc(slot).set({
        payloadJson,
        updatedAt: ts
      });
      return true;
    } catch (err) {
      console.warn('[FirebaseSync] Deck config upload failed:', err);
      return false;
    }
  }

  async function pushLocalOnlyDeckConfigs() {
    if (!db || !ns.CardManager) return;
    for (const slot of ns.CardManager.SLOT_NAMES) {
      if (!deckCloudTimestamps.has(slot) && ns.CardManager.hasLocalChanges(slot)) {
        await uploadDeckConfig(slot, ns.CardManager.getConfig(slot));
      }
    }
  }

  function init() {
    if (typeof window.firebase === 'undefined' || !window.firebase.firestore) {
      emitStatus('offline', 'Firebase SDK 未載入（離線模式）');
      return false;
    }

    emitStatus('connecting', '');
    try {
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = window.firebase.firestore();

      // Real-time listener: syncs every recording across all devices automatically!
      unsub = db.collection(COLLECTION).onSnapshot(async snapshot => {
        const tasks = [];
        snapshot.docChanges().forEach(change => {
          const key = change.doc.id;
          const data = change.doc.data();

          if (change.type === 'removed') {
            cloudTimestamps.delete(key);
            if (ns.Recorder && ns.Recorder.hasVoice(key)) {
              tasks.push(ns.Recorder.deleteVoice(key));
            }
            return;
          }

          if (!data || typeof data.audioDataUrl !== 'string') return;
          const remoteTs = Number(data.updatedAt || 0);
          const knownTs = cloudTimestamps.get(key) || 0;
          cloudTimestamps.set(key, remoteTs);

          // Skip if we already have this exact timestamp locally
          if (knownTs === remoteTs && ns.Recorder && ns.Recorder.hasVoice(key)) return;

          tasks.push((async () => {
            try {
              const blob = await ns.Recorder.dataURLToBlob(data.audioDataUrl);
              await ns.Recorder.saveVoice(key, blob, {
                duration: Number(data.duration || 0),
                updatedAt: remoteTs
              });
            } catch (e) {
              console.warn('[FirebaseSync] Decode remote voice failed for', key, e);
            }
          })());
        });

        await Promise.all(tasks);

        if (!initialSnapshotDone) {
          initialSnapshotDone = true;
          await pushLocalOnlyVoices();
        }
        emitStatus('synced', '');
      }, err => {
        console.warn('[FirebaseSync] Snapshot listener error:', err);
        emitStatus('error', (err && err.message) || '雲端連線中斷');
      });

      // Real-time listener for custom flashcard additions, edits, and deletions
      deckUnsub = db.collection(DECK_COLLECTION).onSnapshot(async snapshot => {
        snapshot.docChanges().forEach(change => {
          const slot = change.doc.id;
          const data = change.doc.data();
          if (change.type === 'removed') {
            deckCloudTimestamps.delete(slot);
            if (ns.CardManager) {
              ns.CardManager.applyRemoteConfig(slot, { added: [], edited: {}, deleted: [] }, Date.now());
            }
            return;
          }
          if (!data || typeof data.payloadJson !== 'string') return;
          const remoteTs = Number(data.updatedAt || 0);
          const knownTs = deckCloudTimestamps.get(slot) || 0;
          deckCloudTimestamps.set(slot, remoteTs);
          if (knownTs === remoteTs) return;

          try {
            const parsed = JSON.parse(data.payloadJson);
            if (ns.CardManager) {
              ns.CardManager.applyRemoteConfig(slot, parsed, remoteTs);
            }
          } catch (e) {
            console.warn('[FirebaseSync] Invalid deck JSON for', slot, e);
          }
        });

        if (!initialDeckSnapshotDone) {
          initialDeckSnapshotDone = true;
          await pushLocalOnlyDeckConfigs();
        }
      }, err => {
        console.warn('[FirebaseSync] Deck sync error:', err);
      });

      return true;
    } catch (err) {
      console.warn('[FirebaseSync] Init failed:', err);
      emitStatus('offline', (err && err.message) || '無法連線 Firebase');
      return false;
    }
  }

  ns.FirebaseSync = {
    init,
    isReady,
    getStatus: () => status,
    getLastError: () => lastError,
    uploadVoice,
    deleteCloudVoice,
    pushLocalOnlyVoices,
    uploadDeckConfig,
    pushLocalOnlyDeckConfigs,
    onStatusChange: fn => {
      statusListeners.push(fn);
      fn(status, lastError);
    }
  };
})(window.ArcanePhonics);
