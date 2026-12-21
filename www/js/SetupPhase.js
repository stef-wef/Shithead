/**
 * SHITHEAD GAME - SETUP PHASE
 */
const { useState, useEffect, useMemo, Card, RulesButton, RulesModalBox, SettingsModalBox, JokerFaceSVG } = window;

const SetupPhase = ({ gameState, setGameState }) => {
    const [selectedCards, setSelectedCards] = useState([]);
    const [hostLeft, setHostLeft] = useState(false);
    const [setupProgress, setSetupProgress] = useState(null); // { readyCount, totalCount }

    const [showRulesModal, setShowRulesModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);

    const me = gameState.players.find(p => p.id === 'player');
    const lang = gameState.language || 'de';

    useEffect(() => {
        if (gameState.isOnline && window.gameSocket) {
            const onAllSetupReady = (data) => {
                setGameState(prev => {
                    const nextState = { ...prev };
                    nextState.players = data.players.map(p => {
                        let mappedId = p.id;
                        if (p.id === window.gameSocket.id) mappedId = 'player';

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
                if (data && typeof data.readyCount === 'number' && typeof data.totalCount === 'number') {
                    setSetupProgress(data);
                }
            };

            const onPlayerLeftSetup = (data) => {
                setGameState(prev => {
                    const remaining = prev.players.filter(p => (p.realId || p.id) !== data.playerId);
                    if (remaining.length < 2) {
                        setHostLeft(true);
                    }
                    return { ...prev, players: remaining };
                });
            };

            window.gameSocket.on("all_setup_ready", onAllSetupReady);
            window.gameSocket.on("setup_progress", onSetupProgress);
            window.gameSocket.on("player_left_game", onPlayerLeftSetup);

            return () => {
                window.gameSocket.off("all_setup_ready", onAllSetupReady);
                window.gameSocket.off("setup_progress", onSetupProgress);
                window.gameSocket.off("player_left_game", onPlayerLeftSetup);
            };
        }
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
                    <div className="mb-4 animate-gentle-bob"><JokerFaceSVG className="w-16 h-16" variant={0} /></div>
                    <p className="text-yellow-300 font-black uppercase tracking-widest text-sm">{window.TRANSLATIONS[lang].loading}...</p>
                </div>
            </div>
        );
    }

    const toggleSelection = (card) => {
        if (gameState.isWaitingForOthers || hostLeft) return;
        if (selectedCards.find(c => c.id === card.id)) {
            setSelectedCards(selectedCards.filter(c => c.id !== card.id));
        } else if (selectedCards.length < 3) {
            setSelectedCards([...selectedCards, card]);
        }
    };

    const confirmSetup = () => {
        if (selectedCards.length !== 3) return;
        if (gameState.isOnline && window.gameSocket) {
            const remainingHand = me.hand.filter(c => !selectedCards.find(sc => sc.id === c.id));
            window.gameSocket.emit("setup_ready", { roomCode: gameState.roomCode, faceUpCards: selectedCards, handCards: remainingHand });
            setGameState(prev => ({ ...prev, isWaitingForOthers: true }));
        } else {
            setGameState(prev => {
                const nextState = { ...prev };
                const player = nextState.players.find(p => p.id === 'player');
                player.faceUp = selectedCards;
                player.hand = player.hand.filter(c => !selectedCards.find(sc => sc.id === c.id));
                nextState.players.filter(p => p.isBot).forEach(bot => {
                    const botSorted = [...bot.hand].sort((a, b) => {
                        const valA = a.rank === 'Joker' ? 100 : window.RANK_VALUES[a.rank];
                        const valB = b.rank === 'Joker' ? 100 : window.RANK_VALUES[b.rank];
                        return valB - valA;
                    });
                    bot.faceUp = botSorted.slice(0, 3);
                    bot.hand = bot.hand.filter(c => !bot.faceUp.find(fc => fc.id === c.id));
                });
                nextState.phase = 'playing';
                return nextState;
            });
        }
    };

    const remainingCount = 3 - selectedCards.length;
    const waitTitle = gameState.isOnline
        ? (lang === 'de' ? 'Warte auf Mitspieler...' : 'Waiting for players...')
        : (lang === 'de' ? 'Warte...' : 'Waiting...');

    const suitSymbols = { Hearts: '♥', Diamonds: '♦', Clubs: '♣', Spades: '♠', None: '★' };

    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center p-3 sm:p-4 modal-backdrop-blur z-50 overflow-hidden">
            {hostLeft && (
                <div className="absolute inset-0 z-[99999] modal-backdrop-blur flex items-center justify-center p-4 animate-fade-in">
                    <div className="modal-velvet border-orange-500/50 p-7 sm:p-8 rounded-[2rem] max-w-sm w-full text-center animate-pop">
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
                            onClick={() => setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null, isWaitingForOthers: false }))}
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

            <div className="modal-velvet p-4 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] flex flex-col items-center text-center max-w-5xl w-full max-h-[92dvh] overflow-y-auto custom-scrollbar animate-pop transition-all duration-300">

                {gameState.isWaitingForOthers ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4">
                        <div className="w-12 h-12 border-4 border-yellow-500/25 border-t-yellow-400 rounded-full animate-spin mb-5"></div>
                        <h2 className="text-2xl sm:text-3xl font-black text-yellow-400 tracking-wider uppercase">
                            {waitTitle}
                        </h2>
                        {setupProgress && (
                            <div className="mt-4 px-4 py-1.5 rounded-full bg-yellow-500/15 border border-yellow-400/35 text-yellow-200 text-xs sm:text-sm font-bold">
                                {setupProgress.readyCount} / {setupProgress.totalCount} {lang === 'de' ? 'bereit' : 'ready'}
                            </div>
                        )}
                        <p className="text-gray-300/70 text-xs sm:text-sm mt-3">
                            {lang === 'de' ? 'Das Spiel startet automatisch, sobald alle fertig sind.' : 'The game will start automatically once everyone is ready.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="mb-3 sm:mb-5">
                            <h2 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500 uppercase tracking-tight">
                                {window.TRANSLATIONS[lang].setupTitle}
                            </h2>
                            <p className="text-gray-300/85 text-xs sm:text-base font-medium mt-1">
                                {window.TRANSLATIONS[lang].setupDesc}
                            </p>
                        </div>

                        {/* 3 Slot-Vorschau für die offene Auslage */}
                        <div className="flex items-center justify-center gap-2 mb-4 sm:mb-6">
                            {[0, 1, 2].map(slot => {
                                const card = selectedCards[slot];
                                const isRed = card && (card.suit === 'Hearts' || card.suit === 'Diamonds');
                                return (
                                    <button
                                        key={slot}
                                        type="button"
                                        onClick={() => card && toggleSelection(card)}
                                        className={`h-9 min-w-[4.2rem] px-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1 ${card ? 'bg-white text-slate-900 border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.3)] hover:scale-95' : 'bg-black/30 border-dashed border-white/20 text-gray-500 cursor-default'}`}
                                    >
                                        {card ? (
                                            <span className={isRed ? 'text-red-600' : 'text-slate-900'}>
                                                {card.rank === 'Joker' ? 'Joker' : `${card.rank}${suitSymbols[card.suit]}`}
                                            </span>
                                        ) : (
                                            <span>{slot + 1}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-row flex-wrap justify-center gap-2 sm:gap-3 mb-5 sm:mb-7 w-full max-w-[360px] sm:max-w-none mx-auto">
                            {sortedHand.map(card => {
                                const isSelected = !!selectedCards.find(c => c.id === card.id);
                                return (
                                    <div key={card.id} className="shrink-0">
                                        <Card
                                            card={card}
                                            onClick={() => toggleSelection(card)}
                                            selected={isSelected}
                                            className={`cursor-pointer transition-all duration-200 ${!isSelected ? 'hover:-translate-y-2 hover:scale-105' : ''}`}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            onClick={confirmSetup}
                            disabled={selectedCards.length !== 3}
                            className={`px-8 py-3.5 sm:py-4 rounded-xl font-black text-base sm:text-xl transition-all uppercase tracking-widest w-full max-w-sm ${selectedCards.length === 3 ? 'btn-gold' : 'bg-white/[0.06] text-gray-400 border border-white/10 cursor-not-allowed'}`}
                        >
                            {selectedCards.length === 3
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