/**
 * SHITHEAD GAME - CONFIGURATION & LOGIC
 */

window.useState = React.useState;
window.useEffect = React.useEffect;
window.useMemo = React.useMemo;
window.useRef = React.useRef;

const SUITS = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const RANK_VALUES = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14, 'Joker': 15
};

const BOT_NAMES = ["Alfons", "Berta", "ChatGPT", "Dave"];
const SPECIAL_CARDS = ['2', '5', '7', '8', '10', 'Joker'];

window.TRANSLATIONS = {
  de: {
    beta: "Beta",
    nameLabel: "Spielername",
    botsLabel: "Gegner",
    testModeLabel: "Entwickler-Modus",
    testModeDesc: "Zeigt die Karten der Bots & startet mit Spezialkarten",
    startGame: "SPIEL STARTEN",
    nameRequired: "BITTE NAME EINGEBEN",
    setupTitle: "Vorbereitung",
    setupDesc: "Wähle 3 Karten für deine offene Auslage",
    startPlay: "Los geht's!",
    chooseMore: "Noch {} wählen",
    actions: "Verlauf",
    rulesTitle: "Spielregeln",
    rulesClick: "Regeln anzeigen",
    rulesClose: "Schließen",
    minCard: "Minimum:",
    emptyPile: "Stapel leer",
    takePile: "Aufnehmen",
    playPile: "Stapel",
    spectatorMode: "Zuschauen",
    finishedTitle: "Spiel beendet!",
    place: ". Platz",
    shithead: "SHITHEAD",
    roundLabel: "Runde",
    newGame: "Neues Spiel",
    loading: "Lade Spiel",
    backToMenu: "Zurück zum Menü",
    jokerValueTitle: "Joker-Wert wählen",
    cancel: "Abbrechen",
    rulesSummary: "Kompakte Shithead-Regeln:\n\n- Ziel: Werde alle deine Karten als Erster los.\n- Legen: Deine Karte muss gleich oder höher als die oberste Karte sein.\n- Spezialkarten:\n  * 2: Neustart (kann immer gelegt werden)\n  * 5: Unsichtbar (der Nächste überbietet die Karte darunter)\n  * 7: Runter (die nächste Karte muss ≤ 7 sein)\n  * 8: Aussetzen (überspringt den Nächsten)\n  * 10: Burn (Stapel kommt weg, du bist nochmal dran)\n- Vierling: 4 gleiche Karten am Stück verbrennen den Stapel ebenfalls.\n- Strafzug: Kannst du nicht legen, musst du den ganzen Stapel aufnehmen.",
    jokerNames: ["Hofnarr", "Mystisches Auge", "Feuerschädel"],
    logDistributed: "Karten verteilt. Das Spiel beginnt.",
    logTurn: "fängt an!",
    logYouTurn: "Du fängst an!",
    logTake: "nimmt den Stapel auf.",
    logTakeFaceUp: "nimmt Stapel + offene Karte(n) auf.",
    logPlays: "hat gelegt:",
    logBurn: "verbrennt den Stapel!",
    logFourBurn: "Vierling! Stapel verbrannt!",
    logSkip: "überspringt",
    logAgain: "ist nochmal dran!",
    logFinished: "ist fertig",
    settingsTitle: "Einstellungen",
    speedLabel: "Animationen",
    speedFast: "Schnell",
    speedNormal: "Normal",
    speedSlow: "Langsam",
    designLabel: "Kartenrücken",
    designRed: "Klassisch",
    designBlue: "Royal",
    designGreen: "Casino",
    jokerDesignLabel: "Joker",
    jokerOrigami: "Origami",
    jokerBalatro: "Balatro",
    jokerCosmic: "Kosmos",
    jokerNeon: "Neon",
    designBlack: "Obsidian",
    bgLabel: "Tischfarbe",
    bgRed: "Rot",
    bgGreen: "Grün",
    bgBlue: "Blau",
    bgPurple: "Violett",
    soundLabel: "Soundeffekte",
    soundOn: "An",
    soundOff: "Aus"
  },
  en: {
    beta: "Beta",
    nameLabel: "Player Name",
    botsLabel: "Opponents",
    testModeLabel: "Developer Mode",
    testModeDesc: "Show bot cards & start with special cards",
    startGame: "START GAME",
    nameRequired: "NAME REQUIRED",
    setupTitle: "Setup",
    setupDesc: "Choose 3 face-up cards",
    startPlay: "Let's Go!",
    chooseMore: "Choose {} more",
    actions: "History",
    rulesTitle: "Rules",
    rulesClick: "Show Rules",
    rulesClose: "Close",
    minCard: "Min:",
    emptyPile: "Empty",
    takePile: "Pick Up",
    playPile: "Pile",
    spectatorMode: "Spectate",
    finishedTitle: "Game Over!",
    place: " Place",
    shithead: "SHITHEAD",
    roundLabel: "Round",
    newGame: "New Game",
    loading: "Loading",
    backToMenu: "Back to Menu",
    jokerValueTitle: "Choose Value",
    cancel: "Cancel",
    rulesSummary: "Shithead Rules Quick Guide:\n\n- Goal: Be the first to play all your cards.\n- Play: Your card must be equal to or higher than the top card.\n- Special Cards:\n  * 2: Reset (can be played on anything)\n  * 5: Invisible (next player beats the card below it)\n  * 7: Lower (next card MUST be ≤ 7)\n  * 8: Skip (skips the next player)\n  * 10: Burn (clears the pile, play again)\n- 4-of-a-Kind: Playing 4 identical cards also burns the pile.\n- Penalty: If you can't play, you must pick up the entire pile.",
    jokerNames: ["Court Jester", "Mystic Eye", "Fire Skull"],
    logDistributed: "Cards dealt. Game on.",
    logTurn: "starts!",
    logYouTurn: "You start!",
    logTake: "picks up the pile.",
    logTakeFaceUp: "takes pile + face-up card(s).",
    logPlays: "played",
    logBurn: "burns the pile!",
    logFourBurn: "4-of-a-kind! Pile burned!",
    logSkip: "skips",
    logAgain: "plays again!",
    logFinished: "finished",
    settingsTitle: "Settings",
    speedLabel: "Animation Speed",
    speedFast: "Fast",
    speedNormal: "Normal",
    speedSlow: "Slow",
    designLabel: "Card Back",
    designRed: "Classic",
    designBlue: "Royal",
    designGreen: "Casino",
    designBlack: "Obsidian",
    jokerDesignLabel: "Joker",
    jokerOrigami: "Origami",
    jokerBalatro: "Balatro",
    jokerCosmic: "Cosmic",
    jokerNeon: "Neon",
    bgLabel: "Table Color",
    bgRed: "Red",
    bgGreen: "Green",
    bgBlue: "Blue",
    bgPurple: "Purple",
    soundLabel: "Sound Effects",
    soundOn: "On",
    soundOff: "Off"
  }
};

const generateDeck = () => {
    const suits = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
    const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    let deck = [];
    
    for (let suit of suits) {
        for (let rank of ranks) {
            deck.push({ 
                id: `c_${suit}_${rank}_${Math.random().toString(36).substr(2, 6)}`, 
                suit, 
                rank 
            });
        }
    }
    for (let i = 0; i < 3; i++) {
        deck.push({ 
            id: `j_${i}_${Math.random().toString(36).substr(2, 6)}`, 
            suit: 'None', 
            rank: 'Joker', 
            variant: i 
        });
    }
    
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    return deck;
};

const getEffectiveTopCard = (pile) => {
  if (!pile || pile.length === 0) return null;
  for (let i = pile.length - 1; i >= 0; i--) {
    const card = pile[i];
    const rank = card.rank === 'Joker' ? card.jokerValue : card.rank;
    if (rank !== '5') return card;
  }
  return null;
};

const canPlayCard = (card, effectiveTop, forcedUnder7, playCount = 1) => {
  if (!card) return false;
  const rank = card.rank === 'Joker' ? card.jokerValue : card.rank;
  if (!rank && card.rank === 'Joker') return true;

  if (['2', '5', '7'].includes(rank)) return true;
  if (rank === '10') return !forcedUnder7;

  const val = RANK_VALUES[rank];
  if (playCount >= 4) return forcedUnder7 ? val <= 7 : true;
  if (forcedUnder7) return val <= 7;
  
  if (!effectiveTop) return true;
  const topRank = effectiveTop.rank === 'Joker' ? effectiveTop.jokerValue : effectiveTop.rank;
  const topVal = RANK_VALUES[topRank];
  return val >= topVal;
};

/**
 * SICHERUNG GEGEN KARTEN-VERDOPPLUNG (Synchronisations-Schutz)
 * Stellt sicher, dass jede Karten-ID im gesamten Spielzustand (Ablagestapel,
 * Hände, offene/verdeckte Tischkarten, Nachziehstapel) maximal einmal existiert.
 */
const sanitizeGameState = (state) => {
  if (!state) return state;
  const seenIds = new Set();

  const dedupeList = (list) => {
    if (!Array.isArray(list)) return [];
    const result = [];
    for (const c of list) {
      if (c && c.id) {
        if (!seenIds.has(c.id)) {
          seenIds.add(c.id);
          result.push(c);
        }
      }
    }
    return result;
  };

  const dedupeSlots = (slots) => {
    if (!Array.isArray(slots)) return [];
    return slots.map((c) => {
      if (!c) return null;
      if (!c.id || seenIds.has(c.id)) return null;
      seenIds.add(c.id);
      return c;
    });
  };

  const next = { ...state };
  if (Array.isArray(next.playPile)) {
    next.playPile = dedupeList(next.playPile);
  }
  if (Array.isArray(next.players)) {
    next.players = next.players.map((pl) => ({
      ...pl,
      hand: dedupeList(pl.hand),
      faceUp: next.phase === 'setup' ? dedupeList(pl.faceUp) : dedupeSlots(pl.faceUp),
      faceDown: dedupeSlots(pl.faceDown)
    }));
  }
  if (Array.isArray(next.deck)) {
    next.deck = dedupeList(next.deck);
  }
  return next;
};

const getClientId = () => {
  try {
    let cid = sessionStorage.getItem('shithead_client_id');
    if (!cid) {
      cid = 'cid_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
      sessionStorage.setItem('shithead_client_id', cid);
    }
    return cid;
  } catch (e) {
    return 'cid_fallback';
  }
};

window.SUITS = SUITS;
window.RANKS = RANKS;
window.RANK_VALUES = RANK_VALUES;
window.BOT_NAMES = BOT_NAMES;
window.SPECIAL_CARDS = SPECIAL_CARDS;
window.generateDeck = generateDeck;
window.getEffectiveTopCard = getEffectiveTopCard;
window.canPlayCard = canPlayCard;
window.sanitizeGameState = sanitizeGameState;
window.getClientId = getClientId;

window.ShitheadSFX = (() => {
  let ctx = null;
  let sfxMaster = null;
  let musicMaster = null;
  let reverbNode = null;
  let noiseBuffer = null;

  let musicTimer = null;
  let musicBar = 0;
  let musicShouldPlay = false;
  let musicIsRunning = false;

  const clamp01 = (v, fallback) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
  };

  const getSfxEnabled = () => {
    try { return localStorage.getItem('shithead_sound') !== 'off'; } catch (e) { return true; }
  };
  const getSfxVolume = () => {
    try { return clamp01(localStorage.getItem('shithead_sfx_volume'), 0.75); } catch (e) { return 0.75; }
  };
  const getMusicEnabled = () => {
    try { return localStorage.getItem('shithead_music') !== 'off'; } catch (e) { return true; }
  };
  const getMusicVolume = () => {
    try { return clamp01(localStorage.getItem('shithead_music_volume'), 0.45); } catch (e) { return 0.45; }
  };

  const buildReverbIR = (c) => {
    const length = Math.floor(c.sampleRate * 1.9);
    const ir = c.createBuffer(2, length, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.7);
        const white = (Math.random() * 2 - 1) * decay;
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * 0.45;
      }
    }
    return ir;
  };

  const buildNoiseBuffer = (c) => {
    const length = Math.floor(c.sampleRate * 1.0);
    const buf = c.createBuffer(1, length, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  };

  const ensureCtx = () => {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      sfxMaster = ctx.createGain();
      sfxMaster.gain.value = getSfxEnabled() ? getSfxVolume() : 0;
      sfxMaster.connect(ctx.destination);

      musicMaster = ctx.createGain();
      musicMaster.gain.value = 0.0001;
      musicMaster.connect(ctx.destination);

      reverbNode = ctx.createConvolver();
      reverbNode.buffer = buildReverbIR(ctx);
      const reverbWet = ctx.createGain();
      reverbWet.gain.value = 0.34;
      reverbNode.connect(reverbWet);
      reverbWet.connect(musicMaster);

      noiseBuffer = buildNoiseBuffer(ctx);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const getSfxCtx = () => {
    if (!getSfxEnabled() || getSfxVolume() <= 0.001) return null;
    const c = ensureCtx();
    if (!c) return null;
    sfxMaster.gain.setTargetAtTime(getSfxVolume(), c.currentTime, 0.02);
    return c;
  };

  // --- Cozy Lo-Fi Rhodes & Warm Lounge Lobby Music (72 BPM, F Major / D Minor) ---
  const CHORDS = [
    { bass: 174.61, notes: [261.63, 329.63, 392.00, 440.00], melody: [523.25, 659.25, 587.33] }, // Fmaj9
    { bass: 164.81, notes: [246.94, 293.66, 392.00, 440.00], melody: [523.25, 493.88, 392.00] }, // Em7
    { bass: 146.83, notes: [261.63, 329.63, 349.23, 440.00], melody: [523.25, 587.33, 659.25] }, // Dm9
    { bass: 130.81, notes: [246.94, 293.66, 329.63, 392.00], melody: [440.00, 392.00, 329.63] }, // Cmaj9
    { bass: 116.54, notes: [220.00, 261.63, 293.66, 349.23], melody: [523.25, 440.00, 392.00] }, // Bbmaj7
    { bass: 110.00, notes: [196.00, 246.94, 261.63, 329.63], melody: [440.00, 523.25, 493.88] }, // Am7
    { bass: 196.00, notes: [233.08, 293.66, 349.23, 440.00], melody: [587.33, 523.25, 440.00] }, // Gm9
    { bass: 130.81, notes: [233.08, 293.66, 329.63, 392.00], melody: [440.00, 392.00, 349.23] }  // C9
  ];

  const playRhodesNote = (c, freq, startTime, duration, vol = 0.075) => {
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = c.createGain();
    osc2Gain.gain.setValueAtTime(0.14, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.015, startTime + Math.min(0.6, duration));

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, startTime);
    filter.frequency.exponentialRampToValueAtTime(750, startTime + duration);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.028);
    env.gain.exponentialRampToValueAtTime(vol * 0.45, startTime + duration * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(musicMaster);
    if (reverbNode) env.connect(reverbNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  };

  const playWarmBass = (c, freq, startTime, duration, vol = 0.14) => {
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.5, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, startTime);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(filter);
    filter.connect(env);
    env.connect(musicMaster);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  };

  const playSoftBrush = (c, startTime, vol = 0.018) => {
    if (!noiseBuffer) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3600, startTime);
    filter.Q.setValueAtTime(1.4, startTime);
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
    src.connect(filter);
    filter.connect(env);
    env.connect(musicMaster);
    src.start(startTime);
    src.stop(startTime + 0.13);
  };

  const scheduleCozyBar = () => {
    if (!musicIsRunning || !ctx || ctx.state !== 'running') return;
    const c = ctx;
    const beat = 60 / 72; // 0.8333s per beat (~3.33s per bar)
    const barDur = beat * 4;
    const now = c.currentTime + 0.06;
    const chord = CHORDS[musicBar % CHORDS.length];

    // Gently rolled Rhodes chord on beat 1
    chord.notes.forEach((f, idx) => {
      playRhodesNote(c, f, now + idx * 0.032, barDur * 0.98, 0.062);
    });

    // Soft re-voicing echo on beat 3.5 for cozy movement
    if (musicBar % 2 === 0) {
      playRhodesNote(c, chord.notes[1], now + beat * 2.5, beat * 1.5, 0.036);
      playRhodesNote(c, chord.notes[3], now + beat * 2.53, beat * 1.5, 0.032);
    }

    // Warm upright bass on beat 1 & beat 3
    playWarmBass(c, chord.bass, now, beat * 2.2, 0.15);
    playWarmBass(c, chord.bass * 1.5, now + beat * 2.5, beat * 1.4, 0.085);

    // Delicate felt-piano melody notes with generous cozy pauses (not non-stop)
    const m = chord.melody;
    if (musicBar % 4 === 0) {
      playRhodesNote(c, m[0], now + beat * 1.0, beat * 1.5, 0.036);
      playRhodesNote(c, m[1], now + beat * 2.5, beat * 1.3, 0.032);
    } else if (musicBar % 4 === 2) {
      playRhodesNote(c, m[0], now + beat * 1.5, beat * 1.6, 0.034);
      playRhodesNote(c, m[2], now + beat * 3.0, beat * 1.2, 0.028);
    }

    // Subtle jazz brush pulse on beats 2 & 4
    playSoftBrush(c, now + beat * 1.0, 0.011);
    playSoftBrush(c, now + beat * 3.0, 0.009);

    musicBar = (musicBar + 1) % CHORDS.length;
    musicTimer = setTimeout(scheduleCozyBar, Math.round(barDur * 1000) - 40);
  };

  const applyMusicGain = (fadeSec = 0.6) => {
    if (!ctx || !musicMaster) return;
    const target = (musicShouldPlay && getMusicEnabled()) ? Math.max(0.0001, getMusicVolume() * 0.58) : 0.0001;
    try {
      musicMaster.gain.cancelScheduledValues(ctx.currentTime);
      musicMaster.gain.setTargetAtTime(target, ctx.currentTime, fadeSec * 0.35);
    } catch (e) {}
  };

  const startMusicLoop = () => {
    if (!musicShouldPlay || !getMusicEnabled() || getMusicVolume() <= 0.001) return;
    const c = ensureCtx();
    if (!c) return;
    const kick = () => {
      if (!musicShouldPlay || !getMusicEnabled()) return;
      applyMusicGain(1.1);
      if (!musicIsRunning) {
        musicIsRunning = true;
        scheduleCozyBar();
      }
    };
    if (c.state === 'running') {
      kick();
    } else {
      c.resume().then(kick).catch(() => {});
    }
  };

  const stopMusicLoop = (fadeSec = 0.7) => {
    applyMusicGain(fadeSec);
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
    musicIsRunning = false;
  };

  // --- Realistic Acoustic Card-Table Foley (Zero 8-bit Beeps!) ---
  const jitter = (amount = 0.06) => 1 + (Math.random() * 2 - 1) * amount;

  const playFilteredNoise = (c, { dur = 0.06, freq = 1800, q = 1.1, type = 'bandpass', vol = 0.25, delay = 0, endFreq = null, attack = 0.004 }) => {
    if (!noiseBuffer) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    // Start at a random offset in the 1s noise buffer so every card flick sounds naturally unique
    const offset = Math.random() * Math.max(0.05, 0.9 - dur);
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t);
    if (endFreq) filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    filter.Q.setValueAtTime(q, t);

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + Math.min(attack, dur * 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(sfxMaster);
    src.start(t, offset, dur + 0.02);
  };

  // Warm damped acoustic tone (low-pass filtered pure sine — never harsh or 8-bit)
  const playWarmAcousticNote = (c, { freq = 440, endFreq = null, dur = 0.22, vol = 0.12, delay = 0, attack = 0.012, lpFreq = 1600 }) => {
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lpFreq, t);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(sfxMaster);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  };

  return {
    unlock: () => {
      const c = ensureCtx();
      if (c && musicShouldPlay && getMusicEnabled()) {
        startMusicLoop();
      }
    },
    setLobbyMusicActive: (active) => {
      musicShouldPlay = !!active;
      if (musicShouldPlay && getMusicEnabled() && getMusicVolume() > 0.001) {
        startMusicLoop();
      } else {
        stopMusicLoop(0.75);
      }
    },
    setSfxEnabled: (enabled) => {
      try { localStorage.setItem('shithead_sound', enabled ? 'on' : 'off'); } catch (e) {}
      if (ctx && sfxMaster) {
        sfxMaster.gain.setTargetAtTime(enabled ? getSfxVolume() : 0, ctx.currentTime, 0.02);
      }
    },
    setSfxVolume: (vol) => {
      const v = clamp01(vol, 0.75);
      try { localStorage.setItem('shithead_sfx_volume', String(v)); } catch (e) {}
      if (ctx && sfxMaster) {
        sfxMaster.gain.setTargetAtTime(getSfxEnabled() ? v : 0, ctx.currentTime, 0.02);
      }
    },
    setMusicEnabled: (enabled) => {
      try { localStorage.setItem('shithead_music', enabled ? 'on' : 'off'); } catch (e) {}
      if (enabled && musicShouldPlay && getMusicVolume() > 0.001) {
        startMusicLoop();
      } else {
        stopMusicLoop(0.45);
      }
    },
    setMusicVolume: (vol) => {
      const v = clamp01(vol, 0.45);
      try { localStorage.setItem('shithead_music_volume', String(v)); } catch (e) {}
      if (v > 0.001 && musicShouldPlay && getMusicEnabled() && !musicIsRunning) {
        startMusicLoop();
      } else {
        applyMusicGain(0.15);
      }
    },
    getSfxVolume,
    getMusicVolume,
    getSfxEnabled,
    getMusicEnabled,

    // Organic real playing-card foley: crisp close snap for YOU, softer distant table slide for OPPONENTS
    playCard: (isOpponent = false) => {
      const c = getSfxCtx();
      if (!c) return;
      const j = jitter(0.08);
      if (isOpponent) {
        // Softer, slightly deeper card slide + muted felt placement across the table
        playFilteredNoise(c, { dur: 0.065, freq: 1350 * j, endFreq: 520, q: 0.9, type: 'bandpass', vol: 0.24, attack: 0.008 });
        playFilteredNoise(c, { dur: 0.045, freq: 420 * j, endFreq: 140, q: 0.7, type: 'lowpass', vol: 0.28, delay: 0.015, attack: 0.004 });
      } else {
        // Crisp close-up thumb flick + firm felt-table slap
        playFilteredNoise(c, { dur: 0.048, freq: 2450 * j, endFreq: 880, q: 1.15, type: 'bandpass', vol: 0.36, attack: 0.003 });
        playFilteredNoise(c, { dur: 0.055, freq: 620 * j, endFreq: 170, q: 0.8, type: 'lowpass', vol: 0.34, delay: 0.01, attack: 0.003 });
        playWarmAcousticNote(c, { freq: 118 * j, endFreq: 52, dur: 0.06, vol: 0.14, delay: 0.008, attack: 0.003, lpFreq: 260 });
      }
    },

    // Ultra-soft realistic paper brush tick when selecting a card
    cardSelect: () => {
      const c = getSfxCtx();
      if (!c) return;
      const j = jitter(0.06);
      playFilteredNoise(c, { dur: 0.026, freq: 2900 * j, endFreq: 1500, q: 1.6, type: 'bandpass', vol: 0.16, attack: 0.002 });
    },

    // Lush warm felt-piano shimmer chord for Joker plays (zero 8-bit)
    joker: () => {
      const c = getSfxCtx();
      if (!c) return;
      playFilteredNoise(c, { dur: 0.055, freq: 2200, endFreq: 950, q: 1.1, vol: 0.24 });
      [349.23, 440.0, 523.25, 659.25].forEach((f, i) => {
        playWarmAcousticNote(c, { freq: f, dur: 0.55, vol: 0.085 - i * 0.008, delay: i * 0.048, attack: 0.018, lpFreq: 1500 });
      });
    },

    // Organic fire whoosh + deep soft felt rumble + subtle cinder crackles on Burn (10 / 4-of-a-Kind)
    burn: () => {
      const c = getSfxCtx();
      if (!c) return;
      playFilteredNoise(c, { dur: 0.52, freq: 240, endFreq: 1450, q: 0.8, type: 'bandpass', vol: 0.38, attack: 0.04 });
      playFilteredNoise(c, { dur: 0.48, freq: 1100, endFreq: 210, q: 0.9, type: 'lowpass', vol: 0.34, delay: 0.14, attack: 0.03 });
      playWarmAcousticNote(c, { freq: 92, endFreq: 34, dur: 0.42, vol: 0.32, attack: 0.012, lpFreq: 220 });
      [0.09, 0.18, 0.27, 0.37].forEach((d, i) => {
        playFilteredNoise(c, { dur: 0.022, freq: 3800 + i * 520, q: 2.8, vol: 0.15, delay: d, attack: 0.002 });
      });
    },

    // Airy double card-whoosh for Skip (8) — pure organic breeze, zero chiptune
    skip: () => {
      const c = getSfxCtx();
      if (!c) return;
      playFilteredNoise(c, { dur: 0.095, freq: 1100, endFreq: 2800, q: 1.5, type: 'bandpass', vol: 0.26, attack: 0.008 });
      playFilteredNoise(c, { dur: 0.11, freq: 1500, endFreq: 3400, q: 1.6, type: 'bandpass', vol: 0.22, delay: 0.075, attack: 0.008 });
    },

    // Realistic rapid card-scoop sweep when picking up the pile
    take: () => {
      const c = getSfxCtx();
      if (!c) return;
      [0, 0.048, 0.096, 0.148].forEach((d, i) => {
        playFilteredNoise(c, { dur: 0.068, freq: 1750 - i * 190, endFreq: 620, q: 1.1, type: 'bandpass', vol: 0.24, delay: d, attack: 0.006 });
      });
      playFilteredNoise(c, { dur: 0.08, freq: 420, endFreq: 140, q: 0.8, type: 'lowpass', vol: 0.24, delay: 0.16, attack: 0.006 });
    },

    // Subtle, warm muted wooden marimba tap when it's your turn
    yourTurn: () => {
      const c = getSfxCtx();
      if (!c) return;
      playWarmAcousticNote(c, { freq: 440.0, dur: 0.16, vol: 0.09, attack: 0.008, lpFreq: 1100 });
      playWarmAcousticNote(c, { freq: 587.33, dur: 0.24, vol: 0.085, delay: 0.085, attack: 0.008, lpFreq: 1200 });
    },

    // Warm acoustic felt-piano major-9 chord resolution on match finish
    win: () => {
      const c = getSfxCtx();
      if (!c) return;
      [261.63, 329.63, 392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        playWarmAcousticNote(c, { freq: f, dur: 0.72, vol: 0.09, delay: i * 0.075, attack: 0.02, lpFreq: 1600 });
      });
    }
  };
})();