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

// Drehung einer Karte auf dem Ablagestapel (auch Ziel-Drehung der Wurf-Animation)
const getPileRotation = (index) => (index * 17) % 24 - 12;

/**
 * Taktik-Zuschlag für Bots auf "Schwer": stört Gegner kurz vor dem Ziel, vollendet Vierlinge
 * auf dem Stapel und behält für das Ende eine normale Karte (Spezialkarten dürfen nicht beenden).
 */
const getTacticalBonus = ({ rank, group, activeCards, state, botId }) => {
  let bonus = 0;
  const count = (p) => p.hand.length + p.faceUp.filter(Boolean).length + p.faceDown.filter(Boolean).length;
  const n = state.players.length;
  const start = state.players.findIndex(p => p.id === botId);
  let next = null;
  for (let s = 1; s < n && !next; s++) {
    const p = state.players[(start + s) % n];
    if (!p.finishedRank) next = p;
  }

  // Vierling zusammen mit den obersten Stapelkarten -> Burn und nochmal dran (5er sind unsichtbar)
  let onPile = 0;
  for (let i = state.playPile.length - 1; i >= 0; i--) {
    const c = state.playPile[i];
    const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
    if (r === rank) onPile++;
    else if (r !== '5' || rank === '5') break;
  }
  if (onPile > 0 && onPile + group.length >= 4) bonus += 70;

  // Nächster Gegner fast fertig -> aussetzen lassen, runterzwingen oder hoch legen
  if (next && count(next) <= 4) {
    if (rank === '8') bonus += 65;
    else if (rank === '7') bonus += 35;
    else bonus += RANK_VALUES[rank];
  }

  // Endspiel: Spezialkarten loswerden, solange noch normale Karten übrig sind
  if ((state.deck?.length || 0) === 0) {
    const rest = activeCards.filter(c => !group.some(g => g.id === c.id));
    if (rest.length > 0 && rest.every(c => SPECIAL_CARDS.includes(c.rank))) bonus -= 40;
    if (SPECIAL_CARDS.includes(rank) && rest.some(c => !SPECIAL_CARDS.includes(c.rank))) bonus += 25;
  }

  // Großen Stapel lieber verbrennen als ihn später aufnehmen zu müssen
  if (rank === '10' && state.playPile.length >= 8) bonus += 35;
  return bonus;
};

window.getPileRotation = getPileRotation;
window.getTacticalBonus = getTacticalBonus;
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

  // True Paul-Kellet Pink Noise (-3dB/oct) for warm, realistic acoustic card paper & felt foley
  const buildNoiseBuffer = (c) => {
    const length = Math.floor(c.sampleRate * 1.5);
    const buf = c.createBuffer(1, length, c.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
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
      reverbWet.gain.value = 0.32;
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

  // --- Sunny, Happy & Cozy Café-Bossa Lounge Music (92 BPM, Bright C Major / G Major) ---
  const CHORDS = [
    { bass: 130.81, notes: [261.63, 329.63, 392.00, 493.88], melody: [523.25, 587.33, 659.25] }, // Cmaj7
    { bass: 196.00, notes: [246.94, 293.66, 392.00, 440.00], melody: [659.25, 783.99, 659.25] }, // G6
    { bass: 174.61, notes: [261.63, 329.63, 349.23, 440.00], melody: [587.33, 659.25, 523.25] }, // Fmaj7
    { bass: 196.00, notes: [246.94, 293.66, 349.23, 440.00], melody: [587.33, 523.25, 493.88] }, // G9
    { bass: 130.81, notes: [261.63, 329.63, 392.00, 440.00], melody: [659.25, 783.99, 880.00] }, // C6/9
    { bass: 146.83, notes: [261.63, 293.66, 349.23, 440.00], melody: [783.99, 659.25, 587.33] }, // Dm7 (bright lift)
    { bass: 174.61, notes: [261.63, 329.63, 349.23, 440.00], melody: [523.25, 587.33, 659.25] }, // Fmaj7
    { bass: 196.00, notes: [246.94, 293.66, 392.00, 493.88], melody: [587.33, 659.25, 523.25] }  // Gmaj7/6
  ];

  const playRhodesNote = (c, freq, startTime, duration, vol = 0.068) => {
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = c.createGain();
    osc2Gain.gain.setValueAtTime(0.11, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.01, startTime + Math.min(0.45, duration));

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, startTime);
    filter.frequency.exponentialRampToValueAtTime(950, startTime + duration);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(vol * 0.42, startTime + duration * 0.45);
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

  const playWarmBass = (c, freq, startTime, duration, vol = 0.13) => {
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const env = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.5, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, startTime);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(filter);
    filter.connect(env);
    env.connect(musicMaster);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  };

  const playSoftBrush = (c, startTime, vol = 0.016) => {
    if (!noiseBuffer) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4200, startTime);
    filter.Q.setValueAtTime(1.4, startTime);
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);
    src.connect(filter);
    filter.connect(env);
    env.connect(musicMaster);
    src.start(startTime, Math.random() * 0.8, 0.1);
  };

  const scheduleCozyBar = () => {
    if (!musicIsRunning || !ctx || ctx.state !== 'running') return;
    const c = ctx;
    const beat = 60 / 92; // ~0.652s per beat (sunny, relaxed café bossa tempo)
    const barDur = beat * 4;
    const now = c.currentTime + 0.06;
    const chord = CHORDS[musicBar % CHORDS.length];

    // Warm bossa-nova chord strum on beat 1
    chord.notes.forEach((f, idx) => {
      playRhodesNote(c, f, now + idx * 0.022, beat * 2.1, 0.056);
    });

    // Cheerful syncopated bossa bounce on beat 2.5
    chord.notes.slice(1).forEach((f, idx) => {
      playRhodesNote(c, f, now + beat * 2.5 + idx * 0.018, beat * 1.35, 0.038);
    });

    // Bouncy warm upright bass (root on 1, fifth on 3)
    playWarmBass(c, chord.bass, now, beat * 1.75, 0.14);
    playWarmBass(c, chord.bass * 1.5, now + beat * 2.0, beat * 1.4, 0.095);

    // Light, smiling major-pentatonic melody with natural breathing space
    const m = chord.melody;
    if (musicBar % 4 === 0 || musicBar % 4 === 2) {
      playRhodesNote(c, m[0], now + beat * 0.5, beat * 0.9, 0.036);
      playRhodesNote(c, m[1], now + beat * 1.5, beat * 0.9, 0.038);
      playRhodesNote(c, m[2], now + beat * 2.5, beat * 1.3, 0.04);
    } else if (musicBar % 4 === 1) {
      playRhodesNote(c, m[0], now + beat * 1.0, beat * 1.4, 0.036);
      playRhodesNote(c, m[2], now + beat * 3.0, beat * 0.9, 0.032);
    }

    // Light bossa shaker groove
    playSoftBrush(c, now + beat * 0.5, 0.011);
    playSoftBrush(c, now + beat * 1.5, 0.015);
    playSoftBrush(c, now + beat * 2.5, 0.011);
    playSoftBrush(c, now + beat * 3.5, 0.014);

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

  // --- Pure Organic Pink-Noise Card-Table Foley (ZERO 8-bit/Pixel Sound!) ---
  const jitter = (amount = 0.07) => 1 + (Math.random() * 2 - 1) * amount;

  const playFilteredNoise = (c, { dur = 0.06, freq = 1800, q = 0.85, type = 'bandpass', vol = 0.35, delay = 0, endFreq = null, attack = 0.005 }) => {
    if (!noiseBuffer) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const offset = Math.random() * Math.max(0.05, 1.35 - dur);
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
  const playWarmAcousticNote = (c, { freq = 440, endFreq = null, dur = 0.22, vol = 0.11, delay = 0, attack = 0.014, lpFreq = 1500 }) => {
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

    // Pure Pink-Noise real cardstock foley (ZERO oscillators — sounds like real paper on wool felt)
    playCard: (isOpponent = false) => {
      const c = getSfxCtx();
      if (!c) return;
      const j = jitter(0.08);
      if (isOpponent) {
        // Softer, slightly muffled table slide from across the felt
        playFilteredNoise(c, { dur: 0.075, freq: 1150 * j, endFreq: 480, q: 0.65, type: 'bandpass', vol: 0.42, attack: 0.01 });
        playFilteredNoise(c, { dur: 0.055, freq: 340 * j, endFreq: 120, q: 0.6, type: 'lowpass', vol: 0.48, delay: 0.018, attack: 0.006 });
      } else {
        // Crisp close-up paper flick + soft wool-felt placement thud
        playFilteredNoise(c, { dur: 0.052, freq: 2100 * j, endFreq: 850, q: 0.75, type: 'bandpass', vol: 0.56, attack: 0.004 });
        playFilteredNoise(c, { dur: 0.065, freq: 440 * j, endFreq: 130, q: 0.65, type: 'lowpass', vol: 0.62, delay: 0.012, attack: 0.004 });
      }
    },

    // Ultra-soft realistic paper brush tick when selecting a card
    cardSelect: () => {
      const c = getSfxCtx();
      if (!c) return;
      const j = jitter(0.07);
      playFilteredNoise(c, { dur: 0.03, freq: 2400 * j, endFreq: 1200, q: 0.9, type: 'bandpass', vol: 0.28, attack: 0.003 });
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

    // Dumpfer, tiefer Doppelton, wenn eine Karte nicht liegen bleiben darf
    fail: () => {
      const c = getSfxCtx();
      if (!c) return;
      playFilteredNoise(c, { dur: 0.06, freq: 1900, endFreq: 800, q: 0.8, vol: 0.4, attack: 0.004 });
      playWarmAcousticNote(c, { freq: 220, dur: 0.2, vol: 0.12, delay: 0.55, attack: 0.01, lpFreq: 700 });
      playWarmAcousticNote(c, { freq: 164.81, dur: 0.34, vol: 0.13, delay: 0.7, attack: 0.01, lpFreq: 600 });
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

// Skaliert den Spieltisch im Querformat passend zur Fensterhöhe (siehe style.css, --table-fit)
(function() {
  // Unskalierte Höhen je Tailwind-Breakpoint: eigener Bereich, oberer Gegner, Stapel inkl. Beschriftung
  const SIZES = [
    { minWidth: 1536, player: 393, bot: 325, pile: 254 },
    { minWidth: 1280, player: 359, bot: 285, pile: 231 },
    { minWidth: 1024, player: 333, bot: 235, pile: 213 },
    { minWidth: 0, player: 298, bot: 180, pile: 189 }
  ];
  const BOTTOM_MARGIN = 12;

  const updateTableFit = () => {
    const h = window.innerHeight;
    const size = SIZES.find(s => window.innerWidth >= s.minWidth);
    const top = h * 0.04;
    const fit = Math.max(0.4, Math.min(1, (h - top - BOTTOM_MARGIN) / (size.player + size.bot + size.pile)));
    const gapTop = top + size.bot * fit;
    const gapBottom = h - BOTTOM_MARGIN - size.player * fit;
    const root = document.documentElement.style;
    root.setProperty('--table-fit', fit.toFixed(3));
    root.setProperty('--table-center-y', `${Math.round((gapTop + gapBottom) / 2 - 8 * fit)}px`);
  };

  window.addEventListener('resize', updateTableFit);
  updateTableFit();
})();
