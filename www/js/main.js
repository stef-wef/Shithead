/**
 * SHITHEAD GAME - HAUPT-APP & MENÜ
 */
const { useState, useRef, generateDeck, BOT_NAMES, SetupPhase, PlayingPhase, Card, JokerFaceSVG, MultiplayerOverlay } = window;

const MENU_BG_CARDS = [
    { id: 'm_j0', suit: 'None', rank: 'Joker', variant: 0, rot: -15, top: '5%', left: '8%', z: 1, delay: '-2s', dur: '14s' },
    { id: 'm_j1', suit: 'None', rank: 'Joker', variant: 1, rot: 15, bottom: '8%', right: '12%', z: 2, delay: '-7s', dur: '15s' },
    { id: 'm_j2', suit: 'None', rank: 'Joker', variant: 2, rot: -5, top: '8%', right: '35%', z: 0, delay: '-5s', dur: '13s' },
    { id: 'm_s1', suit: 'Hearts', rank: '10', rot: 25, bottom: '18%', left: '12%', z: 2, delay: '-4s', dur: '12s' },
    { id: 'm_s2', suit: 'Spades', rank: '8', rot: -20, top: '25%', right: '5%', z: 1, delay: '-9s', dur: '16s' },
    { id: 'm_s3', suit: 'Clubs', rank: '7', rot: 35, top: '45%', left: '-2%', z: 0, delay: '-8s', dur: '18s' },
    { id: 'm_s4', suit: 'Diamonds', rank: '2', rot: -35, bottom: '2%', left: '45%', z: 1, delay: '-3s', dur: '14s' },
];

// Farben der Bot-Avatare, gleiche Reihenfolge wie BOT_NAMES
const MENU_BOT_GRADIENTS = [
    'from-sky-300 to-blue-600',
    'from-rose-300 to-pink-600',
    'from-emerald-300 to-teal-600',
    'from-violet-300 to-purple-600'
];

const MENU_DIFFICULTIES = [
    { id: 'easy', level: 1, de: 'Leicht', en: 'Easy', subDe: 'Zufällig', subEn: 'Casual', activeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.25)]' },
    { id: 'normal', level: 2, de: 'Normal', en: 'Normal', subDe: 'Ausgewogen', subEn: 'Balanced', activeClass: 'bg-yellow-500/20 border-yellow-400 text-yellow-200 shadow-[0_0_16px_rgba(250,204,21,0.25)]' },
    { id: 'hard', level: 3, de: 'Schwer', en: 'Hard', subDe: 'Taktisch', subEn: 'Tactical', activeClass: 'bg-red-500/20 border-red-400 text-red-200 shadow-[0_0_16px_rgba(248,113,113,0.25)]' }
];

// Bot-Stärke als 1 bis 3 brennende Flammen
const DifficultyIcon = ({ level, active, id }) => {
    const colorClass = active
        ? (id === 'easy' ? 'text-emerald-300' : id === 'hard' ? 'text-red-400' : 'text-yellow-300')
        : 'text-white/60';
    return (
        <span className={`inline-flex items-center justify-center gap-0.5 ${colorClass}`} aria-hidden="true">
            {[1, 2, 3].map(n => (
                <svg key={n} className={`w-[18px] h-[18px] ${n <= level ? '' : 'opacity-20'}`} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.6 2c.5 3.3 5.9 6.2 5.9 12.2A6.5 6.5 0 0 1 12 21a6.5 6.5 0 0 1-6.5-6.8c0-2.7 1.4-4.6 2.8-6 .2 1.8.9 3 2 3.6C9.9 8.3 10.5 4.5 12.6 2z" />
                    {n <= level && <path d="M12.2 12.500c.3 1.5 2.3 2.4 2.3 4.700a2.5 2.5 0 0 1-5 0c0-1.9 1.9-2.7 2.7-4.700z" fill="rgba(0,0,0,0.35)" />}
                </svg>
            ))}
        </span>
    );
};

const MenuBoltIcon = () => (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
    </svg>
);

const MenuCardsIcon = () => (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <rect x="9" y="5" width="11" height="15" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 17L4 6a2 2 0 0 1 1.7-2.200L13 3" />
    </svg>
);

// Gesicht eines Bots: 0 Alfons (Zylinder), 1 Berta (Schleife), 2 ChatGPT (Roboter), 3 Dave (Kappe)
const MenuBotFace = ({ index }) => (
    <svg className="w-full h-full" viewBox="0 0 40 40" aria-hidden="true">
        {index === 0 && (
            <g>
                <circle cx="20" cy="24" r="9.5" fill="#fde9c8" />
                <rect x="13.5" y="5" width="13" height="11" rx="1.5" fill="#1f2937" />
                <rect x="13.5" y="12" width="13" height="2.5" fill="#facc15" />
                <rect x="9" y="15" width="22" height="3" rx="1.5" fill="#1f2937" />
                <circle cx="16.5" cy="22.5" r="1.4" fill="#1f2937" />
                <circle cx="23.5" cy="22.5" r="1.4" fill="#1f2937" />
                <circle cx="23.5" cy="22.5" r="3" fill="none" stroke="#b45309" strokeWidth="1" />
                <path d="M20 27c-1.5-1.5-4-1-5 1 2 .8 4 .5 5-.5 1 1 3 1.3 5 .5-1-2-3.5-2.5-5-1z" fill="#7c4a21" />
            </g>
        )}
        {index === 1 && (
            <g>
                <path d="M8.5 31V21a11.5 11.5 0 0 1 23 0v10z" fill="#7c2d12" />
                <circle cx="20" cy="23" r="8.5" fill="#fde9c8" />
                <path d="M11.5 21c5 0 8-2 9.5-5 1.5 3 4 4.5 7.5 5-.5-5-4-8-8.5-8s-8 3-8.5 8z" fill="#7c2d12" />
                <path d="M20 10l-6-3.500v7zM20 10l6-3.500v7z" fill="#facc15" />
                <circle cx="20" cy="10" r="1.8" fill="#d97706" />
                <circle cx="16.8" cy="23.5" r="1.3" fill="#1f2937" />
                <circle cx="23.2" cy="23.5" r="1.3" fill="#1f2937" />
                <path d="M17 27c1.8 1.8 4.2 1.8 6 0" fill="none" stroke="#be123c" strokeWidth="1.4" strokeLinecap="round" />
            </g>
        )}
        {index === 2 && (
            <g>
                <path d="M20 13V8" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="20" cy="7" r="2.2" fill="#facc15" />
                <rect x="6.5" y="19" width="4" height="7" rx="1.5" fill="#cbd5e1" />
                <rect x="29.5" y="19" width="4" height="7" rx="1.5" fill="#cbd5e1" />
                <rect x="9" y="13" width="22" height="19" rx="5.5" fill="#f8fafc" />
                <rect x="12" y="17" width="16" height="8" rx="4" fill="#0f172a" />
                <circle cx="16.5" cy="21" r="1.7" fill="#5eead4" />
                <circle cx="23.5" cy="21" r="1.7" fill="#5eead4" />
                <path d="M17 28.500h6" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
            </g>
        )}
        {index === 3 && (
            <g>
                <circle cx="20" cy="23" r="9.5" fill="#fde9c8" />
                <path d="M10 18.500a10 10 0 0 1 20 0z" fill="#dc2626" />
                <path d="M19 16.500h14a2 2 0 0 1 0 3.500H19z" fill="#991b1b" />
                <path d="M12.5 22h15v1.500a3 3 0 0 1-3 2.500h-1a3 3 0 0 1-3-2.500h-1a3 3 0 0 1-3 2.500h-1a3 3 0 0 1-3-2.500z" fill="#111827" />
                <path d="M17.5 29c1.8 1 3.8.8 5.5-.8" fill="none" stroke="#1f2937" strokeWidth="1.4" strokeLinecap="round" />
            </g>
        )}
    </svg>
);

const MenuBotAvatar = ({ index, className = '' }) => (
    <span className={`rounded-full overflow-hidden bg-gradient-to-br shrink-0 block ${MENU_BOT_GRADIENTS[index]} ${className}`}>
        <MenuBotFace index={index} />
    </span>
);

const MenuFieldLabel = ({ children, value }) => (
    <div className="flex items-center justify-between mb-1.5">
        <span className="text-yellow-200/75 text-[11px] font-bold uppercase tracking-widest">{children}</span>
        {value && <span className="text-xs font-black text-yellow-300">{value}</span>}
    </div>
);

// Einstellungen für das Offline-Spiel (Desktop-Spalte und Mobil-Fenster)
const MenuOfflineConfig = ({ lang, botCount, setBotCount, difficulty, setDifficulty, isBlitz, setIsBlitz, isVIP, isTestMode, setIsTestMode, onStart, onBack }) => {
    const de = lang === 'de';
    const opponentsText = (n) => de ? `${n} Gegner` : `${n} ${n === 1 ? 'opponent' : 'opponents'}`;

    return (
        <div className="flex flex-col gap-3.5 lg:gap-4 pb-1">
            {/* Sitzplätze der Gegner */}
            <div>
                <MenuFieldLabel value={opponentsText(botCount)}>{de ? 'Wer spielt mit?' : "Who's playing?"}</MenuFieldLabel>
                <div role="group" aria-label={window.TRANSLATIONS[lang].botsLabel} className="grid grid-cols-4 gap-1 p-1.5 rounded-2xl bg-black/35 border border-white/10">
                    {BOT_NAMES.map((name, i) => {
                        const seat = i + 1;
                        const taken = seat <= botCount;
                        return (
                            <button
                                key={name}
                                type="button"
                                onClick={() => setBotCount(seat)}
                                aria-pressed={botCount === seat}
                                aria-label={`${opponentsText(seat)}: ${BOT_NAMES.slice(0, seat).join(', ')}`}
                                className="group min-w-0 flex flex-col items-center gap-1 py-1.5 rounded-xl transition-colors hover:bg-white/[0.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/70"
                            >
                                {taken ? (
                                    <MenuBotAvatar index={i} className="w-11 h-11 lg:w-12 lg:h-12 ring-2 ring-yellow-400/80 shadow-[0_4px_12px_rgba(0,0,0,0.45)]" />
                                ) : (
                                    <span className="w-11 h-11 lg:w-12 lg:h-12 rounded-full border-2 border-dashed border-white/25 text-white/40 flex items-center justify-center transition-colors group-hover:border-yellow-400/60 group-hover:text-yellow-300">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                                            <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                                        </svg>
                                    </span>
                                )}
                                <span className={`text-[11px] leading-tight font-bold truncate max-w-full ${taken ? 'text-white' : 'text-white/40'}`}>
                                    {taken ? name : (de ? 'Frei' : 'Free')}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Bot-Stärke */}
            <div>
                <MenuFieldLabel>{de ? 'Bot-Stärke' : 'Bot Difficulty'}</MenuFieldLabel>
                <div role="group" aria-label={de ? 'Bot-Stärke' : 'Bot Difficulty'} className="grid grid-cols-3 gap-2">
                    {MENU_DIFFICULTIES.map(tier => {
                        const active = difficulty === tier.id;
                        return (
                            <button
                                key={tier.id}
                                type="button"
                                onClick={() => setDifficulty(tier.id)}
                                aria-pressed={active}
                                className={`py-2 px-1 rounded-xl transition-all border flex flex-col items-center gap-0.5 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/70 ${active ? tier.activeClass : 'bg-black/35 border-white/10 hover:bg-white/[0.08] hover:border-white/25 text-gray-300'}`}
                            >
                                <DifficultyIcon level={tier.level} active={active} id={tier.id} />
                                <span className="text-xs font-black tracking-wide leading-tight mt-0.5">{de ? tier.de : tier.en}</span>
                                <span className="text-[10px] opacity-70 leading-tight">{de ? tier.subDe : tier.subEn}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Spieltempo: Klassik vs Blitz (15s) */}
            <div>
                <MenuFieldLabel>{de ? 'Spielmodus' : 'Game Mode'}</MenuFieldLabel>
                <div role="group" aria-label={de ? 'Spielmodus' : 'Game Mode'} className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/35 border border-white/10">
                    <button
                        type="button"
                        onClick={() => setIsBlitz(false)}
                        aria-pressed={!isBlitz}
                        className={`py-2 rounded-lg text-xs font-black tracking-wide transition-all flex items-center justify-center gap-1.5 ${!isBlitz ? 'bg-gradient-to-b from-yellow-300 to-yellow-500 text-black shadow-md' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                    >
                        <MenuCardsIcon />
                        <span>{de ? 'Klassik' : 'Classic'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsBlitz(true)}
                        aria-pressed={isBlitz}
                        className={`py-2 rounded-lg text-xs font-black tracking-wide transition-all flex items-center justify-center gap-1.5 ${isBlitz ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-black shadow-md' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                    >
                        <MenuBoltIcon />
                        <span>Blitz (15s)</span>
                    </button>
                </div>
            </div>

            {/* Entwicklermodus (nur für Stef) */}
            {isVIP && (
                <button
                    type="button"
                    onClick={() => setIsTestMode(!isTestMode)}
                    aria-pressed={isTestMode}
                    className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between gap-3 transition-all text-left ${isTestMode ? 'bg-yellow-500/15 border-yellow-400/55' : 'bg-black/30 border-white/10 hover:bg-white/[0.06]'}`}
                >
                    <span className="flex flex-col">
                        <span className="text-yellow-300 font-black text-xs uppercase tracking-wider">{window.TRANSLATIONS[lang].testModeLabel}</span>
                        <span className="text-gray-300/75 text-[10px] mt-0.5 leading-tight">{window.TRANSLATIONS[lang].testModeDesc}</span>
                    </span>
                    <span className={`w-10 h-6 rounded-full p-0.5 shrink-0 transition-colors ${isTestMode ? 'bg-yellow-400' : 'bg-white/15'}`}>
                        <span className={`block w-5 h-5 rounded-full bg-white shadow-md transition-transform ${isTestMode ? 'translate-x-4' : 'translate-x-0'}`}></span>
                    </span>
                </button>
            )}

            <div className="flex flex-col gap-3 shrink-0 pt-0.5">
                <button type="button" onClick={onStart} className="btn-emerald w-full py-3.5 font-black rounded-xl text-base uppercase tracking-widest">
                    {window.TRANSLATIONS[lang].startGame}
                </button>
                {onBack && (
                    <button type="button" onClick={onBack} className="btn-back-elegant w-full justify-center text-xs">
                        <span className="text-base leading-none">←</span> {window.TRANSLATIONS[lang].backToMenu}
                    </button>
                )}
            </div>
        </div>
    );
};

const MENU_PREVIEW_CARDS = [
    { id: 'op_1', hidden: true, rot: -14, y: 14, z: 10, dur: '4.8s', delay: '0s' },
    { id: 'op_2', suit: 'None', rank: 'Joker', variant: 0, rot: 0, y: -8, z: 25, highlight: true, dur: '4.2s', delay: '-1.4s' },
    { id: 'op_3', suit: 'Spades', rank: 'A', rot: 14, y: 14, z: 10, dur: '5.1s', delay: '-2.6s' }
];

// Desktop-Vorschau: der Tisch, wie er gleich aussieht (Gegner oben, Karten in der Mitte, du unten)
const MenuTablePreview = ({ lang, playerName, botCount, difficulty, isBlitz }) => {
    const de = lang === 'de';
    const tier = MENU_DIFFICULTIES.find(t => t.id === difficulty) || MENU_DIFFICULTIES[1];
    const me = playerName || (de ? 'Du' : 'You');

    return (
        <div className="relative flex flex-col items-center w-full max-w-[600px] animate-fade-in">
            <div className="absolute inset-x-0 top-9 bottom-14 rounded-[50%] bg-black/25 border-2 border-yellow-400/25 shadow-[inset_0_0_60px_rgba(0,0,0,0.55)] pointer-events-none"></div>

            <div className="relative flex items-start justify-center gap-5 xl:gap-8">
                {BOT_NAMES.slice(0, botCount).map((name, i) => {
                    const offset = botCount === 1 ? 0 : (i / (botCount - 1)) * 2 - 1;
                    return (
                        <div key={name} className="w-20" style={{ transform: `translateY(${Math.round(offset * offset * 26)}px)` }}>
                            <div className="flex flex-col items-center gap-1.5 animate-pop">
                                <MenuBotAvatar index={i} className="w-16 h-16 xl:w-[4.5rem] xl:h-[4.5rem] ring-2 ring-white/30 shadow-[0_10px_24px_rgba(0,0,0,0.55)]" />
                                <span className="text-sm font-bold text-white leading-tight drop-shadow-md">{name}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="relative flex items-end justify-center mt-12 mb-8">
                <div className="absolute -inset-x-16 -inset-y-6 rounded-full bg-yellow-400/[0.08] blur-3xl pointer-events-none animate-aura-pulse"></div>
                {MENU_PREVIEW_CARDS.map((c, idx) => (
                    <div
                        key={c.id}
                        className={`hero-showcase-card animate-hero-breathe relative cursor-default ${idx > 0 ? '-ml-4 xl:-ml-5' : ''}`}
                        style={{ '--base-y': `${c.y}px`, '--base-rot': `${c.rot}deg`, '--breathe-dur': c.dur, '--breathe-delay': c.delay, zIndex: c.z }}
                    >
                        <Card
                            card={c}
                            hidden={!!c.hidden}
                            disabled={true}
                            holo={!c.hidden}
                            className={c.highlight ? 'ring-2 ring-yellow-400/75 shadow-[0_22px_50px_rgba(250,204,21,0.28)]' : 'shadow-[0_22px_45px_rgba(0,0,0,0.85)]'}
                        />
                    </div>
                ))}
            </div>

            <div className="relative flex flex-col items-center gap-1.5">
                <span className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-300 to-amber-600 text-black font-black text-2xl flex items-center justify-center ring-2 ring-yellow-300 shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
                    {me[0].toUpperCase()}
                </span>
                <span className="text-sm font-black text-yellow-200 leading-tight max-w-[200px] truncate">{me}</span>
            </div>

            <div className="relative mt-4 inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-black/45 border border-yellow-400/30">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-gray-100">
                    <DifficultyIcon level={tier.level} active={true} id={tier.id} />
                    {de ? tier.de : tier.en}
                </span>
                <span className="w-px h-3.5 bg-white/20"></span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${isBlitz ? 'text-amber-300' : 'text-gray-100'}`}>
                    {isBlitz ? <MenuBoltIcon /> : <MenuCardsIcon />}
                    {isBlitz ? 'Blitz (15s)' : (de ? 'Klassik' : 'Classic')}
                </span>
            </div>
        </div>
    );
};

const DESKTOP_BG_CARDS = [
    { id: 'dbg_1', hidden: true, top: '7%', left: '3%', rot: -20, opacity: 0.2, scale: 0.85, dur: '16s', delay: '-2s' },
    { id: 'dbg_2', suit: 'Hearts', rank: '10', bottom: '8%', left: '5%', rot: 16, opacity: 0.16, scale: 0.82, dur: '19s', delay: '-7s' },
    { id: 'dbg_3', suit: 'Spades', rank: 'A', top: '6%', right: '26%', rot: 14, opacity: 0.15, scale: 0.78, dur: '17s', delay: '-4s' },
    { id: 'dbg_4', hidden: true, top: '14%', right: '-1.5%', rot: -22, opacity: 0.22, scale: 0.9, dur: '15s', delay: '-9s' },
    { id: 'dbg_5', suit: 'Diamonds', rank: '2', bottom: '12%', right: '24%', rot: -15, opacity: 0.14, scale: 0.8, dur: '21s', delay: '-5s' },
    { id: 'dbg_6', hidden: true, bottom: '-3%', right: '4%', rot: 20, opacity: 0.2, scale: 0.88, dur: '18s', delay: '-11s' }
];

const AppContent = () => {
    const [urlRoomCode, setUrlRoomCode] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('room');
    });

    const [gameState, setGameState] = useState(() => {
        const defaultState = { phase: 'menu', language: 'de', players: [], deck: [], playPile: [], currentPlayerIndex: 0, history: [], forcedUnder7: false, turnCounter: 0, isTestMode: false, difficulty: 'normal', roomCode: null, isOnline: false };
        try {
            const params = new URLSearchParams(window.location.search);
            if (params.get('room')) return defaultState;
            const saved = sessionStorage.getItem('shithead_saved_game');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed && (parsed.phase === 'setup' || parsed.phase === 'playing' || parsed.phase === 'finished')) {
                    // Alten Banner/Burn nach einem Reload nicht erneut abspielen
                    return { ...parsed, tableBanner: null, burningPile: [] };
                }
            }
        } catch (e) {}
        return defaultState;
    });

    const [menuScreen, setMenuScreen] = useState('home');
    const [showMultiplayer, setShowMultiplayer] = useState(false);
    const [rejoinRoomCode, setRejoinRoomCode] = useState(null);
    const [showSettings, setShowSettings] = useState(false);
    const [showRulesModal, setShowRulesModal] = useState(false);
    const [playerName, setPlayerName] = useState(() => {
        try { return sessionStorage.getItem('shithead_player_name') || ""; } catch (e) { return ""; }
    });
    const [nameShake, setNameShake] = useState(false);
    // Nach einem Reload mitten in einer Offline-Partie deren Einstellungen für "Neues Spiel" übernehmen
    const restoredOffline = gameState.phase !== 'menu' && !gameState.isOnline;
    const [botCount, setBotCount] = useState(() => restoredOffline ? Math.max(1, Math.min(BOT_NAMES.length, gameState.players.length - 1)) : 3);
    const [difficulty, setDifficulty] = useState(() => (restoredOffline && gameState.difficulty) || "normal");
    const [isBlitz, setIsBlitz] = useState(() => restoredOffline && !!gameState.isBlitz);
    const [isTestMode, setIsTestMode] = useState(() => restoredOffline && !!gameState.isTestMode);
    const [menuNotice, setMenuNotice] = useState(null); // 'start_failed' | 'no_connection' | null

    const nameInputRef = useRef(null);
    const offlineBtnRef = useRef(null);
    const prevPhaseRef = useRef(gameState.phase);
    const startTimerRef = useRef(null); // läuft, solange ein Spielstart geplant ist
    const onlineStartRef = useRef(null); // { players, dealerId } während phase 'loading'

    React.useEffect(() => {
        if (prevPhaseRef.current !== 'menu' && gameState.phase === 'menu') {
            setMenuScreen('home');
        }
        if (prevPhaseRef.current !== 'finished' && gameState.phase === 'finished' && window.ShitheadSFX && window.ShitheadSFX.win) {
            window.ShitheadSFX.win();
        }
        prevPhaseRef.current = gameState.phase;
    }, [gameState.phase]);

    React.useEffect(() => {
        if (window.ShitheadSFX && window.ShitheadSFX.setLobbyMusicActive) {
            window.ShitheadSFX.setLobbyMusicActive(true);
        }
    }, [gameState.phase]);

    React.useEffect(() => {
        const unlockAudio = () => {
            if (window.ShitheadSFX && window.ShitheadSFX.unlock) {
                window.ShitheadSFX.unlock();
            }
        };
        window.addEventListener('pointerdown', unlockAudio, { once: true });
        window.addEventListener('keydown', unlockAudio, { once: true });
        return () => {
            window.removeEventListener('pointerdown', unlockAudio);
            window.removeEventListener('keydown', unlockAudio);
        };
    }, []);

    const lang = gameState.language || 'de';
    const normalizedName = playerName.trim().toLowerCase();
    const isVIP = normalizedName === 'stef';

    React.useEffect(() => {
        if (!isVIP && isTestMode) {
            setIsTestMode(false);
        }
    }, [isVIP, isTestMode]);

    React.useEffect(() => {
        try {
            if (playerName.trim()) sessionStorage.setItem('shithead_player_name', playerName.trim());
        } catch (e) {}
    }, [playerName]);

    React.useEffect(() => {
        try {
            if (gameState.phase === 'setup' || gameState.phase === 'playing' || gameState.phase === 'finished') {
                sessionStorage.setItem('shithead_saved_game', JSON.stringify(gameState));
            } else if (gameState.phase === 'menu') {
                sessionStorage.removeItem('shithead_saved_game');
            }
        } catch (e) {}
    }, [gameState]);

    React.useEffect(() => {
        const bg = localStorage.getItem('shithead_table_bg') || 'red';
        document.body.setAttribute('data-table-bg', bg);
        const cardBg = localStorage.getItem('shithead_card_design') || 'red';
        document.body.setAttribute('data-card-design', cardBg);
        const jokerDesign = localStorage.getItem('shithead_joker_design') || 'origami';
        document.body.setAttribute('data-joker-design', jokerDesign);
        window.dispatchEvent(new Event('settingsChanged'));
    }, []);

    React.useEffect(() => {
        if (urlRoomCode) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, [urlRoomCode]);

    const latestGameStateRef = useRef(gameState);
    latestGameStateRef.current = gameState;

    // Automatische Wiederverbindung nach Seiten-Reload (F5) UND nach Verbindungsabbrüchen im Online-Spiel
    React.useEffect(() => {
        if (!gameState.isOnline || !gameState.roomCode || gameState.phase === 'menu') return;
        if (window.location.protocol === 'file:' || !window.io) return;

        if (!window.gameSocket || !window.gameSocket.io) {
            window.gameSocket = window.io(window.location.origin, {
                transports: ['websocket', 'polling']
            });
        } else if (window.gameSocket.disconnected) {
            window.gameSocket.connect();
        }

        const s = window.gameSocket;
        const attemptRejoin = () => {
            const cid = window.getClientId ? window.getClientId() : null;
            const current = latestGameStateRef.current;
            const mePlayer = current.players?.find(p => p.id === 'player');
            s.emit('rejoin_active_game', {
                roomCode: gameState.roomCode,
                clientId: cid,
                playerName: mePlayer?.name || playerName
            });
        };

        if (s.connected) attemptRejoin();

        // Bei jedem Reconnect bekommt der Socket eine neue ID -> Platz am Tisch erneut beanspruchen
        let isFirstConnect = !s.connected;
        const onConnect = () => {
            const isReconnect = !isFirstConnect;
            isFirstConnect = false;
            if (isReconnect && latestGameStateRef.current.phase === 'finished') return; // Endstand stehen lassen
            attemptRejoin();
        };
        s.on('connect', onConnect);

        return () => {
            s.off('connect', onConnect);
        };
    }, [gameState.isOnline, gameState.roomCode]);

    React.useEffect(() => {
        if (gameState.isOnline && window.gameSocket) {
            const onGameStateUpdate = (newState) => {
                if (newState.burningPile?.length > 0 && window.ShitheadSFX) window.ShitheadSFX.burn();
                setGameState(prev => {
                    if (
                        prev.phase === 'playing' &&
                        newState.phase === 'playing' &&
                        prev.roomCode === newState.roomCode &&
                        typeof newState.turnCounter === 'number' &&
                        typeof prev.turnCounter === 'number' &&
                        newState.turnCounter <= prev.turnCounter
                    ) {
                        return prev;
                    }
                    const mappedState = { ...newState };
                    mappedState.players = newState.players.map(p => {
                        let newP = { ...p };
                        if (newP.id === 'player') newP.id = newP.realId;
                        if (newP.realId === window.gameSocket.id) newP.id = 'player';
                        return newP;
                    });
                    // Sprache ist eine lokale Einstellung und darf nicht vom Mitspieler überschrieben werden
                    const hasBurn = Array.isArray(newState.burningPile) && newState.burningPile.length > 0;
                    const merged = {
                        ...prev,
                        ...mappedState,
                        language: prev.language,
                        burningPile: hasBurn ? newState.burningPile : (prev.burningPile || [])
                    };
                    return window.sanitizeGameState ? window.sanitizeGameState(merged) : merged;
                });
            };

            const onRejoinSuccess = (data) => {
                if (data.roomPhase === 'lobby') {
                    setRejoinRoomCode(data.roomCode);
                    setShowMultiplayer(true);
                    setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                    return;
                }
                if (data.gameState) {
                    setGameState(prev => {
                        const mapped = { ...data.gameState };
                        mapped.players = (data.gameState.players || []).map(p => {
                            let newP = { ...p };
                            if (newP.realId === data.newSocketId || newP.id === data.newSocketId || newP.realId === data.oldSocketId) {
                                newP.id = 'player';
                                newP.realId = data.newSocketId;
                            } else if (newP.id === 'player') {
                                newP.id = newP.realId;
                            }
                            return newP;
                        });
                        const merged = { ...prev, ...mapped, language: prev.language, burningPile: [], isOnline: true, roomCode: data.roomCode };
                        return window.sanitizeGameState ? window.sanitizeGameState(merged) : merged;
                    });
                } else {
                    setGameState(prev => ({
                        ...prev,
                        players: prev.players.map(p => p.id === 'player' ? { ...p, realId: data.newSocketId } : p)
                    }));
                }
            };

            const onRejoinFailed = () => {
                try { sessionStorage.removeItem('shithead_saved_game'); } catch (e) {}
                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
            };

            const onPlayerReconnected = ({ oldPlayerId, newPlayerId }) => {
                setGameState(prev => ({
                    ...prev,
                    players: prev.players.map(p => {
                        if (p.realId === oldPlayerId || p.id === oldPlayerId) {
                            return {
                                ...p,
                                id: p.id === 'player' ? 'player' : newPlayerId,
                                realId: newPlayerId
                            };
                        }
                        return p;
                    })
                }));
            };

            const onKicked = () => {
                try { sessionStorage.removeItem('shithead_saved_game'); } catch (e) {}
                setShowMultiplayer(false);
                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                alert(lang === 'de' ? "Du wurdest aus der Lobby entfernt." : "You have been kicked from the lobby.");
            };

            const onKickedInactivity = () => {
                try { sessionStorage.removeItem('shithead_saved_game'); } catch (e) {}
                setShowMultiplayer(false);
                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                alert(lang === 'de' ? "Du wurdest wegen Inaktivität gekickt." : "You were kicked for inactivity.");
            };

            window.gameSocket.on('gamestate_updated', onGameStateUpdate);
            window.gameSocket.on('rejoin_success', onRejoinSuccess);
            window.gameSocket.on('rejoin_failed', onRejoinFailed);
            window.gameSocket.on('player_reconnected', onPlayerReconnected);
            window.gameSocket.on('kicked', onKicked);
            window.gameSocket.on('kicked_inactivity', onKickedInactivity);

            return () => {
                window.gameSocket.off('gamestate_updated', onGameStateUpdate);
                window.gameSocket.off('rejoin_success', onRejoinSuccess);
                window.gameSocket.off('rejoin_failed', onRejoinFailed);
                window.gameSocket.off('player_reconnected', onPlayerReconnected);
                window.gameSocket.off('kicked', onKicked);
                window.gameSocket.off('kicked_inactivity', onKickedInactivity);
            };
        }
    }, [gameState.isOnline, lang]);

    // Online-Start absichern: Kommt kein Spielstand vom Geber, zurück ins Menü statt endlos zu laden
    React.useEffect(() => {
        if (gameState.phase !== 'loading' || !gameState.isOnline || !window.gameSocket) return;
        const s = window.gameSocket;

        const abortStart = () => {
            if (latestGameStateRef.current.phase !== 'loading') return;
            if (startTimerRef.current) clearTimeout(startTimerRef.current);
            startTimerRef.current = null;
            s.emit('leave_lobby');
            setMenuNotice('start_failed');
            setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
        };

        const onLeftWhileLoading = ({ playerId } = {}) => {
            const start = onlineStartRef.current;
            if (!start) return;
            start.players = start.players.filter(p => p.id !== playerId);
            if (playerId === start.dealerId || start.players.length < 2) abortStart();
        };

        const onReconnectWhileLoading = ({ oldPlayerId, newPlayerId } = {}) => {
            const start = onlineStartRef.current;
            if (!start) return;
            start.players = start.players.map(p => p.id === oldPlayerId ? { ...p, id: newPlayerId } : p);
            if (start.dealerId === oldPlayerId) start.dealerId = newPlayerId;
        };

        s.on('player_left_game', onLeftWhileLoading);
        s.on('player_reconnected', onReconnectWhileLoading);
        const timer = setTimeout(abortStart, 15000);

        return () => {
            clearTimeout(timer);
            s.off('player_left_game', onLeftWhileLoading);
            s.off('player_reconnected', onReconnectWhileLoading);
        };
    }, [gameState.phase, gameState.isOnline]);

    React.useEffect(() => {
        if (!menuNotice) return;
        const timer = setTimeout(() => setMenuNotice(null), 9000);
        return () => clearTimeout(timer);
    }, [menuNotice]);

    const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
    React.useEffect(() => {
        const mq = window.matchMedia('(min-width: 1024px)');
        const onChange = (e) => setIsDesktop(e.matches);
        setIsDesktop(mq.matches);
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else mq.addListener(onChange);
        return () => {
            if (mq.removeEventListener) mq.removeEventListener('change', onChange);
            else mq.removeListener(onChange);
        };
    }, []);

    const handleNameSubmit = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const trimmed = playerName.trim();
        if (!trimmed) {
            setNameShake(true);
            setTimeout(() => setNameShake(false), 420);
            if (nameInputRef.current) nameInputRef.current.focus();
            return;
        }
        setPlayerName(trimmed);
        try { sessionStorage.setItem('shithead_player_name', trimmed); } catch (err) {}

        if (urlRoomCode) {
            setShowMultiplayer(true);
            return;
        }

        if (nameInputRef.current) nameInputRef.current.blur();
        if (offlineBtnRef.current) {
            setTimeout(() => offlineBtnRef.current && offlineBtnRef.current.focus(), 50);
        }
    };

    const startOfflineGame = () => {
        if (playerName.trim() === "" || startTimerRef.current) return;
        setMenuNotice(null);
        setGameState(prev => ({ ...prev, phase: 'loading', isOnline: false, roomCode: null, tableBanner: null, burningPile: [], isWaitingForOthers: false }));

        startTimerRef.current = setTimeout(() => {
            startTimerRef.current = null;
            const deck = generateDeck(botCount + 1);
            let players = [{ id: 'player', name: playerName.trim(), isBot: false, index: 0, hand: [], faceDown: [], faceUp: [], finishedRank: null }];
            for (let i = 0; i < botCount; i++) players.push({ id: `bot_${i}`, name: BOT_NAMES[i], isBot: true, index: i + 1, hand: [], faceDown: [], faceUp: [], finishedRank: null });

            players.forEach(p => {
                for (let i = 0; i < 3; i++) p.faceDown.push(deck.pop());
            });

            if (isTestMode && isVIP) {
                const specialRanks = ['2', '5', '7', '8', '10', 'Joker'];
                let godHand = [];
                specialRanks.forEach(rank => {
                    const cardIdx = deck.findIndex(c => c.rank === rank);
                    if (cardIdx !== -1) {
                        godHand.push(deck.splice(cardIdx, 1)[0]);
                    }
                });
                if (deck.length > 0) godHand.push(deck.pop());
                players[0].hand = godHand;

                for (let i = 1; i < players.length; i++) {
                    for (let j = 0; j < 7; j++) {
                        players[i].hand.push(deck.pop());
                    }
                }
            } else {
                players.forEach(p => {
                    for (let i = 0; i < 7; i++) p.hand.push(deck.pop());
                });
            }

            const startIndex = Math.floor(Math.random() * players.length);
            const starterLog = players[startIndex].id === 'player'
                ? `${window.TRANSLATIONS[lang].logYouTurn}`
                : `${players[startIndex].name} ${window.TRANSLATIONS[lang].logTurn}`;

            setGameState(prev => ({
                ...prev,
                phase: 'setup',
                players,
                deck,
                playPile: [],
                currentPlayerIndex: startIndex,
                history: [window.TRANSLATIONS[lang].logDistributed, starterLog],
                forcedUnder7: false,
                turnCounter: 0,
                isTestMode: isTestMode && isVIP,
                difficulty: difficulty,
                isBlitz: isBlitz,
                isOnline: false,
                roomCode: null
            }));
        }, 1200);
    };

    const startOnlineGame = (lobbyPlayers, activeRoomCode) => {
        setShowMultiplayer(false);
        setRejoinRoomCode(null);
        setUrlRoomCode(null);

        const startId = window.gameSocket?.id;
        if (!startId || !lobbyPlayers || lobbyPlayers.length < 2) {
            setMenuNotice('no_connection');
            return;
        }

        const isDealer = lobbyPlayers[0].id === startId;
        onlineStartRef.current = { players: lobbyPlayers, dealerId: lobbyPlayers[0].id };
        setMenuNotice(null);
        // Reste der letzten Partie entfernen, sonst laufen alter Banner, Burn oder Wartestatus weiter
        setGameState(prev => ({ ...prev, phase: 'loading', isOnline: true, roomCode: activeRoomCode, tableBanner: null, burningPile: [], isBlitz: false, isWaitingForOthers: false }));

        if (startTimerRef.current) clearTimeout(startTimerRef.current);
        startTimerRef.current = null;

        if (isDealer) {
            startTimerRef.current = setTimeout(() => {
                startTimerRef.current = null;
                if (latestGameStateRef.current.phase !== 'loading') return;
                const deck = generateDeck();
                const myId = window.gameSocket.id || startId;

                let players = onlineStartRef.current.players.map((p, index) => {
                    const isMe = p.id === startId || p.id === myId;
                    return {
                        id: isMe ? 'player' : p.id,
                        realId: isMe ? myId : p.id,
                        name: p.name,
                        isBot: false,
                        isHost: !!p.isHost,
                        index: index,
                        hand: [], faceDown: [], faceUp: [], finishedRank: null
                    };
                });

                players.forEach(p => {
                    for (let i = 0; i < 3; i++) p.faceDown.push(deck.pop());
                    for (let i = 0; i < 7; i++) p.hand.push(deck.pop());
                });

                const newState = {
                    phase: 'setup',
                    language: lang,
                    players,
                    deck,
                    playPile: [],
                    currentPlayerIndex: 0,
                    history: [window.TRANSLATIONS[lang].logDistributed],
                    forcedUnder7: false,
                    turnCounter: 0,
                    isTestMode: false,
                    difficulty: 'normal',
                    isBlitz: false,
                    tableBanner: null,
                    burningPile: [],
                    isOnline: true,
                    roomCode: activeRoomCode
                };

                setGameState(prev => ({ ...prev, ...newState }));
                window.gameSocket.emit("update_gamestate", { newState });
            }, 1200);
        }
    };

    const handleLanguageChange = (newLang) => {
        setGameState(prev => ({ ...prev, language: newLang }));
    };

    let currentView = null;

    if (gameState.phase === 'loading') {
        currentView = (
            <div className="bg-game flex flex-col items-center justify-center h-[100dvh] w-full p-4 z-50 relative overflow-hidden">
                <div className="modal-velvet rounded-[2rem] px-10 py-10 sm:px-14 sm:py-12 flex flex-col items-center text-center animate-pop max-w-sm w-full">
                    <div className="mb-5 animate-gentle-bob w-16 h-24 sm:w-20 sm:h-28 rounded-xl overflow-hidden shadow-xl flex items-center justify-center">
                        <JokerFaceSVG className="w-full h-full object-cover rounded-xl" variant={0} />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500 tracking-[0.18em] uppercase">
                        {window.TRANSLATIONS[lang].loading}
                    </h2>
                    <p className="text-gray-300/75 text-xs sm:text-sm font-medium mt-1.5">
                        {lang === 'de' ? 'Karten werden gemischt...' : 'Shuffling cards...'}
                    </p>
                    <div className="mt-6 w-48 h-1.5 rounded-full bg-white/10 overflow-hidden relative">
                        <div className="absolute inset-y-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-yellow-400 to-transparent animate-loading-sweep"></div>
                    </div>
                </div>
            </div>
        );
    } else if (gameState.phase === 'menu') {
        const isNameValid = playerName.trim().length > 0;
        const offlineConfigProps = {
            lang, botCount, setBotCount, difficulty, setDifficulty, isBlitz, setIsBlitz,
            isVIP, isTestMode, setIsTestMode, onStart: startOfflineGame
        };

        const renderNameForm = () => (
            <form onSubmit={handleNameSubmit} className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="player-name-input" className="text-yellow-200/75 text-[11px] font-bold uppercase tracking-widest">
                        {window.TRANSLATIONS[lang].nameLabel}
                    </label>
                    {isVIP && (
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 animate-fade-in">
                            Dev
                        </span>
                    )}
                </div>

                <div className={`relative flex items-center ${nameShake ? 'animate-shake' : ''}`}>
                    <input
                        id="player-name-input"
                        ref={nameInputRef}
                        type="text"
                        maxLength={20}
                        autoComplete="nickname"
                        enterKeyHint={urlRoomCode ? 'go' : 'done'}
                        placeholder={lang === 'de' ? "Dein Name..." : "Your name..."}
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-black/45 border-2 border-white/15 focus:border-yellow-400 focus:bg-black/65 text-white focus:outline-none transition-all text-base font-semibold placeholder-gray-500 shadow-inner"
                    />
                </div>
            </form>
        );

        currentView = (
            <div className="bg-menu flex flex-col items-center justify-center h-[100dvh] w-full z-10 relative overflow-hidden pt-safe pb-safe">

                {showMultiplayer && !isDesktop && (
                    <MultiplayerOverlay
                        onClose={() => { setShowMultiplayer(false); setRejoinRoomCode(null); }}
                        playerName={playerName.trim()}
                        lang={lang}
                        onStartGame={(players, code) => startOnlineGame(players, code)}
                        initialJoinCode={urlRoomCode}
                        rejoinRoomCode={rejoinRoomCode}
                    />
                )}

                {showSettings && (
                    <window.SettingsModalBox
                        onClose={() => setShowSettings(false)}
                        lang={lang}
                        setShowRulesModal={setShowRulesModal}
                        onChangeLanguage={handleLanguageChange}
                    />
                )}
                {showRulesModal && <window.RulesModalBox setShowRulesModal={setShowRulesModal} lang={lang} />}

                {menuNotice && (
                    <div className="absolute inset-x-0 top-16 z-[1000] flex justify-center px-4 pointer-events-none">
                        <div role="alert" className="modal-velvet pointer-events-auto rounded-xl px-4 py-3 max-w-md flex items-center gap-3 text-sm font-semibold text-yellow-100 animate-pop">
                            <span>
                                {menuNotice === 'start_failed'
                                    ? (lang === 'de' ? 'Das Spiel konnte nicht starten, weil ein Mitspieler die Verbindung verloren hat. Bitte öffnet eine neue Lobby.' : 'The game could not start because a player lost connection. Please open a new lobby.')
                                    : (lang === 'de' ? 'Keine Verbindung zum Server. Online spielen geht nur über die Server-Adresse.' : 'No connection to the server. Online play only works via the server address.')}
                            </span>
                            <button type="button" onClick={() => setMenuNotice(null)} aria-label={lang === 'de' ? 'Meldung schließen' : 'Dismiss message'} className="shrink-0 p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                                    <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </button>
                        </div>
                    </div>
                )}

                {/* ================= DESKTOP TITLE SCREEN ================= */}
                {isDesktop ? (
                <div className="flex w-full h-full relative z-20 title-spotlight overflow-hidden">
                    {/* Atmosphärische schwebende Hintergrund-Karten rund um den Tisch */}
                    {DESKTOP_BG_CARDS.map((c) => (
                        <div
                            key={c.id}
                            className="absolute animate-float-slow pointer-events-none select-none"
                            style={{
                                top: c.top,
                                bottom: c.bottom,
                                left: c.left,
                                right: c.right,
                                opacity: c.opacity,
                                '--start-rot': `${c.rot}deg`,
                                '--float-dist': '22px',
                                '--float-time': c.dur,
                                animationDelay: c.delay
                            }}
                        >
                            <div style={{ transform: `scale(${c.scale})` }}>
                                <Card card={c} hidden={!!c.hidden} disabled={true} className="shadow-[0_20px_40px_rgba(0,0,0,0.65)]" />
                            </div>
                        </div>
                    ))}

                    {showMultiplayer ? (
                        <MultiplayerOverlay
                            frameless={true}
                            onClose={() => { setShowMultiplayer(false); setRejoinRoomCode(null); }}
                            playerName={playerName.trim()}
                            lang={lang}
                            onStartGame={(players, code) => startOnlineGame(players, code)}
                            initialJoinCode={urlRoomCode}
                            rejoinRoomCode={rejoinRoomCode}
                        />
                    ) : (
                    <div className="w-full h-full max-w-[1520px] mx-auto px-12 xl:px-20 py-10 flex items-center gap-12 xl:gap-20 relative">

                        {/* Linke Spalte: Vertikal zentriertes PC-Game-Menü */}
                        <aside className={`${menuScreen === 'offline' ? 'w-[380px] xl:w-[440px]' : 'w-[340px] xl:w-[380px]'} max-h-full shrink-0 flex flex-col justify-center transition-all duration-300`}>
                            {menuScreen === 'home' ? (
                                <div className="flex flex-col gap-5 animate-fade-in">
                                    {/* Kompakter Spielername-Block */}
                                    <form onSubmit={handleNameSubmit}>
                                        <div className="flex items-center justify-between mb-1.5 px-1">
                                            <label htmlFor="player-name-input" className="text-yellow-200/70 text-[11px] font-bold uppercase tracking-[0.18em]">
                                                {window.TRANSLATIONS[lang].nameLabel}
                                            </label>
                                            {isVIP && (
                                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-300 border border-yellow-400/40">
                                                    Dev
                                                </span>
                                            )}
                                        </div>
                                        <div className={`relative flex items-center ${nameShake ? 'animate-shake' : ''}`}>
                                            <input
                                                id="player-name-input"
                                                ref={nameInputRef}
                                                type="text"
                                                maxLength={20}
                                                autoComplete="nickname"
                                                enterKeyHint={urlRoomCode ? 'go' : 'done'}
                                                placeholder={lang === 'de' ? "Dein Name..." : "Your name..."}
                                                value={playerName}
                                                onChange={(e) => setPlayerName(e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl bg-black/45 border border-white/15 focus:border-yellow-400 focus:bg-black/65 text-white focus:outline-none transition-all text-base font-semibold placeholder-gray-500 shadow-inner backdrop-blur-md"
                                            />
                                        </div>
                                    </form>

                                    {urlRoomCode ? (
                                        <div className="flex flex-col gap-3 animate-pop">
                                            <div className="bg-yellow-500/15 border border-yellow-400/45 p-3.5 rounded-xl text-yellow-300 font-bold text-center text-sm">
                                                {lang === 'de' ? `Einladung in Raum ${urlRoomCode}` : `Invited to room ${urlRoomCode}`}
                                            </div>
                                            <button
                                                onClick={() => setShowMultiplayer(true)}
                                                disabled={!isNameValid}
                                                className={`pc-menu-item text-base ${isNameValid ? 'pc-menu-item-online' : 'opacity-40 cursor-not-allowed text-gray-500'}`}
                                            >
                                                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                                </svg>
                                                <span>{lang === 'de' ? 'Lobby beitreten' : 'Join Lobby'}</span>
                                            </button>
                                            <button onClick={() => setUrlRoomCode(null)} className="text-gray-400 hover:text-white text-xs font-bold uppercase tracking-widest py-1.5 text-left px-4">
                                                {lang === 'de' ? 'Einladung ignorieren' : 'Ignore Invite'}
                                            </button>
                                        </div>
                                    ) : (
                                        <nav className="flex flex-col gap-2">
                                            <button
                                                onClick={() => setShowMultiplayer(true)}
                                                disabled={!isNameValid}
                                                className={`pc-menu-item text-base xl:text-lg ${isNameValid ? 'pc-menu-item-online' : 'opacity-40 cursor-not-allowed text-gray-500 bg-white/[0.02]'}`}
                                            >
                                                <svg className="w-5 h-5 shrink-0 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                <span className="flex-1">Multiplayer</span>
                                                <span className="text-sm opacity-60">→</span>
                                            </button>

                                            <button
                                                ref={offlineBtnRef}
                                                onClick={() => setMenuScreen('offline')}
                                                disabled={!isNameValid}
                                                className={`pc-menu-item text-base xl:text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400/60 ${isNameValid ? 'pc-menu-item-primary' : 'opacity-40 cursor-not-allowed text-gray-500 bg-white/[0.02]'}`}
                                            >
                                                <svg className="w-5 h-5 shrink-0 text-yellow-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span className="flex-1">{lang === 'de' ? 'Offline Modus' : 'Offline Mode'}</span>
                                                <span className="text-sm opacity-60">→</span>
                                            </button>

                                            <div className="h-px bg-white/10 my-2"></div>

                                            <button
                                                onClick={() => setShowRulesModal(true)}
                                                className="pc-menu-item text-sm xl:text-base text-gray-200 hover:text-yellow-200"
                                            >
                                                <svg className="w-5 h-5 shrink-0 text-yellow-400/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                                </svg>
                                                <span>{window.TRANSLATIONS[lang].rulesTitle}</span>
                                            </button>

                                            <button
                                                onClick={() => setShowSettings(true)}
                                                className="pc-menu-item text-sm xl:text-base text-gray-200 hover:text-yellow-200 group"
                                            >
                                                <svg className="w-5 h-5 shrink-0 text-yellow-400/80 group-hover:rotate-45 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                <span>{window.TRANSLATIONS[lang].settingsTitle}</span>
                                            </button>
                                        </nav>
                                    )}
                                </div>
                            ) : (
                                <div className="min-h-0 -mx-3 px-3 py-1 overflow-y-auto overflow-x-hidden custom-scrollbar animate-fade-in">
                                    <button
                                        type="button"
                                        onClick={() => setMenuScreen('home')}
                                        className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 hover:border-yellow-400/60 text-white hover:text-yellow-200 text-xs font-black uppercase tracking-[0.14em] backdrop-blur-md transition-all active:scale-95 mb-3 group"
                                    >
                                        <svg className="w-4 h-4 shrink-0 group-hover:-translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                        </svg>
                                        <span>{window.TRANSLATIONS[lang].backToMenu}</span>
                                    </button>
                                    <h2 className="text-3xl xl:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 uppercase tracking-tight leading-none mb-4">
                                        {lang === 'de' ? 'Offline Modus' : 'Offline Mode'}
                                    </h2>
                                    <MenuOfflineConfig {...offlineConfigProps} />
                                </div>
                            )}
                        </aside>

                        {/* Rechte Bühne: SHITHEAD Titel + Karten-Komposition (oder Tisch-Vorschau im Offline-Modus) */}
                        <section className="flex-1 flex flex-col items-center justify-center relative select-none min-w-0">
                            {menuScreen === 'offline' ? (
                                <MenuTablePreview lang={lang} playerName={playerName.trim()} botCount={botCount} difficulty={difficulty} isBlitz={isBlitz} />
                            ) : (
                                <>
                                    <h1 className="text-7xl xl:text-8xl 2xl:text-[6.25rem] font-black text-center text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-600 drop-shadow-[0_12px_32px_rgba(0,0,0,0.8)] tracking-tight leading-none mb-12 xl:mb-16 pointer-events-none">
                                        SHITHEAD
                                    </h1>

                                    {/* Großzügiger, offener Kartenfächer + Stapel direkt auf dem Filz (interaktiv mit 3D Holo-Tilt!) */}
                                    <div className="relative flex items-center justify-center gap-10 xl:gap-14 py-4">
                                        {/* Sanfter Lichtkegel unter den Karten */}
                                        <div className="absolute -inset-x-20 -inset-y-12 rounded-full bg-yellow-400/[0.08] blur-3xl pointer-events-none animate-aura-pulse"></div>

                                        {/* Schräger Nachziehstapel (zeigt gewähltes Kartenrücken-Design) */}
                                        <div className="relative shrink-0 -rotate-6 hidden xl:block pointer-events-none">
                                            <Card card={{ id: 'ds_1' }} hidden={true} disabled={true} className="shadow-2xl opacity-75" />
                                            <Card card={{ id: 'ds_2' }} hidden={true} disabled={true} className="absolute -top-1.5 -left-1.5 shadow-2xl opacity-90" />
                                            <Card card={{ id: 'ds_3' }} hidden={true} disabled={true} className="absolute -top-3 -left-3 shadow-[0_18px_40px_rgba(0,0,0,0.75)]" />
                                        </div>

                                        {/* Interaktiver 5-Karten-Fächer (zeigt live den gewählten Joker + 3D Holo-Tilt!) */}
                                        <div className="relative flex items-end justify-center pt-6 pb-2">
                                            {[
                                                { id: 'hf_1', suit: 'Diamonds', rank: '2', rot: -16, y: 22, z: 10, dur: '5.2s', delay: '0s' },
                                                { id: 'hf_2', suit: 'Clubs', rank: '7', rot: -8, y: 6, z: 15, dur: '4.6s', delay: '-1.1s' },
                                                { id: 'hf_3', suit: 'None', rank: 'Joker', variant: 0, rot: 0, y: -8, z: 25, highlight: true, dur: '4.2s', delay: '-2.2s' },
                                                { id: 'hf_4', suit: 'Hearts', rank: '10', rot: 8, y: 6, z: 15, dur: '4.8s', delay: '-3.0s' },
                                                { id: 'hf_5', suit: 'Spades', rank: 'A', rot: 16, y: 22, z: 10, dur: '5.4s', delay: '-0.6s' }
                                            ].map((c, idx) => (
                                                <div
                                                    key={c.id}
                                                    className={`hero-showcase-card animate-hero-breathe relative cursor-default ${idx > 0 ? '-ml-4 xl:-ml-5' : ''}`}
                                                    style={{ '--base-y': `${c.y}px`, '--base-rot': `${c.rot}deg`, '--breathe-dur': c.dur, '--breathe-delay': c.delay, zIndex: c.z }}
                                                >
                                                    <Card
                                                        card={c}
                                                        disabled={true}
                                                        holo={true}
                                                        className={`shadow-[0_22px_45px_rgba(0,0,0,0.85)] ${c.highlight ? 'ring-2 ring-yellow-400/75 shadow-[0_22px_50px_rgba(250,204,21,0.28)]' : ''}`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </section>
                    </div>
                    )}

                    {/* Version unten rechts (wie in Skizze) */}
                    <div className="absolute text-white/35 text-xs font-semibold tracking-wider z-30 pointer-events-none select-none"
                         style={{ bottom: 'max(20px, env(safe-area-inset-bottom, 20px))', right: 'max(24px, env(safe-area-inset-right, 24px))' }}>
                        {window.APP_VERSION || "v2.14.0"}
                    </div>
                </div>
                ) : (
                /* ================= MOBILE PORTRAIT / COMPACT MENU (< lg) ================= */
                <div className="flex flex-col items-center justify-center w-full h-full p-3 sm:p-4 relative">
                    <div className="absolute z-[999] pointer-events-auto flex items-center gap-2" style={{ top: 'max(14px, env(safe-area-inset-top, 14px))', right: 'max(14px, env(safe-area-inset-right, 14px))' }}>
                        <button
                            onClick={() => setShowRulesModal(true)}
                            className="bg-black/55 p-2 rounded-xl border border-white/15 text-gray-300 hover:text-yellow-300 hover:border-yellow-400/50 backdrop-blur-md transition-all active:scale-95"
                            title={window.TRANSLATIONS[lang].rulesTitle}
                            aria-label={window.TRANSLATIONS[lang].rulesTitle}
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </button>

                        <button
                            onClick={() => setShowSettings(true)}
                            className="bg-black/55 p-2 rounded-xl border border-white/15 text-gray-300 hover:text-yellow-300 hover:border-yellow-400/50 backdrop-blur-md transition-all active:scale-95 group"
                            title={window.TRANSLATIONS[lang].settingsTitle}
                            aria-label={window.TRANSLATIONS[lang].settingsTitle}
                        >
                            <svg className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </div>

                    {MENU_BG_CARDS.map(c => (
                        <div key={c.id} className="absolute animate-float-slow opacity-70 pointer-events-none" style={{ top: c.top, bottom: c.bottom, left: c.left, right: c.right, zIndex: c.z, '--start-rot': `${c.rot}deg`, '--float-dist': '26px', '--float-time': c.dur, animationDelay: c.delay }}>
                            <Card card={c} hidden={c.hidden} disabled={true} className="shadow-[0_15px_35px_rgba(0,0,0,0.8)] scale-75 sm:scale-105" />
                        </div>
                    ))}

                    <div className="modal-velvet p-5 sm:p-7 rounded-[1.75rem] max-w-md w-full relative z-20 flex flex-col max-h-[88dvh] animate-pop">
                        <div className="shrink-0 mb-5 text-center">
                            <h1 className="text-4xl sm:text-5xl font-black text-center text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-600 drop-shadow-xl tracking-tight leading-none">
                                SHITHEAD
                            </h1>
                        </div>

                        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden custom-scrollbar px-0.5">
                            {menuScreen === 'home' ? (
                                <div className="animate-fade-in flex flex-col justify-center">
                                    {renderNameForm()}

                                    {urlRoomCode ? (
                                        <div className="flex flex-col gap-3 shrink-0 animate-pop">
                                            <div className="bg-yellow-500/15 border border-yellow-400/45 p-3.5 rounded-xl text-yellow-300 font-bold text-center text-sm shadow-[0_0_18px_rgba(250,204,21,0.16)]">
                                                {lang === 'de' ? `Du wurdest in Raum ${urlRoomCode} eingeladen!` : `You've been invited to room ${urlRoomCode}!`}
                                            </div>
                                            <button
                                                onClick={() => setShowMultiplayer(true)}
                                                disabled={!isNameValid}
                                                className={`w-full py-4 font-black rounded-xl text-base uppercase tracking-wider flex items-center justify-center gap-2.5 ${isNameValid ? 'btn-sapphire' : 'bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed'}`}
                                            >
                                                {lang === 'de' ? 'Lobby beitreten' : 'Join Lobby'}
                                            </button>
                                            <button onClick={() => setUrlRoomCode(null)} className="text-gray-400 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors w-full py-2">
                                                {lang === 'de' ? 'Einladung ignorieren' : 'Ignore Invite'}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-3 shrink-0 pb-1">
                                            <button
                                                onClick={() => setMenuScreen('offline')}
                                                disabled={!isNameValid}
                                                className={`w-full py-4 font-black rounded-xl text-base uppercase tracking-wider flex items-center justify-center gap-2.5 ${isNameValid ? 'btn-gold' : 'bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed'}`}
                                            >
                                                {lang === 'de' ? 'Offline spielen' : 'Play Offline'}
                                            </button>

                                            <button
                                                onClick={() => setShowMultiplayer(true)}
                                                disabled={!isNameValid}
                                                className={`w-full py-4 font-black rounded-xl text-base uppercase tracking-wider flex items-center justify-center gap-2.5 ${isNameValid ? 'btn-sapphire' : 'bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed'}`}
                                            >
                                                {lang === 'de' ? 'Online spielen' : 'Play Online'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <MenuOfflineConfig {...offlineConfigProps} onBack={() => setMenuScreen('home')} />
                            )}
                        </div>
                    </div>

                    <div className="absolute text-white/35 text-[11px] font-semibold tracking-wider z-30 pointer-events-none select-none"
                         style={{ bottom: 'max(12px, env(safe-area-inset-bottom, 12px))', left: 'max(16px, env(safe-area-inset-left, 16px))' }}>
                        {window.APP_VERSION || "v2.5.0"}
                    </div>
                </div>
                )}
            </div>
        );
    } else if (gameState.phase === 'finished') {
        // Ohne finishedRank = Shithead. Verlässt jemand die Partie, bekommt auch der Letzte einen Rang; Ränge können
        // dann doppelt vorkommen, daher zählt für die Anzeige die Reihenfolge.
        const sortedPlayers = [...gameState.players].sort((a, b) => (a.finishedRank || 99) - (b.finishedRank || 99));

        currentView = (
            <div className="bg-finished flex flex-col items-center justify-center h-[100dvh] w-full p-3 sm:p-4 z-10 font-sans overflow-hidden">
                <div className="modal-velvet p-5 sm:p-8 rounded-[1.75rem] max-w-md w-full text-center relative animate-pop max-h-[92dvh] flex flex-col overflow-hidden">

                    <div className="shrink-0">
                        <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-yellow-500/15 border border-yellow-400/40 mb-2.5 shadow-[0_0_26px_rgba(250,204,21,0.28)] text-yellow-300">
                            <svg className="w-7 h-7 sm:w-8 sm:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-9a5 5 0 0010 0V5H7v7zm10-5h2a2 2 0 012 2v1a3 3 0 01-3 3h-1M7 7H5a2 2 0 00-2 2v1a3 3 0 003 3h1" />
                            </svg>
                        </div>

                        <h2 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500 mb-4 sm:mb-5 drop-shadow-md uppercase tracking-tight">
                            {window.TRANSLATIONS[lang].finishedTitle}
                        </h2>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 mb-4 text-sm sm:text-base relative z-10 pr-0.5">
                        {sortedPlayers.map((p, index) => {
                            const isShithead = !p.finishedRank;
                            const isFirst = index === 0 && !isShithead;
                            const isSecond = index === 1;
                            const isThird = index === 2;
                            const isMe = p.id === 'player';

                            let rowClass = 'bg-white/[0.04] border-white/10';
                            let rankClass = 'text-gray-300';
                            if (isShithead) {
                                rowClass = 'bg-red-950/60 border-red-500/50';
                                rankClass = 'text-red-300';
                            } else if (isFirst) {
                                rowClass = 'bg-yellow-500/18 border-yellow-400/75 shadow-[0_0_20px_rgba(250,204,21,0.24)]';
                                rankClass = 'text-yellow-300';
                            } else if (isSecond) {
                                rowClass = 'bg-slate-400/12 border-slate-300/35';
                                rankClass = 'text-slate-200';
                            } else if (isThird) {
                                rowClass = 'bg-amber-700/18 border-amber-500/40';
                                rankClass = 'text-amber-300';
                            }

                            return (
                                <div
                                    key={p.id}
                                    className={`flex justify-between items-center p-3.5 rounded-xl border animate-fade-in ${rowClass}`}
                                    style={{ animationDelay: `${index * 70}ms` }}
                                >
                                    <span className={`font-black flex items-center gap-2 ${rankClass}`}>
                                        {isShithead
                                            ? window.TRANSLATIONS[lang].shithead
                                            : `${index + 1}${window.TRANSLATIONS[lang].place}`}
                                    </span>
                                    <span className="font-bold text-white flex items-center gap-1.5">
                                        {p.name}
                                        {isMe && (
                                            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-white/15 text-yellow-200">
                                                {lang === 'de' ? 'Du' : 'You'}
                                            </span>
                                        )}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-2.5 pt-2.5 border-t border-white/10 shrink-0">
                        <button onClick={() => {
                            if (gameState.isOnline && gameState.roomCode) {
                                setRejoinRoomCode(gameState.roomCode);
                                setShowMultiplayer(true);
                                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                            } else {
                                startOfflineGame();
                            }
                        }} className="btn-gold px-6 py-3 sm:py-3.5 font-black rounded-xl text-sm sm:text-base w-full uppercase tracking-wider">
                            {gameState.isOnline
                                ? (lang === 'de' ? 'Nochmal spielen (Lobby)' : 'Play Again (Lobby)')
                                : window.TRANSLATIONS[lang].newGame}
                        </button>

                        <button onClick={() => {
                            if (gameState.isOnline && window.gameSocket) window.gameSocket.emit("leave_lobby");
                            setRejoinRoomCode(null);
                            setShowMultiplayer(false);
                            setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                        }} className="btn-back-elegant w-full justify-center py-2.5 text-xs sm:text-sm">
                            {gameState.isOnline
                                ? (lang === 'de' ? 'Lobby verlassen' : 'Leave Lobby')
                                : window.TRANSLATIONS[lang].backToMenu}
                        </button>
                    </div>
                </div>
            </div>
        );
    } else {
        currentView = (
            <div className="h-[100dvh] w-full relative overflow-hidden pb-safe pt-safe bg-game">
                {gameState.phase === 'setup' && <SetupPhase gameState={gameState} setGameState={setGameState} />}
                {gameState.phase === 'playing' && <PlayingPhase gameState={gameState} setGameState={setGameState} />}
            </div>
        );
    }

    return currentView;
};

const App = () => {
    return <AppContent />;
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);