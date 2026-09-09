/**
 * SHITHEAD GAME - SETUP PHASE
 */
const { useState, useEffect, useMemo, Card, RulesButton, RulesModalBox, SettingsModalBox } = window;

const SetupPhase = ({ gameState, setGameState }) => {
    const [selectedCards, setSelectedCards] = useState([]);
    const [hostLeft, setHostLeft] = useState(false);
    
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
                        return {
                            ...p,
                            id: mappedId,
                            realId: p.id,
                            isBot: false,
                            faceDown: prev.players.find(oldP => oldP.realId === p.id || oldP.id === mappedId)?.faceDown || []
                        };
                    });
                    nextState.currentPlayerIndex = data.startIndex;
                    nextState.phase = 'playing';
                    nextState.isWaitingForOthers = false;
                    return nextState;
                });
            };

            const onLobbyClosed = () => setHostLeft(true);

            const onGameStateUpdate = (newState) => {
                if (newState.phase === 'setup') {
                    setGameState(prev => {
                        const mappedState = { ...newState };
                        mappedState.players = newState.players.map(p => {
                            let mappedId = p.id;
                            if (p.id === window.gameSocket.id || p.realId === window.gameSocket.id) mappedId = 'player';
                            return {
                                ...p,
                                id: mappedId,
                                realId: p.realId || p.id
                            };
                        });
                        return { ...prev, ...mappedState };
                    });
                }
            };
            
            window.gameSocket.on("all_setup_ready", onAllSetupReady);
            window.gameSocket.on("lobby_closed", onLobbyClosed);
            window.gameSocket.on("gamestate_updated", onGameStateUpdate);
            
            return () => {
                window.gameSocket.off("all_setup_ready", onAllSetupReady);
                window.gameSocket.off("lobby_closed", onLobbyClosed);
                window.gameSocket.off("gamestate_updated", onGameStateUpdate);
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

    if (!me) return <div className="bg-game flex items-center justify-center h-[100dvh] w-full text-white">Lade...</div>;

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
            window.gameSocket.emit("setup_ready", { faceUpCards: selectedCards, handCards: remainingHand });
            setGameState(prev => ({...prev, isWaitingForOthers: true}));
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

    const waitTitle = gameState.isOnline 
        ? (me.isHost 
            ? (lang === 'de' ? 'Warte auf Mitspieler...' : 'Waiting for players...')
            : (lang === 'de' ? 'Warte auf den Host...' : 'Waiting for Host...'))
        : (lang === 'de' ? 'Warte...' : 'Waiting...');

    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center p-4 bg-black/80 backdrop-blur-md z-50 overflow-hidden">
            {hostLeft && (
                <div className="absolute inset-0 z-[99999] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
                    <div className="bg-gradient-to-b from-[#4a0a14] to-black border-2 border-orange-500/50 p-8 rounded-[2rem] shadow-[0_0_50px_rgba(249,115,22,0.3)] max-w-sm w-full text-center">
                        <h2 className="text-2xl font-black text-orange-500 mb-4 uppercase tracking-widest">Lobby Geschlossen</h2>
                        <button onClick={() => setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null, isWaitingForOthers: false }))} className="w-full py-3 bg-black/50 text-orange-400 border border-orange-500/30 rounded-xl hover:bg-orange-900/30">Zurück</button>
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
                        setGameState(prev => ({...prev, phase: 'menu'}));
                    }} 
                    lang={lang} 
                    setShowRulesModal={setShowRulesModal}
                />
            )}

            <div className={`bg-gradient-to-b from-[#4a0a14] to-black p-4 sm:p-10 rounded-2xl sm:rounded-[2rem] border-2 ${gameState.isWaitingForOthers ? 'border-yellow-500 shadow-[0_0_50px_rgba(250,204,21,0.2)]' : 'border-yellow-500'} flex flex-col items-center text-center max-w-6xl w-full transition-all duration-500`}>
                
                {gameState.isWaitingForOthers ? (
                    <div className="flex flex-col items-center justify-center py-8">
                        <div className="w-12 h-12 border-4 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin mb-6"></div>
                        <h2 className="text-2xl sm:text-4xl font-black text-yellow-500 tracking-widest uppercase animate-pulse">
                            {waitTitle}
                        </h2>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 mb-2 uppercase">{window.TRANSLATIONS[lang].setupTitle}</h2>
                        <p className="text-gray-300 text-xs sm:text-xl font-bold mb-6 sm:mb-8">{window.TRANSLATIONS[lang].setupDesc}</p>
                        
                        {/* HIER GEFIXT: Grid-Layout für Smartphones, damit nichts mehr zerquetscht wird */}
                        <div className="grid grid-cols-4 sm:flex sm:flex-row sm:flex-wrap justify-center place-items-center gap-2 sm:gap-4 mb-6 sm:mb-8 w-full px-1 max-w-sm sm:max-w-none mx-auto portrait:scale-95 sm:portrait:scale-100">
                            {sortedHand.map(card => {
                                const isSelected = !!selectedCards.find(c => c.id === card.id);
                                return (
                                    <div key={card.id} className="transition-transform hover:-translate-y-2 shrink-0">
                                        <Card 
                                            card={card} 
                                            onClick={() => toggleSelection(card)} 
                                            selected={isSelected}
                                            className={`cursor-pointer transition-all duration-300 ${isSelected ? 'shadow-[0_0_25px_rgba(250,204,21,0.8)] border-yellow-400 scale-105' : 'hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:scale-105'}`}
                                        />
                                    </div>
                                )
                            })}
                        </div>

                        <button 
                            onClick={confirmSetup} 
                            disabled={selectedCards.length !== 3}
                            className={`px-12 py-4 sm:py-5 rounded-xl sm:rounded-2xl font-black text-lg sm:text-2xl transition-all border-b-4 uppercase tracking-widest w-full max-w-sm ${selectedCards.length === 3 ? 'bg-gradient-to-b from-yellow-500 to-yellow-700 text-black border-yellow-800 hover:scale-105 shadow-[0_10px_25px_rgba(250,204,21,0.3)] active:translate-y-1' : 'bg-gray-800 text-gray-500 border-gray-900 cursor-not-allowed'}`}
                        >
                            {selectedCards.length === 3 ? window.TRANSLATIONS[lang].startPlay : (3 - selectedCards.length)}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

window.SetupPhase = SetupPhase;