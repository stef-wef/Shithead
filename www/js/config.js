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
  const isEnabled = () => {
    try { return localStorage.getItem('shithead_sound') !== 'off'; } catch (e) { return true; }
  };
  const getCtx = () => {
    if (!isEnabled()) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  const playTone = (freq, dur, type = 'sine', vol = 0.05, delay = 0) => {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  };
  return {
    playCard: () => { playTone(320, 0.07, 'triangle', 0.055); playTone(520, 0.06, 'sine', 0.035, 0.02); },
    burn: () => { playTone(220, 0.14, 'sawtooth', 0.04); playTone(440, 0.18, 'triangle', 0.05, 0.05); playTone(660, 0.22, 'sine', 0.045, 0.1); },
    take: () => { playTone(240, 0.1, 'sine', 0.045); playTone(170, 0.16, 'sine', 0.045, 0.07); },
    yourTurn: () => { playTone(587.33, 0.12, 'sine', 0.04); playTone(880, 0.18, 'sine', 0.035, 0.08); },
    win: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.25, 'triangle', 0.05, i * 0.07)); }
  };
})();