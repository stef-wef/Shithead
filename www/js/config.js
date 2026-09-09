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
    nameLabel: "Dein Name",
    botsLabel: "Gegner (Bots)",
    testModeLabel: "Entwickler-Test-Modus",
    testModeDesc: "Zeigt alle Bot-Karten offen an",
    startGame: "SPIEL STARTEN",
    nameRequired: "BITTE NAME EINGEBEN",
    setupTitle: "Setup Phase",
    setupDesc: "Wähle 3 Karten für deine offene Tisch-Auslage",
    startPlay: "Spiel Starten!",
    chooseMore: "Noch {} wählen",
    actions: "Aktionen",
    rulesTitle: "Regeln",
    rulesClick: "Klicken für Regeln",
    rulesClose: "Schließen",
    minCard: "Minimum:",
    emptyPile: "Stapel ist leer",
    takePile: "Aufnehmen",
    playPile: "Stapel",
    spectatorMode: "Zuschauer-Modus",
    finishedTitle: "Spiel Beendet!",
    place: ". Platz",
    shithead: "💩 SHITHEAD",
    newGame: "Neues Spiel",
    loading: "Lade Spiel",
    backToMenu: "Zurück zum Menü",
    jokerValueTitle: "Joker Wert wählen",
    cancel: "Abbrechen",
    rulesSummary: "Shithead Regeln Zusammenfassung:\n\n- Ziel ist es, alle eigenen Karten als Erster loszuwerden.\n- Eine gelegte Karte muss gleich oder höher als die oberste Karte des Stapels sein.\n- Spezialkarten:\n  * 2: Setzt den Stapel zurück (kann immer gelegt werden)\n  * 5: Ist unsichtbar (der Nächste muss die Karte darunter überbieten)\n  * 7: Die nächste Karte muss kleiner oder gleich 7 sein\n  * 8: Überspringt den nächsten Spieler (Skip)\n  * 10: Verbrennt den Stapel und du bist nochmal dran\n- 4 gleiche Karten hintereinander verbrennen den Stapel ebenfalls.\n- Kannst du nicht legen, musst du den gesamten Stapel aufnehmen.",
    jokerNames: ["Hofnarr", "Mystisches Auge", "Feuerschädel"],
    logDistributed: "Karten ausgeteilt. Setup beginnt.",
    logTurn: "ist als Erstes dran!",
    logYouTurn: "Du bist als Erstes dran!",
    logTake: "nimmt auf.",
    logTakeFaceUp: "nimmt Stapel + offene Karte(n)!",
    logPlays: "spielt",
    logBurn: "verbrennt den Stapel!",
    logFourBurn: "🔥 4x Burn! Stapel verbrannt!",
    logSkip: "skippt",
    logAgain: "ist nochmal dran!",
    logFinished: "ist fertig",
    // NEUE ÜBERSETZUNGEN FÜR SETTINGS
    settingsTitle: "Einstellungen",
    speedLabel: "Animationsgeschwindigkeit",
    speedFast: "Schnell",
    speedNormal: "Normal",
    speedSlow: "Langsam",
    designLabel: "Kartenrückseite",
    designRed: "Klassisch Rot",
    designBlue: "Königsblau",
    designGreen: "Edelgrün",
    jokerDesignLabel: "Joker Design",
    jokerOrigami: "Origami",
    jokerBalatro: "Balatro",
    jokerCosmic: "Kosmisch",
    bgLabel: "Tisch Hintergrund",
    bgRed: "Dunkelrot",
    bgGreen: "Casino Grün",
    bgBlue: "Schiefer-Blau"
  },
  en: {
    beta: "Beta",
    nameLabel: "Your Name",
    botsLabel: "Opponents (Bots)",
    testModeLabel: "Developer Test Mode",
    testModeDesc: "Shows all bot cards face-up",
    startGame: "START GAME",
    nameRequired: "PLEASE ENTER NAME",
    setupTitle: "Setup Phase",
    setupDesc: "Choose 3 cards for your face-up table layout",
    startPlay: "Start Game!",
    chooseMore: "Choose {} more",
    actions: "Actions",
    rulesTitle: "Rules",
    rulesClick: "Click to read rules",
    rulesClose: "Close",
    minCard: "Minimum:",
    emptyPile: "Pile is empty",
    takePile: "Take Pile",
    playPile: "Play Cards",
    spectatorMode: "Spectator Mode",
    finishedTitle: "Game Over!",
    place: " Place",
    shithead: "💩 SHITHEAD",
    newGame: "New Game",
    loading: "Loading",
    backToMenu: "Back to Menu",
    jokerValueTitle: "Choose Joker Value",
    cancel: "Cancel",
    rulesSummary: "Shithead Rules Summary:\n\n- The goal is to get rid of all your cards first.\n- A played card must be equal to or higher than the top card of the pile.\n- Special Cards:\n  * 2: Resets the pile (can be played on anything)\n  * 5: Invisible (next player must beat the card below the 5)\n  * 7: The next card must be lower than or equal to 7\n  * 8: Skips the next player\n  * 10: Burns the pile and grants another turn\n- 4 of a kind also burns the pile.\n- If you cannot play a valid card, you must pick up the entire pile.",
    jokerNames: ["Court Jester", "Mystic Eye", "Fire Skull"],
    logDistributed: "Cards dealt. Setup begins.",
    logTurn: "is first!",
    logYouTurn: "You are first!",
    logTake: "takes the pile.",
    logTakeFaceUp: "takes pile + face-up card(s)!",
    logPlays: "plays",
    logBurn: "burns the pile!",
    logFourBurn: "🔥 4x Burn! Pile burned!",
    logSkip: "skips",
    logAgain: "gets another turn!",
    logFinished: "finished",
    // NEUE ÜBERSETZUNGEN FÜR SETTINGS
    settingsTitle: "Settings",
    speedLabel: "Animation Speed",
    speedFast: "Fast",
    speedNormal: "Normal",
    speedSlow: "Slow",
    designLabel: "Card Back",
    designRed: "Classic Red",
    designBlue: "Royal Blue",
    designGreen: "Noble Green", 
    jokerDesignLabel: "Joker Design",
    jokerOrigami: "Origami",
    jokerBalatro: "Balatro",
    jokerCosmic: "Cosmic",
    bgLabel: "Table Background",
    bgRed: "Dark Red",
    bgGreen: "Casino Green",
    bgBlue: "Slate Blue"
  }
};

const generateDeck = () => {
    const suits = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
    const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    let deck = [];
    
    // Es wird IMMER exakt 1 Kartendeck (52 Karten + 3 Joker = 55 Karten) generiert!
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
    
    // Fisher-Yates Shuffle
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

window.SUITS = SUITS;
window.RANKS = RANKS;
window.RANK_VALUES = RANK_VALUES;
window.BOT_NAMES = BOT_NAMES;
window.SPECIAL_CARDS = SPECIAL_CARDS;
window.generateDeck = generateDeck;
window.getEffectiveTopCard = getEffectiveTopCard;
window.canPlayCard = canPlayCard;