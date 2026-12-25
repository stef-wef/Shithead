/**
 * SHITHEAD GAME - PLAYING PHASE MAIN LOGIC WITH TURN TIMER & AFK PROTECTION
 */
const { useState, useEffect, useRef, useMemo, RANK_VALUES, getEffectiveTopCard, canPlayCard, TopOverlays, ActionPanel, RulesButton, RulesModalBox, CenterPlayArea, AnimationsLayer, BotsArea, PlayerHandArea, JokerModal, SettingsModalBox } = window; 

const localCanPlayCard = (card, effectiveTop, forcedUnder7, playCount = 1) => {
    if (!card) return false;
    const rank = card.rank === 'Joker' ? card.jokerValue : card.rank;
    if (!rank && card.rank === 'Joker') return true;
    
    const val = RANK_VALUES[rank];

    if (forcedUnder7) {
        if (playCount >= 4) return val <= 7;
        if (['2', '5', '7'].includes(rank)) return true;
        if (rank === '10') return false; 
        return val <= 7;
    }

    if (['2', '5', '7', '10'].includes(rank)) return true; 
    if (playCount >= 4) return true; 
    
    if (!effectiveTop) return true;
    const topRank = effectiveTop.rank === 'Joker' ? effectiveTop.jokerValue : effectiveTop.rank;
    const topVal = RANK_VALUES[topRank];
    
    return val >= topVal;
};

const PlayingPhase = ({ gameState, setGameState }) => {
    const isProcessing = useRef(false);
    const processingTimeoutRef = useRef(null);
    const lastEmittedTurnRef = useRef(-1);
    const lastEmittedBurnRef = useRef(null);
    const gameStateRef = useRef(gameState);
    gameStateRef.current = gameState;

    const clearProcessingLock = () => {
        if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
            processingTimeoutRef.current = null;
        }
        isProcessing.current = false;
    };

    const startProcessingLock = () => {
        if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
        }
        isProcessing.current = true;
        processingTimeoutRef.current = setTimeout(() => {
            isProcessing.current = false;
            processingTimeoutRef.current = null;
        }, 2500);
    };

    const emitOnlineStateOnce = (nextState) => {
        if (!nextState.isOnline || !window.gameSocket) return;
        const turnKey = `${nextState.phase}_${nextState.turnCounter}`;
        if (lastEmittedTurnRef.current === turnKey) return;
        lastEmittedTurnRef.current = turnKey;
        // Einen Burn nur einmal übertragen, sonst startet er bei den Mitspielern beim nächsten Zug erneut
        const burn = nextState.burningPile || [];
        const isNewBurn = burn.length > 0 && burn !== lastEmittedBurnRef.current;
        if (isNewBurn) lastEmittedBurnRef.current = burn;
        window.gameSocket.emit("update_gamestate", { newState: { ...nextState, burningPile: isNewBurn ? burn : [] } });
    };

    // Kündigt den Zug sofort an, damit die Karte bei den Mitspielern fliegt, BEVOR der neue Spielstand eintrifft
    const emitOnlineAction = (payload) => {
        if (!gameState.isOnline || !window.gameSocket) return;
        window.gameSocket.emit("game_action", { roomCode: gameState.roomCode, playerId: window.gameSocket.id, ...payload });
    };

    const [selectedCards, setSelectedCards] = useState([]);
    const [hostLeft, setHostLeft] = useState(false); 
    const latestSelectedCards = useRef([]); 
    
    useEffect(() => { latestSelectedCards.current = selectedCards; }, [selectedCards]);

    const [showJokerModal, setShowJokerModal] = useState(false);
    const [pendingPlay, setPendingPlay] = useState(null);
    const [animatingCards, setAnimatingCards] = useState([]);
    const [animatingDraws, setAnimatingDraws] = useState([]);
    const [simulationSpeed, setSimulationSpeed] = useState(1);

    const [activeTableBanner, setActiveTableBanner] = useState(null);
    // Banner aus einem wiederhergestellten Spielstand (F5) nicht erneut abspielen
    const lastBannerIdRef = useRef(gameState.tableBanner?.id || null);
    const bannerTimerRef = useRef(null);
    const [showRulesModal, setShowRulesModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [showFaceUpPickupModal, setShowFaceUpPickupModal] = useState(false);
    const [pickupSelection, setPickupSelection] = useState([]);
    const [invalidCards, setInvalidCards] = useState([]);

    const defaultTurnTime = gameState.isBlitz ? 15 : 60;
    const [turnTimeLeft, setTurnTimeLeft] = useState(defaultTurnTime);

    const me = gameState.players.find(p => p.id === 'player');
    const isMyTurn = gameState.players[gameState.currentPlayerIndex]?.id === 'player';
    const effectiveTop = getEffectiveTopCard(gameState.playPile);
    const bots = gameState.players.filter(p => p.id !== 'player');

    const lang = gameState.language || 'de';

    const hasHand = (me?.hand?.length || 0) > 0;
    const hasFaceUp = (me?.faceUp || []).some(c => c !== null);

    const isBlockedBy7 = (rank, isForced) => {
        return isForced && RANK_VALUES[rank] > 7 && rank !== '2';
    };

    let topConsecutiveCount = 0;
    let topRankLabel = '';
    
    if (gameState.playPile.length > 0) {
        let effectiveTargetRank = null;
        let i = gameState.playPile.length - 1;
        
        while(i >= 0) {
            const c = gameState.playPile[i];
            const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
            if (r !== '5') {
                effectiveTargetRank = r;
                topRankLabel = r;
                break;
            }
            i--;
        }

        if (effectiveTargetRank) {
            let j = gameState.playPile.length - 1;
            while(j >= 0) {
                const c = gameState.playPile[j];
                const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                
                if (r === effectiveTargetRank) {
                    topConsecutiveCount++;
                } else if (r !== '5') {
                    break; 
                }
                j--;
            }
        } else {
            topRankLabel = '5';
            topConsecutiveCount = gameState.playPile.length;
        }
    }

    const timeoutFiredKeyRef = useRef(null);

    // Timer Reset & Countdown
    useEffect(() => {
        timeoutFiredKeyRef.current = null;
        setTurnTimeLeft(gameState.isBlitz ? 15 : 60);
        setShowFaceUpPickupModal(false);
        setPickupSelection([]);
        setShowJokerModal(false);
        setPendingPlay(null);
        setSelectedCards([]);
        clearProcessingLock();
        if (isMyTurn && gameState.phase === 'playing' && window.ShitheadSFX) {
            window.ShitheadSFX.yourTurn();
        }
    }, [gameState.currentPlayerIndex, gameState.turnCounter, gameState.players.length]);

    useEffect(() => {
        if ((!gameState.isOnline && !gameState.isBlitz) || gameState.phase !== 'playing') return;

        const interval = setInterval(() => {
            setTurnTimeLeft(prev => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(interval);
    }, [gameState.isOnline, gameState.isBlitz, gameState.phase, gameState.currentPlayerIndex, gameState.turnCounter, gameState.players.length, isMyTurn]);

    // Sauber außerhalb des State-Updaters feuern, wenn Timer 0 erreicht
    useEffect(() => {
        if ((!gameState.isOnline && !gameState.isBlitz) || gameState.phase !== 'playing') return;
        if (turnTimeLeft !== 0) return;
        const turnKey = `${gameState.currentPlayerIndex}_${gameState.turnCounter}`;
        if (timeoutFiredKeyRef.current === turnKey) return;
        timeoutFiredKeyRef.current = turnKey;
        handleTurnTimeout();
    }, [turnTimeLeft, gameState.isOnline, gameState.isBlitz, gameState.phase, gameState.currentPlayerIndex, gameState.turnCounter]);

    // HIER GEFIXT: Wenn Zeit abläuft wird ein Inaktivitäts-Kick für sich selbst ausgelöst (Online).
    const handleTurnTimeout = () => {
        // Karte ist schon unterwegs -> der Zug zählt noch
        if (isMyTurn && isProcessing.current) return;
        if (gameState.isOnline && window.gameSocket) {
            if (isMyTurn) {
                window.gameSocket.emit('kick_timeout', { roomCode: gameState.roomCode, playerId: me.realId || me.id });
            } else if (me?.isHost) {
                // Kurze Reserve für Laufzeit und leicht versetzte Uhren, bevor der Host eingreift
                const turn = gameState.turnCounter;
                const playerId = gameState.players[gameState.currentPlayerIndex]?.id;
                setTimeout(() => {
                    const now = gameStateRef.current;
                    const current = now.players[now.currentPlayerIndex];
                    if (now.phase !== 'playing' || now.turnCounter !== turn || !current || current.id !== playerId) return;
                    window.gameSocket?.emit('kick_timeout', { roomCode: now.roomCode, playerId: current.realId || current.id });
                }, 3000);
            }
            return;
        }
        if (!isMyTurn) return;
        setShowJokerModal(false);
        setPendingPlay(null);
        setShowFaceUpPickupModal(false);
        const autoJokerValue = () => {
            const topR = effectiveTop ? (effectiveTop.rank === 'Joker' ? effectiveTop.jokerValue : effectiveTop.rank) : null;
            return gameState.forcedUnder7 ? '7' : (!topR || topR === '10' ? 'A' : topR);
        };
        const faceUpCards = (me.faceUp || []).filter(c => c !== null);
        const faceDownCards = (me.faceDown || []).filter(c => c !== null);

        if (me.hand.length === 0 && faceUpCards.length === 0 && faceDownCards.length > 0) {
            const index = me.faceDown.findIndex(c => c !== null);
            const card = me.faceDown[index];
            startProcessingLock();
            executePlay('player', [card.rank === 'Joker' ? { ...card, jokerValue: autoJokerValue() } : card], 'faceDown', index);
            return;
        }

        if (validMovesAvailable) {
            const activeCards = me.hand.length > 0 ? me.hand : (faceUpCards.length > 0 ? faceUpCards : null);
            if (activeCards) {
                const validCards = activeCards.filter(c => localCanPlayCard(c, effectiveTop, gameState.forcedUnder7, 1) && !isBlockedBy7(c.rank, gameState.forcedUnder7));
                if (validCards.length > 0) {
                    validCards.sort((a, b) => (RANK_VALUES[a.rank] || 99) - (RANK_VALUES[b.rank] || 99));
                    const chosen = validCards[0];
                    const source = me.hand.length > 0 ? 'hand' : 'faceUp';
                    if (chosen.rank === 'Joker') {
                        executePlay('player', [{ ...chosen, jokerValue: autoJokerValue() }], source);

                    } else {
                        attemptPlay([chosen], source);
                    }
                    return;
                }
            }
        }
        if (gameState.playPile.length > 0) {
            // Niedrigste offene Karte automatisch mitnehmen, sonst würde der Auswahl-Dialog ohne Zeitlimit warten
            const lowest = [...faceUpCards].sort((a, b) => RANK_VALUES[a.rank] - RANK_VALUES[b.rank])[0];
            executeTakePile('player', me.hand.length === 0 && lowest ? faceUpCards.filter(c => c.rank === lowest.rank) : []);
        } else {
            setGameState(prev => {
                let next = {...prev};
                next.currentPlayerIndex = getNextPlayerIndex(next, 1);
                next.turnCounter = (next.turnCounter || 0) + 1;
                return next;
            });
        }
    };

    // Nach F5 legt main.js den Socket erst nach dem ersten Effekt-Durchlauf an -> kurz warten, dann Listener anmelden
    const [socketReady, setSocketReady] = useState(!!window.gameSocket);
    useEffect(() => {
        if (!gameState.isOnline || socketReady) return;
        const timer = setInterval(() => { if (window.gameSocket) setSocketReady(true); }, 50);
        return () => clearInterval(timer);
    }, [gameState.isOnline, socketReady]);

    useEffect(() => {
        if (gameState.isOnline && window.gameSocket) {
            const onActionReceived = (data) => {
                if (!data || data.playerId === window.gameSocket.id) return;
                const dur = Math.max(100, Math.min(1000, Number(data.dur) || getBaseAnimDuration()));
                const sfx = window.ShitheadSFX;

                if (data.type === 'play_cards' && Array.isArray(data.cards) && data.cards.length > 0) {
                    setAnimatingCards(buildThrowAnims(data.cards, data.playerId, dur, 30, data.blind));
                    const drawn = gameStateRef.current.deck.slice(-(data.drawCount || 0)).reverse();
                    setTimeout(() => {
                        if (data.drawCount > 0) setAnimatingDraws(buildDrawAnims(drawn, data.playerId, dur));
                        const first = data.cards[0];
                        const rank = first.rank === 'Joker' ? first.jokerValue : first.rank;
                        if (!sfx || rank === '10' || data.blind === 'fail') return; // Burn-Sound kommt mit dem Spielstand
                        if (data.cards.some(c => c.rank === 'Joker')) sfx.joker();
                        else if (rank === '8') sfx.skip();
                        else sfx.playCard(true);
                    }, dur * 0.85);
                } else if (data.type === 'take_pile') {
                    if (sfx) sfx.take();
                    setAnimatingDraws(buildTakeAnims(gameStateRef.current.playPile, data.playerId, dur));
                }
            };
            
            // HIER GEFIXT: Wenn ein Spieler disconnected (oder aus dem Fenster rausgeht), wird er restlos gelöscht.
            const onPlayerLeftGame = (data) => {
                setGameState(prev => {
                    const leftIndex = prev.players.findIndex(p => (p.realId || p.id) === data.playerId);
                    if (leftIndex === -1) return prev;

                    const next = { ...prev };
                    next.history = [...next.history];
                    
                    const fallbackName = lang === 'en' ? 'A player' : 'Ein Spieler';
                    if (data.reason === 'timeout') {
                        next.history.unshift(lang === 'en'
                            ? `${data.name || fallbackName} was removed for inactivity.`
                            : `${data.name || fallbackName} wurde wegen Inaktivität entfernt.`);
                    } else {
                        next.history.unshift(lang === 'en'
                            ? `${data.name || fallbackName} left the game.`
                            : `${data.name || fallbackName} hat das Spiel verlassen.`);
                    }

                    const removedPlayer = prev.players[leftIndex];
                    next.players = prev.players.filter((_, idx) => idx !== leftIndex).map(p => ({ ...p }));

                    if (removedPlayer.isHost && next.players.length > 0) {
                        next.players[0].isHost = true;
                    }
                    
                    if (next.players.length > 0) {
                        if (leftIndex < next.currentPlayerIndex) {
                            next.currentPlayerIndex -= 1;
                        } else if (leftIndex === next.currentPlayerIndex) {
                            next.currentPlayerIndex = next.currentPlayerIndex % next.players.length;
                            let failsafe = 0;
                            while (next.players[next.currentPlayerIndex]?.finishedRank && failsafe < next.players.length) {
                                next.currentPlayerIndex = (next.currentPlayerIndex + 1) % next.players.length;
                                failsafe++;
                            }
                        }
                    }

                    // Check if game is over automatically
                    const activePlayers = next.players.filter(pl => !pl.finishedRank);
                    if (activePlayers.length <= 1) {
                        next.phase = 'finished';
                        if (activePlayers.length === 1) {
                            activePlayers[0].finishedRank = Math.max(0, ...next.players.map(pl => pl.finishedRank || 0)) + 1;
                        }
                    }

                    return next;
                });
            };

            // Nach einem Verbindungsabbruch kann derselbe Zug erneut nötig sein -> Sende-Sperre lösen
            const onRejoined = () => {
                lastEmittedTurnRef.current = -1;
                clearProcessingLock();
            };

            window.gameSocket.on('rejoin_success', onRejoined);
            window.gameSocket.on('action_received', onActionReceived);
            window.gameSocket.on('player_left_game', onPlayerLeftGame);
            
            return () => {
                window.gameSocket.off('rejoin_success', onRejoined);
                window.gameSocket.off('action_received', onActionReceived);
                window.gameSocket.off('player_left_game', onPlayerLeftGame);
            };
        }
    }, [gameState.isOnline, setGameState, me?.isHost, lang, socketReady]);

    useEffect(() => {
        if (me?.finishedRank !== null && me?.finishedRank !== undefined && simulationSpeed === 1) {
            setSimulationSpeed(5); 
        }
    }, [me?.finishedRank, simulationSpeed]);

    const getBaseAnimDuration = () => {
        const speed = localStorage.getItem('shithead_anim_speed') || 'normal';
        if (speed === 'fast') return 250;
        if (speed === 'slow') return 800;
        return 450; 
    };

    const speedMultiplier = (me?.finishedRank !== null && me?.finishedRank !== undefined) ? (simulationSpeed === 'skip' ? 100 : simulationSpeed) : 1;
    const ANIMATION_DURATION = simulationSpeed === 'skip' ? 0 : getBaseAnimDuration() / speedMultiplier;
    const BOT_DELAY = simulationSpeed === 'skip' ? 0 : (getBaseAnimDuration() * 3) / speedMultiplier;

    const SPECIAL_FINISH_RANKS = ['2', '5', '7', '8', '10', 'Joker'];

    const totalMyCards = me
        ? (me.hand?.length || 0) + (me.faceUp || []).filter(c => c !== null).length + (me.faceDown || []).filter(c => c !== null).length
        : 0;

    const validMovesAvailable = useMemo(() => {
        if (!me) return false;
        let activeCards = me.hand.length > 0 ? me.hand : (me.faceUp.filter(c => c !== null).length > 0 ? me.faceUp.filter(c => c !== null) : null);

        // Softlock-Schutz: Wenn die allerletzte offene/Hand-Karte eine Spezialkarte ist (Deck leer, Stapel > 0),
        // darf man damit nicht beenden -> Stapel muss aufgenommen werden können!
        if (activeCards && activeCards.length === 1 && totalMyCards === 1 && (gameState.deck?.length || 0) === 0 && SPECIAL_FINISH_RANKS.includes(activeCards[0].rank)) {
            return gameState.playPile.length === 0;
        }

        if (gameState.playPile.length === 0) return true; 
        if (!activeCards) return me.faceDown.some(c => c !== null); 
        
        const rankCounts = {};
        let jokerCount = 0;
        activeCards.forEach(c => {
            if (c.rank === 'Joker') jokerCount++;
            else rankCounts[c.rank] = (rankCounts[c.rank] || 0) + 1;
        });
        
        for (let card of activeCards) {
             if (card.rank === 'Joker') return true; 
             let potentialPlayCount = card.rank === '10' ? rankCounts[card.rank] : rankCounts[card.rank] + jokerCount;
             if (localCanPlayCard(card, effectiveTop, gameState.forcedUnder7, potentialPlayCount >= 4 ? 4 : 1) && !isBlockedBy7(card.rank, gameState.forcedUnder7)) return true;
        }
        return false;
    }, [me?.hand, me?.faceUp, me?.faceDown, totalMyCards, gameState.deck?.length, gameState.playPile, effectiveTop, gameState.forcedUnder7]);

    let isSelectedValid = false;
    if (selectedCards.length > 0) {
        const hasJoker = selectedCards.some(c => c.rank === 'Joker');
        const nonJokers = selectedCards.filter(c => c.rank !== 'Joker');
        let targetRank = nonJokers.length > 0 ? nonJokers[0].rank : null;

        if (hasJoker && !targetRank) {
            isSelectedValid = true;
        } else {
            if (!targetRank) targetRank = 'Joker';
            const testCard = selectedCards[0].rank === 'Joker' ? { ...selectedCards[0], jokerValue: targetRank } : selectedCards[0];
            isSelectedValid = localCanPlayCard(testCard, effectiveTop, gameState.forcedUnder7, selectedCards.length) && !isBlockedBy7(targetRank, gameState.forcedUnder7);
        }

        // Wenn diese Auswahl das Spiel mit einer Spezialkarte beenden würde (inkl. Kombis wie 2× König + Joker!), sperren
        const wouldFinishOnSpecial =
            (gameState.deck?.length || 0) === 0 &&
            selectedCards.length >= totalMyCards &&
            (gameState.playPile.length > 0 || selectedCards.length > 1) &&
            (selectedCards.some(c => SPECIAL_FINISH_RANKS.includes(c.rank)) || (targetRank && SPECIAL_FINISH_RANKS.includes(targetRank)));
        if (wouldFinishOnSpecial) {
            isSelectedValid = false;
        }
    }

    const formatRankName = (rank) => {
        if (!rank) return '';
        const map = lang === 'de'
            ? { 'J': 'Bube', 'Q': 'Dame', 'K': 'König', 'A': 'Ass', 'Joker': 'Joker' }
            : { 'J': 'Jack', 'Q': 'Queen', 'K': 'King', 'A': 'Ace', 'Joker': 'Joker' };
        return map[rank] || rank;
    };

    const formatBurnTitle = (rank) => {
        const deMap = {
            '2': 'Zweier-Burn!', '3': 'Dreier-Burn!', '4': 'Vierer-Burn!', '5': 'Fünfer-Burn!',
            '6': 'Sechser-Burn!', '7': 'Siebener-Burn!', '8': 'Achter-Burn!', '9': 'Neuner-Burn!',
            '10': 'Zehner-Burn!', 'J': 'Buben-Burn!', 'Q': 'Damen-Burn!', 'K': 'Königs-Burn!', 'A': 'Ass-Burn!'
        };
        const enMap = {
            '2': 'Twos Burn!', '3': 'Threes Burn!', '4': 'Fours Burn!', '5': 'Fives Burn!',
            '6': 'Sixes Burn!', '7': 'Sevens Burn!', '8': 'Eights Burn!', '9': 'Nines Burn!',
            '10': 'Tens Burn!', 'J': 'Jacks Burn!', 'Q': 'Queens Burn!', 'K': 'Kings Burn!', 'A': 'Aces Burn!'
        };
        const map = lang === 'de' ? deMap : enMap;
        return map[rank] || (lang === 'de' ? `${formatRankName(rank)}-Burn!` : `${formatRankName(rank)} Burn!`);
    };

    // Layout-Effekt: Animation steht, bevor der neue Spielstand sichtbar wird (kein Aufblitzen der Handkarten)
    React.useLayoutEffect(() => {
        const b = gameState.tableBanner;
        if (b && b.id && b.id !== lastBannerIdRef.current) {
            lastBannerIdRef.current = b.id;
            setActiveTableBanner(b);
            if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
            const isReveal = b.kind === 'blind_fail';
            if (isReveal && simulationSpeed === 'skip') { setActiveTableBanner(null); return; }
            const dur = isReveal ? (window.REVEAL_HOLD_MS + window.REVEAL_EXIT_MS) / speedMultiplier : (b.kind === 'burn' ? 2500 : 2200);
            if (isReveal) {
                const target = bannerSeatId(b);
                const hold = window.REVEAL_HOLD_MS / speedMultiplier;
                const fly = window.REVEAL_EXIT_MS / speedMultiplier;
                const pileCards = b.pile || [];
                const anims = buildFlyAnims(pileCards, target, getPileCoords(), fly, i => hold + Math.min(i * 15, 250) / speedMultiplier, 0, { showFace: true, showRotation: true });
                // Die aufgedeckte Karte fliegt in der Enthüllung selbst, erscheint auf der Hand aber erst am Ende
                anims.push({ ...b.card, ghost: true, arriveMs: hold + fly * 0.85 });
                anims[0].animDur = hold + fly;
                setAnimatingDraws(anims);
                if (window.ShitheadSFX?.fail) window.ShitheadSFX.fail();
                if (pileCards.length > 0) setTimeout(() => window.ShitheadSFX?.take(), hold);
            }
            bannerTimerRef.current = setTimeout(() => {
                setActiveTableBanner(curr => (curr && curr.id === b.id ? null : curr));
                bannerTimerRef.current = null;
            }, dur);
        }
    }, [gameState.tableBanner?.id]);

    useEffect(() => {
        return () => {
            if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (animatingCards.length > 0) {
            const timer = setTimeout(() => setAnimatingCards([]), (animatingCards[0].animDur || getBaseAnimDuration()) + 250);
            return () => clearTimeout(timer);
        }
    }, [animatingCards]);

    useEffect(() => {
        if (animatingDraws.length > 0) {
            const timer = setTimeout(() => setAnimatingDraws([]), (animatingDraws[0].animDur || getBaseAnimDuration()) + 600);
            return () => clearTimeout(timer);
        }
    }, [animatingDraws]);

    useEffect(() => {
        if (gameState.burningPile && gameState.burningPile.length > 0) {
            const timer = setTimeout(() => {
                setGameState(prev => ({ ...prev, burningPile: [] }));
            }, 1200);
            return () => clearTimeout(timer);
        }
    }, [gameState.burningPile, setGameState]);

    useEffect(() => {
        if (gameState.phase !== 'playing') return;
        const currentPlayer = gameState.players[gameState.currentPlayerIndex];
        if (!currentPlayer || !currentPlayer.isBot) return;
        if (gameState.isOnline && (!me || !me.isHost)) return;

        // Bots warten, bis die Enthüllung einer nicht spielbaren Karte zu Ende ist
        const pause = gameState.tableBanner?.kind === 'blind_fail' && simulationSpeed !== 'skip' ? window.REVEAL_HOLD_MS / speedMultiplier : 0;
        const timer = setTimeout(() => { executeBotTurn(currentPlayer); }, BOT_DELAY + pause); 
        return () => clearTimeout(timer);
    }, [gameState.currentPlayerIndex, gameState.phase, gameState.turnCounter, BOT_DELAY, gameState.players.length]); 

    const executeBotTurn = (bot) => {
        const effTop = getEffectiveTopCard(gameState.playPile);
        const forced = gameState.forcedUnder7;
        let activeCards = bot.hand;
        let source = 'hand';

        const totalCardsLeft = bot.hand.length + bot.faceUp.filter(c=>c).length + bot.faceDown.filter(c=>c).length;
        const specialRanks = ['2', '5', '7', '8', '10', 'Joker'];

        if (activeCards.length === 0) {
            activeCards = bot.faceUp.filter(c => c !== null);
            source = 'faceUp';
        }

        if (activeCards.length === 0) {
            const availableDown = bot.faceDown.map((c, i) => ({ card: c, index: i })).filter(x => x.card !== null);
            if (availableDown.length > 0) {
                const pick = availableDown[Math.floor(Math.random() * availableDown.length)];
                executePlay(bot.id, [pick.card], 'faceDown', pick.index);
            }
            return;
        }

        // Wenn Bot nur noch 1 Spezialkarte übrig hat (Deck leer & Stapel liegt), nimmt er den Stapel sauber auf
        if (totalCardsLeft === 1 && (gameState.deck?.length || 0) === 0 && specialRanks.includes(activeCards[0].rank) && gameState.playPile.length > 0) {
            executeTakePile(bot.id);
            return;
        }

        let validPlays = [];
        const rankCounts = {};
        let jokerCount = 0;
        
        activeCards.forEach(c => {
            if (c.rank === 'Joker') jokerCount++;
            else rankCounts[c.rank] = (rankCounts[c.rank] || 0) + 1;
        });

        activeCards.forEach(card => {
            if (card.rank === 'Joker') {
                 const testCard = { ...card, jokerValue: forced ? '7' : (effTop ? (effTop.rank === 'Joker' ? effTop.jokerValue : effTop.rank) : '2') };
                 if (testCard.jokerValue === '10') testCard.jokerValue = 'J';
                 if (localCanPlayCard(testCard, effTop, forced, jokerCount >= 4 ? 4 : 1) && !isBlockedBy7(testCard.jokerValue, forced)) validPlays.push(card);
            } else {
                 let potentialPlayCount = card.rank === '10' ? rankCounts[card.rank] : rankCounts[card.rank] + jokerCount;
                 if (localCanPlayCard(card, effTop, forced, potentialPlayCount >= 4 ? 4 : 1) && !isBlockedBy7(card.rank, forced)) validPlays.push(card);
            }
        });

        if (validPlays.length === 0) {
            executeTakePile(bot.id);
            return;
        }

        let bestPlay = [];
        const botDifficulty = gameState.difficulty || 'normal';

        if (botDifficulty === 'easy') {
            let safePlays = validPlays.filter(c => !(totalCardsLeft === 1 && specialRanks.includes(c.rank)));
            if (safePlays.length === 0) safePlays = validPlays;
            const randomPlayCard = safePlays[Math.floor(Math.random() * safePlays.length)];
            
            if (randomPlayCard.rank === 'Joker') {
                let jCard = { ...randomPlayCard };
                jCard.jokerValue = forced ? '7' : (effTop ? (effTop.rank === 'Joker' ? effTop.jokerValue : effTop.rank) : '2');
                if (jCard.jokerValue === '10') jCard.jokerValue = 'J';
                bestPlay = [jCard];
            } else {
                bestPlay = activeCards.filter(c => c.rank === randomPlayCard.rank);
            }
        } else {
            const rankGroups = {};
            validPlays.forEach(c => {
                if (c.rank === 'Joker') return;
                if (!rankGroups[c.rank]) rankGroups[c.rank] = [];
                rankGroups[c.rank].push(c);
            });

            let bestScore = -9999;

            for (const rank in rankGroups) {
                const group = rankGroups[rank];
                let totalAvailable = rank === '10' ? group.length : group.length + jokerCount; 
                let groupValid = localCanPlayCard(group[0], effTop, forced, 1);
                let canBurn = totalAvailable >= 4;
                
                if (groupValid || canBurn) {
                    let score = 0;
                    const val = RANK_VALUES[rank];
                    let isSpecial = specialRanks.includes(rank);
                    
                    if (rank === '10' || rank === '2' || rank === '8') score -= 50; 
                    if (rank === '7' || rank === '5') score -= 20; 
                    score -= val; 
                    score += group.length * 10; 
                    if (canBurn && !groupValid) score += 100;
                    if (botDifficulty === 'hard') {
                        score += window.getTacticalBonus({ rank, group, activeCards, state: gameState, botId: bot.id });
                    }

                    if (score > bestScore) {
                        bestScore = score;
                        if (canBurn && (group.length < 4 || !groupValid)) {
                            let jokersNeeded = 4 - group.length;
                            let selectedJokers = activeCards.filter(c => c.rank === 'Joker').slice(0, jokersNeeded);
                            let initializedJokers = selectedJokers.map(j => ({ ...j, jokerValue: rank }));
                            bestPlay = [...group, ...initializedJokers];
                        } else {
                            bestPlay = group;
                        }
                    }
                }
            }

            if (bestPlay.length === 0) {
                const jokers = validPlays.filter(c => c.rank === 'Joker');
                if (jokers.length > 0) { 
                    let jCard = { ...jokers[0] };
                    if (forced) jCard.jokerValue = '7';
                    else if (effTop) jCard.jokerValue = (effTop.rank === 'Joker' ? effTop.jokerValue : effTop.rank);
                    else jCard.jokerValue = '2';
                    if (jCard.jokerValue === '10') jCard.jokerValue = 'J';
                    bestPlay = [jCard];
                }
            }
        }

        // Bot-Schutz: Wenn der Zug das Spiel mit einer Spezialkarte (inkl. Joker-Kombi) beenden würde, anpassen oder aufnehmen
        if (bestPlay.length > 0 && (gameState.deck?.length || 0) === 0 && bestPlay.length >= totalCardsLeft) {
            const bestRank = bestPlay[0].rank === 'Joker' ? bestPlay[0].jokerValue : bestPlay[0].rank;
            const containsSpecial = bestPlay.some(c => specialRanks.includes(c.rank)) || specialRanks.includes(bestRank);
            if (containsSpecial && (gameState.playPile.length > 0 || bestPlay.length > 1)) {
                const onlyJokers = bestPlay.filter(c => c.rank === 'Joker');
                const onlyNormals = bestPlay.filter(c => c.rank !== 'Joker');
                if (onlyJokers.length > 0 && onlyNormals.length > 0) {
                    // Lieber erst den Joker allein spielen, damit die normalen Karten zum Beenden bleiben
                    bestPlay = [onlyJokers[0]];
                } else if (gameState.playPile.length > 0) {
                    bestPlay = [];
                }
            }
        }

        if (bestPlay.length > 0) {
            executePlay(bot.id, bestPlay, source);
        } else {
            executeTakePile(bot.id);
        }
    };

    // --- Animations-Geometrie: alle Werte relativ zur Bildschirmmitte, gemessen an den echten Elementen ---
    const measure = (el) => {
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return {
            x: rect.left + rect.width / 2 - window.innerWidth / 2,
            y: rect.top + rect.height / 2 - window.innerHeight / 2,
            layoutScale: el.offsetWidth ? rect.width / el.offsetWidth : 1
        };
    };

    const getPileCoords = (id = 'play-pile') => {
        const m = measure(document.getElementById(id));
        if (!m) return { x: 0, y: 0, scale: 1 };
        // Skalierung über den Tisch-Container messen, damit der Hover-Effekt des Stapels nicht hineinspielt
        const center = measure(document.getElementById('player-node-center'));
        return { x: m.x, y: m.y, scale: center ? center.layoutScale : m.layoutScale };
    };

    const getPlayerCoords = (playerId) => {
        const node = measure(document.getElementById(`player-node-${playerId}`));
        if (!node) return { x: 0, y: playerId === 'player' ? 300 : -300, scale: playerId === 'player' ? 1 : 0.6 };
        const hand = measure(document.getElementById(`player-hand-${playerId}`)) || node;
        const cardW = document.getElementById('play-pile')?.offsetWidth || 1;
        const smallW = document.querySelector('.bot-card-placeholder')?.offsetWidth || cardW * 0.65;
        return { x: hand.x, y: hand.y, scale: node.layoutScale * (playerId === 'player' ? 1 : smallW / cardW) };
    };

    // Sitz-ID aus Sicht dieses Clients (online kennt der Banner nur die Socket-ID)
    const bannerSeatId = (b) => gameStateRef.current.players.find(p => (p.realId || p.id) === b.playerId)?.id || b.playerId;

    // blind: undefined = offen, 'ok' = dreht sich im Flug um, 'fail' = bleibt verdeckt und wird danach enthüllt
    const buildThrowAnims = (cards, playerId, dur, stagger, blind) => {
        const origin = getPlayerCoords(playerId);
        const pile = getPileCoords();
        const pileLength = gameStateRef.current.playPile.length;
        return cards.map((c, i) => {
            const from = measure(document.querySelector(`[data-cid="${c.id}"]`)) || origin;
            return {
                ...c,
                blind,
                animDur: dur + i * stagger,
                animationStyle: {
                    '--throw-from-x': `${from.x}px`, '--throw-from-y': `${from.y}px`, '--throw-from-rot': '0deg',
                    '--throw-from-scale': `${origin.scale}`,
                    '--throw-mid-x': `${pile.x + (from.x - pile.x) * 0.42}px`,
                    '--throw-mid-y': `${pile.y + (from.y - pile.y) * 0.42 - 28}px`,
                    '--throw-mid-rot': `${(i - (cards.length - 1) / 2) * 9}deg`,
                    '--throw-mid-scale': `${(origin.scale + pile.scale) / 2 * 1.12}`,
                    '--throw-to-x': `${pile.x}px`, '--throw-to-y': `${pile.y}px`,
                    '--throw-to-scale': `${pile.scale}`,
                    // Gleiche Drehung wie die liegende Karte -> kein Sprung beim Übergang auf den Stapel
                    '--throw-to-rot': `${window.getPileRotation(pileLength + i)}deg`,
                    '--anim-duration': `${dur}ms`,
                    animationDelay: `${i * stagger}ms`
                }
            };
        });
    };

    const buildFlyAnims = (cards, playerId, from, flyDur, delayOf, elapsed, extra) => {
        const target = getPlayerCoords(playerId);
        return cards.map((c, i) => ({
            ...c,
            ...extra,
            arriveMs: Math.max(0, delayOf(i) + flyDur * 0.82 - elapsed),
            animationStyle: {
                '--draw-from-x': `${from.x}px`, '--draw-from-y': `${from.y}px`, '--draw-from-scale': `${from.scale}`,
                '--draw-to-x': `${target.x}px`, '--draw-to-y': `${target.y}px`, '--draw-to-scale': `${target.scale}`,
                '--draw-from-rot': extra.showRotation ? `${window.getPileRotation(i)}deg` : '0deg',
                '--draw-rot': `${Math.random() * 20 - 10}deg`,
                '--anim-duration': `${flyDur}ms`,
                animationDelay: `${delayOf(i)}ms`
            }
        }));
    };

    // Nachziehen: Karten liegen im State bereits auf der Hand -> erscheinen dort erst bei Ankunft (arriveMs)
    const buildDrawAnims = (cards, playerId, dur) =>
        buildFlyAnims(cards, playerId, getPileCoords('draw-pile'), dur * 0.75, i => i * 60, 0, { animDur: dur });

    // Aufnehmen: startet, bevor der State nach 60 % der Dauer umschaltet
    const buildTakeAnims = (cards, playerId, dur) =>
        buildFlyAnims(cards, playerId, getPileCoords(), dur * 0.8, i => Math.min(i * 15, 400), dur * 0.6, { animDur: dur, showFace: true });

    const triggerShake = (cards) => {
        setInvalidCards(cards.map(c => c.id));
        setTimeout(() => setInvalidCards([]), 400); 
        setSelectedCards([]); 
    };

    // Karte darf nicht liegen bleiben: zurück auf die Hand samt Stapel, dazu die Enthüllung für alle Spieler
    const failPlay = (nextState, p, cards, top, reason) => {
        const suitSymbols = { Hearts: '♥', Diamonds: '♦', Clubs: '♣', Spades: '♠' };
        const card = cards[0];
        const label = `${formatRankName(card.rank)}${suitSymbols[card.suit] ? ` ${suitSymbols[card.suit]}` : ''}`;
        const topRank = top ? (top.rank === 'Joker' ? top.jokerValue : top.rank) : null;
        const topLabel = reason === 'under7' ? '≤ 7' : (topRank ? formatRankName(topRank) : '–');
        nextState.history.unshift(reason === 'special'
            ? `${p.name} ${lang === 'de' ? 'darf nicht mit einer Spezialkarte beenden!' : 'cannot finish with a special card!'}`
            : (lang === 'de'
                ? `${p.name} deckt ${label} auf – passt nicht auf ${topLabel}! Nimmt den Stapel.`
                : `${p.name} flipped ${label} – cannot beat ${topLabel}! Picks up pile.`));
        nextState.tableBanner = {
            id: `${Date.now()}_${card.id}`,
            kind: 'blind_fail',
            reason,
            playerId: p.realId || p.id,
            playerName: p.name,
            topRank,
            card: { ...card },
            pile: nextState.playPile
        };
        p.hand = [...p.hand, ...nextState.playPile, ...cards].map(c => c.rank === 'Joker' ? { ...c, jokerValue: null } : c);
        nextState.playPile = [];
        nextState.forcedUnder7 = false;
        nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
        nextState.turnCounter = (nextState.turnCounter || 0) + 1;
        if (p.id === 'player') clearProcessingLock();

        const result = window.sanitizeGameState ? window.sanitizeGameState(nextState) : nextState;
        if (result.isOnline && window.gameSocket && (p.id === 'player' || (p.isBot && me.isHost))) {
            emitOnlineStateOnce(result);
        }
        return result;
    };

    const executePlay = (playerId, cardsToPlay, source, faceDownIndex = -1) => {
        const top = getEffectiveTopCard(gameState.playPile);
        let pTemp = gameState.players.find(pl => pl.id === playerId);

        if (pTemp && pTemp.isBot && source === 'faceDown' && cardsToPlay[0].rank === 'Joker' && !cardsToPlay[0].jokerValue) {
            let autoVal = gameState.forcedUnder7 ? '7' : (top ? (top.rank === 'Joker' ? top.jokerValue : top.rank) : '2');
            if (autoVal === '10') autoVal = 'J';
            cardsToPlay = [{ ...cardsToPlay[0], jokerValue: autoVal }];
        }

        const rankToPlay = cardsToPlay[0].rank === 'Joker' ? cardsToPlay[0].jokerValue : cardsToPlay[0].rank;
        
        const localAnimDur = playerId === 'player' ? getBaseAnimDuration() : ANIMATION_DURATION;

        let isValidPlay = localCanPlayCard(cardsToPlay[0], top, gameState.forcedUnder7, cardsToPlay.length);
        let isBlocked = isBlockedBy7(rankToPlay, gameState.forcedUnder7);
        
        let newlyDrawn = [];
        
        if (pTemp && isValidPlay && !isBlocked) {
            let projectedHandLength = source === 'hand' ? (pTemp.hand.length - cardsToPlay.length) : pTemp.hand.length;
            let cardsToDrawCount = Math.max(0, 4 - projectedHandLength);
            cardsToDrawCount = Math.min(cardsToDrawCount, gameState.deck.length); 
            
            for(let i = 0; i < cardsToDrawCount; i++) {
                newlyDrawn.push(gameState.deck[gameState.deck.length - 1 - i]);
            }
        }

        const cardsLeftAfter = pTemp ? pTemp.hand.length + pTemp.faceUp.filter(Boolean).length + pTemp.faceDown.filter(Boolean).length - cardsToPlay.length : 1;
        const blindFails = !isValidPlay || isBlocked || (cardsLeftAfter === 0 && rankToPlay !== '10' && (SPECIAL_FINISH_RANKS.includes(cardsToPlay[0].rank) || SPECIAL_FINISH_RANKS.includes(rankToPlay)));
        const blind = source === 'faceDown' ? (blindFails ? 'fail' : 'ok') : undefined;

        if (localAnimDur > 0) {
            setAnimatingCards(buildThrowAnims(cardsToPlay, playerId, localAnimDur, 30 / (playerId === 'player' ? 1 : speedMultiplier), blind));
        }

        if (playerId === 'player') {
            setSelectedCards([]);
        }

        if (playerId === 'player') {
            emitOnlineAction({ type: 'play_cards', cards: cardsToPlay, dur: localAnimDur, drawCount: newlyDrawn.length, blind });
        }

        const stateUpdateDelay = localAnimDur > 0 ? localAnimDur * 0.85 : 0;

        setTimeout(() => {
            if (newlyDrawn.length > 0 && localAnimDur > 0) {
                setAnimatingDraws(buildDrawAnims(newlyDrawn, playerId, localAnimDur));
            }

            setGameState(prev => {
                // Sicherung 1: Prüfen, ob der Spieler überhaupt noch am Zug ist
                if (prev.phase !== 'playing' || prev.players[prev.currentPlayerIndex]?.id !== playerId) {
                    if (playerId === 'player') clearProcessingLock();
                    return prev;
                }

                let nextState = { ...prev };
                nextState.deck = Array.isArray(prev.deck) ? [...prev.deck] : [];
                nextState.playPile = Array.isArray(prev.playPile) ? [...prev.playPile] : [];
                nextState.players = prev.players.map(pl => ({
                    ...pl,
                    hand: [...pl.hand],
                    faceUp: [...pl.faceUp],
                    faceDown: [...pl.faceDown]
                }));
                nextState.history = [...prev.history];

                let p = nextState.players.find(pl => pl.id === playerId);
                if (!p) {
                    if (playerId === 'player') clearProcessingLock();
                    return prev;
                }

                // Sicherung 2: Prüfen, ob die zu spielenden Karten noch an ihrer Quelle existieren
                if (source === 'hand') {
                    const allInHand = cardsToPlay.every(pc => p.hand.some(hc => hc && hc.id === pc.id));
                    if (!allInHand) {
                        if (playerId === 'player') clearProcessingLock();
                        return prev;
                    }
                } else if (source === 'faceUp') {
                    const allInFaceUp = cardsToPlay.every(pc => p.faceUp.some(fuc => fuc && fuc.id === pc.id));
                    if (!allInFaceUp) {
                        if (playerId === 'player') clearProcessingLock();
                        return prev;
                    }
                } else if (source === 'faceDown') {
                    if (!p.faceDown[faceDownIndex] || p.faceDown[faceDownIndex].id !== cardsToPlay[0].id) {
                        if (playerId === 'player') clearProcessingLock();
                        return prev;
                    }
                }

                const pName = p.name;
                const top = getEffectiveTopCard(nextState.playPile);

                if (playerId === 'player' && source !== 'faceDown') {
                    let isValidPlay = localCanPlayCard(cardsToPlay[0], top, nextState.forcedUnder7, cardsToPlay.length);
                    let isBlocked = isBlockedBy7(rankToPlay, nextState.forcedUnder7);
                    
                    if (!isValidPlay || isBlocked) {
                        if (playerId === 'player') clearProcessingLock();
                        triggerShake(cardsToPlay);
                        return prev; 
                    }
                }

                if (p.isBot && source === 'faceDown' && cardsToPlay[0].rank === 'Joker') {
                     cardsToPlay[0] = { ...cardsToPlay[0], jokerValue: nextState.forcedUnder7 ? '7' : (top ? (top.rank === 'Joker' ? top.jokerValue : top.rank) : '2') };
                     if (cardsToPlay[0].jokerValue === '10') cardsToPlay[0].jokerValue = 'J';
                }

                if (source === 'hand') {
                    p.hand = p.hand.filter(c => !cardsToPlay.some(pc => pc.id === c.id));
                } else if (source === 'faceUp') {
                    cardsToPlay.forEach(c => {
                        const idx = p.faceUp.findIndex(fuc => fuc && fuc.id === c.id);
                        if (idx !== -1) p.faceUp[idx] = null;
                    });
                } else if (source === 'faceDown') {
                    p.faceDown[faceDownIndex] = null;
                    
                    let isValidPlay = localCanPlayCard(cardsToPlay[0], top, nextState.forcedUnder7, cardsToPlay.length);
                    let isBlocked = isBlockedBy7(rankToPlay, nextState.forcedUnder7);
                    
                    const isLastFaceDownCard = p.faceDown.filter(c => c !== null).length === 0 && p.hand.length === 0 && p.faceUp.filter(c => c !== null).length === 0;
                    
                    if (isLastFaceDownCard && rankToPlay === '10') {
                        if (nextState.forcedUnder7) {
                            isValidPlay = false; 
                        } else {
                            isValidPlay = true; 
                            isBlocked = false;
                        }
                    }

                    if (!isValidPlay || isBlocked) {
                        return failPlay(nextState, p, cardsToPlay, top, nextState.forcedUnder7 ? 'under7' : 'too_low');
                    }
                }
                const totalLeft = p.hand.length + p.faceUp.filter(c=>c).length + p.faceDown.filter(c=>c).length;
                const specialRanks = ['2', '5', '7', '8', '10', 'Joker'];
                const specialBypass = (source === 'faceDown' && rankToPlay === '10' && totalLeft === 0 && !nextState.forcedUnder7);
                const isSpecialFinish = cardsToPlay.some(c => specialRanks.includes(c.rank)) || specialRanks.includes(rankToPlay);

                // Haben alle nur noch je eine Spezialkarte und liegt nichts auf dem Stapel, käme sonst nie jemand ins Ziel
                const everyoneStuck = nextState.playPile.length === 0 && nextState.players.every(pl => {
                    if (pl === p || pl.finishedRank) return true;
                    const rest = [...pl.hand, ...pl.faceUp, ...pl.faceDown].filter(Boolean);
                    return rest.length === 1 && specialRanks.includes(rest[0].rank);
                });

                if (totalLeft === 0 && isSpecialFinish && !specialBypass && !everyoneStuck) {
                    return failPlay(nextState, p, cardsToPlay, top, 'special');
                }
                nextState.tableBanner = null;
                nextState.playPile = [...nextState.playPile, ...cardsToPlay];
                const rankDisplay = formatRankName(rankToPlay);
                const jokerCount = cardsToPlay.filter(c => c.rank === 'Joker').length;
                const normalCount = cardsToPlay.length - jokerCount;
                const under7Suffix = rankToPlay === '7' ? ' (≤ 7)' : '';
                let playLogText;
                if (jokerCount > 0 && normalCount === 0) {
                    playLogText = lang === 'de'
                        ? `${pName} hat ${jokerCount > 1 ? jokerCount + 'x ' : ''}Joker als ${rankDisplay} gelegt${under7Suffix}.`
                        : `${pName} played ${jokerCount > 1 ? jokerCount + 'x ' : ''}Joker as ${rankDisplay}${under7Suffix}.`;
                } else if (jokerCount > 0 && normalCount > 0) {
                    playLogText = lang === 'de'
                        ? `${pName} hat ${normalCount}x ${rankDisplay} + ${jokerCount}x Joker gelegt${under7Suffix}.`
                        : `${pName} played ${normalCount}x ${rankDisplay} + ${jokerCount}x Joker${under7Suffix}.`;
                } else {
                    playLogText = lang === 'de'
                        ? `${pName} hat ${cardsToPlay.length > 1 ? cardsToPlay.length + 'x ' : ''}${rankDisplay} gelegt${under7Suffix}.`
                        : `${pName} played ${cardsToPlay.length > 1 ? cardsToPlay.length + 'x ' : ''}${rankDisplay}${under7Suffix}.`;
                }
                nextState.history.unshift(playLogText);

                while (p.hand.length < 4 && nextState.deck && nextState.deck.length > 0) {
                    p.hand.push(nextState.deck.pop());
                }

                let justFinished = false;
                if (totalLeft === 0) {
                    p.finishedRank = Math.max(0, ...nextState.players.map(pl => pl.finishedRank || 0)) + 1;
                    nextState.history.unshift(`${pName} ${window.TRANSLATIONS[lang].logFinished} (${p.finishedRank}${window.TRANSLATIONS[lang].place})!`);
                    justFinished = true;
                    if (nextState.players.filter(pl => !pl.finishedRank).length <= 1) {
                        nextState.phase = 'finished';
                        nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                        if (playerId === 'player') clearProcessingLock(); 
                        
                        if (window.sanitizeGameState) nextState = window.sanitizeGameState(nextState);
                        if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                            emitOnlineStateOnce(nextState);
                        }
                        return nextState;
                    }
                }

                let skipCount = 1; 
                let isBurn = false;

                if (rankToPlay === '10') {
                    const tenBurnTitle = formatBurnTitle('10');
                    nextState.history.unshift(lang === 'de'
                        ? `${tenBurnTitle} ${pName} verbrennt den Stapel.`
                        : `${tenBurnTitle} ${pName} burns the pile.`);
                    nextState.tableBanner = {
                        id: Date.now(),
                        kind: 'burn',
                        title: tenBurnTitle,
                        sub: lang === 'de' ? `${pName} verbrennt den Stapel` : `${pName} burns the pile`
                    };
                    nextState.burningPile = [...nextState.playPile];
                    nextState.playPile = [];
                    skipCount = 0;
                    isBurn = true;
                    nextState.forcedUnder7 = false;
                    if (window.ShitheadSFX) window.ShitheadSFX.burn();
                } else if (window.ShitheadSFX) {
                    if (jokerCount > 0 && window.ShitheadSFX.joker) window.ShitheadSFX.joker();
                    else if (rankToPlay === '8' && window.ShitheadSFX.skip) window.ShitheadSFX.skip();
                    else window.ShitheadSFX.playCard(playerId !== 'player');
                }
                if (rankToPlay === '8') {
                    nextState.history.unshift(`${pName} ${window.TRANSLATIONS[lang].logSkip} ${cardsToPlay.length}x!`);
                    let activeCount = nextState.players.filter(pl => !pl.finishedRank).length;
                    if (activeCount <= 2) {
                        skipCount = 2; 
                    } else {
                        let otherPlayers = activeCount - 1;
                        let effectiveSkips = cardsToPlay.length % otherPlayers;
                        skipCount = effectiveSkips === 0 ? activeCount : 1 + effectiveSkips;
                    }
                    nextState.forcedUnder7 = false;
                } else if (rankToPlay === '7') {
                    nextState.forcedUnder7 = true;
                } else if (rankToPlay === '5') {
                    nextState.forcedUnder7 = prev.forcedUnder7; 
                } else {
                    nextState.forcedUnder7 = false;
                }

                if (nextState.playPile.length >= 4 && !isBurn) {
                    const trueLast4 = nextState.playPile.slice(-4);
                    const allSameTrue = trueLast4.every(c => {
                        const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                        const rFirst = trueLast4[0].rank === 'Joker' ? trueLast4[0].jokerValue : trueLast4[0].rank;
                        return r === rFirst;
                    });

                    let virtualPile = [];
                    for (let i = 0; i < nextState.playPile.length; i++) {
                        const c = nextState.playPile[i];
                        const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                        if (r !== '5') virtualPile.push(r);
                    }
                    
                    let allSameVirtual = false;
                    if (virtualPile.length >= 4) {
                        const top4 = virtualPile.slice(-4);
                        allSameVirtual = top4.every(r => r === top4[0]);
                    }

                    if (allSameTrue || allSameVirtual) {
                        const burnedRank = allSameTrue
                            ? (trueLast4[0].rank === 'Joker' ? trueLast4[0].jokerValue : trueLast4[0].rank)
                            : virtualPile[virtualPile.length - 1];
                        const fourBurnTitle = formatBurnTitle(burnedRank);
                        const burnedRankName = formatRankName(burnedRank);
                        nextState.history.unshift(lang === 'de'
                            ? `${fourBurnTitle} (${pName} – 4× ${burnedRankName})`
                            : `${fourBurnTitle} (${pName} – 4× ${burnedRankName})`);
                        nextState.tableBanner = {
                            id: Date.now(),
                            kind: 'burn',
                            title: fourBurnTitle,
                            sub: `${pName} – 4× ${burnedRankName}`
                        };
                        nextState.burningPile = [...nextState.playPile];
                        nextState.playPile = [];
                        skipCount = 0;
                        nextState.forcedUnder7 = false;
                        if (window.ShitheadSFX) window.ShitheadSFX.burn();
                    }
                }

                if (justFinished) {
                    nextState.tableBanner = { id: `${Date.now()}_finish`, kind: 'finish', playerId: p.realId || p.id, playerName: pName, place: p.finishedRank };
                }

                if (skipCount > 0) nextState.currentPlayerIndex = getNextPlayerIndex(nextState, skipCount);
                else {
                    if (justFinished) nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
                    else nextState.history.unshift(`${pName} ${window.TRANSLATIONS[lang].logAgain}`);
                }
                nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                
                if (playerId === 'player') clearProcessingLock(); 
                
                if (window.sanitizeGameState) nextState = window.sanitizeGameState(nextState);
                if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                    emitOnlineStateOnce(nextState);
                }
                
                return nextState;
            });
            setSelectedCards([]);
        }, stateUpdateDelay); 
    };

    const executeTakePile = (playerId, explicitChosenCards = null) => {
        if (playerId === 'player') {
            if (isProcessing.current) return;
            const faceUpsLeft = (me?.faceUp || []).filter(c => c !== null);
            const preSelected = explicitChosenCards || [...latestSelectedCards.current];
            const allSamePreRank = preSelected.length > 0 && preSelected.every(c => c.rank === preSelected[0].rank);
            const hasValidPreSelected = allSamePreRank && sourceHasOnlyFaceUpSelected(preSelected, me?.faceUp || []);

            if ((me?.hand?.length || 0) === 0 && faceUpsLeft.length > 1 && !hasValidPreSelected) {
                // Wenn alle offenen Tischkarten den gleichen Wert haben (z.B. 3× Dame oder 2× König), direkt alle vorauswählen
                const allSameRank = faceUpsLeft.every(c => c.rank === faceUpsLeft[0].rank);
                setPickupSelection(allSameRank ? [...faceUpsLeft] : []);
                setShowFaceUpPickupModal(true);
                return;
            }
            startProcessingLock();
        }

        if (window.ShitheadSFX) window.ShitheadSFX.take();

        const chosenFaceUpCards = playerId === 'player'
            ? (explicitChosenCards || [...latestSelectedCards.current])
            : [];
        if (playerId === 'player') {
            setSelectedCards([]);
            setShowFaceUpPickupModal(false);
        }

        const localAnimDur = playerId === 'player' ? getBaseAnimDuration() : ANIMATION_DURATION;

        if (localAnimDur > 0 && gameState.playPile.length > 0) {
            setAnimatingDraws(buildTakeAnims(gameState.playPile, playerId, localAnimDur));
        }

        if (playerId === 'player') emitOnlineAction({ type: 'take_pile', dur: localAnimDur });

        setTimeout(() => {
            setGameState(prev => {
                if (prev.phase !== 'playing' || prev.players[prev.currentPlayerIndex]?.id !== playerId) {
                    if (playerId === 'player') clearProcessingLock();
                    return prev;
                }

                let nextState = { ...prev };
                nextState.tableBanner = null;
                nextState.deck = Array.isArray(prev.deck) ? [...prev.deck] : [];
                nextState.playPile = Array.isArray(prev.playPile) ? [...prev.playPile] : [];
                nextState.players = prev.players.map(pl => ({
                    ...pl,
                    hand: [...pl.hand],
                    faceUp: [...pl.faceUp],
                    faceDown: [...pl.faceDown]
                }));
                nextState.history = [...prev.history];

                let p = nextState.players.find(pl => pl.id === playerId);
                if (!p) {
                    if (playerId === 'player') clearProcessingLock();
                    return prev;
                }
                const pName = p.name;
                const pileToTake = nextState.playPile.map(c => c.rank === 'Joker' ? { ...c, jokerValue: null } : c);
                let faceUpToTake = [];
                
                if (p.hand.length === 0 && p.faceUp.some(c=>c)) {
                    if (p.id === 'player' && chosenFaceUpCards.length > 0 && sourceHasOnlyFaceUpSelected(chosenFaceUpCards, p.faceUp)) {
                        faceUpToTake = [...chosenFaceUpCards];
                    } else {
                        const validFaceUps = p.faceUp.filter(c=>c);
                        validFaceUps.sort((a,b) => RANK_VALUES[a.rank] - RANK_VALUES[b.rank]);
                        if (validFaceUps.length > 0) {
                            const lowestRank = validFaceUps[0].rank;
                            faceUpToTake = validFaceUps.filter(c => c.rank === lowestRank);
                        }
                    }
                    faceUpToTake.forEach(c => {
                        const idx = p.faceUp.findIndex(fuc => fuc && fuc.id === c.id);
                        if (idx !== -1) p.faceUp[idx] = null;
                    });
                    const tookRankLabel = faceUpToTake.length > 0 ? formatRankName(faceUpToTake[0].rank) : '';
                    nextState.history.unshift(faceUpToTake.length > 0
                        ? (lang === 'de'
                            ? `${pName} nimmt den Stapel + ${faceUpToTake.length > 1 ? `${faceUpToTake.length}× ` : ''}${tookRankLabel} auf.`
                            : `${pName} picks up pile + ${faceUpToTake.length > 1 ? `${faceUpToTake.length}× ` : ''}${tookRankLabel}.`)
                        : `${pName} ${window.TRANSLATIONS[lang].logTakeFaceUp}`);
                } else {
                    nextState.history.unshift(`${pName} ${window.TRANSLATIONS[lang].logTake}`);
                }

                p.hand = [...p.hand, ...pileToTake, ...faceUpToTake];
                nextState.playPile = [];
                nextState.forcedUnder7 = false;
                nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
                nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                
                if (playerId === 'player') clearProcessingLock(); 
                
                if (window.sanitizeGameState) nextState = window.sanitizeGameState(nextState);
                if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                    emitOnlineStateOnce(nextState);
                }
                
                return nextState;
            });
            setSelectedCards([]);
        }, localAnimDur > 0 ? localAnimDur * 0.6 : 0);
    };

    const sourceHasOnlyFaceUpSelected = (selected, faceUps) => {
        return selected.every(sc => faceUps.some(fc => fc && fc.id === sc.id));
    };

    const getNextPlayerIndex = (state, steps = 1) => {
        let idx = state.currentPlayerIndex;
        let stepsTaken = 0;
        let failsafe = 0;
        while (stepsTaken < steps && failsafe < 20) {
            idx = (idx + 1) % state.players.length;
            if (!state.players[idx].finishedRank) stepsTaken++;
            failsafe++;
        }
        return idx;
    };

    // Herkunft (source/faceDownIndex) gilt nur für den offenen Joker-Dialog und darf nie an der Karte hängen bleiben
    const stripPendingInfo = ({ source, faceDownIndex, ...card }) => card;

    const attemptPlay = (cardsToPlay, source) => {
        if (cardsToPlay.length === 0) {
            clearProcessingLock();
            return;
        }
        
        const hasJoker = cardsToPlay.some(c => c.rank === 'Joker');
        const nonJokers = cardsToPlay.filter(c => c.rank !== 'Joker');
        const inferredRank = nonJokers.length > 0 ? nonJokers[0].rank : (cardsToPlay[0].jokerValue || null);

        // Strenge Spezialkarten-Regel: Keine Spezialkarte (inkl. Kombis wie 2× König + Joker) darf das Spiel beenden!
        const wouldFinishOnSpecial =
            (gameState.deck?.length || 0) === 0 &&
            cardsToPlay.length >= totalMyCards &&
            (gameState.playPile.length > 0 || cardsToPlay.length > 1) &&
            (cardsToPlay.some(c => SPECIAL_FINISH_RANKS.includes(c.rank)) || (inferredRank && SPECIAL_FINISH_RANKS.includes(inferredRank)));
        if (wouldFinishOnSpecial) {
            triggerShake(cardsToPlay);
            clearProcessingLock();
            return;
        }

        if (hasJoker) {
            if (nonJokers.length > 0) {
                const targetRank = nonJokers[0].rank;
                const cards = cardsToPlay.map(c => c.rank === 'Joker' ? { ...c, jokerValue: targetRank } : c);
                
                if (localCanPlayCard(cards[0], effectiveTop, gameState.forcedUnder7, cards.length) && !isBlockedBy7(targetRank, gameState.forcedUnder7)) {
                    executePlay('player', cards, source);
                } else {
                    triggerShake(cardsToPlay);
                    clearProcessingLock();
                }
            } else {
                setPendingPlay(cardsToPlay.map(stripPendingInfo));
                setShowJokerModal(true);
                clearProcessingLock(); 
            }
        } else {
            if (localCanPlayCard(cardsToPlay[0], effectiveTop, gameState.forcedUnder7, cardsToPlay.length) && !isBlockedBy7(cardsToPlay[0].rank, gameState.forcedUnder7)) {
                executePlay('player', cardsToPlay, source);
            } else {
                triggerShake(cardsToPlay);
                clearProcessingLock();
            }
        }
    };

    const toggleCardSelection = (card, source) => {
        if (!isMyTurn || hostLeft || isProcessing.current) return; 
        if (source === 'faceUp' && hasHand) return;
        if (source === 'faceDown' && (hasHand || hasFaceUp)) return;

        if (source === 'faceDown') {
            const idx = me?.faceDown.findIndex(c => c && c.id === card.id);
            if (!hasHand && !hasFaceUp) {
                if (isProcessing.current) return;
                startProcessingLock();
                
                if (card.rank === 'Joker') {
                    setPendingPlay([{...card, source: 'faceDown', faceDownIndex: idx}]);
                    setShowJokerModal(true);
                    clearProcessingLock(); 
                } else {
                    executePlay('player', [card], 'faceDown', idx);
                }
            }
            return;
        }

        const isSelected = selectedCards.find(c => c.id === card.id);
        if (isSelected) {
            setSelectedCards(selectedCards.filter(c => c.id !== card.id));
        } else {
            if (selectedCards.length > 0) {
                const has10 = selectedCards.some(c => c.rank === '10');
                const hasJoker = selectedCards.some(c => c.rank === 'Joker');
                const nonJoker = selectedCards.find(c => c.rank !== 'Joker');

                if ((card.rank === 'Joker' && has10) || (card.rank === '10' && hasJoker)) {
                    setSelectedCards([card]);
                    return;
                }

                if (nonJoker && card.rank !== 'Joker' && card.rank !== nonJoker.rank) {
                    setSelectedCards([card]); 
                    return;
                }
            }
            setSelectedCards([...selectedCards, card]);
        }
    };

    const handleDoubleClick = (card, source) => {
        if (isProcessing.current || hostLeft) return; 
        if (!isMyTurn) return;
        if (source === 'faceUp' && hasHand) return;
        if (source === 'faceDown' && (hasHand || hasFaceUp)) return;

        startProcessingLock();

        let currentSelection = [...latestSelectedCards.current];
        if (!currentSelection.find(c => c.id === card.id)) {
            const has10 = currentSelection.some(c => c.rank === '10');
            const hasJoker = currentSelection.some(c => c.rank === 'Joker');
            const nonJoker = currentSelection.find(c => c.rank !== 'Joker');

            if ((card.rank === 'Joker' && has10) || (card.rank === '10' && hasJoker)) {
                currentSelection = [card];
            } else if (currentSelection.length > 0 && nonJoker && card.rank !== 'Joker' && card.rank !== nonJoker.rank) {
                currentSelection = [card]; 
            } else {
                currentSelection.push(card);
            }
            setSelectedCards(currentSelection);
        }
        attemptPlay(currentSelection, source);
    };

    const handlePlayClick = () => {
        if (isProcessing.current || hostLeft) return; 
        if (selectedCards.length === 0) return;
        
        startProcessingLock();
        const source = hasHand ? 'hand' : 'faceUp';
        attemptPlay(selectedCards, source);
    };

    const confirmJokerPlay = (value) => {
        if (isProcessing.current || hostLeft) return;
        if (value === '10') {
            alert(lang === 'de' ? "Ein Joker darf nicht als 10 gespielt werden!" : "Joker cannot be played as a 10!");
            setShowJokerModal(false);
            setPendingPlay(null);
            setSelectedCards([]);
            return;
        }

        setShowJokerModal(false);
        if (!pendingPlay) return;
        const playArray = Array.isArray(pendingPlay) ? pendingPlay : [pendingPlay];
        if (playArray.length === 0) return;

        const isFaceDown = playArray[0].source === 'faceDown';
        const fdIdx = playArray[0].faceDownIndex;
        let cards = playArray.map(stripPendingInfo).map(c => c.rank === 'Joker' ? { ...c, jokerValue: value } : c);
        
        setPendingPlay(null);
        setSelectedCards([]);

        if (isFaceDown) {
            startProcessingLock();
            executePlay('player', cards, 'faceDown', fdIdx);
        } else {
            if (localCanPlayCard(cards[0], effectiveTop, gameState.forcedUnder7, cards.length) && !isBlockedBy7(cards[0].jokerValue, gameState.forcedUnder7)) {
                const source = hasHand ? 'hand' : 'faceUp';
                startProcessingLock();
                executePlay('player', cards, source);
            } else {
                setInvalidCards(playArray.map(c => c.id));
                setTimeout(() => setInvalidCards([]), 400);
            }
        }
    };

    const sortedHand = useMemo(() => {
        if (!me) return [];
        return [...me.hand].sort((a, b) => {
            const valA = a.rank === 'Joker' ? 100 : RANK_VALUES[a.rank];
            const valB = b.rank === 'Joker' ? 100 : RANK_VALUES[b.rank];
            return valA - valB;
        });
    }, [me?.hand]);

    // Karten in der Luft an ihrer Quelle ausblenden bzw. am Ziel erst bei Ankunft einblenden (keine doppelten Karten)
    const flyingIds = new Set(animatingCards.map(c => c.id));
    const arrivals = new Map(animatingDraws.map(c => [c.id, c.arriveMs]));
    const liftedIds = new Set(animatingDraws.filter(c => c.showFace).map(c => c.id));

    if (!me) return null;

    return (
        <div className="w-full h-[100dvh] relative font-sans bg-game overflow-hidden pb-safe pt-safe">
            
            {hostLeft && (
                <div className="absolute inset-0 z-[99999] modal-backdrop-blur flex items-center justify-center p-4 animate-fade-in">
                    <div className="modal-velvet border-orange-500/50 p-6 sm:p-10 rounded-[2rem] max-w-md w-full flex flex-col items-center text-center animate-pop">
                        <div className="w-16 h-16 bg-orange-500/15 rounded-2xl flex items-center justify-center mb-5 border border-orange-400/45 shadow-[0_0_26px_rgba(249,115,22,0.3)]">
                            <svg className="w-8 h-8 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-orange-400 mb-3 uppercase tracking-wider">
                            {lang === 'de' ? "Lobby geschlossen" : "Lobby Closed"}
                        </h2>
                        <p className="text-gray-300/80 font-medium text-sm sm:text-base mb-7">
                            {lang === 'de' ? "Der Host hat das Spiel verlassen. Die Runde wurde beendet." : "The host has left the game. The match was ended."}
                        </p>
                        <button 
                            onClick={() => setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }))}
                            className="btn-back-elegant w-full justify-center py-3.5 text-xs sm:text-sm"
                        >
                            {lang === 'de' ? "Zurück zum Menü" : "Back to Menu"}
                        </button>
                    </div>
                </div>
            )}

            {activeTableBanner?.kind === 'burn' && <TopOverlays tableBanner={activeTableBanner} lang={lang} />}
            {activeTableBanner?.kind === 'finish' && (
                <window.FinishToast key={activeTableBanner.id} banner={activeTableBanner} isMe={bannerSeatId(activeTableBanner) === 'player'} lang={lang} />
            )}
            {activeTableBanner?.kind === 'blind_fail' && (
                <window.CardReveal
                    key={activeTableBanner.id}
                    banner={activeTableBanner}
                    isMe={bannerSeatId(activeTableBanner) === 'player'}
                    pile={getPileCoords()}
                    target={getPlayerCoords(bannerSeatId(activeTableBanner))}
                    speed={speedMultiplier}
                    lang={lang}
                />
            )}
            
            <ActionPanel
                isMyTurn={isMyTurn}
                me={me}
                history={gameState.history}
                lang={lang}
                simulationSpeed={simulationSpeed}
                setSimulationSpeed={setSimulationSpeed}
                isOnline={gameState.isOnline}
                roundNumber={Math.floor((gameState.turnCounter || 0) / Math.max(1, gameState.players.length)) + 1}
            />
            
            <RulesButton setShowSettings={setShowSettingsModal} lang={lang} />
            
            {showRulesModal && <RulesModalBox setShowRulesModal={setShowRulesModal} lang={lang} />}
            {showSettingsModal && (
                <SettingsModalBox 
                    onClose={() => setShowSettingsModal(false)} 
                    onBackToMenu={() => {
                        if (gameState.isOnline && window.gameSocket) window.gameSocket.emit("leave_lobby");
                        setGameState(prev => ({...prev, phase: 'menu', isOnline: false, roomCode: null}));
                    }} 
                    lang={lang} 
                    isOnline={gameState.isOnline}
                    setShowRulesModal={setShowRulesModal}
                    onChangeLanguage={(newLang) => setGameState(prev => ({ ...prev, language: newLang }))}
                />
            )}

            {/* HIER GEFIXT: Der Kick Button wurde restlos entfernt, es gibt nur noch Auto-Kick (siehe Z.214-239 in PlayingPhase_Table) */}
            <BotsArea bots={bots} currentPlayerId={gameState.players[gameState.currentPlayerIndex]?.id} isTestMode={gameState.isTestMode} lang={lang} isOnline={gameState.isOnline} turnTimeLeft={turnTimeLeft} flyingIds={flyingIds} arrivals={arrivals} />

            <CenterPlayArea 
                deckLength={gameState.deck.length} 
                playPile={gameState.playPile} 
                liftedIds={liftedIds}
                isMyTurn={isMyTurn} 
                selectedCardsLength={selectedCards.length} 
                validMovesAvailable={validMovesAvailable} 
                isSelectedValid={isSelectedValid} 
                handlePlayClick={handlePlayClick} 
                executeTakePile={() => executeTakePile('player')} 
                topConsecutiveCount={topConsecutiveCount} 
                topRankLabel={topRankLabel} 
                lang={lang} 
                isMaxBots={bots.length >= 4}
                turnTimeLeft={turnTimeLeft}
                isOnline={gameState.isOnline}
            />

            <PlayerHandArea 
                me={me} 
                isMyTurn={isMyTurn} 
                hasHand={hasHand} 
                hasFaceUp={hasFaceUp} 
                selectedCards={selectedCards} 
                toggleCardSelection={toggleCardSelection} 
                handleDoubleClick={handleDoubleClick} 
                sortedHand={sortedHand} 
                invalidCards={invalidCards} 
                playPile={gameState.playPile}
                forcedUnder7={gameState.forcedUnder7}
                localCanPlayCard={localCanPlayCard}
                flyingIds={flyingIds}
                arrivals={arrivals}
                validMovesAvailable={validMovesAvailable}
            />

            <AnimationsLayer animatingCards={animatingCards} animatingDraws={animatingDraws} burningPile={gameState.burningPile} ANIMATION_DURATION={ANIMATION_DURATION} getPileCoords={getPileCoords} />

            {showFaceUpPickupModal && !hostLeft && (() => {
                const faceUpCards = (me?.faceUp || []).filter(c => c !== null);
                const togglePickupCard = (card) => {
                    setPickupSelection(prev => {
                        if (prev.some(c => c.id === card.id)) {
                            return prev.filter(c => c.id !== card.id);
                        }
                        if (prev.length > 0 && prev[0].rank !== card.rank) {
                            return [card];
                        }
                        return [...prev, card];
                    });
                };

                // Gruppen mit mehrfachen gleichen Werten (z.B. 3× Dame oder 2× König) für 1-Klick-Auswahl
                const rankGroupsMap = {};
                faceUpCards.forEach(c => {
                    if (!rankGroupsMap[c.rank]) rankGroupsMap[c.rank] = [];
                    rankGroupsMap[c.rank].push(c);
                });
                const multiRankGroups = Object.entries(rankGroupsMap).filter(([, arr]) => arr.length >= 2);
                const hasDuplicates = multiRankGroups.length > 0;

                const closePickup = () => { setShowFaceUpPickupModal(false); setPickupSelection([]); };
                const selRankLabel = pickupSelection.length > 0
                    ? formatRankName(pickupSelection[0].rank)
                    : '';

                return (
                    <div className="fixed inset-0 z-[9999] modal-backdrop-blur flex items-center justify-center p-3 sm:p-4 pointer-events-auto" onClick={closePickup}>
                        <div className="modal-velvet rounded-[1.5rem] sm:rounded-[1.75rem] p-5 sm:p-7 max-w-md w-full max-h-[92dvh] overflow-y-auto custom-scrollbar text-center animate-pop" onClick={e => e.stopPropagation()}>
                            <h2 className="text-xl sm:text-2xl font-black text-yellow-400 uppercase tracking-wider mb-1.5">
                                {lang === 'de' ? 'Karte(n) mitnehmen' : 'Pick Table Card(s)'}
                            </h2>
                            <p className="text-gray-300/80 text-xs sm:text-sm mb-4">
                                {hasDuplicates
                                    ? (lang === 'de'
                                        ? 'Wähle eine offene Karte — oder alle gleichen Karten zusammen — um sie mit dem Stapel aufzunehmen:'
                                        : 'Choose a face-up card — or all matching cards together — to pick up with the pile:')
                                    : (lang === 'de'
                                        ? 'Du musst den Stapel aufnehmen. Wähle eine deiner offenen Karten:'
                                        : 'You have to pick up the pile. Choose one of your face-up cards:')}
                            </p>
                            <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4 pt-3">
                                {faceUpCards.map(card => {
                                    const isPicked = pickupSelection.some(c => c.id === card.id);
                                    return (
                                        <div
                                            key={card.id}
                                            className={`relative cursor-pointer transition-all duration-200 ${isPicked ? '-translate-y-3 scale-105' : 'hover:-translate-y-1.5 hover:scale-103 opacity-85 hover:opacity-100'}`}
                                            onClick={() => togglePickupCard(card)}
                                        >
                                            {isPicked && (
                                                <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-yellow-400 text-xs sm:text-sm animate-bounce drop-shadow-md">
                                                    ▼
                                                </div>
                                            )}
                                            <window.Card
                                                card={card}
                                                selected={isPicked}
                                                className={isPicked ? 'border-yellow-400 shadow-[0_0_24px_rgba(250,204,21,0.55)]' : 'border-amber-400/50 shadow-[0_0_16px_rgba(245,158,11,0.25)]'}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            {hasDuplicates && (
                                <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                                    {multiRankGroups.map(([rank, groupCards]) => {
                                        const allGroupSelected = groupCards.every(gc => pickupSelection.some(sc => sc.id === gc.id)) && pickupSelection.length === groupCards.length;
                                        return (
                                            <button
                                                key={rank}
                                                type="button"
                                                onClick={() => setPickupSelection([...groupCards])}
                                                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all active:scale-95 ${
                                                    allGroupSelected
                                                        ? 'bg-yellow-400/20 border-yellow-400 text-yellow-200 shadow-[0_0_16px_rgba(250,204,21,0.25)]'
                                                        : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 hover:border-yellow-400/50 text-gray-200'
                                                }`}
                                            >
                                                {lang === 'de'
                                                    ? `Alle ${groupCards.length}× ${formatRankName(rank)} auswählen`
                                                    : `Select all ${groupCards.length}× ${formatRankName(rank)}`}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => {
                                        if (pickupSelection.length === 0) return;
                                        const chosen = [...pickupSelection];
                                        setPickupSelection([]);
                                        executeTakePile('player', chosen);
                                    }}
                                    disabled={pickupSelection.length === 0}
                                    className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs sm:text-sm transition-all ${pickupSelection.length > 0 ? 'btn-gold' : 'bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed'}`}
                                >
                                    {pickupSelection.length > 0
                                        ? (lang === 'de'
                                            ? `Mit Stapel aufnehmen (${pickupSelection.length}× ${selRankLabel})`
                                            : `Take with Pile (${pickupSelection.length}× ${selRankLabel})`)
                                        : (lang === 'de' ? 'Karte(n) auswählen' : 'Select card(s)')}
                                </button>
                                <button
                                    onClick={closePickup}
                                    className="btn-back-elegant w-full justify-center py-2 text-xs"
                                >
                                    {window.TRANSLATIONS[lang].cancel}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {showJokerModal && !hostLeft && (
                <JokerModal
                    onSelect={confirmJokerPlay}
                    onCancel={() => { setShowJokerModal(false); setSelectedCards([]); setPendingPlay(null); }}
                    effectiveTop={effectiveTop}
                    forcedUnder7={gameState.forcedUnder7}
                    lang={lang}
                    allowCancel={!(Array.isArray(pendingPlay) && pendingPlay[0]?.source === 'faceDown')}
                />
            )}
        </div>
    );
};

window.PlayingPhase = PlayingPhase;