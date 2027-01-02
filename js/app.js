/**
 * Arcane Phonics Grimoire - Main Interactive Controller (v2)
 * Features:
 * - Clean giant-letter 3D flip cards (no footer clutter)
 * - Per-stack inline category filters (Single / Digraph / Blend / ... / All / None)
 * - 1 to 5 Syllable Zoom Mode (2-finger touch pinch, trackpad pinch, and desktop zoom buttons)
 * - Hybrid Offline + Live Online English-to-Traditional-Chinese real-word verification
 * - 1-click Rune Picker modal, Smart Real-Word Filter, Magic E arc, Web Audio SFX & VFX
 */
(function (ns) {
  const MAX_SYLLABLES = 5;
  const CORE_SLOTS = ['beginning', 'middle', 'ending'];

  // Compact Chinese labels for per-stack category chips
  const STACK_CAT_SHORT = {
    all:          { label: '全部',   color: '#fde047', bg: 'rgba(253,224,71,0.2)' },
    none:         { label: '無',     color: '#94a3b8', bg: 'rgba(148,163,184,0.22)' },
    consonant:    { label: '單音',   color: '#60a5fa', bg: 'rgba(96,165,250,0.22)' },
    digraph:      { label: '二合',   color: '#34d399', bg: 'rgba(52,211,153,0.22)' },
    blend:        { label: '雙子',   color: '#38bdf8', bg: 'rgba(56,189,248,0.22)' },
    r_blend:      { label: 'R叢集',  color: '#818cf8', bg: 'rgba(129,140,248,0.24)' },
    blend3:       { label: '三子',   color: '#22d3ee', bg: 'rgba(34,211,238,0.22)' },
    silent:       { label: '無聲',   color: '#c084fc', bg: 'rgba(192,132,252,0.22)' },
    floss:        { label: '雙寫',   color: '#2dd4bf', bg: 'rgba(45,212,191,0.22)' },
    silent_e_end: { label: '帶e尾',  color: '#f472b6', bg: 'rgba(244,114,182,0.22)' },
    short_vowel:  { label: '單母音', color: '#fb7185', bg: 'rgba(251,113,133,0.22)' },
    vowel_team:   { label: '母音組', color: '#fbbf24', bg: 'rgba(251,191,36,0.22)' },
    diphthong:    { label: '雙母音', color: '#fb923c', bg: 'rgba(251,146,60,0.22)' },
    l_vowel:      { label: 'L母音',  color: '#facc15', bg: 'rgba(250,204,21,0.22)' },
    bossy_r:      { label: 'BossyR', color: '#a78bfa', bg: 'rgba(167,139,250,0.24)' },
    magic_e:      { label: '魔法E',  color: '#fde047', bg: 'rgba(253,224,71,0.26)' },
    suffix:       { label: '字尾',   color: '#e879f9', bg: 'rgba(232,121,249,0.22)' },
    cle:          { label: 'C-le',   color: '#818cf8', bg: 'rgba(129,140,248,0.24)' }
  };

  // Curated real multi-syllable words for seamless 2–5 syllable expansion & shuffle
  const MULTI_SYLLABLE_EXAMPLES = {
    2: [
      [['dr', 'a', 'g'], ['', 'o', 'n']],       // dragon
      [['m', 'a', 'g'], ['', 'i', 'c']],        // magic
      [['r', 'a', 'b'], ['b', 'i', 't']],       // rabbit
      [['pl', 'a', 'n'], ['', 'e', 't']],       // planet
      [['f', 'or', ''], ['', 'e', 'st']],       // forest
      [['m', 'a', 'g'], ['n', 'e', 't']],       // magnet
      [['b', 'a', 's'], ['k', 'e', 't']],       // basket
      [['g', 'o', 'b'], ['l', 'i', 'n']],       // goblin
      [['w', 'i', 'z'], ['', 'ar', 'd']],       // wizard
      [['l', 'a', 'n'], ['t', 'er', 'n']],      // lantern
      [['p', 'u', 'mp'], ['k', 'i', 'n']],      // pumpkin
      [['d', 'o', 'l'], ['ph', 'i', 'n']],      // dolphin
      [['s', 'u', 'n'], ['s', 'e', 't']],       // sunset
      [['st', 'ar', ''], ['l', 'igh', 't']],    // starlight
      [['m', 'oo', 'n'], ['l', 'igh', 't']],    // moonlight
      [['r', 'ai', 'n'], ['b', 'ow', '']],      // rainbow
      [['m', 'o', 'n'], ['st', 'er', '']],      // monster
      [['k', 'i', 't'], ['t', 'e', 'n']]        // kitten
    ],
    3: [
      [['f', 'a', 'n'], ['t', 'a', 's'], ['t', 'i', 'c']],      // fantastic
      [['w', 'o', 'n'], ['d', 'er', ''], ['f', 'u', 'l']],      // wonderful
      [['b', 'u', 't'], ['t', 'er', ''], ['fl', 'y', '']],      // butterfly
      [['', 'e', 'l'], ['', 'e', ''], ['ph', 'a', 'nt']],       // elephant
      [['s', 'u', 'n'], ['fl', 'ow', ''], ['', 'er', '']],      // sunflower
      [['', 'u', ''], ['n', 'i', ''], ['c', 'or', 'n']],        // unicorn
      [['g', 'a', 'l'], ['', 'a', 'x'], ['', 'y', '']]          // galaxy
    ],
    4: [
      [['w', 'a', ''], ['t', 'er', ''], ['m', 'e', 'l'], ['', 'o', 'n']],       // watermelon
      [['h', 'e', 'l'], ['', 'i', ''], ['c', 'o', 'p'], ['t', 'er', '']],       // helicopter
      [['', 'a', 'l'], ['l', 'i', ''], ['g', 'a', ''], ['t', 'or', '']],        // alligator
      [['c', 'a', 't'], ['', 'er', ''], ['p', 'i', 'l'], ['l', 'ar', '']],      // caterpillar
      [['s', 'a', 'l'], ['', 'a', ''], ['m', 'a', 'n'], ['d', 'er', '']]        // salamander
    ],
    5: [
      [['h', 'i', 'p'], ['p', 'o', ''], ['p', 'o', 't'], ['', 'a', ''], ['m', 'u', 's']],   // hippopotamus
      [['', 'e', 'l'], ['', 'e', ''], ['m', 'e', 'n'], ['t', 'a', ''], ['r', 'y', '']],     // elementary
      [['', 'u', ''], ['n', 'i', ''], ['v', 'er', ''], ['s', 'i', ''], ['t', 'y', '']],     // university
      [['v', 'o', ''], ['c', 'a', 'b'], ['', 'u', ''], ['l', 'a', ''], ['r', 'y', '']]      // vocabulary
    ]
  };

  function createStackState() {
    return { catFilter: 'all', deck: [], index: 0 };
  }

  function createSyllableState() {
    return {
      beginning: createStackState(),
      middle: createStackState(),
      ending: createStackState()
    };
  }

  const state = {
    deckId: 'full',
    syllableCount: 1,
    showSlot4: true,
    smartRealOnly: false,
    onlineDictEnabled: true,
    baseDecks: { beginning: [], middle: [], ending: [], suffix: [] },
    syllables: Array.from({ length: MAX_SYLLABLES }, createSyllableState),
    suffixStack: createStackState(),
    seededSyllableLevels: { 1: true },
    vowelOverrides: null,
    isCasting: false,
    history: [],
    pickerTarget: null, // { sylIdx, slot }
    pickerCat: 'all',
    pickerShowAll: false,
    pickerManageMode: false,
    editingCardId: null
  };

  let onlineLookupTimer = null;
  let onlineLookupSeq = 0;
  let toastTimer = null;

  // ==================== DOM References ====================
  const el = {
    deckSelect: document.getElementById('deck-select'),
    btnSmartFilter: document.getElementById('btn-smart-filter'),
    btnToggleSlot4: document.getElementById('btn-toggle-slot4'),
    btnSettings: document.getElementById('btn-settings'),
    cloudSyncPill: document.getElementById('cloud-sync-pill'),
    cloudSyncText: document.getElementById('cloud-sync-text'),
    wordDecomposeForm: document.getElementById('word-decompose-form'),
    wordDecomposeInput: document.getElementById('word-decompose-input'),
    decomposeExamples: document.getElementById('decompose-examples'),
    btnCastSpell: document.getElementById('btn-cast-spell'),
    btnSpeakWord: document.getElementById('btn-speak-word'),
    btnShuffleReal: document.getElementById('btn-shuffle-real'),
    btnShuffleAny: document.getElementById('btn-shuffle-any'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    syllablePips: document.getElementById('syllable-pips'),
    zoomToast: document.getElementById('zoom-toast'),
    resultPanel: document.getElementById('spell-result-panel'),
    resultEmoji: document.getElementById('result-emoji'),
    resultWord: document.getElementById('result-word'),
    resultBadge: document.getElementById('result-badge'),
    resultMeaning: document.getElementById('result-meaning'),
    resultIpa: document.getElementById('result-ipa'),
    ruleBadges: document.getElementById('rule-badges'),
    flipbookFrame: document.getElementById('flipbook-frame'),
    syllablesStage: document.getElementById('syllables-stage'),
    magicESvg: document.getElementById('magic-e-svg'),
    magicEPath: document.getElementById('magic-e-path'),
    magicESpark: document.getElementById('magic-e-spark'),
    historyBar: document.getElementById('history-bar'),
    historyChips: document.getElementById('history-chips'),

    pickerModal: document.getElementById('picker-modal'),
    pickerTitle: document.getElementById('picker-title'),
    pickerClose: document.getElementById('picker-close'),
    pickerSearch: document.getElementById('picker-search'),
    pickerShowAll: document.getElementById('picker-show-all'),
    pickerStackFilter: document.getElementById('picker-stack-filter'),
    pickerCatTabs: document.getElementById('picker-cat-tabs'),
    pickerGridWrap: document.getElementById('picker-grid-wrap'),
    btnOpenAddCard: document.getElementById('btn-open-add-card'),
    btnToggleManage: document.getElementById('btn-toggle-manage'),
    btnRestoreDeleted: document.getElementById('btn-restore-deleted'),
    cardEditorPanel: document.getElementById('card-editor-panel'),
    cardEditorTitle: document.getElementById('card-editor-title'),
    editorText: document.getElementById('editor-text'),
    editorCat: document.getElementById('editor-cat'),
    editorIpa: document.getElementById('editor-ipa'),
    editorExample: document.getElementById('editor-example'),
    editorHint: document.getElementById('editor-hint'),
    btnEditorCancel: document.getElementById('btn-editor-cancel'),
    btnEditorCancel2: document.getElementById('btn-editor-cancel-2'),

    settingsModal: document.getElementById('settings-modal'),
    settingsClose: document.getElementById('settings-close'),
    btnSettingsOpenIpa: document.getElementById('btn-settings-open-ipa'),
    btnHelp: document.getElementById('btn-help'),
    helpModal: document.getElementById('help-modal'),
    helpClose: document.getElementById('help-close'),
    voiceSelect: document.getElementById('voice-select'),
    phonemeModeSelect: document.getElementById('phoneme-mode-select'),
    rateSlider: document.getElementById('rate-slider'),
    rateValue: document.getElementById('rate-value'),
    toggleVoice: document.getElementById('toggle-voice'),
    toggleSfx: document.getElementById('toggle-sfx'),
    toggleOnlineDict: document.getElementById('toggle-online-dict'),
    voicePackCount: document.getElementById('voice-pack-count'),
    btnExportVoices: document.getElementById('btn-export-voices'),
    btnImportVoices: document.getElementById('btn-import-voices'),
    inputImportVoices: document.getElementById('input-import-voices'),

    // Recorder modal
    recorderModal: document.getElementById('recorder-modal'),
    recClose: document.getElementById('rec-close'),
    recLetterOrb: document.getElementById('rec-letter-orb'),
    recTargetName: document.getElementById('rec-target-name'),
    recTargetIpa: document.getElementById('rec-target-ipa'),
    recVoiceBadge: document.getElementById('rec-voice-badge'),
    recWaveBox: document.getElementById('rec-wave-box'),
    recWaveform: document.getElementById('rec-waveform'),
    recTimer: document.getElementById('rec-timer'),
    recStatus: document.getElementById('rec-status'),
    btnRecToggle: document.getElementById('btn-rec-toggle'),
    recToggleLabel: document.getElementById('rec-toggle-label'),
    btnRecPreview: document.getElementById('btn-rec-preview'),
    btnRecSave: document.getElementById('btn-rec-save'),
    btnRecDelete: document.getElementById('btn-rec-delete'),

    // 48-IPA Phoneme Flip-Card Studio modal
    btnIpaStudio: document.getElementById('btn-ipa-studio'),
    ipaBtnCount: document.getElementById('ipa-btn-count'),
    ipaStudioModal: document.getElementById('ipa-studio-modal'),
    ipaStudioClose: document.getElementById('ipa-studio-close'),
    ipaProgressText: document.getElementById('ipa-progress-text'),
    ipaProgressFill: document.getElementById('ipa-progress-fill'),
    btnIpaJumpUnrecorded: document.getElementById('btn-ipa-jump-unrecorded'),
    ipaGroupTabs: document.getElementById('ipa-group-tabs'),
    btnIpaPrev: document.getElementById('btn-ipa-prev'),
    btnIpaNext: document.getElementById('btn-ipa-next'),
    ipaDeckCard: document.getElementById('ipa-deck-card'),
    ipaCardGroup: document.getElementById('ipa-card-group'),
    ipaCardBadge: document.getElementById('ipa-card-badge'),
    ipaCardSymbol: document.getElementById('ipa-card-symbol'),
    ipaCardSpellings: document.getElementById('ipa-card-spellings'),
    ipaCardExamples: document.getElementById('ipa-card-examples'),
    ipaCardTip: document.getElementById('ipa-card-tip'),
    btnIpaPlayRef: document.getElementById('btn-ipa-play-ref'),
    ipaWaveBox: document.getElementById('ipa-wave-box'),
    ipaWaveform: document.getElementById('ipa-waveform'),
    ipaTimer: document.getElementById('ipa-timer'),
    ipaStatus: document.getElementById('ipa-status'),
    btnIpaRecToggle: document.getElementById('btn-ipa-rec-toggle'),
    ipaRecToggleLabel: document.getElementById('ipa-rec-toggle-label'),
    btnIpaRecPreview: document.getElementById('btn-ipa-rec-preview'),
    btnIpaRecSave: document.getElementById('btn-ipa-rec-save'),
    btnIpaRecDelete: document.getElementById('btn-ipa-rec-delete'),
    ipaMatrixGrid: document.getElementById('ipa-matrix-grid')
  };

  // ==================== Stack Helpers ====================
  function getStack(sylIdx, slot) {
    if (slot === 'suffix') return state.suffixStack;
    return state.syllables[sylIdx][slot];
  }

  function getBlankItem(slot) {
    return ns.SLOTS[slot].find(x => x.cat === 'blank') || ns.SLOTS[slot][0];
  }

  function rebuildStackDeck(sylIdx, slot, keepText) {
    const stack = getStack(sylIdx, slot);
    const base = state.baseDecks[slot];
    const filter = stack.catFilter;

    if (filter === 'none') {
      stack.deck = [getBlankItem(slot)];
      stack.index = 0;
      return;
    }

    let list;
    if (filter === 'all') {
      list = base.slice();
    } else {
      list = base.filter(item => item.cat === filter);
      if (!list.length) {
        // Fallback to full master slot if current preset lacked this category
        list = ns.SLOTS[slot].filter(item => item.cat === filter);
      }
    }

    stack.deck = list.length ? list : [getBlankItem(slot)];
    if (keepText !== undefined) {
      const hit = stack.deck.findIndex(x => x.text === keepText);
      stack.index = hit >= 0 ? hit : 0;
    } else {
      stack.index = stack.index % stack.deck.length;
    }
  }

  function currentStackItem(sylIdx, slot) {
    const stack = getStack(sylIdx, slot);
    if (!stack.deck.length) return getBlankItem(slot);
    const idx = ((stack.index % stack.deck.length) + stack.deck.length) % stack.deck.length;
    return stack.deck[idx];
  }

  function getCurrentAnalysis() {
    const activeSyllables = [];
    for (let i = 0; i < state.syllableCount; i++) {
      activeSyllables.push({
        beginning: currentStackItem(i, 'beginning'),
        middle: currentStackItem(i, 'middle'),
        ending: currentStackItem(i, 'ending')
      });
    }
    const suf = state.showSlot4 ? currentStackItem(state.syllableCount - 1, 'suffix') : getBlankItem('suffix');
    return ns.analyzeMultiSyllable(activeSyllables, suf, state.vowelOverrides);
  }

  function getCardEl(sylIdx, slot) {
    if (slot === 'suffix') return document.getElementById('card-suffix');
    return document.getElementById(`card-${sylIdx}-${slot}`);
  }

  function showZoomToast(msg) {
    el.zoomToast.textContent = msg;
    el.zoomToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.zoomToast.classList.remove('show'), 1800);
  }

  // ==================== Deck Presets & Multi-Syllable Zoom ====================
  function buildDeckBar() {
    if (!el.deckSelect) return;
    el.deckSelect.innerHTML = '';
    ns.PRESET_DECKS.forEach(deck => {
      const opt = document.createElement('option');
      opt.value = deck.id;
      opt.textContent = `${deck.icon} ${deck.name}`;
      if (deck.id === state.deckId) opt.selected = true;
      el.deckSelect.appendChild(opt);
    });
    el.deckSelect.onchange = () => selectDeck(el.deckSelect.value);
  }

  function syncDeckSelectUI() {
    if (el.deckSelect) el.deckSelect.value = state.deckId;
  }

  function selectDeck(deckId, keepSyllableCount) {
    state.vowelOverrides = null;
    const deck = ns.PRESET_DECKS.find(d => d.id === deckId) || ns.PRESET_DECKS[0];
    state.deckId = deck.id;
    state.showSlot4 = deck.showSlot4;
    if (!keepSyllableCount) {
      state.syllableCount = 1;
      state.seededSyllableLevels = { 1: true };
    }

    ['beginning', 'middle', 'ending', 'suffix'].forEach(slot => {
      const filtered = ns.SLOTS[slot].filter(deck.filter[slot]);
      state.baseDecks[slot] = filtered.length ? filtered : [getBlankItem(slot)];
    });

    // Reset all syllable stack filters to 'all'
    for (let i = 0; i < MAX_SYLLABLES; i++) {
      CORE_SLOTS.forEach(slot => {
        state.syllables[i][slot].catFilter = 'all';
        rebuildStackDeck(i, slot);
      });
    }
    state.suffixStack.catFilter = 'all';
    rebuildStackDeck(0, 'suffix');

    // Load preset's default 1-syllable example word
    if (deck.defaultWord && state.syllableCount === 1) {
      CORE_SLOTS.forEach((slot, i) => {
        const target = deck.defaultWord[i];
        const idx = state.syllables[0][slot].deck.findIndex(x => x.text === target);
        state.syllables[0][slot].index = idx >= 0 ? idx : 0;
      });
      const sufTarget = deck.defaultWord[3] || '';
      const sufIdx = state.suffixStack.deck.findIndex(x => x.text === sufTarget);
      state.suffixStack.index = sufIdx >= 0 ? sufIdx : 0;
    }

    syncDeckSelectUI();

    syncHeaderControls();
    buildStageDOM();
    renderAll(true);
    ns.Audio.playDrawerOpen();
  }

  function applyMultiSyllablePattern(pattern) {
    for (let i = 0; i < pattern.length && i < MAX_SYLLABLES; i++) {
      CORE_SLOTS.forEach((slot, sIdx) => {
        const targetText = pattern[i][sIdx];
        const stack = state.syllables[i][slot];
        stack.catFilter = 'all';
        rebuildStackDeck(i, slot);
        let idx = stack.deck.findIndex(x => x.text === targetText);
        if (idx < 0) {
          stack.deck = ns.SLOTS[slot].slice();
          idx = stack.deck.findIndex(x => x.text === targetText);
        }
        stack.index = idx >= 0 ? idx : 0;
      });
    }
    // Reset trailing suffix to blank for clean multi-syllable words
    state.suffixStack.catFilter = 'all';
    rebuildStackDeck(0, 'suffix', '');
  }

  /**
   * Automatically decomposes any user-entered English word into 1–5 syllables
   * (with CMUdict syllable-count calibration) and flips the Arcane Flip Book to present it!
   */
  async function applyDecomposedWord(rawInput) {
    if (!ns.Decomposer) return;
    const result = ns.Decomposer.decomposeAsync
      ? await ns.Decomposer.decomposeAsync(rawInput)
      : ns.Decomposer.decompose(rawInput);
    if (!result) {
      showZoomToast('⚠️ 請輸入有效的英文字母單字（例如 dragon, dictionary, butterfly）');
      return;
    }

    // Ensure Full Grimoire base decks are active so every syllable grapheme is available
    if (state.deckId !== 'full') {
      state.deckId = 'full';
      const fullDeck = ns.PRESET_DECKS.find(d => d.id === 'full');
      ['beginning', 'middle', 'ending', 'suffix'].forEach(slot => {
        state.baseDecks[slot] = ns.SLOTS[slot].filter(item => item.isCustom || fullDeck.filter[slot](item));
      });
      syncDeckSelectUI();
    }

    const sylCount = Math.max(1, Math.min(MAX_SYLLABLES, result.syllables.length));
    state.syllableCount = sylCount;
    state.showSlot4 = Boolean(result.suffix);
    state.seededSyllableLevels[sylCount] = true;
    state.vowelOverrides = result.vowelOverrides || null;

    // Populate each syllable stack with the decomposed graphemes
    for (let i = 0; i < sylCount; i++) {
      CORE_SLOTS.forEach((slot, sIdx) => {
        const targetText = result.syllables[i][sIdx] || '';
        const stack = state.syllables[i][slot];
        stack.catFilter = 'all';
        rebuildStackDeck(i, slot);

        let idx = stack.deck.findIndex(x => x.text === targetText);
        if (idx < 0) {
          stack.deck = ns.SLOTS[slot].slice();
          idx = stack.deck.findIndex(x => x.text === targetText);
        }
        // Fallback: if an exotic cluster wasn't in master SLOTS, insert a temporary card cleanly!
        if (idx < 0 && targetText) {
          const fallbackCat = slot === 'middle' ? 'vowel_team' : 'blend3';
          stack.deck.push({
            id: `temp:${slot}:${targetText}`,
            text: targetText,
            cat: fallbackCat,
            ipa: `/${targetText}/`,
            tts: targetText,
            example: result.word,
            tier: 7
          });
          idx = stack.deck.length - 1;
        }
        stack.index = idx >= 0 ? idx : 0;
      });
    }

    // Populate Slot 4 (Magic E / Suffix / C-le)
    const sufText = result.suffix || '';
    state.suffixStack.catFilter = 'all';
    rebuildStackDeck(0, 'suffix');
    let sufIdx = state.suffixStack.deck.findIndex(x => x.text === sufText);
    if (sufIdx < 0) {
      state.suffixStack.deck = ns.SLOTS.suffix.slice();
      sufIdx = state.suffixStack.deck.findIndex(x => x.text === sufText);
    }
    state.suffixStack.index = sufIdx >= 0 ? sufIdx : 0;

    syncHeaderControls();
    buildStageDOM();
    renderAll(true);
    animateAllCardsFromBack();

    const previewChunks = result.syllables.map(s => s.join(''));
    if (sufText && sufText !== 'e') previewChunks.push(sufText);
    const displaySyls = previewChunks.join(' · ');

    ns.Audio.playMagicZap();
    const cascadeTargets = sylCount > 1
      ? el.syllablesStage.querySelectorAll('.syllable-tray')
      : el.syllablesStage.querySelectorAll('.flip-card');
    if (ns.VFX.cascadeElements) ns.VFX.cascadeElements(cascadeTargets, '#f6d574');
    setTimeout(() => ns.VFX.grandSpellExplosion(el.resultPanel, true), 180);
    showZoomToast(`✨「${result.word}」→ ${sylCount} 音節：${displaySyls}`);

    // Speak the full word cleanly after a brief sparkle beat
    setTimeout(() => ns.Audio.speakFullWord(result.word), 260);
  }

  function setSyllableCount(newCount, triggerSource) {
    const clamped = Math.max(1, Math.min(MAX_SYLLABLES, newCount));
    if (clamped === state.syllableCount) return;

    // Multi-syllable expansion automatically unlocks Full Grimoire so all graphemes are ready!
    if (clamped > 1 && state.deckId !== 'full') {
      state.deckId = 'full';
      ['beginning', 'middle', 'ending', 'suffix'].forEach(slot => {
        const deck = ns.PRESET_DECKS.find(d => d.id === 'full');
        state.baseDecks[slot] = ns.SLOTS[slot].filter(deck.filter[slot]);
      });
      for (let i = 0; i < MAX_SYLLABLES; i++) {
        CORE_SLOTS.forEach(slot => {
          const cur = currentStackItem(i, slot).text;
          rebuildStackDeck(i, slot, cur);
        });
      }
      rebuildStackDeck(0, 'suffix', currentStackItem(0, 'suffix').text);
      syncDeckSelectUI();
    }

    const prevCount = state.syllableCount;
    state.syllableCount = clamped;
    state.vowelOverrides = null;

    // On expanding to a new multi-syllable count for the first time, seed a fun real example word!
    if (clamped > prevCount && !state.seededSyllableLevels[clamped] && MULTI_SYLLABLE_EXAMPLES[clamped]) {
      const sample = MULTI_SYLLABLE_EXAMPLES[clamped][0];
      applyMultiSyllablePattern(sample);
      state.seededSyllableLevels[clamped] = true;
    }

    syncHeaderControls();
    buildStageDOM();
    renderAll(true);

    ns.Audio.playMagicZap();
    ns.VFX.burstAtElement(el.flipbookFrame, clamped > prevCount ? '#38bdf8' : '#fde047', 26);

    const gestureLabel = triggerSource === 'pinch' ? '🤏 雙指縮放：' : '🔭 ';
    showZoomToast(`${gestureLabel}已切換為 ${clamped} 音節魔典！`);
  }

  function syncHeaderControls() {
    el.btnToggleSlot4.classList.toggle('active', state.showSlot4);
    el.btnSmartFilter.classList.toggle('active', state.smartRealOnly);

    el.flipbookFrame.dataset.syllables = String(state.syllableCount);
    el.syllablesStage.dataset.syllables = String(state.syllableCount);

    el.btnZoomIn.disabled = state.syllableCount <= 1;
    el.btnZoomOut.disabled = state.syllableCount >= MAX_SYLLABLES;

    el.syllablePips.querySelectorAll('.syl-pip').forEach(pip => {
      pip.classList.toggle('active', Number(pip.dataset.syl) === state.syllableCount);
    });
  }

  // ==================== Dynamic Stage DOM Builder (1–5 Syllables) ====================
  function getAvailableCatsForSlot(slot) {
    const base = state.baseDecks[slot];
    const cats = [];
    base.forEach(item => {
      if (item.cat !== 'blank' && !cats.includes(item.cat)) cats.push(item.cat);
    });
    return ['all', ...cats, 'none'];
  }

  function createColumnElement(sylIdx, slot, colGlobalIdx) {
    const labelMap = {
      beginning: '開頭',
      middle: '母音',
      ending: '結尾',
      suffix: '魔法尾'
    };
    const fullLabelMap = {
      beginning: '開頭<span class="col-label-en"> Onset</span>',
      middle: '母音<span class="col-label-en"> Vowel</span>',
      ending: '結尾<span class="col-label-en"> Coda</span>',
      suffix: '尾音<span class="col-label-en"> Magic E</span>'
    };

    const col = document.createElement('div');
    col.className = 'flip-column';
    col.dataset.sylIdx = String(sylIdx);
    col.dataset.slot = slot;

    const cardId = slot === 'suffix' ? 'card-suffix' : `card-${sylIdx}-${slot}`;
    const countId = slot === 'suffix' ? 'count-suffix' : `count-${sylIdx}-${slot}`;
    const catTagId = slot === 'suffix' ? 'cat-suffix' : `cat-${sylIdx}-${slot}`;
    const letterId = slot === 'suffix' ? 'letter-suffix' : `letter-${sylIdx}-${slot}`;

    const labelText = state.syllableCount === 1 ? fullLabelMap[slot] : labelMap[slot];

    col.innerHTML = `
      <div class="col-header">
        <span class="col-label">${labelText}</span>
        <span class="col-count" id="${countId}">1/1</span>
      </div>
      <button class="flip-arrow flip-prev" aria-label="上一張">▲</button>
      <div class="card-binder">
        <div class="flip-card-stage">
          <div class="flip-card" id="${cardId}" tabindex="0" role="button" title="點擊發音 · 長按開啟老師錄音 · 滾輪或拖曳翻頁">
            <div class="card-aura"></div>
            <div class="card-filigree" aria-hidden="true">
              <span class="cf-c cf-tl"></span>
              <span class="cf-c cf-tr"></span>
              <span class="cf-c cf-bl"></span>
              <span class="cf-c cf-br"></span>
              <span class="cf-medallion cf-top"></span>
              <span class="cf-medallion cf-bot"></span>
            </div>
            <div class="card-cat-tag" id="${catTagId}">分類</div>
            <span class="card-mic-badge" title="已套用老師自訂錄音">🎙️</span>
            <div class="card-letter" id="${letterId}">a</div>
          </div>
        </div>
      </div>
      <button class="flip-arrow flip-next" aria-label="下一張">▼</button>
    `;

    // Minimal single ghost button below each card (opens Rune Picker + per-stack category filter!)
    const stack = getStack(sylIdx, slot);
    const footBar = document.createElement('div');
    footBar.className = 'stack-foot-bar';

    const pickerBtn = document.createElement('button');
    pickerBtn.type = 'button';
    pickerBtn.className = 'picker-trigger';
    const filterInfo = stack.catFilter !== 'all' ? (STACK_CAT_SHORT[stack.catFilter] || null) : null;
    pickerBtn.textContent = filterInfo
      ? `${filterInfo.label} ▾`
      : (state.syllableCount === 1 ? '選字' : '✦');
    pickerBtn.title = '開啟字素盤（選字、設定此疊分類篩選或新增／編輯／刪除）';
    pickerBtn.addEventListener('click', () => openPicker(sylIdx, slot));
    footBar.appendChild(pickerBtn);

    col.appendChild(footBar);

    // Bind arrow buttons
    col.querySelector('.flip-prev').addEventListener('click', () => flipStack(sylIdx, slot, -1));
    col.querySelector('.flip-next').addEventListener('click', () => flipStack(sylIdx, slot, 1));

    // Bind card interactions (click to speak, LONG-PRESS to record teacher voice, wheel/swipe to flip)
    const card = col.querySelector('.flip-card');
    let wheelCooldown = 0;
    let startY = null;
    let startX = null;
    let swiped = false;
    let longPressTimer = null;
    let holdVisualTimer = null;
    let longPressed = false;

    function clearLongPress() {
      clearTimeout(longPressTimer);
      clearTimeout(holdVisualTimer);
      longPressTimer = null;
      holdVisualTimer = null;
      card.classList.remove('is-holding');
    }

    card.addEventListener('contextmenu', e => e.preventDefault());

    card.addEventListener('click', () => {
      if (swiped || longPressed) {
        swiped = false;
        longPressed = false;
        return;
      }
      speakSingleStack(sylIdx, slot, colGlobalIdx);
    });

    // Bind wheel on stationary .card-binder so 3D card tilt during flip never leaks scroll to the page!
    const binder = col.querySelector('.card-binder');
    binder.addEventListener('wheel', e => {
      // Let Ctrl+wheel bubble up for trackpad pinch zoom!
      if (e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (Math.abs(e.deltaY) < 4) return;
      const now = Date.now();
      if (now - wheelCooldown < 110) return;
      wheelCooldown = now;
      flipStack(sylIdx, slot, e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    card.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button === 2) {
        startY = null;
        clearLongPress();
        return;
      }
      startY = e.clientY;
      startX = e.clientX;
      swiped = false;
      longPressed = false;

      // Start 550ms long-press timer for Teacher Voice Recorder (only on non-blank cards)
      const curItem = currentStackItem(sylIdx, slot);
      if (curItem && curItem.text) {
        holdVisualTimer = setTimeout(() => {
          card.classList.add('is-holding');
        }, 160);

        longPressTimer = setTimeout(() => {
          longPressed = true;
          startY = null;
          clearLongPress();
          openRecorderForStack(sylIdx, slot);
        }, 550);
      }
    });

    card.addEventListener('pointermove', e => {
      if (!e.isPrimary || startY === null) return;
      const dy = e.clientY - startY;
      const dx = e.clientX - (startX !== null ? startX : e.clientX);
      if (Math.abs(dy) > 10 || Math.abs(dx) > 14) {
        clearLongPress();
      }
      if (Math.abs(dy) > 28) {
        flipStack(sylIdx, slot, dy < 0 ? 1 : -1);
        startY = e.clientY;
        swiped = true;
      }
    });

    const resetPointer = () => {
      startY = null;
      startX = null;
      clearLongPress();
    };
    card.addEventListener('pointerup', resetPointer);
    card.addEventListener('pointercancel', resetPointer);
    card.addEventListener('pointerleave', resetPointer);

    card.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') { e.preventDefault(); flipStack(sylIdx, slot, -1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); flipStack(sylIdx, slot, 1); }
      else if (e.key === 'Enter') { e.preventDefault(); speakSingleStack(sylIdx, slot, colGlobalIdx); }
    });

    return col;
  }

  function buildStageDOM() {
    el.syllablesStage.innerHTML = '';
    el.syllablesStage.dataset.syllables = String(state.syllableCount);

    let globalIdx = 0;
    for (let s = 0; s < state.syllableCount; s++) {
      if (s > 0) {
        const sep = document.createElement('div');
        sep.className = 'syllable-dot-sep';
        sep.textContent = '·';
        sep.setAttribute('aria-hidden', 'true');
        el.syllablesStage.appendChild(sep);
      }

      const tray = document.createElement('div');
      tray.className = 'syllable-tray';
      tray.dataset.sylIdx = String(s);

      const header = document.createElement('div');
      header.className = 'syllable-tray-header';
      header.innerHTML = `
        <span class="syllable-tray-badge">音節 ${s + 1}</span>
        <button type="button" class="syllable-tray-preview" id="syl-preview-${s}" title="點擊朗讀這個音節">🔊 —</button>
      `;
      header.querySelector('.syllable-tray-preview').addEventListener('click', async () => {
        const latest = getCurrentAnalysis();
        const cards = Array.from(tray.querySelectorAll('.flip-card'));
        cards.forEach(c => c.classList.add('is-speaking'));
        ns.Audio.playRuneTap(s);
        ns.VFX.burstAtElement(tray, '#f6d574', 12);
        await speakSyllableChunk(s, latest);
        cards.forEach(c => c.classList.remove('is-speaking'));
      });
      tray.appendChild(header);

      const colsWrap = document.createElement('div');
      colsWrap.className = 'flip-columns';

      CORE_SLOTS.forEach(slot => {
        colsWrap.appendChild(createColumnElement(s, slot, globalIdx++));
      });

      // Attach optional Slot 4 (Magic E / Suffix) to the final syllable
      if (s === state.syllableCount - 1 && state.showSlot4) {
        colsWrap.appendChild(createColumnElement(s, 'suffix', globalIdx++));
      }

      tray.appendChild(colsWrap);
      el.syllablesStage.appendChild(tray);
    }
  }

  // ==================== Per-Stack Category Switching ====================
  function setStackCategory(sylIdx, slot, catKey) {
    const stack = getStack(sylIdx, slot);
    const prevText = currentStackItem(sylIdx, slot).text;
    stack.catFilter = catKey;
    rebuildStackDeck(sylIdx, slot, catKey === 'all' ? prevText : undefined);

    // Update active state on chips/select/picker button for this column
    const col = el.syllablesStage.querySelector(`.flip-column[data-syl-idx="${sylIdx}"][data-slot="${slot}"]`);
    if (col) {
      col.querySelectorAll('.stack-cat-chip').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.catKey === catKey);
      });
      const sel = col.querySelector('.stack-cat-select');
      if (sel) sel.value = catKey;
      const trigger = col.querySelector('.picker-trigger');
      if (trigger) {
        const info = catKey !== 'all' ? (STACK_CAT_SHORT[catKey] || null) : null;
        trigger.textContent = info ? `${info.label} ▾` : (state.syllableCount === 1 ? '選字' : '✦');
      }
    }

    const card = getCardEl(sylIdx, slot);
    const oldSnap = cloneCardFace(card);

    renderAll();

    if (card) {
      spawnPaperTurnOver(card, oldSnap);
      const item = currentStackItem(sylIdx, slot);
      const meta = ns.CATEGORY_META[item.cat] || ns.CATEGORY_META.consonant;
      ns.VFX.burstAtElement(card, meta.color, 10);
    }

    ns.Audio.playPageFlip();
  }

  // ==================== Rendering Cards, Result & Online Lookup ====================
  function renderSingleCard(sylIdx, slot, analysis) {
    const stack = getStack(sylIdx, slot);
    const item = currentStackItem(sylIdx, slot);
    const meta = ns.CATEGORY_META[item.cat] || ns.CATEGORY_META.consonant;
    const isLastSyl = sylIdx === state.syllableCount - 1;

    const card = getCardEl(sylIdx, slot);
    const countEl = document.getElementById(slot === 'suffix' ? 'count-suffix' : `count-${sylIdx}-${slot}`);
    const catEl = document.getElementById(slot === 'suffix' ? 'cat-suffix' : `cat-${sylIdx}-${slot}`);
    const letterEl = document.getElementById(slot === 'suffix' ? 'letter-suffix' : `letter-${sylIdx}-${slot}`);
    if (!card || !letterEl) return;

    const col = card.closest('.flip-column');
    if (col) col.classList.toggle('is-muted-stack', stack.catFilter === 'none');

    if (countEl) {
      countEl.textContent = stack.catFilter === 'none' ? '無' : `${stack.index + 1}/${stack.deck.length}`;
    }

    const contextual = analysis.phonemes.find(p =>
      p.slot === slot && (p.syllableIndex === undefined || p.syllableIndex === sylIdx)
    );
    const hasContextMorph = Boolean(contextual && contextual.morphLabel);

    let morphKind = '';
    if (hasContextMorph) {
      if (contextual.ipa === '/ə/' || contextual.ipa === '/ər/' || (slot === 'middle' && contextual.ipa === '/ɪ/' && !contextual.boosted)) {
        morphKind = 'schwa';
      } else if (!contextual.boosted) {
        morphKind = 'consonant';
      }
    }

    const isBoostedMiddle = isLastSyl && slot === 'middle' && (analysis.isMagicE || (state.syllableCount === 1 && analysis.isOpenSyllable));
    const lastEnding = currentStackItem(state.syllableCount - 1, 'ending');
    const isMutedMagicE = slot === 'suffix' && item.text === 'e' && lastEnding.hasSilentE;

    const highlightGold = isBoostedMiddle || (hasContextMorph && !morphKind);
    card.style.setProperty('--card-accent', highlightGold ? '#8f5a12' : meta.color);
    card.style.setProperty('--card-glow', highlightGold ? 'rgba(184,136,48,0.38)' : meta.border);
    card.style.setProperty('--tag-bg', meta.bg);
    card.style.setProperty('--tag-border', meta.border);
    card.classList.toggle('is-magic-boosted', highlightGold || (slot === 'suffix' && analysis.isMagicE));
    card.classList.toggle('is-context-morphed', Boolean(morphKind));
    if (morphKind) card.dataset.morphKind = morphKind;
    else delete card.dataset.morphKind;

    if (catEl) {
      if (stack.catFilter === 'none') {
        catEl.textContent = '已停用';
      } else if (hasContextMorph) {
        catEl.textContent = contextual.morphLabel;
      } else if (isBoostedMiddle) {
        catEl.textContent = analysis.isMagicE ? '⚡ 長母音' : '✨ 開音節';
      } else if (isMutedMagicE) {
        catEl.textContent = '結尾含 e';
      } else {
        const shortInfo = STACK_CAT_SHORT[item.cat];
        const useShort = state.syllableCount > 1 || window.innerWidth <= 760;
        catEl.textContent = (useShort && shortInfo) ? shortInfo.label : meta.label;
      }
    }

    const displayText = item.text === '' ? '∅' : item.text;
    letterEl.textContent = displayText;
    letterEl.classList.toggle('is-blank', item.text === '' || isMutedMagicE);
    letterEl.classList.toggle('len-2', displayText.length === 2);
    letterEl.classList.toggle('len-3', displayText.length === 3);
    letterEl.classList.toggle('len-4', displayText.length >= 4);

    // Show microphone indicator badge if teacher has recorded this card OR all of its IPA phonemes!
    if (ns.Recorder) {
      const hasAnyVoice = (ns.Audio && ns.Audio.hasAnyCustomVoiceForCard)
        ? ns.Audio.hasAnyCustomVoiceForCard(item, contextual)
        : false;
      card.classList.toggle('has-custom-voice', hasAnyVoice);
    }
  }

  function renderResultPanel(analysis, isLoadingOnline) {
    el.resultWord.textContent = analysis.word || '—';

    const dictPhonetic = analysis.dictEntry && analysis.dictEntry.phonetic;
    const ipaJoined = dictPhonetic || analysis.phonemes.map(p => p.ipa).join(' · ');
    el.resultIpa.textContent = ipaJoined || '∅';

    if (analysis.isRealWord && analysis.dictEntry) {
      el.resultPanel.classList.add('is-real');
      el.resultPanel.classList.remove('is-mystic');
      el.resultEmoji.textContent = analysis.dictEntry.emoji || '📜';
      el.resultMeaning.textContent = analysis.dictEntry.zh;
      el.resultBadge.textContent = analysis.dictEntry.fromOnline ? '線上真字' : '真字';
      el.resultBadge.className = 'spell-status-badge real';
    } else if (isLoadingOnline) {
      el.resultPanel.classList.remove('is-real');
      el.resultPanel.classList.add('is-mystic');
      el.resultEmoji.textContent = '🔭';
      el.resultMeaning.textContent = '查詢釋義中…';
      el.resultBadge.textContent = '查詢中';
      el.resultBadge.className = 'spell-status-badge loading';
    } else {
      el.resultPanel.classList.remove('is-real');
      el.resultPanel.classList.add('is-mystic');
      el.resultEmoji.textContent = '✨';
      el.resultMeaning.textContent = '拼讀練習字';
      el.resultBadge.textContent = '假字';
      el.resultBadge.className = 'spell-status-badge mystic';
    }

    // Show at most 2 concise rule tags to keep header clean
    el.ruleBadges.innerHTML = '';
    analysis.ruleBadges.slice(0, 2).forEach(badge => {
      const span = document.createElement('span');
      span.className = 'rule-chip';
      span.textContent = badge;
      el.ruleBadges.appendChild(span);
    });
  }

  function scheduleOnlineLookup(analysis) {
    clearTimeout(onlineLookupTimer);
    if (!state.onlineDictEnabled || !analysis.needsOnlineCheck) return;

    const targetWord = analysis.word;
    const mySeq = ++onlineLookupSeq;
    renderResultPanel(analysis, true);

    onlineLookupTimer = setTimeout(async () => {
      const entry = await ns.lookupOnlineWord(targetWord);
      // Ensure user hasn't flipped to another word while waiting
      if (mySeq !== onlineLookupSeq) return;
      const latest = getCurrentAnalysis();
      if (latest.word !== targetWord) return;

      renderResultPanel(latest, false);
      if (entry) {
        ns.VFX.burstAtElement(el.resultPanel, '#fde047', 16);
      }
    }, 420);
  }

  function updateMagicEArc() {
    const analysis = getCurrentAnalysis();
    if (!analysis.isMagicE || !state.showSlot4) {
      el.magicESvg.classList.remove('active');
      if (ns.VFX.clearMagicEArc) ns.VFX.clearMagicEArc();
      return;
    }

    const lastIdx = state.syllableCount - 1;
    const midCardEl = getCardEl(lastIdx, 'middle');
    const sufCardEl = getCardEl(lastIdx, 'suffix');
    if (!midCardEl || !sufCardEl) {
      el.magicESvg.classList.remove('active');
      if (ns.VFX.clearMagicEArc) ns.VFX.clearMagicEArc();
      return;
    }

    const frameRect = el.flipbookFrame.getBoundingClientRect();
    const midRect = midCardEl.getBoundingClientRect();
    const sufRect = sufCardEl.getBoundingClientRect();

    const startX = sufRect.left + sufRect.width / 2 - frameRect.left;
    const startY = sufRect.top - frameRect.top + 8;
    const endX = midRect.left + midRect.width / 2 - frameRect.left;
    const endY = midRect.top - frameRect.top + 8;

    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.min(startY, endY) - (state.syllableCount === 1 ? 52 : 34);

    el.magicEPath.setAttribute('d', `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`);
    el.magicESpark.setAttribute('cx', endX);
    el.magicESpark.setAttribute('cy', endY);
    el.magicESvg.classList.add('active');

    if (ns.VFX.setMagicEArc) {
      ns.VFX.setMagicEArc(
        frameRect.left + startX, frameRect.top + startY,
        frameRect.left + ctrlX, frameRect.top + ctrlY,
        frameRect.left + endX, frameRect.top + endY
      );
    }
  }

  function renderAll(deferArc) {
    const analysis = getCurrentAnalysis();
    for (let s = 0; s < state.syllableCount; s++) {
      CORE_SLOTS.forEach(slot => renderSingleCard(s, slot, analysis));
      const previewEl = document.getElementById(`syl-preview-${s}`);
      if (previewEl) {
        const wText = (analysis.syllableWords && analysis.syllableWords[s]) || '∅';
        previewEl.textContent = `🔊 ${wText}`;
      }
    }
    if (state.showSlot4) {
      renderSingleCard(state.syllableCount - 1, 'suffix', analysis);
    }

    renderResultPanel(analysis, false);
    scheduleOnlineLookup(analysis);

    if (ns.VFX && ns.VFX.setMorphedCards) {
      const morphedEls = Array.from(el.syllablesStage.querySelectorAll('.flip-card.is-context-morphed'))
        .map(c => ({ el: c, kind: c.dataset.morphKind || 'consonant' }));
      ns.VFX.setMorphedCards(morphedEls);
    }

    if (deferArc) {
      requestAnimationFrame(updateMagicEArc);
    } else {
      updateMagicEArc();
    }
  }

  // ==================== Flipping & Smart Real-Word Filter ====================
  function candidateFormsRealWord(sylIdx, slot, candidateItem) {
    const activeSyllables = [];
    for (let i = 0; i < state.syllableCount; i++) {
      activeSyllables.push({
        beginning: (i === sylIdx && slot === 'beginning') ? candidateItem : currentStackItem(i, 'beginning'),
        middle: (i === sylIdx && slot === 'middle') ? candidateItem : currentStackItem(i, 'middle'),
        ending: (i === sylIdx && slot === 'ending') ? candidateItem : currentStackItem(i, 'ending')
      });
    }
    const suf = slot === 'suffix'
      ? candidateItem
      : (state.showSlot4 ? currentStackItem(state.syllableCount - 1, 'suffix') : getBlankItem('suffix'));
    return ns.analyzeMultiSyllable(activeSyllables, suf).isRealWord;
  }

  function flipStack(sylIdx, slot, dir) {
    state.vowelOverrides = null;
    const stack = getStack(sylIdx, slot);
    if (stack.catFilter === 'none' || stack.deck.length <= 1) return;

    const wasMagicE = getCurrentAnalysis().isMagicE;
    const len = stack.deck.length;
    let nextIdx = (stack.index + dir + len) % len;

    if (state.smartRealOnly) {
      for (let step = 1; step <= len; step++) {
        const tryIdx = (stack.index + dir * step + len * 10) % len;
        if (candidateFormsRealWord(sylIdx, slot, stack.deck[tryIdx])) {
          nextIdx = tryIdx;
          break;
        }
      }
    }

    const card = getCardEl(sylIdx, slot);
    const oldSnap = cloneCardFace(card);

    stack.index = nextIdx;
    renderAll();

    if (card) {
      if (dir >= 0) {
        spawnPaperTurnOver(card, oldSnap);
      } else {
        spawnPaperTurnFromBack(card, oldSnap);
      }
    }

    const item = currentStackItem(sylIdx, slot);
    const meta = ns.CATEGORY_META[item.cat] || ns.CATEGORY_META.consonant;
    ns.Audio.playPageFlip();
    ns.VFX.burstAtElement(card, meta.color, 10);

    const nowAnalysis = getCurrentAnalysis();
    if (!wasMagicE && nowAnalysis.isMagicE) {
      setTimeout(() => {
        ns.Audio.playMagicZap();
        ns.VFX.castBeam(
          getCardEl(state.syllableCount - 1, 'suffix'),
          getCardEl(state.syllableCount - 1, 'middle'),
          '#fde047',
          56
        );
      }, 130);
    }
  }

  function jumpToItem(sylIdx, slot, targetText, allowUnlock) {
    state.vowelOverrides = null;
    const stack = getStack(sylIdx, slot);
    if (stack.catFilter !== 'all') {
      stack.catFilter = 'all';
      rebuildStackDeck(sylIdx, slot);
      // Sync chip/select UI
      const col = el.syllablesStage.querySelector(`.flip-column[data-syl-idx="${sylIdx}"][data-slot="${slot}"]`);
      if (col) {
        col.querySelectorAll('.stack-cat-chip').forEach(c => c.classList.toggle('active', c.dataset.catKey === 'all'));
        const sel = col.querySelector('.stack-cat-select');
        if (sel) sel.value = 'all';
        const trigger = col.querySelector('.picker-trigger');
        if (trigger) trigger.textContent = state.syllableCount === 1 ? '選字' : '✦';
      }
    }

    let idx = stack.deck.findIndex(x => x.text === targetText);
    if (idx < 0 && allowUnlock) {
      stack.deck = ns.SLOTS[slot].slice();
      idx = stack.deck.findIndex(x => x.text === targetText);
    }
    if (idx < 0) return;

    const card = getCardEl(sylIdx, slot);
    const oldSnap = cloneCardFace(card);

    stack.index = idx;
    renderAll();

    if (card) {
      spawnPaperTurnOver(card, oldSnap);
    }
    const item = currentStackItem(sylIdx, slot);
    const meta = ns.CATEGORY_META[item.cat] || ns.CATEGORY_META.consonant;
    ns.Audio.playPageFlip();
    ns.VFX.burstAtElement(card, meta.color, 14);
    speakSingleStack(sylIdx, slot, 0);
  }

  // ==================== Audio & Multi-Syllable Spell Casting ====================
  function speakSingleStack(sylIdx, slot, toneIdx) {
    const item = currentStackItem(sylIdx, slot);
    const card = getCardEl(sylIdx, slot);
    const analysis = getCurrentAnalysis();
    const meta = ns.CATEGORY_META[item.cat] || ns.CATEGORY_META.consonant;

    const isMorphed = Boolean(card && card.classList.contains('is-context-morphed'));
    const morphKind = isMorphed ? (card.dataset.morphKind || 'consonant') : '';

    if (card) {
      card.classList.add('is-speaking');
      setTimeout(() => card.classList.remove('is-speaking'), 460);
      if (isMorphed && ns.VFX.morphTransmute) ns.VFX.morphTransmute(card, morphKind);
      else if (ns.VFX.runePulse) ns.VFX.runePulse(card, meta.color);
      else ns.VFX.burstAtElement(card, meta.color, 15);
    }
    if (isMorphed && ns.Audio.playMorphShimmer) {
      ns.Audio.playMorphShimmer(morphKind === 'schwa');
    } else {
      ns.Audio.playRuneTap(toneIdx || 0);
    }

    if (item.text) {
      const contextual = analysis.phonemes.find(p =>
        p.slot === slot && (p.syllableIndex === undefined || p.syllableIndex === sylIdx)
      );
      ns.Audio.speakGrapheme(item, contextual);
    }
  }

  function wait(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  /**
   * Speaks one syllable cleanly: if the syllable contains a reduced schwa (/ə/) vowel
   * (e.g. `na` in `sig·na·ture` or `ba` in `ba·na·na`), blends its exact context phonemes
   * so TTS never mistakenly reads `na` as "nay" (/neɪ/)!
   */
  async function speakSyllableChunk(sylIdx, analysis) {
    const usePhoneme = Boolean(analysis.syllableUsePhonemePlay && analysis.syllableUsePhonemePlay[sylIdx]);
    if (usePhoneme) {
      for (const slot of CORE_SLOTS) {
        const item = currentStackItem(sylIdx, slot);
        if (!item || !item.text) continue;
        const contextual = analysis.phonemes.find(p => p.slot === slot && p.syllableIndex === sylIdx);
        await ns.Audio.speakGrapheme(item, contextual, { tightBlend: true });
      }
      return;
    }
    const sylWord = (analysis.syllableSpokenHints && analysis.syllableSpokenHints[sylIdx]) ||
      (analysis.syllableWords && analysis.syllableWords[sylIdx]) || '';
    if (sylWord) {
      await ns.Audio.speakText(sylWord, { rate: ns.Audio.settings.rate * 0.95 });
    }
  }

  async function castSpellSequence() {
    if (state.isCasting) return;
    state.isCasting = true;
    el.btnCastSpell.classList.add('casting');
    ns.Audio.stopSpeech();

    const analysis = getCurrentAnalysis();
    const steps = [];

    for (let s = 0; s < state.syllableCount; s++) {
      CORE_SLOTS.forEach((slot, idx) => {
        const item = currentStackItem(s, slot);
        if (item.text) steps.push({ sylIdx: s, slot, toneIdx: idx, item });
      });
      if (s === state.syllableCount - 1 && state.showSlot4) {
        const suf = currentStackItem(s, 'suffix');
        const end = currentStackItem(s, 'ending');
        if (suf.text && !(suf.text === 'e' && end.hasSilentE)) {
          steps.push({ sylIdx: s, slot: 'suffix', toneIdx: 3, item: suf });
        }
      }
    }

    try {
      // For 1 syllable: sound out each individual phoneme; for 2-5 syllables: sound out syllable-by-syllable smoothly!
      if (state.syllableCount === 1) {
        for (let i = 0; i < steps.length; i++) {
          const st = steps[i];
          const card = getCardEl(st.sylIdx, st.slot);
          const meta = ns.CATEGORY_META[st.item.cat] || ns.CATEGORY_META.consonant;

          if (i > 0) {
            const prevCard = getCardEl(steps[i - 1].sylIdx, steps[i - 1].slot);
            ns.VFX.castBeam(prevCard, card, meta.color, 34);
          }

          const isMorphed = Boolean(card && card.classList.contains('is-context-morphed'));
          const morphKind = isMorphed ? (card.dataset.morphKind || 'consonant') : '';
          if (card) card.classList.add('is-speaking');
          if (isMorphed && ns.Audio.playMorphShimmer) ns.Audio.playMorphShimmer(morphKind === 'schwa');
          else ns.Audio.playRuneTap(st.toneIdx);
          if (isMorphed && ns.VFX.morphTransmute) ns.VFX.morphTransmute(card, morphKind);
          else if (ns.VFX.runePulse) ns.VFX.runePulse(card, meta.color);
          else ns.VFX.burstAtElement(card, meta.color, 14);

          if (st.slot === 'suffix' && analysis.isMagicE) {
            ns.Audio.playMagicZap();
            const midCard = getCardEl(st.sylIdx, 'middle');
            ns.VFX.castBeam(card, midCard, '#fde047', 65);
            if (midCard) midCard.classList.add('is-speaking');
            await wait(360);
            if (midCard) midCard.classList.remove('is-speaking');
          } else {
            const contextual = analysis.phonemes.find(p => p.slot === st.slot);
            await ns.Audio.speakGrapheme(st.item, contextual, { tightBlend: true });
            await wait(15);
          }
          if (card) card.classList.remove('is-speaking');
        }
      } else {
        // Multi-syllable sweep: highlight each syllable tray and speak accurate syllable chunk!
        for (let s = 0; s < state.syllableCount; s++) {
          const tray = el.syllablesStage.querySelector(`.syllable-tray[data-syl-idx="${s}"]`);
          const cards = tray ? Array.from(tray.querySelectorAll('.flip-card')) : [];

          if (s > 0) {
            const prevTray = el.syllablesStage.querySelector(`.syllable-tray[data-syl-idx="${s - 1}"]`);
            ns.VFX.castBeam(prevTray, tray, '#38bdf8', 42);
          }

          cards.forEach(c => c.classList.add('is-speaking'));
          ns.Audio.playRuneTap(s);
          if (ns.VFX.runePulse) ns.VFX.runePulse(tray, '#f6d574');
          else ns.VFX.burstAtElement(tray, '#fde047', 16);

          await speakSyllableChunk(s, analysis);
          await wait(70);
          cards.forEach(c => c.classList.remove('is-speaking'));
        }
      }

      // Grand Finale: verify online if still pending, explode particles & speak whole word!
      await wait(40);
      let finalAnalysis = getCurrentAnalysis();
      if (!finalAnalysis.isRealWord && state.onlineDictEnabled && finalAnalysis.needsOnlineCheck) {
        await ns.lookupOnlineWord(finalAnalysis.word);
        finalAnalysis = getCurrentAnalysis();
        renderResultPanel(finalAnalysis, false);
      }

      // Converging golden wand ribbon soaring up into the revealed word before the Sacred Geometry sigil blooms!
      const launchOrigin = state.syllableCount === 1
        ? (steps.length ? getCardEl(steps[steps.length - 1].sylIdx, steps[steps.length - 1].slot) : el.flipbookFrame)
        : (el.syllablesStage.querySelector(`.syllable-tray[data-syl-idx="${state.syllableCount - 1}"]`) || el.flipbookFrame);
      ns.VFX.castBeam(launchOrigin, el.resultPanel, finalAnalysis.isRealWord ? '#fde047' : '#c084fc', 38);
      await wait(160);

      el.resultPanel.classList.remove('is-casting');
      void el.resultPanel.offsetWidth;
      el.resultPanel.classList.add('is-casting');

      if (finalAnalysis.isRealWord) {
        ns.Audio.playSpellSuccess();
        recordHistory(finalAnalysis);
      } else {
        ns.Audio.playMysticSpell();
      }

      ns.VFX.grandSpellExplosion(el.resultPanel, finalAnalysis.isRealWord);
      await ns.Audio.speakFullWord(finalAnalysis.word);
    } finally {
      state.isCasting = false;
      el.btnCastSpell.classList.remove('casting');
    }
  }

  function recordHistory(analysis) {
    if (!analysis.isRealWord || !analysis.dictEntry) return;
    const existsIdx = state.history.findIndex(h => h.word === analysis.word);
    if (existsIdx >= 0) state.history.splice(existsIdx, 1);

    const snapshot = [];
    for (let s = 0; s < state.syllableCount; s++) {
      snapshot.push([
        currentStackItem(s, 'beginning').text,
        currentStackItem(s, 'middle').text,
        currentStackItem(s, 'ending').text
      ]);
    }

    state.history.unshift({
      word: analysis.word,
      emoji: analysis.dictEntry.emoji || '📜',
      zh: analysis.dictEntry.zh,
      syllableCount: state.syllableCount,
      snapshot,
      suffixText: state.showSlot4 ? currentStackItem(state.syllableCount - 1, 'suffix').text : '',
      showSlot4: state.showSlot4
    });

    if (state.history.length > 14) state.history.pop();
    renderHistory();
  }

  function renderHistory() {
    if (!state.history.length) return;
    if (el.historyBar) el.historyBar.hidden = false;
    el.historyChips.innerHTML = '';
    state.history.forEach(entry => {
      const chip = document.createElement('button');
      chip.className = 'history-chip';
      chip.title = `${entry.zh} — 點擊重現咒語`;
      chip.textContent = `${entry.emoji} ${entry.word}`;
      chip.addEventListener('click', () => {
        state.syllableCount = entry.syllableCount || 1;
        state.showSlot4 = Boolean(entry.showSlot4);
        syncHeaderControls();
        applyMultiSyllablePattern(entry.snapshot);
        if (entry.showSlot4) {
          rebuildStackDeck(0, 'suffix', entry.suffixText);
          let sIdx = state.suffixStack.deck.findIndex(x => x.text === entry.suffixText);
          if (sIdx < 0) {
            state.suffixStack.deck = ns.SLOTS.suffix.slice();
            sIdx = state.suffixStack.deck.findIndex(x => x.text === entry.suffixText);
          }
          state.suffixStack.index = sIdx >= 0 ? sIdx : 0;
        }
        buildStageDOM();
        renderAll(true);
        ns.Audio.playSpellSuccess();
        ns.VFX.grandSpellExplosion(el.resultPanel, true);
        ns.Audio.speakFullWord(entry.word);
      });
      el.historyChips.appendChild(chip);
    });
  }

  // ==================== True 3D Spiral Paper Page-Turn Engine ====================
  function isReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function cloneCardFace(card) {
    if (!card) return null;
    const clone = card.cloneNode(true);
    clone.removeAttribute('id');
    clone.removeAttribute('tabindex');
    clone.removeAttribute('role');
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.remove('is-speaking', 'is-holding', 'is-magic-boosted', 'is-context-morphed', 'anim-flip-next', 'anim-flip-prev', 'anim-reveal-under');
    delete clone.dataset.morphKind;
    clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    return clone;
  }

  function cleanupGhostCap(stage) {
    if (!stage) return;
    stage.querySelectorAll('.flip-under-ghost').forEach(g => g.remove());
    const ghosts = stage.querySelectorAll('.flip-page-ghost');
    if (ghosts.length >= 4) {
      ghosts[0].remove();
    }
  }

  /**
   * Forward flip (dir >= 0): OLD paper page lifts UP and flips ALL THE WAY OVER
   * the top spiral rings to the back (0deg -> 182deg), revealing the NEW page underneath!
   */
  function spawnPaperTurnOver(card, oldSnap, delayMs) {
    if (!card || !oldSnap || isReducedMotion()) return;
    const stage = card.closest('.flip-card-stage');
    if (!stage) return;
    cleanupGhostCap(stage);

    const delay = delayMs || 0;
    card.classList.remove('anim-reveal-under');
    void card.offsetWidth;
    card.style.animationDelay = delay ? `${delay}ms` : '';
    card.classList.add('anim-reveal-under');

    const ghost = document.createElement('div');
    ghost.className = 'flip-page-ghost flip-over-back';
    ghost.setAttribute('aria-hidden', 'true');
    if (delay) ghost.style.animationDelay = `${delay}ms`;

    oldSnap.classList.add('flip-ghost-front');
    const back = document.createElement('div');
    back.className = 'flip-ghost-back';

    ghost.appendChild(oldSnap);
    ghost.appendChild(back);
    stage.appendChild(ghost);

    const remove = () => {
      ghost.removeEventListener('animationend', onEnd);
      if (ghost.parentNode) ghost.remove();
      card.style.animationDelay = '';
    };
    const onEnd = (e) => {
      if (e && e.target !== ghost) return;
      remove();
    };
    ghost.addEventListener('animationend', onEnd);
    setTimeout(remove, 760 + delay);
  }

  /**
   * Backward flip (dir < 0): NEW paper page swings UP FROM BEHIND the top spiral rings
   * and lands cleanly onto the stack (180deg -> 0deg) over the OLD page!
   */
  function spawnPaperTurnFromBack(card, oldSnap, delayMs) {
    if (!card || isReducedMotion()) return;
    const stage = card.closest('.flip-card-stage');
    if (!stage) return;
    cleanupGhostCap(stage);

    const delay = delayMs || 0;
    let underMask = null;
    if (oldSnap) {
      underMask = oldSnap;
      underMask.classList.add('flip-under-ghost');
      if (delay) underMask.style.animationDelay = `${delay}ms`;
      stage.appendChild(underMask);
    }

    const newSnap = cloneCardFace(card);
    if (!newSnap) {
      if (underMask && underMask.parentNode) underMask.remove();
      return;
    }

    const ghost = document.createElement('div');
    ghost.className = 'flip-page-ghost flip-from-back';
    ghost.setAttribute('aria-hidden', 'true');
    if (delay) ghost.style.animationDelay = `${delay}ms`;

    newSnap.classList.add('flip-ghost-front');
    const back = document.createElement('div');
    back.className = 'flip-ghost-back';

    ghost.appendChild(newSnap);
    ghost.appendChild(back);
    stage.appendChild(ghost);

    const remove = () => {
      ghost.removeEventListener('animationend', onEnd);
      if (ghost.parentNode) ghost.remove();
      if (underMask && underMask.parentNode) underMask.remove();
    };
    const onEnd = (e) => {
      if (e && e.target !== ghost) return;
      remove();
    };
    ghost.addEventListener('animationend', onEnd);
    setTimeout(remove, 760 + delay);
  }

  function captureAllCardSnapshots() {
    const map = new Map();
    el.syllablesStage.querySelectorAll('.flip-card').forEach(card => {
      if (card.id) map.set(card.id, cloneCardFace(card));
    });
    return map;
  }

  function animateAllCardsTurnOver(snapshotMap) {
    el.syllablesStage.querySelectorAll('.flip-card').forEach((card, idx) => {
      const snap = snapshotMap && card.id ? snapshotMap.get(card.id) : null;
      if (!snap) return;
      spawnPaperTurnOver(card, snap, Math.min(idx, 12) * 45);
    });
  }

  function animateAllCardsFromBack() {
    el.syllablesStage.querySelectorAll('.flip-card').forEach((card, idx) => {
      spawnPaperTurnFromBack(card, null, Math.min(idx, 12) * 45);
    });
  }

  // ==================== Shuffle Actions ====================
  function shuffleRealWord() {
    state.vowelOverrides = null;
    const currentWord = getCurrentAnalysis().word;

    if (state.syllableCount > 1) {
      const list = MULTI_SYLLABLE_EXAMPLES[state.syllableCount] || [];
      const choices = list.filter(pat => pat.map(s => s.join('')).join('') !== currentWord);
      const pool = choices.length ? choices : list;
      if (pool.length) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const oldSnaps = captureAllCardSnapshots();
        applyMultiSyllablePattern(pick);
        buildStageDOM();
        renderAll(true);
        animateAllCardsTurnOver(oldSnaps);
        ns.Audio.playPageFlip();
        ns.VFX.grandSpellExplosion(el.flipbookFrame, true);
        const res = getCurrentAnalysis();
        setTimeout(() => ns.Audio.speakFullWord(res.word), 220);
        return;
      }
    }

    // 1-syllable real word sampling
    const begList = state.syllables[0].beginning.deck;
    const midList = state.syllables[0].middle.deck;
    const endList = state.syllables[0].ending.deck;
    const sufList = state.showSlot4 ? state.suffixStack.deck : [getBlankItem('suffix')];

    const matches = [];
    const totalSpace = begList.length * midList.length * endList.length * sufList.length;

    if (totalSpace <= 14000) {
      for (let b = 0; b < begList.length; b++) {
        for (let m = 0; m < midList.length; m++) {
          for (let e = 0; e < endList.length; e++) {
            for (let s = 0; s < sufList.length; s++) {
              const res = ns.analyzeCombination(begList[b], midList[m], endList[e], sufList[s]);
              if (res.isRealWord && res.word !== currentWord) {
                matches.push({ b, m, e, s, isMagicE: res.isMagicE });
              }
            }
          }
        }
      }
    } else {
      for (let tries = 0; tries < 3600 && matches.length < 40; tries++) {
        const b = Math.floor(Math.random() * begList.length);
        const m = Math.floor(Math.random() * midList.length);
        const e = Math.floor(Math.random() * endList.length);
        const s = Math.floor(Math.random() * sufList.length);
        const res = ns.analyzeCombination(begList[b], midList[m], endList[e], sufList[s]);
        if (res.isRealWord && res.word !== currentWord) {
          matches.push({ b, m, e, s, isMagicE: res.isMagicE });
        }
      }
    }

    const oldSnaps = captureAllCardSnapshots();
    if (matches.length) {
      let pool = matches;
      if (state.deckId === 'magic_e') {
        const magicOnes = matches.filter(x => x.isMagicE);
        if (magicOnes.length) pool = magicOnes;
      }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      state.syllables[0].beginning.index = pick.b;
      state.syllables[0].middle.index = pick.m;
      state.syllables[0].ending.index = pick.e;
      if (state.showSlot4) state.suffixStack.index = pick.s;
    } else {
      shuffleAny();
      return;
    }

    renderAll(true);
    animateAllCardsTurnOver(oldSnaps);
    ns.Audio.playPageFlip();
    ns.VFX.grandSpellExplosion(el.flipbookFrame, true);
    const res = getCurrentAnalysis();
    setTimeout(() => ns.Audio.speakFullWord(res.word), 220);
  }

  function shuffleAny() {
    state.vowelOverrides = null;
    const oldSnaps = captureAllCardSnapshots();
    for (let s = 0; s < state.syllableCount; s++) {
      CORE_SLOTS.forEach(slot => {
        const stack = state.syllables[s][slot];
        if (stack.catFilter !== 'none' && stack.deck.length > 1) {
          stack.index = Math.floor(Math.random() * stack.deck.length);
        }
      });
    }
    if (state.showSlot4 && state.suffixStack.catFilter !== 'none' && state.suffixStack.deck.length > 1) {
      state.suffixStack.index = Math.floor(Math.random() * state.suffixStack.deck.length);
    }
    renderAll(true);
    animateAllCardsTurnOver(oldSnaps);
    ns.Audio.playPageFlip();
    ns.VFX.burstAtElement(el.flipbookFrame, '#c084fc', 24);
  }

  // ==================== Rune Picker Modal + Add/Edit/Delete Card Manager ====================
  function getSlotPickerTitle(sylIdx, slot) {
    const n = ns.SLOTS[slot].length;
    const prefix = state.syllableCount > 1 && slot !== 'suffix' ? `音節 ${sylIdx + 1} · ` : '';
    const map = {
      beginning: `開頭聲母符文盤（共 ${n} 項）`,
      middle: `中間母音符文盤（共 ${n} 項）`,
      ending: `結尾韻尾符文盤（共 ${n} 項）`,
      suffix: `第 4 欄魔法尾音盤（共 ${n} 項）`
    };
    return prefix + (map[slot] || slot);
  }

  function refreshAllDecksPreserveCurrent() {
    const deck = ns.PRESET_DECKS.find(d => d.id === state.deckId) || ns.PRESET_DECKS[0];
    ['beginning', 'middle', 'ending', 'suffix'].forEach(slot => {
      const filtered = ns.SLOTS[slot].filter(item => item.isCustom || deck.filter[slot](item));
      state.baseDecks[slot] = filtered.length ? filtered : [getBlankItem(slot)];
    });
    for (let i = 0; i < MAX_SYLLABLES; i++) {
      CORE_SLOTS.forEach(slot => {
        const curText = currentStackItem(i, slot).text;
        rebuildStackDeck(i, slot, curText);
      });
    }
    const curSuf = currentStackItem(0, 'suffix').text;
    rebuildStackDeck(0, 'suffix', curSuf);

    updateBrandStats();
    buildStageDOM();
    renderAll(true);
  }

  function populateEditorCategories(slot, selectedCat) {
    const cats = (ns.CardManager && ns.CardManager.SLOT_CATEGORIES[slot]) || ['consonant'];
    el.editorCat.innerHTML = '';
    cats.forEach(cat => {
      const meta = ns.CATEGORY_META[cat] || { label: cat };
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = `${meta.label} (${meta.en || cat})`;
      if (cat === selectedCat) opt.selected = true;
      el.editorCat.appendChild(opt);
    });
  }

  function openCardEditor(mode, item) {
    if (!state.pickerTarget) return;
    const { slot } = state.pickerTarget;
    state.editingCardId = mode === 'edit' && item ? item.id : null;

    if (mode === 'edit' && item) {
      el.cardEditorTitle.textContent = `✏️ 編輯字卡「${item.text}」`;
      el.editorText.value = item.text || '';
      populateEditorCategories(slot, item.cat);
      el.editorIpa.value = item.ipa || '';
      el.editorExample.value = item.example || '';
      el.editorHint.textContent = '修改後會即時更新並同步至 Firebase 雲端。';
    } else {
      el.cardEditorTitle.textContent = '✨ 新增自訂字卡';
      el.editorText.value = '';
      populateEditorCategories(slot, state.pickerCat !== 'all' ? state.pickerCat : undefined);
      el.editorIpa.value = '';
      el.editorExample.value = '';
      el.editorHint.textContent = '儲存後會自動同步到 Firebase，長按新字卡即可錄製老師發音！';
    }

    el.cardEditorPanel.hidden = false;
    setTimeout(() => el.editorText.focus(), 40);
  }

  function closeCardEditor() {
    state.editingCardId = null;
    el.cardEditorPanel.hidden = true;
  }

  function syncPickerToolbar() {
    if (!state.pickerTarget) return;
    const { sylIdx, slot } = state.pickerTarget;
    el.pickerTitle.textContent = '✦ ' + getSlotPickerTitle(sylIdx, slot);
    el.btnToggleManage.classList.toggle('active', state.pickerManageMode);
    el.btnToggleManage.textContent = state.pickerManageMode ? '✅ 完成管理' : '✏️ 編輯／刪除';

    const delCount = ns.CardManager ? ns.CardManager.getDeletedCount(slot) : 0;
    el.btnRestoreDeleted.hidden = delCount === 0;
    el.btnRestoreDeleted.textContent = `♻️ 還原已刪 (${delCount})`;

    if (el.pickerStackFilter) {
      const stack = getStack(sylIdx, slot);
      const cats = getAvailableCatsForSlot(slot);
      el.pickerStackFilter.innerHTML = '';
      cats.forEach(catKey => {
        const info = STACK_CAT_SHORT[catKey] || { label: catKey };
        const opt = document.createElement('option');
        opt.value = catKey;
        opt.textContent = info.label;
        if (stack.catFilter === catKey) opt.selected = true;
        el.pickerStackFilter.appendChild(opt);
      });
    }
  }

  function openPicker(sylIdx, slot) {
    state.pickerTarget = { sylIdx, slot };
    state.pickerCat = 'all';
    state.pickerShowAll = state.deckId === 'full';
    state.pickerManageMode = false;
    closeCardEditor();
    el.pickerSearch.value = '';
    el.pickerShowAll.checked = state.pickerShowAll;

    syncPickerToolbar();
    renderPickerContents();
    el.pickerModal.classList.add('open');
    el.pickerModal.setAttribute('aria-hidden', 'false');
    ns.Audio.playDrawerOpen();
    setTimeout(() => el.pickerSearch.focus(), 60);
  }

  function closePicker() {
    closeCardEditor();
    state.pickerManageMode = false;
    el.pickerModal.classList.remove('open');
    el.pickerModal.setAttribute('aria-hidden', 'true');
  }

  function renderPickerContents() {
    if (!state.pickerTarget) return;
    const { sylIdx, slot } = state.pickerTarget;

    const sourceList = state.pickerShowAll ? ns.SLOTS[slot] : state.baseDecks[slot];
    const query = el.pickerSearch.value.trim().toLowerCase();

    const catOrder = [];
    sourceList.forEach(item => {
      if (!catOrder.includes(item.cat)) catOrder.push(item.cat);
    });

    el.pickerCatTabs.innerHTML = '';
    const allTab = document.createElement('button');
    allTab.className = 'cat-tab' + (state.pickerCat === 'all' ? ' active' : '');
    allTab.textContent = `全部 (${sourceList.length})`;
    allTab.addEventListener('click', () => {
      state.pickerCat = 'all';
      renderPickerContents();
    });
    el.pickerCatTabs.appendChild(allTab);

    catOrder.forEach(cat => {
      const meta = ns.CATEGORY_META[cat] || { label: cat };
      const count = sourceList.filter(x => x.cat === cat).length;
      const tab = document.createElement('button');
      tab.className = 'cat-tab' + (state.pickerCat === cat ? ' active' : '');
      tab.textContent = `${meta.label} (${count})`;
      tab.addEventListener('click', () => {
        state.pickerCat = cat;
        renderPickerContents();
      });
      el.pickerCatTabs.appendChild(tab);
    });

    const filtered = sourceList.filter(item => {
      if (state.pickerCat !== 'all' && item.cat !== state.pickerCat) return false;
      if (!query) return true;
      return (
        item.text.toLowerCase().includes(query) ||
        (item.example && item.example.toLowerCase().includes(query)) ||
        (item.ipa && item.ipa.toLowerCase().includes(query))
      );
    });

    const grouped = {};
    filtered.forEach(item => {
      if (!grouped[item.cat]) grouped[item.cat] = [];
      grouped[item.cat].push(item);
    });

    const curText = currentStackItem(sylIdx, slot).text;
    el.pickerGridWrap.innerHTML = '';

    if (!filtered.length) {
      el.pickerGridWrap.innerHTML = '<p style="color:#b8aed4;text-align:center;padding:24px;">找不到符合的字素，試試勾選「顯示全魔典」或清除搜尋條件！</p>';
      return;
    }

    Object.keys(grouped).forEach(cat => {
      const meta = ns.CATEGORY_META[cat] || ns.CATEGORY_META.consonant;
      const section = document.createElement('div');

      const title = document.createElement('h3');
      title.className = 'picker-group-title';
      title.style.color = meta.color;
      title.innerHTML = `<span>◆ ${meta.label}</span><span style="opacity:0.65;font-weight:400;">${meta.en}</span>`;
      section.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'picker-grid';

      grouped[cat].forEach(item => {
        const formsReal = candidateFormsRealWord(sylIdx, slot, item);
        const tile = document.createElement('div');
        tile.className = 'rune-tile'
          + (item.text === curText ? ' selected' : '')
          + (formsReal ? ' forms-real' : '')
          + (item.isCustom ? ' is-custom-tile' : '');
        tile.style.setProperty('--tile-bg', meta.bg);
        tile.style.setProperty('--tile-border', meta.border);
        tile.setAttribute('role', 'button');
        tile.setAttribute('tabindex', '0');
        tile.title = formsReal
          ? `★ 可與其他欄拼出真實單字！例字：${item.example}`
          : `例字：${item.example}`;

        tile.innerHTML = `
          <span class="rune-tile-text">${item.text === '' ? '∅' : item.text}</span>
          <span class="rune-tile-ipa">${item.ipa}</span>
          <span class="rune-tile-ex">${item.example || ''}</span>
        `;

        if (state.pickerManageMode && item.cat !== 'blank') {
          const actWrap = document.createElement('div');
          actWrap.className = 'rune-tile-actions';

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'tile-act-btn act-edit';
          editBtn.textContent = '✏️';
          editBtn.title = `編輯「${item.text}」`;
          editBtn.addEventListener('click', e => {
            e.stopPropagation();
            openCardEditor('edit', item);
          });

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'tile-act-btn act-del';
          delBtn.textContent = '🗑️';
          delBtn.title = `刪除「${item.text}」`;
          delBtn.addEventListener('click', e => {
            e.stopPropagation();
            if (!ns.CardManager) return;
            ns.CardManager.deleteCard(slot, item.id);
            ns.Audio.playPageFlip();
            showZoomToast(`🗑️ 已刪除字卡「${item.text}」並同步雲端`);
            syncPickerToolbar();
            renderPickerContents();
          });

          actWrap.appendChild(editBtn);
          actWrap.appendChild(delBtn);
          tile.appendChild(actWrap);
        }

        tile.addEventListener('click', () => {
          if (state.pickerManageMode) {
            if (item.cat !== 'blank') openCardEditor('edit', item);
            return;
          }
          jumpToItem(sylIdx, slot, item.text, true);
          closePicker();
        });
        grid.appendChild(tile);
      });

      section.appendChild(grid);
      el.pickerGridWrap.appendChild(section);
    });
  }

  // ==================== Pinch-to-Zoom Gesture (Touchscreen + Trackpad Ctrl+Wheel) ====================
  function bindPinchZoom() {
    let pinchStartDist = null;
    let pinchCooldownUntil = 0;

    function touchDist(t1, t2) {
      return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    }

    el.flipbookFrame.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        pinchStartDist = touchDist(e.touches[0], e.touches[1]);
      } else {
        pinchStartDist = null;
      }
    }, { passive: true });

    el.flipbookFrame.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || pinchStartDist === null) return;
      e.preventDefault();
      const now = Date.now();
      if (now < pinchCooldownUntil) return;

      const curDist = touchDist(e.touches[0], e.touches[1]);
      const ratio = curDist / Math.max(pinchStartDist, 1);
      const delta = curDist - pinchStartDist;

      // Pinch IN (縮小) -> expand syllables (+1, up to 5)
      if (ratio <= 0.78 || delta <= -44) {
        pinchCooldownUntil = now + 450;
        pinchStartDist = curDist;
        if (state.syllableCount < MAX_SYLLABLES) {
          setSyllableCount(state.syllableCount + 1, 'pinch');
        } else {
          showZoomToast('已達最大 5 音節魔典！');
        }
      }
      // Pinch OUT (放大) -> reduce syllables (-1, down to 1)
      else if (ratio >= 1.28 || delta >= 44) {
        pinchCooldownUntil = now + 450;
        pinchStartDist = curDist;
        if (state.syllableCount > 1) {
          setSyllableCount(state.syllableCount - 1, 'pinch');
        } else {
          showZoomToast('已是單音節最大顯示！');
        }
      }
    }, { passive: false });

    el.flipbookFrame.addEventListener('touchend', e => {
      if (e.touches.length < 2) pinchStartDist = null;
    });

    // Desktop trackpad pinch (browser fires wheel with ctrlKey === true)
    let trackpadCooldown = 0;
    el.flipbookFrame.addEventListener('wheel', e => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const now = Date.now();
      if (now < trackpadCooldown) return;
      if (Math.abs(e.deltaY) < 6) return;

      trackpadCooldown = now + 420;
      if (e.deltaY > 0) {
        // Pinch in / zoom out -> add syllable
        if (state.syllableCount < MAX_SYLLABLES) setSyllableCount(state.syllableCount + 1, 'pinch');
      } else {
        // Pinch out / zoom in -> remove syllable
        if (state.syllableCount > 1) setSyllableCount(state.syllableCount - 1, 'pinch');
      }
    }, { passive: false });
  }

  // ==================== Teacher Voice Recorder Modal ====================
  const recUI = {
    voiceKey: null,
    sylIdx: 0,
    slot: 'beginning',
    pendingBlob: null,
    pendingBuffer: null,
    pendingDuration: 0,
    startTime: 0,
    timerInterval: null,
    waveRaf: null,
    analyser: null
  };

  function drawIdleWaveform() {
    const canvas = el.recWaveform;
    if (!canvas) return;
    const c = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(232, 197, 107, 0.32)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, h / 2);
    c.lineTo(w, h / 2);
    c.stroke();
  }

  function drawLiveWaveform() {
    if (!recUI.analyser) return;
    const canvas = el.recWaveform;
    const c = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const data = new Uint8Array(recUI.analyser.fftSize);
    recUI.analyser.getByteTimeDomainData(data);

    c.clearRect(0, 0, w, h);
    const grad = c.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#c084fc');
    grad.addColorStop(0.5, '#fb7185');
    grad.addColorStop(1, '#fde047');

    c.strokeStyle = grad;
    c.lineWidth = 3;
    c.beginPath();
    const slice = w / data.length;
    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 128.0;
      const y = (v * h) / 2;
      if (i === 0) c.moveTo(0, y);
      else c.lineTo(i * slice, y);
    }
    c.stroke();
    recUI.waveRaf = requestAnimationFrame(drawLiveWaveform);
  }

  function stopWaveformLoop() {
    if (recUI.waveRaf) {
      cancelAnimationFrame(recUI.waveRaf);
      recUI.waveRaf = null;
    }
    clearInterval(recUI.timerInterval);
    recUI.timerInterval = null;
    recUI.analyser = null;
  }

  function setRecStatus(msg, cls) {
    el.recStatus.textContent = msg;
    el.recStatus.className = 'rec-status' + (cls ? ' ' + cls : '');
  }

  function syncRecorderButtons() {
    const isRec = ns.Recorder && ns.Recorder.isRecording();
    const hasSaved = Boolean(recUI.voiceKey && ns.Recorder && ns.Recorder.hasVoice(recUI.voiceKey));
    const hasPending = Boolean(recUI.pendingBlob);

    el.recWaveBox.classList.toggle('is-recording', isRec);
    el.btnRecToggle.classList.toggle('is-recording', isRec);
    el.recToggleLabel.textContent = isRec ? '⏹️ 停止錄音' : (hasPending ? '🎙️ 重新錄音' : '🎙️ 開始錄音');

    el.btnRecPreview.disabled = isRec || (!hasPending && !hasSaved);
    el.btnRecSave.disabled = isRec || !hasPending;
    el.btnRecDelete.hidden = !hasSaved || isRec;

    el.recVoiceBadge.textContent = hasSaved ? '🎙️ 已使用老師自訂錄音' : '🤖 目前使用預設發音';
    el.recVoiceBadge.className = 'rec-voice-badge ' + (hasSaved ? 'custom' : 'default');
  }

  function openRecorderForStack(sylIdx, slot) {
    if (!ns.Recorder) return;
    const item = currentStackItem(sylIdx, slot);
    if (!item || !item.text) return;

    const analysis = getCurrentAnalysis();
    const contextual = analysis.phonemes.find(p =>
      p.slot === slot && (p.syllableIndex === undefined || p.syllableIndex === sylIdx)
    );
    const info = ns.Recorder.getVoiceDisplayInfo(item, contextual);

    recUI.voiceKey = info.key;
    recUI.sylIdx = sylIdx;
    recUI.slot = slot;
    recUI.pendingBlob = null;
    recUI.pendingBuffer = null;
    recUI.pendingDuration = 0;

    el.recLetterOrb.textContent = item.text;
    el.recTargetName.textContent = `字卡「${info.label}」`;
    el.recTargetIpa.textContent = info.subtitle || item.ipa;
    el.recTimer.textContent = '0.0s';

    drawIdleWaveform();
    setRecStatus('按下「開始錄音」並清晰唸出此字卡的自然發音（系統會自動修剪頭尾靜音）');
    syncRecorderButtons();

    el.recorderModal.classList.add('open');
    el.recorderModal.setAttribute('aria-hidden', 'false');
    ns.Audio.playDrawerOpen();
  }

  async function closeRecorder() {
    stopWaveformLoop();
    if (ns.Recorder && ns.Recorder.isRecording()) {
      await ns.Recorder.stopCapture();
    }
    if (ns.Recorder) ns.Recorder.stopVoicePlayback();
    recUI.pendingBlob = null;
    el.recorderModal.classList.remove('open');
    el.recorderModal.setAttribute('aria-hidden', 'true');
  }

  async function handleToggleRecording() {
    if (!ns.Recorder) return;
    if (ns.Recorder.isRecording()) {
      stopWaveformLoop();
      setRecStatus('✨ 正在自動去靜音與消除點擊雜音…');
      const result = await ns.Recorder.stopCapture();
      drawIdleWaveform();
      if (result && result.blob) {
        recUI.pendingBlob = result.blob;
        recUI.pendingBuffer = result.buffer || null;
        recUI.pendingDuration = result.duration || 0;
        const durLabel = recUI.pendingDuration
          ? `（已自動緊湊修剪至 ${recUI.pendingDuration.toFixed(2)} 秒）`
          : '';
        setRecStatus(`✅ 錄製完成${durLabel}！試聽滿意後請按「套用為此字卡發音」`, 'is-ok');
        ns.Recorder.playBlob(recUI.pendingBlob, recUI.pendingBuffer);
      } else {
        setRecStatus('沒有錄到聲音，請再試一次。', 'is-error');
      }
      syncRecorderButtons();
      return;
    }

    try {
      recUI.pendingBlob = null;
      ns.Audio.stopSpeech();
      ns.Recorder.stopVoicePlayback();

      const { analyser } = await ns.Recorder.startCapture({
        maxMs: 5000,
        onAutoStop: () => {
          if (ns.Recorder.isRecording()) handleToggleRecording();
        }
      });

      recUI.analyser = analyser;
      recUI.startTime = Date.now();
      el.recTimer.textContent = '0.0s';
      recUI.timerInterval = setInterval(() => {
        const sec = ((Date.now() - recUI.startTime) / 1000).toFixed(1);
        el.recTimer.textContent = sec + 's';
      }, 100);

      if (analyser) drawLiveWaveform();
      setRecStatus('🔴 錄音中… 請唸出字卡發音，唸完按「停止錄音」');
      syncRecorderButtons();
    } catch (err) {
      stopWaveformLoop();
      drawIdleWaveform();
      if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
        setRecStatus('⚠️ 瀏覽器拒絕了麥克風權限，請點擊網址列左側的圖示允許麥克風存取後再試一次。', 'is-error');
      } else if (err && err.message === 'NO_MEDIA_API') {
        setRecStatus('⚠️ 目前瀏覽器環境不支援直接存取麥克風（部分瀏覽器在 file:// 模式下會限制錄音，建議用 Chrome / Edge 或透過 localhost 開啟）。', 'is-error');
      } else {
        setRecStatus('⚠️ 找不到可用的麥克風或錄音啟動失敗，請確認麥克風已連接。', 'is-error');
      }
      syncRecorderButtons();
    }
  }

  // ==================== Complete 48-IPA Phoneme Flip-Card Studio ====================
  const ipaUI = {
    group: 'all',
    index: 0,
    pendingBlob: null,
    pendingBuffer: null,
    pendingDuration: 0,
    analyser: null,
    rafId: null,
    timerInterval: null,
    startTime: 0
  };

  function getFilteredIpaDeck() {
    const deck = ns.IPA_DECK || [];
    if (ipaUI.group === 'all') return deck;
    return deck.filter(item => item.group === ipaUI.group);
  }

  function getCurrentIpaEntry() {
    const list = getFilteredIpaDeck();
    if (!list.length) return null;
    if (ipaUI.index < 0 || ipaUI.index >= list.length) ipaUI.index = 0;
    return list[ipaUI.index];
  }

  function getRecordedIpaCount() {
    const deck = ns.IPA_DECK || [];
    if (!ns.Recorder) return 0;
    let c = 0;
    deck.forEach(entry => {
      if (ns.Recorder.hasVoice('p:' + entry.id)) c++;
    });
    return c;
  }

  function stopIpaWaveLoop() {
    if (ipaUI.rafId) {
      cancelAnimationFrame(ipaUI.rafId);
      ipaUI.rafId = null;
    }
    if (ipaUI.timerInterval) {
      clearInterval(ipaUI.timerInterval);
      ipaUI.timerInterval = null;
    }
  }

  function drawIpaIdleWave() {
    const c = el.ipaWaveform;
    if (!c) return;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgba(201, 180, 137, 0.28)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, c.height / 2);
    g.lineTo(c.width, c.height / 2);
    g.stroke();
  }

  function drawIpaLiveWave() {
    const c = el.ipaWaveform;
    if (!c || !ipaUI.analyser) return;
    const g = c.getContext('2d');
    const data = new Uint8Array(ipaUI.analyser.fftSize);
    const loop = () => {
      if (!ipaUI.analyser) return;
      ipaUI.analyser.getByteTimeDomainData(data);
      g.clearRect(0, 0, c.width, c.height);
      g.strokeStyle = '#e0c389';
      g.lineWidth = 2;
      g.beginPath();
      const slice = c.width / data.length;
      for (let i = 0; i < data.length; i++) {
        const y = (data[i] / 128.0) * (c.height / 2);
        if (i === 0) g.moveTo(0, y);
        else g.lineTo(i * slice, y);
      }
      g.stroke();
      ipaUI.rafId = requestAnimationFrame(loop);
    };
    loop();
  }

  function setIpaStatus(msg, cls) {
    if (!el.ipaStatus) return;
    el.ipaStatus.textContent = msg;
    el.ipaStatus.className = 'rec-status' + (cls ? ' ' + cls : '');
  }

  function syncIpaStudioButtons() {
    const entry = getCurrentIpaEntry();
    const isRec = Boolean(ns.Recorder && ns.Recorder.isRecording());
    const hasSaved = Boolean(entry && ns.Recorder && ns.Recorder.hasVoice('p:' + entry.id));
    const hasPending = Boolean(ipaUI.pendingBlob);

    if (el.ipaWaveBox) el.ipaWaveBox.classList.toggle('is-recording', isRec);
    if (el.btnIpaRecToggle) el.btnIpaRecToggle.classList.toggle('is-recording', isRec);
    if (el.ipaRecToggleLabel) {
      el.ipaRecToggleLabel.textContent = isRec ? '⏹️ 停止錄音' : (hasPending ? '🎙️ 重新錄音' : '🎙️ 開始錄音');
    }
    if (el.btnIpaRecPreview) el.btnIpaRecPreview.disabled = isRec || (!hasPending && !hasSaved);
    if (el.btnIpaRecSave) el.btnIpaRecSave.disabled = isRec || !hasPending;
    if (el.btnIpaRecDelete) el.btnIpaRecDelete.hidden = !hasSaved || isRec;
    if (el.btnIpaPrev) el.btnIpaPrev.disabled = isRec;
    if (el.btnIpaNext) el.btnIpaNext.disabled = isRec;
  }

  function renderIpaStudio(slideDir) {
    if (!el.ipaStudioModal) return;
    const allDeck = ns.IPA_DECK || [];
    const list = getFilteredIpaDeck();
    const entry = getCurrentIpaEntry();
    if (!entry) return;

    const total = allDeck.length;
    const done = getRecordedIpaCount();
    if (el.ipaProgressText) el.ipaProgressText.textContent = `已錄製 ${done} / ${total} 個英文 IPA 音標`;
    if (el.ipaProgressFill) el.ipaProgressFill.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;

    // Render group filter tabs
    if (el.ipaGroupTabs) {
      el.ipaGroupTabs.innerHTML = '';
      (ns.IPA_GROUPS || []).forEach(grp => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-tab' + (ipaUI.group === grp.id ? ' active' : '');
        btn.textContent = grp.label;
        btn.addEventListener('click', () => {
          if (ns.Recorder && ns.Recorder.isRecording()) return;
          ipaUI.group = grp.id;
          ipaUI.index = 0;
          ipaUI.pendingBlob = null;
          drawIpaIdleWave();
          renderIpaStudio(1);
        });
        el.ipaGroupTabs.appendChild(btn);
      });
    }

    // Active IPA card details
    const hasSaved = Boolean(ns.Recorder && ns.Recorder.hasVoice('p:' + entry.id));
    if (el.ipaCardGroup) el.ipaCardGroup.textContent = `${entry.groupLabel} · ${ipaUI.index + 1} / ${list.length}`;
    if (el.ipaCardBadge) {
      el.ipaCardBadge.textContent = hasSaved ? '🎙️ 已錄製' : '預設音訊';
      el.ipaCardBadge.className = 'ipa-card-badge ' + (hasSaved ? 'custom' : 'default');
    }
    if (el.ipaCardSymbol) el.ipaCardSymbol.textContent = entry.ipa;
    if (el.ipaCardSpellings) el.ipaCardSpellings.textContent = `適用字母：${entry.spellings}`;
    if (el.ipaCardExamples) el.ipaCardExamples.textContent = `例字：${entry.examples}`;
    if (el.ipaCardTip) el.ipaCardTip.textContent = entry.tip;

    if (slideDir && el.ipaDeckCard) {
      el.ipaDeckCard.classList.remove('anim-ipa-next', 'anim-ipa-prev');
      void el.ipaDeckCard.offsetWidth;
      el.ipaDeckCard.classList.add(slideDir > 0 ? 'anim-ipa-next' : 'anim-ipa-prev');
    }

    // Render quick-jump matrix pills for current group
    if (el.ipaMatrixGrid) {
      el.ipaMatrixGrid.innerHTML = '';
      list.forEach((item, idx) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        const isRecDone = Boolean(ns.Recorder && ns.Recorder.hasVoice('p:' + item.id));
        pill.className = 'ipa-pill' + (isRecDone ? ' recorded' : '') + (idx === ipaUI.index ? ' active' : '');
        pill.textContent = item.ipa;
        pill.title = `${item.ipa} (${item.spellings})`;
        pill.addEventListener('click', () => {
          if (ns.Recorder && ns.Recorder.isRecording()) return;
          const dir = idx >= ipaUI.index ? 1 : -1;
          ipaUI.index = idx;
          ipaUI.pendingBlob = null;
          el.ipaTimer.textContent = '0.0s';
          drawIpaIdleWave();
          setIpaStatus(`已切換至 ${item.ipa}，點擊卡片可聽聲音，按「開始錄音」錄製此音標`);
          ns.Audio.playPageFlip();
          renderIpaStudio(dir);
        });
        el.ipaMatrixGrid.appendChild(pill);
      });
    }

    syncIpaStudioButtons();
  }

  function stepIpaCard(dir) {
    if (ns.Recorder && ns.Recorder.isRecording()) return;
    const list = getFilteredIpaDeck();
    if (!list.length) return;
    ipaUI.index = (ipaUI.index + dir + list.length) % list.length;
    ipaUI.pendingBlob = null;
    ipaUI.pendingBuffer = null;
    ipaUI.pendingDuration = 0;
    if (el.ipaTimer) el.ipaTimer.textContent = '0.0s';
    drawIpaIdleWave();
    ns.Audio.playPageFlip();
    const nextEntry = getCurrentIpaEntry();
    setIpaStatus(`目前音標：${nextEntry ? nextEntry.ipa : ''} — 準備好即可按下「開始錄音」`);
    renderIpaStudio(dir);
  }

  function jumpToNextUnrecordedIpa() {
    if (ns.Recorder && ns.Recorder.isRecording()) return;
    const list = getFilteredIpaDeck();
    if (!list.length || !ns.Recorder) return;
    for (let step = 1; step <= list.length; step++) {
      const idx = (ipaUI.index + step) % list.length;
      if (!ns.Recorder.hasVoice('p:' + list[idx].id)) {
        ipaUI.index = idx;
        ipaUI.pendingBlob = null;
        if (el.ipaTimer) el.ipaTimer.textContent = '0.0s';
        drawIpaIdleWave();
        ns.Audio.playPageFlip();
        setIpaStatus(`跳至未錄音標：${list[idx].ipa}（${list[idx].spellings}）`);
        renderIpaStudio(1);
        return;
      }
    }
    ns.Audio.playSpellSuccess();
    setIpaStatus('🎉 此分類的全部 IPA 音標都已經錄製完成！', 'is-ok');
  }

  function openIpaStudio() {
    if (!el.ipaStudioModal) return;
    ipaUI.pendingBlob = null;
    ipaUI.pendingBuffer = null;
    ipaUI.pendingDuration = 0;
    if (el.ipaTimer) el.ipaTimer.textContent = '0.0s';
    drawIpaIdleWave();
    setIpaStatus('點擊卡片可試聽目前發音，按下「開始錄音」後存檔即自動翻下一張！');
    renderIpaStudio(0);
    el.ipaStudioModal.classList.add('open');
    el.ipaStudioModal.setAttribute('aria-hidden', 'false');
    ns.Audio.playDrawerOpen();
  }

  async function closeIpaStudio() {
    if (!el.ipaStudioModal) return;
    stopIpaWaveLoop();
    if (ns.Recorder && ns.Recorder.isRecording()) {
      await ns.Recorder.stopCapture();
    }
    if (ns.Recorder) ns.Recorder.stopVoicePlayback();
    ipaUI.pendingBlob = null;
    el.ipaStudioModal.classList.remove('open');
    el.ipaStudioModal.setAttribute('aria-hidden', 'true');
  }

  async function handleIpaToggleRecord() {
    if (!ns.Recorder) return;
    const entry = getCurrentIpaEntry();
    if (!entry) return;

    if (ns.Recorder.isRecording()) {
      stopIpaWaveLoop();
      setIpaStatus('✨ 正在自動去靜音與消除雜音…');
      const result = await ns.Recorder.stopCapture();
      drawIpaIdleWave();
      if (result && result.blob) {
        ipaUI.pendingBlob = result.blob;
        ipaUI.pendingBuffer = result.buffer || null;
        ipaUI.pendingDuration = result.duration || 0;
        const durLabel = ipaUI.pendingDuration ? `（${ipaUI.pendingDuration.toFixed(2)} 秒）` : '';
        setIpaStatus(`✅ ${entry.ipa} 錄製完成${durLabel}！滿意請按「儲存並翻下一張 →」`, 'is-ok');
        ns.Recorder.playBlob(ipaUI.pendingBlob, ipaUI.pendingBuffer);
      } else {
        setIpaStatus('沒有錄到聲音，請再試一次。', 'is-error');
      }
      syncIpaStudioButtons();
      return;
    }

    try {
      ipaUI.pendingBlob = null;
      ns.Audio.stopSpeech();
      ns.Recorder.stopVoicePlayback();

      const { analyser } = await ns.Recorder.startCapture({
        maxMs: 4000,
        onAutoStop: () => {
          if (ns.Recorder.isRecording()) handleIpaToggleRecord();
        }
      });

      ipaUI.analyser = analyser;
      ipaUI.startTime = Date.now();
      if (el.ipaTimer) el.ipaTimer.textContent = '0.0s';
      ipaUI.timerInterval = setInterval(() => {
        if (el.ipaTimer) el.ipaTimer.textContent = ((Date.now() - ipaUI.startTime) / 1000).toFixed(1) + 's';
      }, 100);

      if (analyser) drawIpaLiveWave();
      setIpaStatus(`🔴 錄音中… 請清晰唸出 ${entry.ipa}（例如 ${entry.examples.split(',')[0].trim()}），唸完按「停止錄音」`);
      syncIpaStudioButtons();
    } catch (err) {
      stopIpaWaveLoop();
      drawIpaIdleWave();
      setIpaStatus('⚠️ 無法啟動麥克風，請允許瀏覽器麥克風權限後再試一次。', 'is-error');
      syncIpaStudioButtons();
    }
  }

  async function handleIpaSaveAndNext() {
    const entry = getCurrentIpaEntry();
    if (!entry || !ipaUI.pendingBlob || !ns.Recorder) return;

    const saveKey = 'p:' + entry.id;
    const saveBlob = ipaUI.pendingBlob;
    const saveDur = ipaUI.pendingDuration || 0;
    const nowTs = Date.now();

    try {
      await ns.Recorder.saveVoice(saveKey, saveBlob, saveDur, nowTs);
      ipaUI.pendingBlob = null;
      ipaUI.pendingBuffer = null;
      ipaUI.pendingDuration = 0;

      updateVoicePackCountUI();
      renderAll();

      // Upload to Firebase in background without blocking smooth card-to-card flipping!
      if (ns.FirebaseSync && ns.FirebaseSync.isReady()) {
        ns.FirebaseSync.uploadVoice(saveKey, saveBlob, saveDur, nowTs);
      }

      const done = getRecordedIpaCount();
      const total = (ns.IPA_DECK || []).length;
      if (done >= total) {
        ns.Audio.playSpellSuccess();
        ns.VFX.grandSpellExplosion(el.ipaDeckCard, true);
        renderIpaStudio(0);
        setIpaStatus(`🎉 太強了！全部 ${total}/${total} 個英文 IPA 音標已錄製完成並同步至雲端！`, 'is-ok');
      } else {
        ns.Audio.playRuneTap(2);
        ns.VFX.burstAtElement(el.ipaDeckCard, '#e0c389', 14);
        stepIpaCard(1);
        setIpaStatus(`✅ 已儲存 ${entry.ipa} 並同步雲端！已自動翻到下一張（進度 ${done}/${total}）`, 'is-ok');
      }
    } catch (err) {
      setIpaStatus('⚠️ 儲存失敗，請重試。', 'is-error');
    }
  }

  async function handleIpaDelete() {
    const entry = getCurrentIpaEntry();
    if (!entry || !ns.Recorder) return;
    const delKey = 'p:' + entry.id;
    await ns.Recorder.deleteVoice(delKey);
    ipaUI.pendingBlob = null;
    updateVoicePackCountUI();
    renderAll();
    renderIpaStudio(0);
    setIpaStatus(`已刪除 ${entry.ipa} 的自訂錄音，恢復為預設音訊`);
    if (ns.FirebaseSync && ns.FirebaseSync.isReady()) {
      ns.FirebaseSync.deleteCloudVoice(delKey);
    }
  }

  function updateVoicePackCountUI() {
    if (el.voicePackCount && ns.Recorder) {
      el.voicePackCount.textContent = `已錄製 ${ns.Recorder.getVoiceCount()} 個語音（含 IPA ${getRecordedIpaCount()}/${(ns.IPA_DECK || []).length}）`;
    }
    if (el.ipaBtnCount) {
      el.ipaBtnCount.textContent = `${getRecordedIpaCount()}/${(ns.IPA_DECK || []).length}`;
    }
    if (el.ipaStudioModal && el.ipaStudioModal.classList.contains('open')) {
      renderIpaStudio(0);
    }
  }

  // ==================== Settings & Global Events ====================
  function populateVoices(voices) {
    el.voiceSelect.innerHTML = '';
    if (!voices || !voices.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '（系統預設英文語音）';
      el.voiceSelect.appendChild(opt);
      return;
    }
    voices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.voiceURI === ns.Audio.settings.voiceURI) opt.selected = true;
      el.voiceSelect.appendChild(opt);
    });
  }

  function openSettings() {
    populateVoices(ns.Audio.getVoices());
    el.settingsModal.classList.add('open');
    el.settingsModal.setAttribute('aria-hidden', 'false');
    ns.Audio.playDrawerOpen();
  }

  function closeSettings() {
    el.settingsModal.classList.remove('open');
    el.settingsModal.setAttribute('aria-hidden', 'true');
  }

  function openHelp() {
    if (!el.helpModal) return;
    el.helpModal.classList.add('open');
    el.helpModal.setAttribute('aria-hidden', 'false');
    ns.Audio.playDrawerOpen();
  }

  function closeHelp() {
    if (!el.helpModal) return;
    el.helpModal.classList.remove('open');
    el.helpModal.setAttribute('aria-hidden', 'true');
  }

  function bindGlobalEvents() {
    // Primary action buttons
    el.btnCastSpell.addEventListener('click', castSpellSequence);

    // Word-to-Flipbook Decomposer Form & Quick Example Chips
    if (el.wordDecomposeForm && el.wordDecomposeInput) {
      el.wordDecomposeForm.addEventListener('submit', e => {
        e.preventDefault();
        const val = el.wordDecomposeInput.value.trim();
        if (!val) return;
        applyDecomposedWord(val);
        el.wordDecomposeInput.select();
      });
    }
    if (el.decomposeExamples) {
      el.decomposeExamples.querySelectorAll('.ex-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const w = chip.dataset.word;
          if (el.wordDecomposeInput) el.wordDecomposeInput.value = w;
          applyDecomposedWord(w);
        });
      });
    }
    el.btnSpeakWord.addEventListener('click', () => {
      const res = getCurrentAnalysis();
      ns.Audio.playRuneTap(1);
      ns.VFX.burstAtElement(el.resultPanel, res.isRealWord ? '#fde047' : '#c084fc', 18);
      ns.Audio.speakFullWord(res.word);
    });
    el.resultWord.addEventListener('click', () => el.btnSpeakWord.click());
    el.btnShuffleReal.addEventListener('click', shuffleRealWord);
    el.btnShuffleAny.addEventListener('click', shuffleAny);

    // Desktop zoom & syllable pips
    el.btnZoomOut.addEventListener('click', () => setSyllableCount(state.syllableCount + 1, 'button'));
    el.btnZoomIn.addEventListener('click', () => setSyllableCount(state.syllableCount - 1, 'button'));
    el.syllablePips.querySelectorAll('.syl-pip').forEach(pip => {
      pip.addEventListener('click', () => setSyllableCount(Number(pip.dataset.syl), 'button'));
    });

    // Header toggles
    el.btnSmartFilter.addEventListener('click', () => {
      state.smartRealOnly = !state.smartRealOnly;
      syncHeaderControls();
      ns.Audio.playRuneTap(state.smartRealOnly ? 3 : 0);
    });

    el.btnToggleSlot4.addEventListener('click', () => {
      state.showSlot4 = !state.showSlot4;
      if (state.showSlot4 && state.baseDecks.suffix.length <= 1) {
        state.baseDecks.suffix = ns.SLOTS.suffix.slice();
        state.suffixStack.catFilter = 'all';
        rebuildStackDeck(0, 'suffix', 'e');
      }
      syncHeaderControls();
      buildStageDOM();
      renderAll(true);
      ns.Audio.playDrawerOpen();
    });

    // Modals
    el.pickerClose.addEventListener('click', closePicker);
    el.pickerModal.addEventListener('click', e => { if (e.target === el.pickerModal) closePicker(); });
    el.pickerSearch.addEventListener('input', renderPickerContents);
    el.pickerShowAll.addEventListener('change', () => {
      state.pickerShowAll = el.pickerShowAll.checked;
      state.pickerCat = 'all';
      renderPickerContents();
    });
    if (el.pickerStackFilter) {
      el.pickerStackFilter.addEventListener('change', () => {
        if (!state.pickerTarget) return;
        const { sylIdx, slot } = state.pickerTarget;
        setStackCategory(sylIdx, slot, el.pickerStackFilter.value);
      });
    }
    if (el.resultBadge && el.ruleBadges) {
      el.resultBadge.addEventListener('click', () => {
        el.ruleBadges.hidden = !el.ruleBadges.hidden;
      });
    }

    // Card CRUD controls inside Rune Picker
    el.btnOpenAddCard.addEventListener('click', () => openCardEditor('add'));
    el.btnToggleManage.addEventListener('click', () => {
      state.pickerManageMode = !state.pickerManageMode;
      if (!state.pickerManageMode) closeCardEditor();
      syncPickerToolbar();
      renderPickerContents();
    });
    el.btnRestoreDeleted.addEventListener('click', () => {
      if (!state.pickerTarget || !ns.CardManager) return;
      const { slot } = state.pickerTarget;
      const restored = ns.CardManager.restoreDeleted(slot);
      if (restored) {
        ns.Audio.playSpellSuccess();
        showZoomToast(`♻️ 已還原 ${restored} 張內建字卡並同步雲端！`);
        syncPickerToolbar();
        renderPickerContents();
      }
    });
    el.btnEditorCancel.addEventListener('click', closeCardEditor);
    el.btnEditorCancel2.addEventListener('click', closeCardEditor);
    el.cardEditorPanel.addEventListener('submit', e => {
      e.preventDefault();
      if (!state.pickerTarget || !ns.CardManager) return;
      const { sylIdx, slot } = state.pickerTarget;
      const input = {
        text: el.editorText.value,
        cat: el.editorCat.value,
        ipa: el.editorIpa.value,
        example: el.editorExample.value
      };

      if (state.editingCardId) {
        const updated = ns.CardManager.editCard(slot, state.editingCardId, input);
        if (!updated) {
          el.editorHint.textContent = '⚠️ 請輸入有效的英文字母組合！';
          return;
        }
        closeCardEditor();
        syncPickerToolbar();
        renderPickerContents();
        ns.Audio.playSpellSuccess();
        showZoomToast(`✏️ 已更新字卡「${updated.text}」並同步至 Firebase！`);
      } else {
        const res = ns.CardManager.addCard(slot, input);
        if (!res) {
          el.editorHint.textContent = '⚠️ 請輸入至少 1 個英文字母（a-z）！';
          return;
        }
        closeCardEditor();
        jumpToItem(sylIdx, slot, res.item.text, true);
        closePicker();
        ns.Audio.playSpellSuccess();
        showZoomToast(res.duplicate
          ? `字卡「${res.item.text}」已存在，已為你直接跳轉到此頁！`
          : `✨ 已新增字卡「${res.item.text}」並同步雲端！（長按可錄音）`);
      }
    });

    el.btnSettings.addEventListener('click', openSettings);
    el.settingsClose.addEventListener('click', closeSettings);
    el.settingsModal.addEventListener('click', e => { if (e.target === el.settingsModal) closeSettings(); });
    if (el.btnSettingsOpenIpa) {
      el.btnSettingsOpenIpa.addEventListener('click', () => {
        closeSettings();
        openIpaStudio();
      });
    }

    // Usage Guide modal bindings
    if (el.btnHelp) el.btnHelp.addEventListener('click', openHelp);
    if (el.helpClose) el.helpClose.addEventListener('click', closeHelp);
    if (el.helpModal) el.helpModal.addEventListener('click', e => { if (e.target === el.helpModal) closeHelp(); });

    // Complete 48-IPA Flip-Card Studio bindings
    if (el.btnIpaStudio) el.btnIpaStudio.addEventListener('click', openIpaStudio);
    if (el.ipaStudioClose) el.ipaStudioClose.addEventListener('click', closeIpaStudio);
    if (el.ipaStudioModal) el.ipaStudioModal.addEventListener('click', e => { if (e.target === el.ipaStudioModal) closeIpaStudio(); });
    if (el.btnIpaPrev) el.btnIpaPrev.addEventListener('click', () => stepIpaCard(-1));
    if (el.btnIpaNext) el.btnIpaNext.addEventListener('click', () => stepIpaCard(1));
    if (el.btnIpaJumpUnrecorded) el.btnIpaJumpUnrecorded.addEventListener('click', jumpToNextUnrecordedIpa);
    if (el.ipaDeckCard) {
      el.ipaDeckCard.addEventListener('click', () => {
        const entry = getCurrentIpaEntry();
        if (!entry) return;
        ns.VFX.runePulse(el.ipaDeckCard, '#e0c389');
        ns.Audio.playAtomicPhoneme(entry.id);
      });
    }
    if (el.btnIpaPlayRef) {
      el.btnIpaPlayRef.addEventListener('click', () => {
        const entry = getCurrentIpaEntry();
        if (!entry) return;
        ns.Audio.playDefaultPhoneme(entry.id);
      });
    }
    if (el.btnIpaRecToggle) el.btnIpaRecToggle.addEventListener('click', handleIpaToggleRecord);
    if (el.btnIpaRecPreview) {
      el.btnIpaRecPreview.addEventListener('click', () => {
        const entry = getCurrentIpaEntry();
        if (ipaUI.pendingBlob) ns.Recorder.playBlob(ipaUI.pendingBlob, ipaUI.pendingBuffer);
        else if (entry) ns.Recorder.playVoice('p:' + entry.id);
      });
    }
    if (el.btnIpaRecSave) el.btnIpaRecSave.addEventListener('click', handleIpaSaveAndNext);
    if (el.btnIpaRecDelete) el.btnIpaRecDelete.addEventListener('click', handleIpaDelete);

    el.voiceSelect.addEventListener('change', () => {
      ns.Audio.settings.voiceURI = el.voiceSelect.value;
      ns.Audio.speakFullWord(getCurrentAnalysis().word || 'magic');
    });
    el.phonemeModeSelect.addEventListener('change', () => {
      ns.Audio.settings.phonemeMode = el.phonemeModeSelect.value;
    });
    el.rateSlider.addEventListener('input', () => {
      const val = parseFloat(el.rateSlider.value);
      ns.Audio.settings.rate = val;
      el.rateValue.textContent = val.toFixed(2) + 'x';
    });
    el.toggleVoice.addEventListener('change', () => {
      ns.Audio.settings.voiceEnabled = el.toggleVoice.checked;
    });
    el.toggleSfx.addEventListener('change', () => {
      ns.Audio.settings.sfxEnabled = el.toggleSfx.checked;
    });
    el.toggleOnlineDict.addEventListener('change', () => {
      state.onlineDictEnabled = el.toggleOnlineDict.checked;
      if (state.onlineDictEnabled) renderAll();
    });

    // Recorder modal buttons
    el.recClose.addEventListener('click', closeRecorder);
    el.recorderModal.addEventListener('click', e => { if (e.target === el.recorderModal) closeRecorder(); });
    el.btnRecToggle.addEventListener('click', handleToggleRecording);
    el.btnRecPreview.addEventListener('click', () => {
      if (!ns.Recorder) return;
      if (recUI.pendingBlob) {
        ns.Recorder.playBlob(recUI.pendingBlob, recUI.pendingBuffer);
      } else if (recUI.voiceKey && ns.Recorder.hasVoice(recUI.voiceKey)) {
        ns.Recorder.playVoice(recUI.voiceKey);
      }
    });
    el.btnRecSave.addEventListener('click', async () => {
      if (!ns.Recorder || !recUI.voiceKey || !recUI.pendingBlob) return;
      const saveKey = recUI.voiceKey;
      const saveBlob = recUI.pendingBlob;
      const saveBuf = recUI.pendingBuffer;
      const saveDur = recUI.pendingDuration;
      const nowTs = Date.now();

      await ns.Recorder.saveVoice(saveKey, saveBlob, {
        buffer: saveBuf,
        duration: saveDur,
        updatedAt: nowTs
      });
      const targetCard = getCardEl(recUI.sylIdx, recUI.slot);
      await closeRecorder();
      renderAll();
      ns.Audio.playSpellSuccess();
      if (targetCard) ns.VFX.burstAtElement(targetCard, '#fb7185', 26);

      if (ns.FirebaseSync && ns.FirebaseSync.isReady()) {
        showZoomToast('☁️ 正在同步老師錄音至 Firebase 雲端…');
        const ok = await ns.FirebaseSync.uploadVoice(saveKey, saveBlob, saveDur, nowTs);
        showZoomToast(ok ? '☁️ 已同步至 Firebase！其他裝置將自動更新' : '⚠️ 已存於本機（雲端同步失敗）');
      } else {
        showZoomToast('🎙️ 已儲存老師錄音並套用到字卡！');
      }
    });
    el.btnRecDelete.addEventListener('click', async () => {
      if (!ns.Recorder || !recUI.voiceKey) return;
      const delKey = recUI.voiceKey;
      await ns.Recorder.deleteVoice(delKey);
      if (ns.FirebaseSync && ns.FirebaseSync.isReady()) {
        ns.FirebaseSync.deleteCloudVoice(delKey);
      }
      recUI.pendingBlob = null;
      recUI.pendingBuffer = null;
      recUI.pendingDuration = 0;
      syncRecorderButtons();
      renderAll();
      setRecStatus('已刪除自訂錄音（含雲端同步刪除），恢復為系統預設發音。');
    });

    // Voice pack export & import in Settings
    el.btnExportVoices.addEventListener('click', async () => {
      if (!ns.Recorder) return;
      const count = ns.Recorder.getVoiceCount();
      if (!count) {
        showZoomToast('目前還沒有任何老師錄音可匯出喔！');
        return;
      }
      const json = await ns.Recorder.exportVoicePack();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `arcane-phonics-voices-${count}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showZoomToast(`💾 已匯出 ${count} 個字卡語音包！`);
    });

    el.btnImportVoices.addEventListener('click', () => el.inputImportVoices.click());
    el.inputImportVoices.addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file || !ns.Recorder) return;
      try {
        const text = await file.text();
        const imported = await ns.Recorder.importVoicePack(text);
        renderAll();
        updateVoicePackCountUI();
        ns.Audio.playSpellSuccess();
        if (ns.FirebaseSync && ns.FirebaseSync.isReady()) {
          showZoomToast(`☁️ 已匯入 ${imported} 個發音，正在同步至 Firebase…`);
          await ns.FirebaseSync.pushLocalOnlyVoices();
        }
        showZoomToast(`📂 已成功匯入並同步 ${imported} 個老師字卡發音！`);
      } catch (err) {
        showZoomToast('⚠️ 匯入失敗，請確認檔案是有效的語音包 (.json)');
      }
      e.target.value = '';
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape') {
        closePicker();
        closeSettings();
        closeHelp();
        closeRecorder();
        closeIpaStudio();
        return;
      }
      if (el.ipaStudioModal && el.ipaStudioModal.classList.contains('open')) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); stepIpaCard(-1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); stepIpaCard(1); }
        return;
      }
      if (
        el.pickerModal.classList.contains('open') ||
        el.settingsModal.classList.contains('open') ||
        (el.helpModal && el.helpModal.classList.contains('open')) ||
        el.recorderModal.classList.contains('open')
      ) return;
      if (e.code === 'Space') {
        e.preventDefault();
        castSpellSequence();
      } else if (e.key === 'r' || e.key === 'R') {
        shuffleRealWord();
      } else if (e.key === '-' || e.key === '_') {
        setSyllableCount(state.syllableCount + 1, 'button');
      } else if (e.key === '=' || e.key === '+') {
        setSyllableCount(state.syllableCount - 1, 'button');
      }
    });

    window.addEventListener('resize', () => requestAnimationFrame(updateMagicEArc));
    window.addEventListener('scroll', () => requestAnimationFrame(updateMagicEArc), { passive: true });
    bindPinchZoom();
  }

  // ==================== Initialize ====================
  function updateBrandStats() {
    const sub = document.getElementById('brand-sub');
    if (!sub) return;
    const b = ns.SLOTS.beginning.length;
    const m = ns.SLOTS.middle.length - 1; // exclude blank helper in display count
    const e = ns.SLOTS.ending.length;
    const s = ns.SLOTS.suffix.length;
    const total = b + m + e + s;
    sub.textContent = `魔法自然發音翻翻書 · 開頭 ${b} · 母音 ${m} · 結尾 ${e} · 尾音 ${s} ｜ 共 ${total} 字素 · 支援 1～5 音節`;

    const fullDeck = ns.PRESET_DECKS.find(d => d.id === 'full');
    if (fullDeck) fullDeck.subtitle = `全 ${total} 字素 · 可展開 5 音節`;
  }

  function updateCloudPillUI(cloudStatus, errMsg) {
    if (!el.cloudSyncPill || !el.cloudSyncText) return;
    const count = ns.Recorder ? ns.Recorder.getVoiceCount() : 0;
    el.cloudSyncPill.className = 'cloud-pill ' + cloudStatus;
    if (cloudStatus === 'synced') {
      el.cloudSyncText.textContent = `已同步 (${count})`;
      el.cloudSyncPill.title = '已連線至 Firebase 雲端，跨裝置即時同步錄音與字卡';
    } else if (cloudStatus === 'uploading') {
      el.cloudSyncText.textContent = '上傳中…';
    } else if (cloudStatus === 'connecting') {
      el.cloudSyncText.textContent = '連線中';
    } else if (cloudStatus === 'error') {
      el.cloudSyncText.textContent = '同步異常';
      el.cloudSyncPill.title = errMsg || '雲端同步發生錯誤，錄音已先儲存在本機';
    } else {
      el.cloudSyncText.textContent = `離線 (${count})`;
      el.cloudSyncPill.title = errMsg || '目前離線，錄音儲存在本機瀏覽器';
    }
  }

  function init() {
    updateBrandStats();
    ns.VFX.init('vfx-canvas');
    ns.Audio.onVoicesReady(populateVoices);
    buildDeckBar();
    bindGlobalEvents();
    selectDeck('full');

    if (ns.CardManager) {
      ns.CardManager.onChange(() => {
        refreshAllDecksPreserveCurrent();
        if (el.pickerModal.classList.contains('open')) {
          syncPickerToolbar();
          renderPickerContents();
        }
      });
    }

    if (ns.Recorder) {
      ns.Recorder.onChange(() => {
        updateVoicePackCountUI();
        if (ns.FirebaseSync) updateCloudPillUI(ns.FirebaseSync.getStatus(), ns.FirebaseSync.getLastError());
        renderAll();
      });
      ns.Recorder.initStore().then(() => {
        updateVoicePackCountUI();
        renderAll();
        if (ns.FirebaseSync) {
          ns.FirebaseSync.onStatusChange(updateCloudPillUI);
          ns.FirebaseSync.init();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.ArcanePhonics);
