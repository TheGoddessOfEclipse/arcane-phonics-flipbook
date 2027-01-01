/**
 * Arcane Phonics Grimoire - Exhaustive Master Grapheme Inventory (310+ Graphemes)
 * Covers EVERY English phonics position exhaustively:
 *  - Slot 1: Beginning / Onset (Single consonants, qu, digraphs, 2-letter blends, 3-letter & digraph blends, silent initials)
 *  - Slot 2: Middle / Vowel Nucleus (Short/open vowels, all A/E/I/O/U/Y vowel teams, diphthongs, L-controlled, full Bossy R)
 *  - Slot 3: Ending / Coda (Single consonants, FLOSS & all doubled consonants, digraphs/trigraphs, silent codas,
 *            N/L/S/M/P/K/F/T/R blends, 3-4 letter blends, and all silent-e / -gue / -que codas)
 *  - Slot 4: Magic E, Inflectional & Derivational Suffixes, and all Consonant-le endings
 */
window.ArcanePhonics = window.ArcanePhonics || {};

(function (ns) {
  const CATEGORY_META = {
    blank:        { label: '空白卡',           en: 'Blank',            color: '#7a746b', bg: 'rgba(122,116,107,0.12)', border: 'rgba(122,116,107,0.34)' },
    consonant:    { label: '單一子音',         en: 'Consonant',        color: '#3f4b56', bg: 'rgba(63,75,86,0.12)',    border: 'rgba(63,75,86,0.42)' },
    digraph:      { label: '二合/三合子音',     en: 'Digraph/Trigraph', color: '#2b5448', bg: 'rgba(43,84,72,0.14)',    border: 'rgba(43,84,72,0.45)' },
    blend:        { label: '雙子音叢集',       en: '2-Letter Blend',   color: '#385263', bg: 'rgba(56,82,99,0.14)',    border: 'rgba(56,82,99,0.44)' },
    r_blend:      { label: 'R-結尾叢集',       en: 'R-Blend Coda',     color: '#5a4636', bg: 'rgba(90,70,54,0.14)',    border: 'rgba(90,70,54,0.46)' },
    blend3:       { label: '三子音/進階叢集',   en: '3+ Letter Blend',  color: '#2e4e57', bg: 'rgba(46,78,87,0.14)',    border: 'rgba(46,78,87,0.44)' },
    silent:       { label: '無聲字母組合',     en: 'Silent Letters',   color: '#5d4452', bg: 'rgba(93,68,82,0.14)',    border: 'rgba(93,68,82,0.46)' },
    floss:        { label: '雙寫子音 (FLOSS+)', en: 'Doubled Coda',     color: '#345a52', bg: 'rgba(52,90,82,0.14)',    border: 'rgba(52,90,82,0.46)' },
    silent_e_end: { label: '自帶無聲 e 韻尾',   en: 'Silent-e Coda',    color: '#7a3338', bg: 'rgba(122,51,56,0.14)',   border: 'rgba(122,51,56,0.45)' },
    short_vowel:  { label: '單一母音',         en: 'Single Vowel',     color: '#8f1d1d', bg: 'rgba(143,29,29,0.14)',   border: 'rgba(143,29,29,0.48)' },
    vowel_team:   { label: '母音組合',         en: 'Vowel Team',       color: '#8a631f', bg: 'rgba(138,99,31,0.15)',   border: 'rgba(138,99,31,0.52)' },
    diphthong:    { label: '雙母音滑音',       en: 'Diphthong',        color: '#8c4b23', bg: 'rgba(140,75,35,0.14)',   border: 'rgba(140,75,35,0.48)' },
    l_vowel:      { label: 'L 控制母音',       en: 'L-Controlled',     color: '#7d6124', bg: 'rgba(125,97,36,0.14)',   border: 'rgba(125,97,36,0.46)' },
    bossy_r:      { label: 'Bossy R 母音',     en: 'R-Controlled',     color: '#6e3b2e', bg: 'rgba(110,59,46,0.15)',   border: 'rgba(110,59,46,0.5)' },
    magic_e:      { label: '魔法 E',           en: 'Magic E',          color: '#9c7428', bg: 'rgba(156,116,40,0.18)',  border: 'rgba(156,116,40,0.62)' },
    suffix:       { label: '屈折與衍生字尾',   en: 'Suffix',           color: '#68454d', bg: 'rgba(104,69,77,0.14)',   border: 'rgba(104,69,77,0.48)' },
    cle:          { label: 'C-le 穩定音節',    en: 'Consonant-le',     color: '#4e5263', bg: 'rgba(78,82,99,0.14)',    border: 'rgba(78,82,99,0.46)' }
  };

  function g(text, cat, ipa, tts, example, tier, extra) {
    return Object.assign({ text, cat, ipa, tts, example, tier }, extra || {});
  }

  // ==================== SLOT 1: BEGINNING / ONSET (82 items) ====================
  const BEGINNING = [
    g('', 'blank', '∅', '', 'at / in / out', 1),

    // All Single Consonants + qu (22)
    g('b', 'consonant', '/b/', 'buh', 'bat', 1),
    g('c', 'consonant', '/k/ /s/', 'kuh', 'cat / cent', 1),
    g('d', 'consonant', '/d/', 'duh', 'dog', 1),
    g('f', 'consonant', '/f/', 'fff', 'fan', 1),
    g('g', 'consonant', '/g/ /dʒ/', 'guh', 'goat / gem', 1),
    g('h', 'consonant', '/h/', 'huh', 'hat', 1),
    g('j', 'consonant', '/dʒ/', 'juh', 'jam', 1),
    g('k', 'consonant', '/k/', 'kuh', 'kite', 1),
    g('l', 'consonant', '/l/', 'lll', 'lip', 1),
    g('m', 'consonant', '/m/', 'mmm', 'map', 1),
    g('n', 'consonant', '/n/', 'nnn', 'net', 1),
    g('p', 'consonant', '/p/', 'puh', 'pig', 1),
    g('qu', 'consonant', '/kw/', 'kwuh', 'queen', 2),
    g('q', 'consonant', '/k/', 'kuh', 'qatar', 7),
    g('r', 'consonant', '/r/', 'rrr', 'rat', 1),
    g('s', 'consonant', '/s/', 'sss', 'sun', 1),
    g('t', 'consonant', '/t/', 'tuh', 'top', 1),
    g('v', 'consonant', '/v/', 'vvv', 'van', 1),
    g('w', 'consonant', '/w/', 'wuh', 'web', 1),
    g('x', 'consonant', '/z/', 'zzz', 'xylophone', 7),
    g('y', 'consonant', '/j/', 'yuh', 'yes', 1),
    g('z', 'consonant', '/z/', 'zzz', 'zip', 1),

    // Initial Digraphs & Special Pairs (10)
    g('sh', 'digraph', '/ʃ/', 'shhh', 'ship', 2),
    g('ch', 'digraph', '/tʃ/ /k/ /ʃ/', 'chuh', 'chip / chef', 2),
    g('th', 'digraph', '/θ/ /ð/', 'thhh', 'thin / this', 2),
    g('wh', 'digraph', '/w/ /h/', 'wuh', 'whale / who', 2),
    g('ph', 'digraph', '/f/', 'fff', 'phone', 2),
    g('gh', 'digraph', '/g/', 'guh', 'ghost', 7),
    g('gu', 'digraph', '/g/', 'guh', 'guess / guard', 7),
    g('ts', 'digraph', '/ts/', 'tsuh', 'tsunami', 7),
    g('kh', 'digraph', '/k/', 'kuh', 'khaki', 7),
    g('cz', 'digraph', '/z/', 'zzz', 'czar', 7),

    // 2-Letter L-Blends (7)
    g('bl', 'blend', '/bl/', 'bluh', 'black', 3),
    g('cl', 'blend', '/kl/', 'kluh', 'clap', 3),
    g('fl', 'blend', '/fl/', 'fluh', 'flag', 3),
    g('gl', 'blend', '/gl/', 'gluh', 'glad', 3),
    g('pl', 'blend', '/pl/', 'pluh', 'plan', 3),
    g('sl', 'blend', '/sl/', 'sluh', 'slip', 3),
    g('kl', 'blend', '/kl/', 'kluh', 'klutz', 7),

    // 2-Letter R-Blends (9)
    g('br', 'blend', '/br/', 'bruh', 'bring', 3),
    g('cr', 'blend', '/kr/', 'kruh', 'crab', 3),
    g('dr', 'blend', '/dr/', 'druh', 'drop', 3),
    g('fr', 'blend', '/fr/', 'fruh', 'frog', 3),
    g('gr', 'blend', '/gr/', 'gruh', 'grin', 3),
    g('pr', 'blend', '/pr/', 'pruh', 'press', 3),
    g('tr', 'blend', '/tr/', 'truh', 'trip', 3),
    g('kr', 'blend', '/kr/', 'kruh', 'krill', 7),
    g('vr', 'blend', '/vr/', 'vruh', 'vroom', 7),

    // 2-Letter S-Blends (8)
    g('sc', 'blend', '/sk/ /s/', 'skuh', 'scar / scene', 3),
    g('sk', 'blend', '/sk/', 'skuh', 'skip', 3),
    g('sm', 'blend', '/sm/', 'smuh', 'smell', 3),
    g('sn', 'blend', '/sn/', 'snuh', 'snap', 3),
    g('sp', 'blend', '/sp/', 'spuh', 'spin', 3),
    g('st', 'blend', '/st/', 'stuh', 'stop', 3),
    g('sw', 'blend', '/sw/', 'swuh', 'swim', 3),
    g('sv', 'blend', '/sv/', 'svuh', 'svelte', 7),

    // 2-Letter W-Blends (2)
    g('tw', 'blend', '/tw/', 'twuh', 'twin', 3),
    g('dw', 'blend', '/dw/', 'dwuh', 'dwell', 7),

    // 3-Letter & Digraph Blends (16)
    g('scr', 'blend3', '/skr/', 'skruh', 'scrap', 3),
    g('spl', 'blend3', '/spl/', 'spluh', 'splash', 3),
    g('spr', 'blend3', '/spr/', 'spruh', 'spring', 3),
    g('str', 'blend3', '/str/', 'struh', 'street', 3),
    g('squ', 'blend3', '/skw/', 'skwuh', 'squid', 3),
    g('shr', 'blend3', '/ʃr/', 'shruh', 'shrimp', 3),
    g('thr', 'blend3', '/θr/', 'thruh', 'three', 3),
    g('sch', 'blend3', '/sk/ /ʃ/', 'skuh', 'school', 7),
    g('sph', 'blend3', '/sf/', 'sfuh', 'sphere', 7),
    g('chr', 'blend3', '/kr/', 'kruh', 'chrome', 7),
    g('chl', 'blend3', '/kl/', 'kluh', 'chlorine', 7),
    g('phr', 'blend3', '/fr/', 'fruh', 'phrase', 7),
    g('phl', 'blend3', '/fl/', 'fluh', 'phlegm', 7),
    g('thw', 'blend3', '/θw/', 'thwuh', 'thwart', 7),
    g('scl', 'blend3', '/skl/', 'skluh', 'sclerosis', 7),
    g('shl', 'blend3', '/ʃl/', 'shluh', 'shlep', 7),
    g('shm', 'blend3', '/ʃm/', 'shmuh', 'shmooze', 7),
    g('schw', 'blend3', '/ʃw/', 'shwuh', 'schwa', 7),

    // Silent Letter Initials (8)
    g('kn', 'silent', '/n/', 'nnn', 'knit / knight', 7),
    g('wr', 'silent', '/r/', 'rrr', 'wrap / write', 7),
    g('gn', 'silent', '/n/', 'nnn', 'gnat / gnome', 7),
    g('rh', 'silent', '/r/', 'rrr', 'rhyme / rhino', 7),
    g('pn', 'silent', '/n/', 'nnn', 'pneumonia', 7),
    g('ps', 'silent', '/s/', 'sss', 'psalm', 7),
    g('pt', 'silent', '/t/', 'tuh', 'pterodactyl', 7),
    g('mn', 'silent', '/n/', 'nnn', 'mnemonic', 7)
  ];

  // ==================== SLOT 2: MIDDLE / VOWEL NUCLEUS (65 items) ====================
  const MIDDLE = [
    g('', 'blank', '∅', '', '無（停用此疊）', 7),
    // Single Short / Open Vowels (6)
    g('a', 'short_vowel', '/æ/', 'ah', 'cat', 1, { longIpa: '/eɪ/', longTts: 'ay', longExample: 'cake' }),
    g('e', 'short_vowel', '/ɛ/', 'eh', 'bed', 1, { longIpa: '/iː/', longTts: 'ee', longExample: 'theme' }),
    g('i', 'short_vowel', '/ɪ/', 'ih', 'pig', 1, { longIpa: '/aɪ/', longTts: 'eye', longExample: 'kite' }),
    g('o', 'short_vowel', '/ɑː/', 'aw', 'hot', 1, { longIpa: '/oʊ/', longTts: 'oh', longExample: 'hope' }),
    g('u', 'short_vowel', '/ʌ/', 'uh', 'cup', 1, { longIpa: '/juː/', longTts: 'you', longExample: 'cube' }),
    g('y', 'short_vowel', '/ɪ/ /aɪ/', 'ih', 'gym / cry', 7, { longIpa: '/aɪ/', longTts: 'eye', longExample: 'type / cry' }),

    // A Vowel Teams & Broad A (7)
    g('ai', 'vowel_team', '/eɪ/', 'ay', 'rain', 5),
    g('ay', 'vowel_team', '/eɪ/', 'ay', 'play', 5),
    g('au', 'diphthong', '/ɔː/', 'aww', 'haul', 5),
    g('aw', 'diphthong', '/ɔː/', 'aww', 'saw', 5),
    g('augh', 'vowel_team', '/ɔː/ /æf/', 'aww', 'caught / laugh', 7),
    g('aigh', 'vowel_team', '/eɪ/', 'ay', 'straight', 7),
    g('ae', 'vowel_team', '/iː/ /ɛ/', 'eee', 'algae / aegis', 7),

    // E Vowel Teams (9)
    g('ee', 'vowel_team', '/iː/', 'eee', 'tree', 5),
    g('ea', 'vowel_team', '/iː/ /ɛ/ /eɪ/', 'eee', 'leaf / bread / steak', 5),
    g('ei', 'vowel_team', '/eɪ/ /iː/', 'ay', 'vein / ceiling', 7),
    g('ey', 'vowel_team', '/iː/ /eɪ/', 'eee', 'key / they', 5),
    g('ew', 'vowel_team', '/uː/ /juː/', 'ooo', 'chew / few', 5),
    g('eu', 'vowel_team', '/juː/ /uː/', 'you', 'feud / neutral', 7),
    g('eigh', 'vowel_team', '/eɪ/ /aɪ/', 'ay', 'eight / height', 7),
    g('eau', 'vowel_team', '/oʊ/ /juː/', 'oh', 'beau / beauty', 7),
    g('eo', 'vowel_team', '/iː/ /ɛ/', 'eee', 'people / leopard', 7),

    // I Vowel Teams (5)
    g('ie', 'vowel_team', '/aɪ/ /iː/', 'eye', 'pie / field', 5),
    g('igh', 'vowel_team', '/aɪ/', 'eye', 'night / light', 5),
    g('ia', 'vowel_team', '/aɪə/', 'eye-uh', 'dial / giant', 7),
    g('io', 'vowel_team', '/aɪə/', 'eye-uh', 'lion / riot', 7),
    g('iou', 'vowel_team', '/ə/', 'uh', 'delicious / precious', 7),

    // O Vowel Teams & Diphthongs (9)
    g('oa', 'vowel_team', '/oʊ/', 'oh', 'boat', 5),
    g('oe', 'vowel_team', '/oʊ/ /uː/', 'oh', 'toe / shoe', 5),
    g('oi', 'diphthong', '/ɔɪ/', 'oy', 'coin', 5),
    g('oy', 'diphthong', '/ɔɪ/', 'oy', 'boy', 5),
    g('oo', 'vowel_team', '/uː/ /ʊ/', 'ooo', 'moon / book', 5),
    g('ou', 'diphthong', '/aʊ/ /uː/ /ʌ/', 'ow', 'cloud / soup / touch', 5),
    g('ow', 'diphthong', '/aʊ/ /oʊ/', 'ow', 'cow / snow', 5),
    g('ough', 'vowel_team', '/oʊ/ /uː/ /ɔː/', 'oh', 'though / thought / tough', 7),
    g('oigh', 'vowel_team', '/ɔɪ/', 'oy', 'rare', 7),

    // U & Y Vowel Teams (6)
    g('ue', 'vowel_team', '/uː/ /juː/', 'ooo', 'blue / cue', 5),
    g('ui', 'vowel_team', '/uː/ /ɪ/', 'ooo', 'fruit / build', 5),
    g('uy', 'vowel_team', '/aɪ/', 'eye', 'buy / guy', 7),
    g('ua', 'vowel_team', '/uːə/', 'oo-uh', 'dual / truant', 7),
    g('uoy', 'diphthong', '/ɔɪ/', 'oy', 'buoy', 7),
    g('ye', 'vowel_team', '/aɪ/', 'eye', 'bye / dye / rye', 7),

    // L-Controlled Vowels (3)
    g('al', 'l_vowel', '/ɔːl/ /ɔː/', 'all', 'walk / ball / calm', 6),
    g('ol', 'l_vowel', '/oʊl/ /oʊ/', 'ohl', 'folk / yolk / bold', 7),
    g('ul', 'l_vowel', '/ʊl/', 'ull', 'full / pull / bull', 7),

    // Basic Bossy R (6)
    g('ar', 'bossy_r', '/ɑːr/', 'are', 'car / star', 6),
    g('er', 'bossy_r', '/ɜːr/', 'err', 'her / fern', 6),
    g('ir', 'bossy_r', '/ɜːr/', 'err', 'bird / girl', 6),
    g('or', 'bossy_r', '/ɔːr/', 'or', 'fork / storm', 6),
    g('ur', 'bossy_r', '/ɜːr/', 'err', 'fur / burn', 6),
    g('yr', 'bossy_r', '/ɜːr/', 'err', 'myrrh / syrup', 7),

    // Advanced 3-4 Letter Bossy R (14)
    g('air', 'bossy_r', '/ɛər/', 'air', 'hair / chair', 6),
    g('are', 'bossy_r', '/ɛər/', 'air', 'care / share', 6),
    g('ear', 'bossy_r', '/ɪər/ /ɛər/ /ɜːr/', 'ear', 'hear / bear / learn', 6),
    g('eer', 'bossy_r', '/ɪər/', 'ear', 'deer / cheer', 6),
    g('ere', 'bossy_r', '/ɪər/ /ɛər/', 'ear', 'here / there', 7),
    g('ier', 'bossy_r', '/ɪər/', 'ear', 'pier / fierce', 6),
    g('ire', 'bossy_r', '/aɪər/', 'ire', 'fire / spire', 6),
    g('oar', 'bossy_r', '/ɔːr/', 'or', 'boar / board', 6),
    g('oor', 'bossy_r', '/ɔːr/', 'or', 'door / floor', 6),
    g('ore', 'bossy_r', '/ɔːr/', 'or', 'more / store', 6),
    g('our', 'bossy_r', '/ɔːr/ /aʊər/', 'our', 'four / sour / tour', 7),
    g('ure', 'bossy_r', '/jʊər/', 'your', 'pure / cure', 7),
    g('yre', 'bossy_r', '/aɪər/', 'ire', 'lyre / pyre', 7),
    g('uar', 'bossy_r', '/wɔːr/ /ɑːr/', 'war', 'quart / guard', 7)
  ];

  // ==================== SLOT 3: ENDING / CODA (131 items) ====================
  const ENDING = [
    g('', 'blank', '∅', '', 'go / play / car', 1),

    // All Single Consonants (18)
    g('b', 'consonant', '/b/', 'buh', 'cab', 1),
    g('c', 'consonant', '/k/', 'kuh', 'arc / doc', 7),
    g('d', 'consonant', '/d/', 'duh', 'bed', 1),
    g('f', 'consonant', '/f/', 'fff', 'if / chef', 1),
    g('g', 'consonant', '/g/', 'guh', 'pig', 1),
    g('h', 'consonant', '∅', '', 'oh / ah / uh', 7),
    g('k', 'consonant', '/k/', 'kuh', 'book / fork', 1),
    g('l', 'consonant', '/l/', 'lll', 'pal / owl', 1),
    g('m', 'consonant', '/m/', 'mmm', 'jam', 1),
    g('n', 'consonant', '/n/', 'nnn', 'sun', 1),
    g('p', 'consonant', '/p/', 'puh', 'cup', 1),
    g('r', 'consonant', '/r/', 'rrr', 'car / far', 1),
    g('s', 'consonant', '/s/ /z/', 'sss', 'bus / yes', 1),
    g('t', 'consonant', '/t/', 'tuh', 'cat', 1),
    g('v', 'consonant', '/v/', 'vvv', 'rev', 7),
    g('w', 'consonant', '∅', '', 'bow / snow', 7),
    g('x', 'consonant', '/ks/', 'ks', 'box / fox', 1),
    g('z', 'consonant', '/z/', 'zzz', 'quiz / whiz', 1),

    // FLOSS & ALL Doubled Consonants (12)
    g('ff', 'floss', '/f/', 'fff', 'puff / cliff', 2),
    g('ll', 'floss', '/l/', 'lll', 'bell / hill', 2),
    g('ss', 'floss', '/s/', 'sss', 'miss / glass', 2),
    g('zz', 'floss', '/z/', 'zzz', 'buzz / jazz', 2),
    g('bb', 'floss', '/b/', 'buh', 'ebb', 7),
    g('dd', 'floss', '/d/', 'duh', 'add / odd', 7),
    g('gg', 'floss', '/g/', 'guh', 'egg', 7),
    g('mm', 'floss', '/m/', 'mmm', 'hmm / umm', 7),
    g('nn', 'floss', '/n/', 'nnn', 'inn', 7),
    g('pp', 'floss', '/p/', 'puh', 'app', 7),
    g('rr', 'floss', '/r/', 'rrr', 'purr / err', 7),
    g('tt', 'floss', '/t/', 'tuh', 'mitt / mutt', 7),

    // Final Digraphs & Trigraphs (11)
    g('ck', 'digraph', '/k/', 'kuh', 'duck / back', 2),
    g('sh', 'digraph', '/ʃ/', 'shhh', 'fish / wish', 2),
    g('ch', 'digraph', '/tʃ/ /k/', 'chuh', 'rich / tech', 2),
    g('th', 'digraph', '/θ/ /ð/', 'thhh', 'bath / with', 2),
    g('ng', 'digraph', '/ŋ/', 'ng', 'ring / king', 2),
    g('ph', 'digraph', '/f/', 'fff', 'graph', 2),
    g('tch', 'digraph', '/tʃ/', 'chuh', 'catch / witch', 2),
    g('dge', 'digraph', '/dʒ/', 'juh', 'badge / bridge', 2, { hasSilentE: true }),
    g('gue', 'digraph', '/g/', 'guh', 'league / rogue', 7, { hasSilentE: true }),
    g('que', 'digraph', '/k/', 'kuh', 'plaque / clique', 7, { hasSilentE: true }),
    g('tz', 'digraph', '/ts/', 'ts', 'blitz / ritz', 7),

    // Final Silent Letters (8)
    g('mb', 'silent', '/m/', 'mmm', 'lamb / climb', 7),
    g('mn', 'silent', '/m/', 'mmm', 'hymn / autumn', 7),
    g('gn', 'silent', '/n/', 'nnn', 'sign / reign', 7),
    g('gh', 'silent', '/f/ or ∅', 'fff', 'laugh / high', 7),
    g('ght', 'silent', '/t/', 'tuh', 'night / caught', 7),
    g('bt', 'silent', '/t/', 'tuh', 'debt / doubt', 7),
    g('gm', 'silent', '/m/', 'mmm', 'phlegm', 7),
    g('ln', 'silent', '/l/', 'lll', 'kiln', 7),

    // N-Blends (6)
    g('nd', 'blend', '/nd/', 'nd', 'hand / sand', 3),
    g('nt', 'blend', '/nt/', 'nt', 'tent / mint', 3),
    g('nk', 'blend', '/ŋk/', 'nk', 'pink / bank', 3),
    g('nc', 'blend', '/ŋk/', 'nk', 'zinc', 7),
    g('ns', 'blend', '/nz/', 'nz', 'lens', 7),
    g('nch', 'blend', '/ntʃ/', 'nch', 'lunch / bench', 3),

    // L-Blends (9)
    g('lb', 'blend', '/lb/', 'lb', 'bulb', 3),
    g('ld', 'blend', '/ld/', 'ld', 'cold / gold', 3),
    g('lf', 'blend', '/lf/ /f/', 'lf', 'elf / half', 3),
    g('lk', 'blend', '/lk/ /k/', 'lk', 'milk / walk', 3),
    g('lm', 'blend', '/lm/ /m/', 'lm', 'film / calm', 3),
    g('lp', 'blend', '/lp/', 'lp', 'help / gulp', 3),
    g('lt', 'blend', '/lt/', 'lt', 'belt / salt', 3),
    g('lch', 'blend', '/ltʃ/', 'lch', 'mulch / belch', 7),
    g('lst', 'blend', '/lst/', 'lst', 'whilst', 7),

    // S-Blends (4)
    g('sk', 'blend', '/sk/', 'sk', 'desk / mask', 3),
    g('sp', 'blend', '/sp/', 'sp', 'wasp / gasp', 3),
    g('st', 'blend', '/st/', 'st', 'fast / cast', 3),
    g('sc', 'blend', '/sk/', 'sk', 'disc', 7),

    // M / P / K / F / T Blends (8)
    g('mp', 'blend', '/mp/', 'mp', 'lamp / jump', 3),
    g('mph', 'blend', '/mf/', 'mf', 'nymph / triumph', 7),
    g('mt', 'blend', '/mt/', 'mt', 'dreamt', 7),
    g('ct', 'blend', '/kt/', 'kt', 'fact / pact', 3),
    g('ft', 'blend', '/ft/', 'ft', 'gift / craft', 3),
    g('pt', 'blend', '/pt/', 'pt', 'kept / crypt', 3),
    g('ps', 'blend', '/ps/', 'ps', 'biceps / hops', 7),
    g('ts', 'blend', '/ts/', 'ts', 'its / cats', 3),
    g('xt', 'blend', '/kst/', 'kst', 'next / text', 3),

    // R-Blends in Ending (19) — Works seamlessly with Vowel Teams (heart, learn, pearl, board, court, world)!
    g('rb', 'r_blend', '/rb/', 'rb', 'curb / verb', 6),
    g('rd', 'r_blend', '/rd/', 'rd', 'board / bird / card', 6),
    g('rf', 'r_blend', '/rf/', 'rf', 'scarf / surf', 6),
    g('rg', 'r_blend', '/rg/', 'rg', 'berg', 7),
    g('rk', 'r_blend', '/rk/', 'rk', 'spark / fork', 6),
    g('rl', 'r_blend', '/rl/', 'rl', 'pearl / swirl', 6),
    g('rm', 'r_blend', '/rm/', 'rm', 'charm / storm', 6),
    g('rn', 'r_blend', '/rn/', 'rn', 'learn / mourn / horn', 6),
    g('rp', 'r_blend', '/rp/', 'rp', 'sharp / harp', 6),
    g('rt', 'r_blend', '/rt/', 'rt', 'heart / court / start', 6),
    g('rch', 'r_blend', '/rtʃ/', 'rch', 'search / march / torch', 6),
    g('rsh', 'r_blend', '/rʃ/', 'rsh', 'marsh / harsh', 6),
    g('rst', 'r_blend', '/rst/', 'rst', 'first / burst', 6),
    g('rth', 'r_blend', '/rθ/', 'rth', 'earth / fourth / north', 6),
    g('rld', 'r_blend', '/rld/', 'rld', 'world', 7),
    g('rmth', 'r_blend', '/rmθ/', 'rmth', 'warmth', 7),
    g('rnt', 'r_blend', '/rnt/', 'rnt', 'learnt / burnt', 7),
    g('rpt', 'r_blend', '/rpt/', 'rpt', 'excerpt', 7),
    g('rtz', 'r_blend', '/rts/', 'rts', 'quartz', 7),

    // 3-4 Letter Final Blends (14)
    g('lth', 'blend3', '/lθ/', 'lth', 'wealth / health', 7),
    g('nth', 'blend3', '/nθ/', 'nth', 'tenth / month', 7),
    g('fth', 'blend3', '/fθ/', 'fth', 'fifth', 7),
    g('dth', 'blend3', '/dθ/', 'dth', 'width', 7),
    g('pth', 'blend3', '/pθ/', 'pth', 'depth', 7),
    g('xth', 'blend3', '/ksθ/', 'ksth', 'sixth', 7),
    g('lfth', 'blend3', '/lfθ/', 'lfth', 'twelfth', 7),
    g('ngth', 'blend3', '/ŋθ/', 'ngth', 'length / strength', 7),
    g('mpt', 'blend3', '/mpt/', 'mpt', 'tempt / prompt', 7),
    g('nct', 'blend3', '/ŋkt/', 'nkt', 'instinct', 7),
    g('lpt', 'blend3', '/lpt/', 'lpt', 'sculpt', 7),
    g('ltz', 'blend3', '/lts/', 'lts', 'waltz', 7),
    g('nks', 'blend3', '/ŋks/', 'nks', 'thanks / sphinx', 7),
    g('nst', 'blend3', '/nst/', 'nst', 'against', 7),

    // All Silent-E Built-In Codas (22)
    g('le', 'silent_e_end', '/əl/', 'ul', 'table / candle / turtle', 4, { hasSilentE: true }),
    g('ce', 'silent_e_end', '/s/', 'sss', 'mice / space', 4, { hasSilentE: true }),
    g('ge', 'silent_e_end', '/dʒ/', 'juh', 'cage / mage', 4, { hasSilentE: true }),
    g('se', 'silent_e_end', '/s/ /z/', 'sss', 'house / rose', 4, { hasSilentE: true }),
    g('ve', 'silent_e_end', '/v/', 'vvv', 'have / give', 4, { hasSilentE: true }),
    g('ze', 'silent_e_end', '/z/', 'zzz', 'breeze / freeze', 4, { hasSilentE: true }),
    g('the', 'silent_e_end', '/ð/', 'thh', 'breathe / soothe', 7, { hasSilentE: true }),
    g('che', 'silent_e_end', '/k/ /ʃ/', 'kuh', 'ache / niche', 7, { hasSilentE: true }),
    g('nce', 'silent_e_end', '/ns/', 'ns', 'dance / prince', 7, { hasSilentE: true }),
    g('nge', 'silent_e_end', '/ndʒ/', 'nj', 'hinge / strange', 7, { hasSilentE: true }),
    g('lge', 'silent_e_end', '/ldʒ/', 'lj', 'bulge', 7, { hasSilentE: true }),
    g('lve', 'silent_e_end', '/lv/', 'lv', 'solve / twelve', 7, { hasSilentE: true }),
    g('lse', 'silent_e_end', '/ls/', 'ls', 'pulse / false', 7, { hasSilentE: true }),
    g('nse', 'silent_e_end', '/ns/', 'ns', 'rinse / sense', 7, { hasSilentE: true }),
    g('nze', 'silent_e_end', '/nz/', 'nz', 'bronze', 7, { hasSilentE: true }),
    g('pse', 'silent_e_end', '/ps/', 'ps', 'lapse / glimpse', 7, { hasSilentE: true }),
    g('ste', 'silent_e_end', '/st/', 'st', 'paste / taste', 7, { hasSilentE: true }),
    g('rce', 'silent_e_end', '/rs/', 'rs', 'force / fierce', 7, { hasSilentE: true }),
    g('rge', 'silent_e_end', '/rdʒ/', 'rj', 'large / charge', 7, { hasSilentE: true }),
    g('rse', 'silent_e_end', '/rs/', 'rs', 'horse / course', 7, { hasSilentE: true }),
    g('rve', 'silent_e_end', '/rv/', 'rv', 'serve / curve', 7, { hasSilentE: true }),
    g('tte', 'silent_e_end', '/t/', 'tuh', 'matte / gazette', 7, { hasSilentE: true }),
    // Compound/Suffixed Magic-E Codas (homework, notebook, sidewalk, likely, nineteen, safety, airlines, besides)
    g('be', 'silent_e_end', '/b/', 'buh', 'robe / globe', 7, { hasSilentE: true, magicECoda: true }),
    g('de', 'silent_e_end', '/d/', 'duh', 'sidewalk / besides', 7, { hasSilentE: true, magicECoda: true }),
    g('fe', 'silent_e_end', '/f/', 'fff', 'safety / life', 7, { hasSilentE: true, magicECoda: true }),
    g('ke', 'silent_e_end', '/k/', 'kuh', 'likely / cake', 7, { hasSilentE: true, magicECoda: true }),
    g('me', 'silent_e_end', '/m/', 'mmm', 'homework / sometimes', 7, { hasSilentE: true, magicECoda: true }),
    g('ne', 'silent_e_end', '/n/', 'nnn', 'lonely / airlines', 7, { hasSilentE: true, magicECoda: true }),
    g('pe', 'silent_e_end', '/p/', 'puh', 'shape / grape', 7, { hasSilentE: true, magicECoda: true }),
    g('te', 'silent_e_end', '/t/', 'tuh', 'notebook / ninety', 7, { hasSilentE: true, magicECoda: true })
  ];

  // ==================== SLOT 4: MAGIC E & SUFFIXES (38 items) ====================
  const SUFFIX = [
    g('', 'blank', '∅', '', '關閉魔法尾音', 1),
    g('e', 'magic_e', 'Silent E', '', 'cap → cape', 4),

    // Inflectional Suffixes (6)
    g('s', 'suffix', '/s/ /z/', 's', 'cats / stars', 4),
    g('es', 'suffix', '/ɪz/', 'ez', 'boxes / wishes', 7),
    g('ed', 'suffix', '/d/ /t/ /ɪd/', 'ed', 'jumped / played', 7),
    g('ing', 'suffix', '/ɪŋ/', 'ing', 'singing / casting', 7),
    g('er', 'suffix', '/ər/', 'er', 'faster / teacher', 7),
    g('est', 'suffix', '/ɪst/', 'est', 'fastest / brightest', 7),

    // Derivational Suffixes (20)
    g('y', 'suffix', '/i/', 'ee', 'windy / rainy', 7),
    g('ly', 'suffix', '/li/', 'lee', 'gladly / softly', 7),
    g('ful', 'suffix', '/fʊl/', 'full', 'helpful / joyful', 7),
    g('less', 'suffix', '/ləs/', 'less', 'helpless / fearless', 7),
    g('ness', 'suffix', '/nəs/', 'ness', 'darkness / kindness', 7),
    g('ment', 'suffix', '/mənt/', 'ment', 'enchantment', 7),
    g('ish', 'suffix', '/ɪʃ/', 'ish', 'childish / reddish', 7),
    g('able', 'suffix', '/əbəl/', 'uh-bul', 'readable', 7),
    g('ible', 'suffix', '/ɪbəl/', 'ih-bul', 'visible', 7),
    g('al', 'suffix', '/əl/', 'ul', 'magical', 7),
    g('ic', 'suffix', '/ɪk/', 'ik', 'magic / heroic', 7),
    g('ive', 'suffix', '/ɪv/', 'iv', 'active / festive', 7),
    g('ous', 'suffix', '/əs/', 'us', 'joyous / wondrous', 7),
    g('tion', 'suffix', '/ʃən/', 'shun', 'potion / action', 7),
    g('sion', 'suffix', '/ʒən/ /ʃən/', 'zhun', 'vision / mission', 7),
    g('ture', 'suffix', '/tʃər/', 'chur', 'creature / nature', 7),
    g('age', 'suffix', '/ɪdʒ/', 'ij', 'courage / voyage', 7),
    g('ward', 'suffix', '/wərd/', 'wurd', 'forward / skyward', 7),
    g('hood', 'suffix', '/hʊd/', 'hood', 'knighthood', 7),
    g('ship', 'suffix', '/ʃɪp/', 'ship', 'friendship', 7),

    // All Consonant-le Stable Endings (10)
    g('ble', 'cle', '/bəl/', 'bul', 'table / noble', 7),
    g('cle', 'cle', '/kəl/', 'kul', 'circle / oracle', 7),
    g('dle', 'cle', '/dəl/', 'dul', 'candle / riddle', 7),
    g('fle', 'cle', '/fəl/', 'ful', 'raffle / waffle', 7),
    g('gle', 'cle', '/gəl/', 'gul', 'eagle / giggle', 7),
    g('kle', 'cle', '/kəl/', 'kul', 'sparkle / twinkle', 7),
    g('ple', 'cle', '/pəl/', 'pul', 'apple / purple', 7),
    g('tle', 'cle', '/təl/', 'tul', 'turtle / bottle', 7),
    g('zle', 'cle', '/zəl/', 'zul', 'puzzle / dazzle', 7),
    g('stle', 'cle', '/səl/', 'sul', 'castle / whistle', 7)
  ];

  // ==================== PRESET DECKS (Full Grimoire First!) ====================
  const PRESET_DECKS = [
    {
      id: 'full',
      name: '完整大魔典',
      subtitle: '全 315+ 字素全部解鎖',
      icon: '📖',
      showSlot4: true,
      defaultWord: ['kn', 'igh', 't', ''],
      filter: {
        beginning: () => true,
        middle: item => item.cat !== 'blank',
        ending: () => true,
        suffix: () => true
      }
    },
    {
      id: 'cvc',
      name: 'Lv.1 基礎短母音',
      subtitle: 'CVC 入門咒語',
      icon: '🌱',
      showSlot4: false,
      defaultWord: ['c', 'a', 't', ''],
      filter: {
        beginning: item => item.tier <= 1,
        middle: item => item.tier <= 1 && item.text !== 'y',
        ending: item => item.tier <= 1,
        suffix: item => item.text === ''
      }
    },
    {
      id: 'digraphs',
      name: 'Lv.2 二合與雙寫',
      subtitle: 'Digraphs & FLOSS',
      icon: '🔮',
      showSlot4: false,
      defaultWord: ['sh', 'i', 'p', ''],
      filter: {
        beginning: item => item.tier <= 2,
        middle: item => item.tier <= 1 && item.text !== 'y',
        ending: item => item.tier <= 2,
        suffix: item => item.text === ''
      }
    },
    {
      id: 'blends',
      name: 'Lv.3 子音叢集',
      subtitle: 'Initial & Final Blends',
      icon: '⚡',
      showSlot4: false,
      defaultWord: ['fr', 'o', 'g', ''],
      filter: {
        beginning: item => item.tier <= 3,
        middle: item => item.tier <= 1 && item.text !== 'y',
        ending: item => item.tier <= 3,
        suffix: item => item.text === ''
      }
    },
    {
      id: 'magic_e',
      name: 'Lv.4 魔法 E',
      subtitle: 'Silent E 變身術',
      icon: '🪄',
      showSlot4: true,
      defaultWord: ['c', 'a', 'k', 'e'],
      filter: {
        beginning: item => item.tier <= 3,
        middle: item => item.tier <= 1 && item.text !== 'y',
        ending: item => item.tier <= 2 && !item.hasSilentE,
        suffix: item => item.text === '' || item.text === 'e'
      }
    },
    {
      id: 'vowel_teams',
      name: 'Lv.5 母音組合',
      subtitle: 'Vowel Teams & 雙母音',
      icon: '🌟',
      showSlot4: false,
      defaultWord: ['m', 'oo', 'n', ''],
      filter: {
        beginning: item => item.tier <= 3,
        middle: item => (item.cat === 'vowel_team' || item.cat === 'diphthong') && item.tier <= 5,
        ending: item => item.tier <= 3 || item.cat === 'r_blend',
        suffix: item => item.text === ''
      }
    },
    {
      id: 'bossy_r',
      name: 'Lv.6 Bossy R',
      subtitle: 'R 控制母音魔咒',
      icon: '🐉',
      showSlot4: false,
      defaultWord: ['st', 'ar', '', ''],
      filter: {
        beginning: item => item.tier <= 3,
        middle: item => (item.cat === 'bossy_r' && item.tier <= 6) || item.text === 'ea' || item.text === 'oa' || item.text === 'ou',
        ending: item => item.tier <= 3 || item.cat === 'r_blend',
        suffix: item => item.text === ''
      }
    }
  ];

  // ==================== COMPLETE ENGLISH IPA PHONEME DECK (48 Phonemes) ====================
  // Recording these 48 IPA cards automatically powers ALL 318 flipbook cards, blends, & contextual morphs!
  const IPA_GROUPS = [
    { id: 'all',          label: '全部 (48)' },
    { id: 'unvoiced',     label: '無聲子音 (9)' },
    { id: 'voiced',       label: '有聲子音 (15)' },
    { id: 'short_vowel',  label: '短母音／弱音 (7)' },
    { id: 'long_vowel',   label: '長母音／雙母音 (9)' },
    { id: 'r_vowel',      label: 'R 控制母音 (8)' }
  ];

  const IPA_DECK = [
    // --- Unvoiced Consonants (9) ---
    { id: 'p',  ipa: '/p/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 'p · pp',                       examples: 'pen, cup, apple',                  tip: '雙唇輕爆破吐氣，不震動聲帶' },
    { id: 't',  ipa: '/t/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 't · tt · ght · -ed(清)',       examples: 'top, night, cooked',               tip: '舌尖輕彈上齒齦送氣，不帶母音' },
    { id: 'k',  ipa: '/k/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 'k · c · ck · ch(希) · que',    examples: 'cat, school, matriarchal',         tip: '舌根輕頂軟顎爆破吐氣' },
    { id: 'f',  ipa: '/f/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 'f · ff · ph',                  examples: 'fan, cliff, phone',                tip: '上齒輕觸下唇吹氣' },
    { id: 'th', ipa: '/θ/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 'th(無聲)',                     examples: 'thin, bath, think',                tip: '舌尖輕夾上下齒間吹氣，不震動' },
    { id: 's',  ipa: '/s/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 's · ss · c(e/i/y) · ce · ps',  examples: 'sun, city, grass',                 tip: '細長嘶嘶氣音，不震動聲帶' },
    { id: 'sh', ipa: '/ʃ/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 'sh · ch(法) · c/t/s(ia/io)',   examples: 'ship, chef, station, special',     tip: '圓唇安靜噓聲，不震動聲帶' },
    { id: 'ch', ipa: '/tʃ/', group: 'unvoiced', groupLabel: '無聲子音', spellings: 'ch · tch · t(ure/u)',          examples: 'chip, watch, nature, actual',      tip: '短促清脆的 /t/+/ʃ/ 塞擦音' },
    { id: 'h',  ipa: '/h/',  group: 'unvoiced', groupLabel: '無聲子音', spellings: 'h',                            examples: 'hat, hero, home',                  tip: '輕柔呵氣聲，不震動聲帶' },

    // --- Voiced Consonants (15) ---
    { id: 'b',  ipa: '/b/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'b · bb',                         examples: 'bat, web, rabbit',                 tip: '雙唇輕震爆破，收尾乾淨短促' },
    { id: 'd',  ipa: '/d/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'd · dd · -ed(濁)',               examples: 'dog, red, played',                 tip: '舌尖輕彈震動，收尾短促不拖長' },
    { id: 'g',  ipa: '/ɡ/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'g · gg · gh · gu · gue',         examples: 'go, ghost, big',                   tip: '舌根輕震爆破，收尾乾淨' },
    { id: 'v',  ipa: '/v/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'v · ve',                         examples: 'van, love, five',                  tip: '上齒輕咬下唇並震動聲帶' },
    { id: 'dh', ipa: '/ð/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'th(有聲) · the',                 examples: 'this, mother, bathe',              tip: '舌尖輕夾齒間並震動聲帶' },
    { id: 'z',  ipa: '/z/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'z · zz · ze · -s(濁)',           examples: 'zip, buzz, dogs',                  tip: '蜜蜂嗡嗡震動摩擦音' },
    { id: 'zh', ipa: '/ʒ/',  group: 'voiced', groupLabel: '有聲子音', spellings: 's(u/ure/io)',                    examples: 'usual, measure, television',       tip: '/ʃ/ 加上聲帶震動（濁顎摩擦音）' },
    { id: 'j',  ipa: '/dʒ/', group: 'voiced', groupLabel: '有聲子音', spellings: 'j · dge · g(e/i/y) · d(u)',      examples: 'jam, magic, bridge, gradually',    tip: '/tʃ/ 加上聲帶震動，收尾乾淨' },
    { id: 'm',  ipa: '/m/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'm · mm · mb · mn',               examples: 'map, lamb, autumn',                tip: '閉唇鼻腔共鳴「嗯～」' },
    { id: 'n',  ipa: '/n/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'n · nn · kn · gn · pn',          examples: 'net, knight, gnome',               tip: '舌尖抵上齒齦鼻音' },
    { id: 'ng', ipa: '/ŋ/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'ng · n(k)',                      examples: 'ring, song, pink',                 tip: '舌根後鼻音，不帶 /g/ 爆破' },
    { id: 'l',  ipa: '/l/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'l · ll',                         examples: 'lip, bell, lamp',                  tip: '舌尖抵上齒齦兩側送出有聲氣流' },
    { id: 'r',  ipa: '/r/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'r · rr · wr · rh',               examples: 'red, write, rhythm',               tip: '微圓唇捲舌，舌尖不碰上顎' },
    { id: 'w',  ipa: '/w/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'w · wh',                         examples: 'wet, whale, wind',                 tip: '圓唇滑音，短促不拖長' },
    { id: 'y',  ipa: '/j/',  group: 'voiced', groupLabel: '有聲子音', spellings: 'y(開頭)',                        examples: 'yes, yellow, yard',                tip: '舌面抬高滑音 /j/' },

    // --- Short Vowels & Schwa (7) ---
    { id: 'a_short',  ipa: '/æ/',  group: 'short_vowel', groupLabel: '短母音',   spellings: 'a(短)',                        examples: 'cat, apple, map',                  tip: '嘴角向兩側張大「蝴蝶音」' },
    { id: 'e_short',  ipa: '/ɛ/',  group: 'short_vowel', groupLabel: '短母音',   spellings: 'e(短)',                        examples: 'bed, pen, red',                    tip: '自然微張短促的 /ɛ/' },
    { id: 'i_short',  ipa: '/ɪ/',  group: 'short_vowel', groupLabel: '短母音',   spellings: 'i(短) · y(字中)',              examples: 'sit, pig, gym',                    tip: '放鬆短促的 /ɪ/（非長音 /iː/）' },
    { id: 'o_short',  ipa: '/ɑː/', group: 'short_vowel', groupLabel: '短母音',   spellings: 'o(短)',                        examples: 'hot, box, fox',                    tip: '下巴放鬆張開低母音 /ɑ/' },
    { id: 'u_short',  ipa: '/ʌ/',  group: 'short_vowel', groupLabel: '短母音',   spellings: 'u(短)',                        examples: 'cup, sun, bus',                    tip: '嘴型放鬆短促的重讀「阿」' },
    { id: 'oo_short', ipa: '/ʊ/',  group: 'short_vowel', groupLabel: '短母音',   spellings: 'oo(短) · u(短)',               examples: 'book, foot, put',                  tip: '微圓唇放鬆短促 /ʊ/' },
    { id: 'schwa',    ipa: '/ə/',  group: 'short_vowel', groupLabel: '弱化母音', spellings: '非重音 a/e/i/o/u · ia/io',     examples: 'banana, signature, matriarchal',   tip: '極輕極放鬆的弱化「ㄜ」音，英文最常見！' },

    // --- Long Vowels & Diphthongs (9) ---
    { id: 'a_long',  ipa: '/eɪ/', group: 'long_vowel', groupLabel: '長母音', spellings: 'a_e · ai · ay · eigh · ei',      examples: 'cake, rain, play, eight',          tip: '從 /e/ 滑向 /ɪ/ 的長 A 音' },
    { id: 'e_long',  ipa: '/iː/', group: 'long_vowel', groupLabel: '長母音', spellings: 'e_e · ee · ea · -y(字尾)',       examples: 'tree, sea, happy',                 tip: '嘴角微微笑拉長的 /iː/' },
    { id: 'i_long',  ipa: '/aɪ/', group: 'long_vowel', groupLabel: '長母音', spellings: 'i_e · igh · ie · -y',            examples: 'time, knight, pie, fly',           tip: '從 /a/ 滑向 /ɪ/ 的長 I 音' },
    { id: 'o_long',  ipa: '/oʊ/', group: 'long_vowel', groupLabel: '長母音', spellings: 'o_e · oa · ow · oe',             examples: 'home, boat, snow',                 tip: '嘴唇收圓滑動的長 O 音' },
    { id: 'oo_long', ipa: '/uː/', group: 'long_vowel', groupLabel: '長母音', spellings: 'oo(長) · ew · ue · ui',          examples: 'moon, blue, new, fruit',           tip: '圓唇向前嘟起的長 /uː/' },
    { id: 'u_long',  ipa: '/juː/',group: 'long_vowel', groupLabel: '長母音', spellings: 'u_e · eu',                       examples: 'cube, music, cute',                tip: '帶 /j/ 滑音的長 U（you）' },
    { id: 'aw',      ipa: '/ɔː/', group: 'long_vowel', groupLabel: '長母音', spellings: 'aw · au · augh · al',            examples: 'saw, autumn, caught, ball',        tip: '圓唇低長音 /ɔː/' },
    { id: 'oi',      ipa: '/ɔɪ/', group: 'long_vowel', groupLabel: '雙母音', spellings: 'oi · oy',                        examples: 'coin, boy, joy',                   tip: '從 /ɔ/ 滑向 /ɪ/' },
    { id: 'ow',      ipa: '/aʊ/', group: 'long_vowel', groupLabel: '雙母音', spellings: 'ou · ow',                        examples: 'cloud, cow, house',                tip: '從 /a/ 滑向 /ʊ/' },

    // --- R-Controlled Vowels (8) ---
    { id: 'ar',  ipa: '/ɑːr/',  group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'ar',                   examples: 'car, star, park',      tip: '張口 /ɑ/ 接捲舌 /r/' },
    { id: 'er',  ipa: '/ɜːr/',  group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'er · ir · ur · yr',    examples: 'her, bird, fur',       tip: '自然中舌捲舌 /ɜːr/' },
    { id: 'or',  ipa: '/ɔːr/',  group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'or · oar · oor · ore', examples: 'fork, boat, more',     tip: '圓唇 /ɔ/ 接捲舌 /r/' },
    { id: 'air', ipa: '/ɛər/',  group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'air · are',            examples: 'chair, care, fair',    tip: '/ɛ/ 滑向捲舌 /ər/' },
    { id: 'ear', ipa: '/ɪər/',  group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'ear · eer · ere',      examples: 'hear, deer, here',     tip: '/ɪ/ 滑向捲舌 /ər/' },
    { id: 'ire', ipa: '/aɪər/', group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'ire · yre',            examples: 'fire, wire, tire',     tip: '/aɪ/ 滑向捲舌 /ər/' },
    { id: 'our', ipa: '/aʊər/', group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'our',                  examples: 'hour, sour, flour',    tip: '/aʊ/ 滑向捲舌 /ər/' },
    { id: 'ure', ipa: '/jʊər/', group: 'r_vowel', groupLabel: 'R 控制母音', spellings: 'ure',                  examples: 'pure, cure',           tip: '/jʊ/ 滑向捲舌 /ər/' }
  ];

  ns.CATEGORY_META = CATEGORY_META;
  ns.IPA_GROUPS = IPA_GROUPS;
  ns.IPA_DECK = IPA_DECK;
  ns.SLOTS = {
    beginning: BEGINNING,
    middle: MIDDLE,
    ending: ENDING,
    suffix: SUFFIX
  };
  ns.PRESET_DECKS = PRESET_DECKS;
})(window.ArcanePhonics);
