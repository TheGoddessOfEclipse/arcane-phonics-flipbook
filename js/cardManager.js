/**
 * Arcane Phonics Grimoire - Custom Card Manager (Add / Edit / Delete / Restore)
 * Non-destructive overlay on top of built-in master SLOTS, persisted in localStorage
 * and synced in real-time across devices via FirebaseSync (/deckConfigs/{slot}).
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  const STORAGE_KEY = 'arcane_phonics_deck_configs_v1';
  const SLOT_NAMES = ['beginning', 'middle', 'ending', 'suffix'];

  // Assign deterministic stable IDs to all built-in graphemes
  const BUILTIN_SLOTS = {};
  SLOT_NAMES.forEach(slot => {
    const raw = (ns.SLOTS && ns.SLOTS[slot]) ? ns.SLOTS[slot] : [];
    BUILTIN_SLOTS[slot] = raw.map(item => Object.assign({}, item, {
      id: `${slot}:${item.cat}:${item.text || 'blank'}`,
      isCustom: false
    }));
  });

  // Allowed categories per slot when adding or editing cards
  const SLOT_CATEGORIES = {
    beginning: ['consonant', 'digraph', 'blend', 'blend3', 'silent'],
    middle: ['short_vowel', 'vowel_team', 'diphthong', 'l_vowel', 'bossy_r'],
    ending: ['consonant', 'floss', 'digraph', 'silent', 'blend', 'r_blend', 'blend3', 'silent_e_end'],
    suffix: ['magic_e', 'suffix', 'cle']
  };

  function emptyConfig() {
    return { added: [], edited: {}, deleted: [], updatedAt: 0 };
  }

  const configs = {
    beginning: emptyConfig(),
    middle: emptyConfig(),
    ending: emptyConfig(),
    suffix: emptyConfig()
  };

  const listeners = [];

  function notify(changedSlot) {
    refreshLiveSlots();
    listeners.forEach(fn => {
      try { fn(changedSlot); } catch (e) {}
    });
  }

  function loadLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      SLOT_NAMES.forEach(slot => {
        const c = saved && saved[slot];
        if (c && typeof c === 'object') {
          configs[slot] = {
            added: Array.isArray(c.added) ? c.added : [],
            edited: (c.edited && typeof c.edited === 'object') ? c.edited : {},
            deleted: Array.isArray(c.deleted) ? c.deleted : [],
            updatedAt: Number(c.updatedAt || 0)
          };
        }
      });
    } catch (e) {
      // Ignore corrupt localStorage
    }
    refreshLiveSlots();
  }

  function saveLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    } catch (e) {}
  }

  function getEffectiveSlotList(slot) {
    const cfg = configs[slot] || emptyConfig();
    const deletedSet = new Set(cfg.deleted || []);
    const editedMap = cfg.edited || {};
    const result = [];

    (BUILTIN_SLOTS[slot] || []).forEach(orig => {
      if (deletedSet.has(orig.id)) return;
      const patch = editedMap[orig.id];
      if (patch) {
        result.push(Object.assign({}, orig, patch, {
          id: orig.id,
          isCustom: false,
          isEdited: true
        }));
      } else {
        result.push(Object.assign({}, orig));
      }
    });

    (cfg.added || []).forEach(customItem => {
      if (!customItem || !customItem.id || !customItem.text) return;
      result.push(Object.assign({
        tier: 1,
        ipa: `/${customItem.text}/`,
        tts: customItem.text,
        example: '',
        isCustom: true
      }, customItem));
    });

    return result;
  }

  function refreshLiveSlots() {
    SLOT_NAMES.forEach(slot => {
      ns.SLOTS[slot] = getEffectiveSlotList(slot);
    });
  }

  function sanitizeCardInput(slot, input) {
    const text = String((input && input.text) || '').trim().toLowerCase().replace(/[^a-z']/g, '').slice(0, 10);
    if (!text) return null;
    const validCats = SLOT_CATEGORIES[slot] || ['consonant'];
    const cat = validCats.includes(input.cat) ? input.cat : validCats[0];
    const ipa = String((input && input.ipa) || '').trim().slice(0, 24) || `/${text}/`;
    const example = String((input && input.example) || '').trim().slice(0, 32);
    const hasSilentE = cat === 'silent_e_end' || (slot === 'ending' && text.endsWith('e') && text.length >= 2);
    return { text, cat, ipa, example, tts: text, tier: 1, hasSilentE };
  }

  function commitSlotChange(slot, skipCloudUpload) {
    configs[slot].updatedAt = Date.now();
    saveLocal();
    notify(slot);
    if (!skipCloudUpload && ns.FirebaseSync && ns.FirebaseSync.isReady()) {
      ns.FirebaseSync.uploadDeckConfig(slot, configs[slot]);
    }
  }

  function addCard(slot, input) {
    const clean = sanitizeCardInput(slot, input);
    if (!clean) return null;

    // Prevent exact duplicate text in the same slot
    const existing = getEffectiveSlotList(slot).find(x => x.text === clean.text && x.cat === clean.cat);
    if (existing) {
      return { duplicate: true, item: existing };
    }

    const newItem = Object.assign(clean, {
      id: `custom:${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      isCustom: true
    });
    configs[slot].added.push(newItem);
    commitSlotChange(slot);
    return { duplicate: false, item: newItem };
  }

  function editCard(slot, cardId, input) {
    const clean = sanitizeCardInput(slot, input);
    if (!clean || !cardId) return null;

    const cfg = configs[slot];
    const customIdx = cfg.added.findIndex(x => x.id === cardId);
    if (customIdx >= 0) {
      cfg.added[customIdx] = Object.assign({}, cfg.added[customIdx], clean);
    } else {
      const builtin = (BUILTIN_SLOTS[slot] || []).find(x => x.id === cardId);
      if (!builtin || builtin.cat === 'blank') return null;
      cfg.edited[cardId] = {
        text: clean.text,
        cat: clean.cat,
        ipa: clean.ipa,
        example: clean.example,
        hasSilentE: clean.hasSilentE
      };
    }

    commitSlotChange(slot);
    return getEffectiveSlotList(slot).find(x => x.id === cardId) || null;
  }

  function deleteCard(slot, cardId) {
    if (!cardId) return false;
    const cfg = configs[slot];

    // Never allow deleting the blank card (breaks "無" filter)
    if (cardId.endsWith(':blank')) return false;

    const customIdx = cfg.added.findIndex(x => x.id === cardId);
    if (customIdx >= 0) {
      cfg.added.splice(customIdx, 1);
      commitSlotChange(slot);
      return true;
    }

    const isBuiltin = (BUILTIN_SLOTS[slot] || []).some(x => x.id === cardId);
    if (isBuiltin && !cfg.deleted.includes(cardId)) {
      cfg.deleted.push(cardId);
      delete cfg.edited[cardId];
      commitSlotChange(slot);
      return true;
    }
    return false;
  }

  function restoreDeleted(slot) {
    const cfg = configs[slot];
    if (!cfg || !cfg.deleted.length) return 0;
    const count = cfg.deleted.length;
    cfg.deleted = [];
    commitSlotChange(slot);
    return count;
  }

  function getDeletedCount(slot) {
    return (configs[slot] && configs[slot].deleted) ? configs[slot].deleted.length : 0;
  }

  function getCustomCount(slot) {
    return (configs[slot] && configs[slot].added) ? configs[slot].added.length : 0;
  }

  function getConfig(slot) {
    return configs[slot];
  }

  function hasLocalChanges(slot) {
    const c = configs[slot];
    if (!c) return false;
    return c.added.length > 0 || c.deleted.length > 0 || Object.keys(c.edited).length > 0;
  }

  function applyRemoteConfig(slot, remoteObj, remoteUpdatedAt) {
    if (!SLOT_NAMES.includes(slot) || !remoteObj) return;
    const localTs = Number((configs[slot] && configs[slot].updatedAt) || 0);
    if (remoteUpdatedAt && remoteUpdatedAt === localTs) return;

    configs[slot] = {
      added: Array.isArray(remoteObj.added) ? remoteObj.added : [],
      edited: (remoteObj.edited && typeof remoteObj.edited === 'object') ? remoteObj.edited : {},
      deleted: Array.isArray(remoteObj.deleted) ? remoteObj.deleted : [],
      updatedAt: Number(remoteUpdatedAt || Date.now())
    };
    saveLocal();
    notify(slot);
  }

  // Initialize synchronously on script load so ns.SLOTS already reflects saved customizations!
  loadLocal();

  ns.CardManager = {
    SLOT_NAMES,
    SLOT_CATEGORIES,
    getEffectiveSlotList,
    addCard,
    editCard,
    deleteCard,
    restoreDeleted,
    getDeletedCount,
    getCustomCount,
    getConfig,
    hasLocalChanges,
    applyRemoteConfig,
    onChange: fn => listeners.push(fn)
  };
})(window.ArcanePhonics);
