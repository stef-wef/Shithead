/**
 * SHITHEAD GAME - HAUPT-APP & MENÜ
 */
const { useState, generateDeck, BOT_NAMES, SetupPhase, PlayingPhase, Card, JokerFaceSVG, MultiplayerOverlay } = window; 

const MENU_BG_CARDS = [
    { id: 'm_j0', suit: 'None', rank: 'Joker', variant: 0, rot: -15, top: '5%', left: '8%', z: 1, delay: '-2s', dur: '14s' },
    { id: 'm_j1', suit: 'None', rank: 'Joker', variant: 1, rot: 15, bottom: '8%', right: '12%', z: 2, delay: '-7s', dur: '15s' },
    { id: 'm_j2', suit: 'None', rank: 'Joker', variant: 2, rot: -5, top: '8%', right: '35%', z: 0, delay: '-5s', dur: '13s' },
    { id: 'm_s1', suit: 'Hearts', rank: '10', rot: 25, bottom: '18%', left: '12%', z: 2, delay: '-4s', dur: '12s' },
    { id: 'm_s2', suit: 'Spades', rank: '8', rot: -20, top: '25%', right: '5%', z: 1, delay: '-9s', dur: '16s' },
    { id: 'm_s3', suit: 'Clubs', rank: '7', rot: 35, top: '45%', left: '-2%', z: 0, delay: '-8s', dur: '18s' },
    { id: 'm_s4', suit: 'Diamonds', rank: '2', rot: -35, bottom: '2%', left: '45%', z: 1, delay: '-3s', dur: '14s' },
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
                    return parsed;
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
    const [botCount, setBotCount] = useState(3);
    const [difficulty, setDifficulty] = useState("normal");
    const [isTestMode, setIsTestMode] = useState(false);

    const lang = gameState.language || 'de';
    const isVIP = playerName.trim().toLowerCase() === 'stef';

    React.useEffect(() => {
        try {
            if (playerName.trim()) sessionStorage.setItem('shithead_player_name', playerName);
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

    // Automatische Wiederverbindung nach Seiten-Reload (F5) im Online-Spiel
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
            const mePlayer = gameState.players?.find(p => p.id === 'player');
            s.emit('rejoin_active_game', {
                roomCode: gameState.roomCode,
                clientId: cid,
                playerName: mePlayer?.name || playerName
            });
        };

        if (s.connected) {
            attemptRejoin();
        } else {
            s.once('connect', attemptRejoin);
        }

        return () => {
            s.off('connect', attemptRejoin);
        };
    }, [gameState.isOnline, gameState.roomCode]);

    React.useEffect(() => {
        if (gameState.isOnline && window.gameSocket) {
            const onGameStateUpdate = (newState) => {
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
                    const merged = { ...prev, ...mappedState };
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
                        const merged = { ...prev, ...mapped, isOnline: true, roomCode: data.roomCode };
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

            // HIER GEFIXT: Event Listener für Inaktivitäts-Kick, der den Spieler sauber ins Hauptmenü wirft
            const onKickedInactivity = () => {
                try { sessionStorage.removeItem('shithead_saved_game'); } catch (e) {}
                setShowMultiplayer(false);
                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                alert(lang === 'de' ? "Du wurdest wegen Inaktivität gekickt." : "You were kicked for inactivity.");
            };

            window.gameSocket.off('gamestate_updated');
            window.gameSocket.off('rejoin_success');
            window.gameSocket.off('rejoin_failed');
            window.gameSocket.off('player_reconnected');
            window.gameSocket.off('kicked');
            window.gameSocket.off('kicked_inactivity');
            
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

    const startOfflineGame = () => {
        if (playerName.trim() === "") return;
        setGameState(prev => ({ ...prev, phase: 'loading' }));

        setTimeout(() => {
            const deck = generateDeck(botCount + 1); 
            let players = [{ id: 'player', name: playerName.trim(), isBot: false, index: 0, hand: [], faceDown: [], faceUp: [], finishedRank: null }];
            for (let i = 0; i < botCount; i++) players.push({ id: `bot_${i}`, name: BOT_NAMES[i], isBot: true, index: i + 1, hand: [], faceDown: [], faceUp: [], finishedRank: null });
            
            players.forEach(p => {
                for(let i=0; i<3; i++) p.faceDown.push(deck.pop());
            });

            if (isTestMode) {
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
                    for(let i=0; i<7; i++) p.hand.push(deck.pop());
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
                isTestMode: isTestMode,
                difficulty: difficulty,
                isOnline: false,
                roomCode: null
            }));
        }, 2000); 
    };

    const startOnlineGame = (lobbyPlayers, activeRoomCode) => {
        setShowMultiplayer(false);
        setRejoinRoomCode(null);
        setGameState(prev => ({ ...prev, phase: 'loading', isOnline: true, roomCode: activeRoomCode }));

        const isDealer = lobbyPlayers[0].id === window.gameSocket?.id;

        if (isDealer) {
            setTimeout(() => {
                const deck = generateDeck(); 
                
                let players = lobbyPlayers.map((p, index) => ({
                    id: p.id === window.gameSocket?.id ? 'player' : p.id,
                    realId: p.id,
                    name: p.name,
                    isBot: false,
                    isHost: index === 0,
                    index: index,
                    hand: [], faceDown: [], faceUp: [], finishedRank: null
                }));

                players.forEach(p => {
                    for(let i=0; i<3; i++) p.faceDown.push(deck.pop());
                    for(let i=0; i<7; i++) p.hand.push(deck.pop());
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
                    isOnline: true,
                    roomCode: activeRoomCode
                };

                setGameState(prev => ({ ...prev, ...newState }));
                window.gameSocket.emit("update_gamestate", { newState });
            }, 2000);
        }
    };

    let currentView = null;

    if (gameState.phase === 'loading') {
        currentView = (
            <div className="bg-game flex flex-col items-center justify-center h-[100dvh] w-full p-4 z-50 relative overflow-hidden">
                <div className="flex flex-col items-center">
                    <div className="mb-8"><JokerFaceSVG className="w-20 h-20 sm:w-28 sm:h-28" variant={0} /></div>
                    <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 tracking-widest uppercase animate-pulse">
                        {window.TRANSLATIONS[lang].loading}
                    </h2>
                    <div className="mt-6 flex gap-3">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                </div>
            </div>
        );
    } else if (gameState.phase === 'menu') {
        const isNameValid = playerName.trim().length > 0;

        currentView = (
            <div className="bg-menu flex flex-col items-center justify-center h-[100dvh] w-full p-2 sm:p-4 z-10 relative overflow-hidden pt-safe pb-safe">
                
                {showMultiplayer && (
                    <MultiplayerOverlay 
                        onClose={() => { setShowMultiplayer(false); setRejoinRoomCode(null); }} 
                        playerName={playerName} 
                        lang={lang} 
                        onStartGame={(players, code) => startOnlineGame(players, code)}
                        initialJoinCode={urlRoomCode}
                        rejoinRoomCode={rejoinRoomCode}
                    />
                )}
                
                {showSettings && <window.SettingsModalBox onClose={() => setShowSettings(false)} lang={lang} setShowRulesModal={setShowRulesModal} />}
                {showRulesModal && <window.RulesModalBox setShowRulesModal={setShowRulesModal} lang={lang} />} 

                <div className="absolute z-[9999] pointer-events-auto flex gap-2" style={{ top: 'max(16px, env(safe-area-inset-top, 16px))', right: 'max(16px, env(safe-area-inset-right, 16px))' }}>
                    <button onClick={() => setShowSettings(true)} className="bg-black/60 p-1.5 sm:p-2 rounded-lg border border-white/20 text-gray-400 hover:text-white hover:border-yellow-400 transition-all" title="Einstellungen">
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                    <button onClick={() => setGameState(prev => ({...prev, language: 'de'}))} className={`px-2 py-1 rounded-lg font-bold border transition-colors text-xs sm:text-sm flex items-center ${lang === 'de' ? 'bg-yellow-500 text-black border-yellow-400' : 'bg-black/50 text-gray-400 border-white/20 hover:text-white'}`}>DE</button>
                    <button onClick={() => setGameState(prev => ({...prev, language: 'en'}))} className={`px-2 py-1 rounded-lg font-bold border transition-colors text-xs sm:text-sm flex items-center ${lang === 'en' ? 'bg-yellow-500 text-black border-yellow-400' : 'bg-black/50 text-gray-400 border-white/20 hover:text-white'}`}>EN</button>
                </div>

                {MENU_BG_CARDS.map(c => (
                    <div key={c.id} className="absolute animate-float-slow opacity-80 pointer-events-none" style={{ top: c.top, bottom: c.bottom, left: c.left, right: c.right, zIndex: c.z, '--start-rot': `${c.rot}deg`, '--float-dist': '30px', '--float-time': c.dur, animationDelay: c.delay }}>
                        <Card card={c} hidden={c.hidden} disabled={true} className="shadow-[0_15px_35px_rgba(0,0,0,0.8)] scale-75 sm:scale-110 md:scale-125" />
                    </div>
                ))}

                <div className="bg-black/60 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-md max-w-lg w-full border border-yellow-500/20 relative z-20 flex flex-col landscape:max-h-[90dvh]">
                    
                    <div className="shrink-0 mb-4 sm:mb-6 mt-4 sm:mt-0">
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-0 text-center text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 drop-shadow-xl tracking-tight leading-none">SHITHEAD</h1>
                        <p className="text-center text-yellow-500/80 mt-1 font-bold tracking-widest text-[8px] sm:text-xs uppercase">{window.TRANSLATIONS[lang].beta}</p>
                    </div>

                    <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden custom-scrollbar">
                        
                        {menuScreen === 'home' && (
                            <div className="animate-fade-in flex flex-col h-full justify-center">
                                <div className="mb-6 sm:mb-8 px-1">
                                    <label className="block text-gray-300 text-xs sm:text-sm font-bold mb-2 uppercase tracking-wide">{window.TRANSLATIONS[lang].nameLabel}</label>
                                    <input 
                                        type="text" 
                                        placeholder={lang === 'de' ? "Dein Name..." : "Your name..."}
                                        value={playerName} 
                                        onChange={(e) => setPlayerName(e.target.value)} 
                                        className={`w-full p-3 sm:p-4 rounded-xl bg-black/50 border-2 text-white focus:outline-none transition-all text-base sm:text-xl placeholder-gray-600 shadow-inner ${!isNameValid && playerName.length > 0 ? 'border-red-500' : 'border-white/10 focus:border-yellow-500 focus:bg-black/80'}`}
                                    />
                                </div>

                                {urlRoomCode ? (
                                    <div className="flex flex-col gap-3 sm:gap-4 shrink-0 px-1 py-1 animate-pop">
                                        <div className="bg-yellow-500/20 border border-yellow-500/50 p-3 rounded-lg text-yellow-400 font-bold text-center text-sm shadow-[0_0_15px_rgba(250,204,21,0.2)]">
                                            {lang === 'de' ? `Du wurdest in Raum ${urlRoomCode} eingeladen!` : `You've been invited to room ${urlRoomCode}!`}
                                        </div>
                                        <button 
                                            onClick={() => setShowMultiplayer(true)} 
                                            disabled={!isNameValid}
                                            className={`w-full py-4 sm:py-4 font-black rounded-xl transition-all text-base sm:text-xl border relative z-[100] duration-300 ${isNameValid ? 'bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white border-blue-500 shadow-[0_5px_15px_rgba(0,100,255,0.3)] hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-900 text-gray-600 border-gray-800 cursor-not-allowed opacity-60'}`}
                                        >
                                            {lang === 'de' ? 'Lobby beitreten' : 'Join Lobby'}
                                        </button>
                                        <button onClick={() => setUrlRoomCode(null)} className="text-gray-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors w-full py-2">
                                            {lang === 'de' ? 'Einladung ignorieren' : 'Ignore Invite'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3 sm:gap-4 shrink-0 px-1 py-1">
                                        <button 
                                            onClick={() => setMenuScreen('offline')} 
                                            disabled={!isNameValid}
                                            className={`w-full py-4 sm:py-4 font-black rounded-xl transition-all text-base sm:text-xl border relative z-[100] duration-300 ${isNameValid ? 'bg-gradient-to-b from-yellow-500 to-yellow-700 hover:from-yellow-400 hover:to-yellow-600 text-black border-yellow-400 shadow-[0_5px_15px_rgba(250,204,21,0.3)] hover:shadow-[0_0_20px_rgba(250,204,21,0.6)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed opacity-60'}`}
                                        >
                                            {lang === 'de' ? 'Offline spielen' : 'Play Offline'}
                                        </button>

                                        <button 
                                            onClick={() => setShowMultiplayer(true)} 
                                            disabled={!isNameValid}
                                            className={`w-full py-4 sm:py-4 font-black rounded-xl transition-all text-base sm:text-xl border relative z-[100] duration-300 ${isNameValid ? 'bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white border-blue-500 shadow-[0_5px_15px_rgba(0,100,255,0.3)] hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-900 text-gray-600 border-gray-800 cursor-not-allowed opacity-60'}`}
                                        >
                                            {lang === 'de' ? 'Online spielen' : 'Play Online'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {menuScreen === 'offline' && (
                            <div className="animate-fade-in flex flex-col h-full px-1 pt-1 pb-2">
                                
                                <div className="flex flex-col gap-4 sm:gap-4 flex-grow">
                                    
                                    <div>
                                        <label className="block text-gray-400 text-[10px] font-bold mb-1.5 uppercase tracking-wide">{window.TRANSLATIONS[lang].botsLabel}</label>
                                        <div className="flex justify-between gap-1.5 sm:gap-2">
                                            {[1, 2, 3, 4].map(num => (
                                                <button key={num} onClick={() => setBotCount(num)} className={`flex-1 py-2 sm:py-2 rounded-lg font-bold text-sm sm:text-lg transition-all border ${botCount === num ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black shadow-[0_0_15px_rgba(250,204,21,0.4)] border-yellow-300 scale-105' : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white'}`}>{num}</button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-gray-400 text-[10px] font-bold mb-1.5 uppercase tracking-wide">
                                            {lang === 'de' ? 'Bot-Stärke' : 'Bot Difficulty'}
                                        </label>
                                        <div className="flex justify-between gap-1.5 sm:gap-2">
                                            {[
                                                { id: 'easy', de: 'Leicht', en: 'Easy', color: 'from-green-500/20 to-green-600/40 border-green-500/60 shadow-green-500/20' },
                                                { id: 'normal', de: 'Normal', en: 'Normal', color: 'from-yellow-500/20 to-yellow-600/40 border-yellow-500/60 shadow-yellow-500/20' },
                                                { id: 'hard', de: 'Schwer', en: 'Hard', color: 'from-red-500/20 to-red-600/40 border-red-500/60 shadow-red-500/20' }
                                            ].map(tier => (
                                                <button 
                                                    key={tier.id} 
                                                    onClick={() => setDifficulty(tier.id)} 
                                                    className={`flex-1 py-2 sm:py-2 rounded-lg font-bold text-[10px] sm:text-sm uppercase tracking-wider transition-all border ${
                                                        difficulty === tier.id 
                                                            ? `bg-gradient-to-b ${tier.color} text-white shadow-[0_0_15px_1px] scale-105 font-black` 
                                                            : 'bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white'
                                                    }`}
                                                >
                                                    {lang === 'de' ? tier.de : tier.en}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {isVIP && (
                                        <div className="bg-white/[0.02] p-3 sm:p-3 rounded-lg border border-white/10 flex items-center gap-3 sm:gap-3 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setIsTestMode(!isTestMode)}>
                                            <div className={`w-5 h-5 sm:w-5 sm:h-5 rounded flex items-center justify-center border-2 shrink-0 transition-all ${isTestMode ? 'bg-yellow-500 border-yellow-500 shadow-[0_0_10px_rgba(250,204,21,0.4)]' : 'border-gray-500'}`}>
                                                {isTestMode && <svg className="w-3.5 h-3.5 sm:w-3.5 sm:h-3.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" /></svg>}
                                            </div>
                                            <div className="flex flex-col text-left">
                                                <span className="text-white font-bold text-[10px] sm:text-xs uppercase tracking-wide">{window.TRANSLATIONS[lang].testModeLabel}</span>
                                                <span className="text-gray-400 text-[9px] sm:text-[10px] mt-0.5 leading-tight">
                                                    {window.TRANSLATIONS[lang].testModeDesc}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-3 shrink-0">
                                    <button onClick={startOfflineGame} className={`w-full py-4 sm:py-4 font-black rounded-xl shadow-[0_10px_25px_rgba(0,0,0,0.5)] transition-all text-base sm:text-xl border bg-gradient-to-b from-green-500 to-green-700 hover:from-green-400 hover:to-green-600 text-white hover:-translate-y-1 active:translate-y-0 active:scale-95 border-green-400 uppercase tracking-widest relative z-[100] duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.6)]`}>
                                        {window.TRANSLATIONS[lang].startGame}
                                    </button>
                                    
                                    <button onClick={() => setMenuScreen('home')} className="text-gray-500 hover:text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors w-full py-2.5 relative z-[100] bg-white/5 rounded-lg">
                                        <span className="text-sm sm:text-base leading-none mb-[2px]">←</span> {window.TRANSLATIONS[lang].backToMenu}
                                    </button>
                                </div>
                                
                            </div>
                        )}
                    </div>
                </div>

                <div className="absolute bottom-2 right-4 text-white/30 text-[10px] font-bold tracking-widest z-50 pointer-events-none">
                    {window.APP_VERSION || "v2.0.0"}
                </div>
            </div>
        );
    } else if (gameState.phase === 'finished') {
        currentView = (
            <div className="bg-finished flex flex-col items-center justify-center h-[100dvh] w-full p-4 z-10 font-sans">
                <div className="bg-black/60 p-6 md:p-12 rounded-[2rem] shadow-[0_0_60px_rgba(250,204,21,0.2)] max-w-lg w-full text-center border-2 border-yellow-500/50 backdrop-blur-md relative overflow-hidden animate-pop">
                    
                    <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 mb-6 drop-shadow-md">{window.TRANSLATIONS[lang].finishedTitle}</h2>
                    
                    <div className="space-y-2 sm:space-y-3 mb-8 text-base md:text-xl relative z-10">
                        {[...gameState.players].sort((a,b) => (a.finishedRank || 99) - (b.finishedRank || 99)).map((p, index) => (
                            <div key={p.id} className={`flex justify-between items-center p-3 sm:p-4 rounded-xl border ${!p.finishedRank ? 'bg-red-900/40 border-red-500/50' : index === 0 ? 'bg-yellow-500/20 border-yellow-500 shadow-[0_0_15px_rgba(250,204,21,0.3)]' : 'bg-white/5 border-white/10'}`}>
                                <span className={`font-black flex items-center gap-2 ${!p.finishedRank ? 'text-red-400' : index === 0 ? 'text-yellow-400' : 'text-gray-300'}`}>
                                    {p.finishedRank ? `${p.finishedRank}${window.TRANSLATIONS[lang].place}` : window.TRANSLATIONS[lang].shithead}
                                </span>
                                <span className="font-bold text-white">{p.name}</span>
                            </div>
                        ))}
                    </div>
                    
                    <div className="flex flex-col gap-3">
                        <button onClick={() => {
                            if (gameState.isOnline && gameState.roomCode) {
                                setRejoinRoomCode(gameState.roomCode);
                                setShowMultiplayer(true);
                                setGameState(prev => ({...prev, phase: 'menu', isOnline: false, roomCode: null}));
                            } else {
                                startOfflineGame();
                            }
                        }} className="px-6 py-4 bg-gradient-to-b from-yellow-400 to-yellow-600 text-black font-black rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.5)] hover:from-yellow-300 hover:to-yellow-500 hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all text-lg w-full border border-yellow-300 uppercase tracking-wider">
                            {gameState.isOnline
                                ? (lang === 'de' ? 'Nochmal spielen (Lobby)' : 'Play Again (Lobby)')
                                : window.TRANSLATIONS[lang].newGame}
                        </button>

                        <button onClick={() => {
                            if (gameState.isOnline && window.gameSocket) window.gameSocket.emit("leave_lobby");
                            setRejoinRoomCode(null);
                            setShowMultiplayer(false);
                            setGameState(prev => ({...prev, phase: 'menu', isOnline: false, roomCode: null}));
                        }} className="px-6 py-3.5 bg-red-900/40 hover:bg-red-800/60 text-red-300 hover:text-white font-black rounded-xl border border-red-500/40 hover:border-red-400 transition-all text-sm sm:text-base w-full uppercase tracking-wider">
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