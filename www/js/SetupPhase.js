/**
 * SHITHEAD GAME - SETUP PHASE
 */
const { useState, useEffect, useMemo, useRef, Card, RulesButton, RulesModalBox, SettingsModalBox, JokerFaceSVG } = window;

const SetupPhase = ({ gameState, setGameState }) => {
    const [selectedCards, setSelectedCards] = useState([]);
    const sentSetupRef = useRef(null);
    const [readyCount, setReadyCount] = useState(null);
    const [serverCount, setServerCount] = useState(Infinity); // Spielerzahl laut Server

    const [showRulesModal, setShowRulesModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);

    const me = gameState.players.find(p => p.id === 'player');
    const lang = gameState.language || 'de';

    const isWaiting = !!(gameState.isOnline && gameState.isWaitingForOthers);
    const tooFewPlayers = !!gameState.isOnline && Math.min(gameState.players.length, serverCount) < 2;

    // Warte-Zustand aus einer abgebrochenen Runde verwerfen (nach F5 existiert hier noch kein Socket, dann bleibt er gültig)
    useEffect(() => {
        if (gameState.isWaitingForOthers && window.gameSocket) {
            setGameState(prev => ({ ...prev, isWaitingForOthers: false }));
        }
    }, []);

    useEffect(() => {
        if (!gameState.isOnline) return;

        const onAllSetupReady = (data) => {
            setGameState(prev => {
                if (prev.phase !== 'setup') return prev;
                const nextState = { ...prev };
                nextState.players = data.players.map(p => {
                    const mappedId = p.id === window.gameSocket.id ? 'player' : p.id;
                    const oldPlayer = prev.players.find(oldP => oldP.realId === p.id || oldP.id === mappedId);

                    return {
                        ...p,
                        id: mappedId,
                        realId: p.id,
                        isBot: false,
                        finishedRank: oldPlayer?.finishedRank ?? null,
                        faceDown: oldPlayer?.faceDown || [],
                        faceUp: p.faceUp || [],
                        hand: p.hand || []
                    };
                });
                nextState.currentPlayerIndex = data.startIndex;
                nextState.phase = 'playing';
                nextState.isWaitingForOthers = false;
                nextState.tableBanner = null;
                nextState.burningPile = [];
                const starter = nextState.players[data.startIndex];
                if (starter) {
                    const starterLog = starter.id === 'player'
                        ? window.TRANSLATIONS[lang].logYouTurn
                        : `${starter.name} ${window.TRANSLATIONS[lang].logTurn}`;
                    nextState.history = [starterLog, ...(prev.history || [])];
                }
                return window.sanitizeGameState ? window.sanitizeGameState(nextState) : nextState;
            });
        };

        const onSetupProgress = (data) => {
            if (!data || typeof data.readyCount !== 'number' || typeof data.totalCount !== 'number') return;
            setReadyCount(data.readyCount);
            setServerCount(data.totalCount);
        };

        const onPlayerLeftSetup = (data) => {
            setGameState(prev => ({
                ...prev,
                players: prev.players.filter(p => p.id === 'player' || (p.realId || p.id) !== data.playerId)
            }));
        };

        // Nach dem Rejoin gilt der Server-Stand: verlorene Kartenwahl erneut senden oder neu wählen lassen
        const onRejoined = (data) => {
            const mine = (data.players || []).find(p => p.id === data.newSocketId);
            if (data.roomPhase !== 'setup' || !mine) return;
            let isReady = !!mine.isSetupReady;
            if (!isReady && sentSetupRef.current) {
                window.gameSocket.emit("setup_ready", sentSetupRef.current);
                isReady = true;
            }
            setGameState(prev => prev.phase === 'setup' ? { ...prev, isWaitingForOthers: isReady } : prev);
        };

        const handlers = {
            rejoin_success: onRejoined,
            all_setup_ready: onAllSetupReady,
            setup_progress: onSetupProgress,
            player_left_game: onPlayerLeftSetup
        };
        let socket = null;
        const detach = () => {
            if (socket) Object.entries(handlers).forEach(([name, fn]) => socket.off(name, fn));
        };
        const attach = () => {
            detach();
            socket = window.gameSocket || null;
            if (socket) Object.entries(handlers).forEach(([name, fn]) => socket.on(name, fn));
            return !!socket;
        };

        // main.js legt den Socket nach F5 erst nach diesem Effekt an und räumt dort 'rejoin_success' ab -> danach (erneut) anmelden
        attach();
        let timer = null;
        const attachLater = () => { if (!attach()) timer = setTimeout(attachLater, 100); };
        timer = setTimeout(attachLater, 0);

        return () => {
            clearTimeout(timer);
            detach();
        };
    }, [gameState.isOnline, setGameState, lang]);

    const sortedHand = useMemo(() => {
        if (!me) return [];
        return [...me.hand].sort((a, b) => {
            const valA = a.rank === 'Joker' ? 100 : window.RANK_VALUES[a.rank];
            const valB = b.rank === 'Joker' ? 100 : window.RANK_VALUES[b.rank];
            return valA - valB;
        });
    }, [me]);

    if (!me) {
        return (
            <div className="bg-game flex flex-col items-center justify-center h-[100dvh] w-full text-white p-4">
                <div className="modal-velvet rounded-[2rem] px-10 py-10 flex flex-col items-center text-center animate-pop">
                    <div className="mb-4 animate-gentle-bob w-16 h-24 rounded-xl overflow-hidden flex items-center justify-center"><JokerFaceSVG className="w-full h-full object-cover rounded-xl" variant={0} /></div>
                    <p className="text-yellow-300 font-black uppercase tracking-widest text-sm">{window.TRANSLATIONS[lang].loading}...</p>
                </div>
            </div>
        );
    }

    const toggleSelection = (card) => {
        if (isWaiting || tooFewPlayers) return;
        if (selectedCards.find(c => c.id === card.id)) {
            setSelectedCards(selectedCards.filter(c => c.id !== card.id));
        } else if (selectedCards.length < 3) {
            setSelectedCards([...selectedCards, card]);
        }
    };

    const confirmSetup = () => {
        if (selectedCards.length !== 3 || isWaiting || tooFewPlayers) return;
        const isChosen = (c) => selectedCards.some(sc => sc.id === c.id);

        if (gameState.isOnline) {
            if (!window.gameSocket || sentSetupRef.current) return;
            sentSetupRef.current = {
                roomCode: gameState.roomCode,
                faceUpCards: selectedCards,
                handCards: me.hand.filter(c => !isChosen(c))
            };
            window.gameSocket.emit("setup_ready", sentSetupRef.current);
            setGameState(prev => ({ ...prev, isWaitingForOthers: true }));
            return;
        }

        const sortValue = (c) => c.rank === 'Joker' ? 100 : window.RANK_VALUES[c.rank];
        setGameState(prev => {
            if (prev.phase !== 'setup') return prev;
            return {
                ...prev,
                phase: 'playing',
                isWaitingForOthers: false,
                tableBanner: null,
                burningPile: [],
                players: prev.players.map(p => {
                    if (p.id === 'player') {
                        return { ...p, faceUp: selectedCards, hand: p.hand.filter(c => !isChosen(c)) };
                    }
                    const faceUp = [...p.hand].sort((a, b) => sortValue(b) - sortValue(a)).slice(0, 3);
                    return { ...p, faceUp, hand: p.hand.filter(c => !faceUp.some(fc => fc.id === c.id)) };
                })
            };
        });
    };

    const isComplete = selectedCards.length === 3;
    const remainingCount = 3 - selectedCards.length;
    const totalCount = Math.min(gameState.players.length, serverCount);

    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center p-3 sm:p-4 modal-backdrop-blur z-50 overflow-hidden">
            {tooFewPlayers && (
                <div className="absolute inset-0 z-[99999] modal-backdrop-blur flex items-center justify-center p-4 animate-fade-in">
                    <div className="modal-velvet border-orange-500/50 p-7 sm:p-8 rounded-[2rem] max-w-sm w-full max-h-[92dvh] overflow-y-auto text-center animate-pop">
                        <div className="w-16 h-16 mx-auto bg-orange-500/15 rounded-2xl flex items-center justify-center mb-4 border border-orange-400/45">
                            <svg className="w-8 h-8 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-orange-400 mb-2 uppercase tracking-wider">
                            {lang === 'de' ? 'Lobby geschlossen' : 'Lobby Closed'}
                        </h2>
                        <p className="text-gray-300/80 text-sm mb-6">
                            {lang === 'de' ? 'Zu wenige Spieler übrig. Die Runde wurde beendet.' : 'Not enough players left. The round has ended.'}
                        </p>
                        <button
                            onClick={() => {
                                if (gameState.isOnline && window.gameSocket) window.gameSocket.emit("leave_lobby");
                                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null, isWaitingForOthers: false }));
                            }}
                            className="btn-back-elegant w-full justify-center py-3 text-xs"
                        >
                            {window.TRANSLATIONS[lang].backToMenu}
                        </button>
                    </div>
                </div>
            )}

            <RulesButton setShowSettings={setShowSettingsModal} lang={lang} />

            {showRulesModal && <RulesModalBox setShowRulesModal={setShowRulesModal} lang={lang} />}
            {showSettingsModal && (
                <SettingsModalBox
                    onClose={() => setShowSettingsModal(false)}
                    onBackToMenu={() => {
                        if (gameState.isOnline && window.gameSocket) window.gameSocket.emit("leave_lobby");
                        setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null, isWaitingForOthers: false }));
                    }}
                    lang={lang}
                    isOnline={gameState.isOnline}
                    setShowRulesModal={setShowRulesModal}
                    onChangeLanguage={(newLang) => setGameState(prev => ({ ...prev, language: newLang }))}
                />
            )}

            <div className="modal-velvet p-3 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] flex flex-col items-center text-center max-w-6xl w-full max-h-[92dvh] overflow-y-auto overflow-x-hidden custom-scrollbar animate-pop">

                {isWaiting ? (
                    <div className="flex flex-col items-center justify-center py-8 sm:py-10 px-4 animate-fade-in">
                        {isComplete ? (
                            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
                                {selectedCards.map(card => (
                                    <Card key={card.id} card={card} small={true} disabled={true} className="ring-2 ring-emerald-400/60" />
                                ))}
                            </div>
                        ) : (
                            <div className="w-12 h-12 border-4 border-yellow-500/25 border-t-yellow-400 rounded-full animate-spin mb-5"></div>
                        )}
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-black uppercase tracking-wider mb-3">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            {lang === 'de' ? 'Du bist bereit' : "You're ready"}
                        </div>
                        <h2 className="text-xl sm:text-3xl font-black text-yellow-400 tracking-wider uppercase">
                            {lang === 'de' ? 'Warte auf Mitspieler...' : 'Waiting for players...'}
                        </h2>
                        {readyCount !== null && (
                            <div className="mt-4 flex flex-col items-center gap-2">
                                <div className="flex gap-1.5">
                                    {Array.from({ length: totalCount }, (_, i) => (
                                        <span key={i} className={`w-7 h-1.5 rounded-full transition-colors duration-300 ${i < readyCount ? 'bg-emerald-400' : 'bg-white/15'}`}></span>
                                    ))}
                                </div>
                                <span className="text-yellow-200/85 text-xs sm:text-sm font-bold tabular-nums">
                                    {Math.min(readyCount, totalCount)} / {totalCount} {lang === 'de' ? 'bereit' : 'ready'}
                                </span>
                            </div>
                        )}
                        <p className="text-gray-300/70 text-xs sm:text-sm mt-3">
                            {lang === 'de' ? 'Das Spiel startet automatisch, sobald alle fertig sind.' : 'The game will start automatically once everyone is ready.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="mb-6 sm:mb-7 pt-1">
                            <h2 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500 uppercase tracking-tight">
                                {window.TRANSLATIONS[lang].setupTitle}
                            </h2>
                            <p className="text-gray-300/85 text-xs sm:text-base font-medium mt-1">
                                {window.TRANSLATIONS[lang].setupDesc}
                            </p>
                            <div className="flex justify-center gap-1.5 mt-3" aria-hidden="true">
                                {[0, 1, 2].map(i => (
                                    <span key={i} className={`w-8 h-1.5 rounded-full transition-all duration-200 ${i < selectedCards.length ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.55)]' : 'bg-white/15'}`}></span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-row flex-wrap lg:flex-nowrap justify-center gap-x-1 gap-y-6 sm:gap-3 mb-6 sm:mb-8 w-full">
                            {sortedHand.map(card => {
                                const isSelected = selectedCards.some(c => c.id === card.id);
                                return (
                                    <div key={card.id} className={`shrink-0 transition-opacity duration-200 ${isComplete && !isSelected ? 'opacity-45' : ''}`}>
                                        <Card
                                            card={card}
                                            onClick={() => toggleSelection(card)}
                                            selected={isSelected}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            onClick={confirmSetup}
                            disabled={!isComplete}
                            className={`shrink-0 mb-1 px-8 py-3.5 sm:py-4 rounded-xl font-black text-base sm:text-xl transition-all uppercase tracking-widest w-full max-w-sm ${isComplete ? 'btn-gold' : 'bg-white/[0.06] text-gray-400 border border-white/10 cursor-not-allowed'}`}
                        >
                            {isComplete
                                ? window.TRANSLATIONS[lang].startPlay
                                : window.TRANSLATIONS[lang].chooseMore.replace('{}', String(remainingCount))}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

window.SetupPhase = SetupPhase;