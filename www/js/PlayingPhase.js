/**
 * SHITHEAD GAME - PLAYING PHASE MAIN LOGIC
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

    const [selectedCards, setSelectedCards] = useState([]);
    const [hostLeft, setHostLeft] = useState(false); 
    const latestSelectedCards = useRef([]); 
    
    useEffect(() => { latestSelectedCards.current = selectedCards; }, [selectedCards]);

    const [showJokerModal, setShowJokerModal] = useState(false);
    const [pendingPlay, setPendingPlay] = useState(null);
    const [animatingCards, setAnimatingCards] = useState([]);
    const [animatingDraws, setAnimatingDraws] = useState([]);
    const [simulationSpeed, setSimulationSpeed] = useState(1);

    const [jokerPopup, setJokerPopup] = useState(null);
    const [showRulesModal, setShowRulesModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [invalidCards, setInvalidCards] = useState([]);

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

    useEffect(() => {
        if (gameState.isOnline && window.gameSocket) {
            const onGameStateUpdate = (newState) => {
                const mappedState = { ...newState };
                mappedState.players = newState.players.map(p => {
                    if (p.id === 'player') p.id = p.realId;
                    if (p.realId === window.gameSocket.id) p.id = 'player';
                    return p;
                });
                setGameState(mappedState);
            };
            
            const onLobbyClosed = () => {
                if (me && me.isHost) {
                    setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                } else {
                    setHostLeft(true);
                }
            };

            const onActionReceived = (data) => {
                if (data.type === 'play_cards') {
                    const remoteId = data.playerId === window.gameSocket.id ? 'player' : data.playerId;
                    if (remoteId === 'player') return;

                    const suffixes = ['-mob-land', '-mobile', ''];
                    let coords = { x: 0, y: -300 };
                    for (let suf of suffixes) {
                        const el = document.getElementById(`player-node-${remoteId}${suf}`);
                        if (el && window.getComputedStyle(el).display !== 'none') {
                            const rect = el.getBoundingClientRect();
                            if (rect.width > 0 && rect.height > 0) {
                                coords.x = rect.left + rect.width / 2 - window.innerWidth / 2;
                                coords.y = rect.top + rect.height / 2 - window.innerHeight / 2;
                                break;
                            }
                        }
                    }

                    const speed = localStorage.getItem('shithead_anim_speed') || 'normal';
                    let animDur = 450; 
                    if (speed === 'fast') animDur = 250;
                    if (speed === 'slow') animDur = 800;

                    const animCards = data.cards.map((c, i) => ({
                        ...c,
                        animationStyle: {
                            '--throw-from-x': `${coords.x}px`, '--throw-from-y': `${coords.y}px`, '--throw-from-rot': `0deg`,
                            '--throw-from-scale': `0.6`,
                            '--throw-mid-x': `${coords.x * 0.3}px`, '--throw-mid-y': `${coords.y * 0.3 - 40}px`, '--throw-mid-rot': `${(i * 15) - 10}deg`,
                            '--throw-to-rot': `${(Math.random() * 20 - 10)}deg`,
                            '--anim-duration': `${animDur}ms`,
                            animationDelay: `${i * 30}ms`
                        }
                    }));

                    setAnimatingCards(prev => [...prev, ...animCards]);
                }
            };
            
            window.gameSocket.on('gamestate_updated', onGameStateUpdate);
            window.gameSocket.on('lobby_closed', onLobbyClosed);
            window.gameSocket.on('action_received', onActionReceived);
            
            return () => {
                window.gameSocket.off('gamestate_updated', onGameStateUpdate);
                window.gameSocket.off('lobby_closed', onLobbyClosed);
                window.gameSocket.off('action_received', onActionReceived);
            };
        }
    }, [gameState.isOnline, setGameState, me?.isHost]);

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

    const validMovesAvailable = useMemo(() => {
        if (!me) return false;
        if (gameState.playPile.length === 0) return true; 
        let activeCards = me.hand.length > 0 ? me.hand : (me.faceUp.filter(c => c !== null).length > 0 ? me.faceUp.filter(c => c !== null) : null);
        if (!activeCards) return me.faceDown.some(c => c !== null); 
        
        const rankCounts = {};
        let jokerCount = 0;
        activeCards.forEach(c => {
            if (c.rank === 'Joker') jokerCount++;
            else rankCounts[c.rank] = (rankCounts[c.rank] || 0) + 1;
        });
        
        for (let card of activeCards) {
             if (card.rank === 'Joker') return true; 
             let isBurnBlock = false;
             if (effectiveTop && effectiveTop.rank === '7') {
                 let virtualPile = [];
                 for (let i = 0; i < gameState.playPile.length; i++) {
                     const c = gameState.playPile[i];
                     const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                     if (r !== '5') virtualPile.push(r);
                 }
                 let groupMatches = rankCounts[card.rank] + jokerCount;
                 if (groupMatches >= 4 || virtualPile.filter(r => r === card.rank).length + groupMatches >= 4) {
                     if (RANK_VALUES[card.rank] > 7) isBurnBlock = true;
                 }
             }
             let potentialPlayCount = rankCounts[card.rank] + jokerCount;
             if (localCanPlayCard(card, effectiveTop, gameState.forcedUnder7, potentialPlayCount >= 4 ? 4 : 1) && !isBurnBlock && !isBlockedBy7(card.rank, gameState.forcedUnder7)) return true;
        }
        return false;
    }, [me?.hand, me?.faceUp, me?.faceDown, gameState.playPile, effectiveTop, gameState.forcedUnder7]);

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

            let isBurnBlock = false;
            if (effectiveTop && effectiveTop.rank === '7') {
                let virtualPile = [];
                for (let i = 0; i < gameState.playPile.length; i++) {
                    const c = gameState.playPile[i];
                    const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                    if (r !== '5') virtualPile.push(r);
                }
                if (virtualPile.filter(r => r === targetRank).length + selectedCards.length >= 4) {
                    if (RANK_VALUES[targetRank] > 7) isBurnBlock = true;
                }
            }
            
            isSelectedValid = localCanPlayCard(testCard, effectiveTop, gameState.forcedUnder7, selectedCards.length) && !isBurnBlock && !isBlockedBy7(targetRank, gameState.forcedUnder7);
        }
    }

    useEffect(() => {
        if (animatingCards.length > 0) {
            const timer = setTimeout(() => setAnimatingCards([]), getBaseAnimDuration() + 600);
            return () => clearTimeout(timer);
        }
    }, [animatingCards]);

    useEffect(() => {
        if (animatingDraws.length > 0) {
            const timer = setTimeout(() => setAnimatingDraws([]), getBaseAnimDuration() + 600);
            return () => clearTimeout(timer);
        }
    }, [animatingDraws]);

    useEffect(() => {
        if (gameState.burningPile && gameState.burningPile.length > 0) {
            const timer = setTimeout(() => {
                setGameState(prev => ({ ...prev, burningPile: [] }));
            }, ANIMATION_DURATION + 200);
            return () => clearTimeout(timer);
        }
    }, [gameState.burningPile, setGameState, ANIMATION_DURATION]);

    useEffect(() => {
        if (gameState.phase !== 'playing') return;
        const currentPlayer = gameState.players[gameState.currentPlayerIndex];
        if (!currentPlayer || !currentPlayer.isBot) return;
        if (gameState.isOnline && (!me || !me.isHost)) return;

        const timer = setTimeout(() => { executeBotTurn(currentPlayer); }, BOT_DELAY); 
        return () => clearTimeout(timer);
    }, [gameState.currentPlayerIndex, gameState.phase, gameState.turnCounter, BOT_DELAY]); 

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
                 
                 let isBurnBlock = false;
                 if (effTop && effTop.rank === '7') {
                     let virtualPile = [];
                     for (let i = 0; i < gameState.playPile.length; i++) {
                         const c = gameState.playPile[i];
                         const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                         if (r !== '5') virtualPile.push(r);
                     }
                     let groupMatches = activeCards.filter(c => c.rank === testCard.jokerValue || c.rank === 'Joker').length;
                     if (groupMatches >= 4 || virtualPile.filter(r => r === testCard.jokerValue).length + groupMatches >= 4) {
                         if (RANK_VALUES[testCard.jokerValue] > 7) isBurnBlock = true;
                     }
                 }
                 if (localCanPlayCard(testCard, effTop, forced, jokerCount >= 4 ? 4 : 1) && !isBurnBlock && !isBlockedBy7(testCard.jokerValue, forced)) validPlays.push(card);
            } else {
                 let isBurnBlock = false;
                 if (effTop && effTop.rank === '7') {
                     let virtualPile = [];
                     for (let i = 0; i < gameState.playPile.length; i++) {
                         const c = gameState.playPile[i];
                         const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                         if (r !== '5') virtualPile.push(r);
                     }
                     let groupMatches = activeCards.filter(c => c.rank === card.rank || c.rank === 'Joker').length;
                     if (groupMatches >= 4 || virtualPile.filter(r => r === card.rank).length + groupMatches >= 4) {
                         if (RANK_VALUES[card.rank] > 7) {
                             isBurnBlock = true;
                         }
                     }
                 }
                 let potentialPlayCount = rankCounts[card.rank] + jokerCount;
                 if (localCanPlayCard(card, effTop, forced, potentialPlayCount >= 4 ? 4 : 1) && !isBurnBlock && !isBlockedBy7(card.rank, forced)) validPlays.push(card);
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

            const nextIdx = getNextPlayerIndex(gameState, 1);
            const nextPlayer = gameState.players[nextIdx];
            const nextPlayerDanger = nextPlayer && nextPlayer.hand.length === 0 && !nextPlayer.finishedRank;

            let bestScore = -9999;

            for (const rank in rankGroups) {
                const group = rankGroups[rank];
                let totalAvailable = group.length + jokerCount;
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
                        if (canBurn) score += 50; 
                        if (nextPlayerDanger) {
                            if (rank === '8') score += 150; 
                            if (rank === '7') score += 120; 
                            if (rank === '10') score += 100; 
                            if (RANK_VALUES[rank] >= 11) score += 80; 
                            if (rank === '2') score += 60; 
                        } else {
                            if (rank === '8') score += 20; 
                        }
                    }

                    if (totalCardsLeft <= 4 && isSpecial && totalCardsLeft > group.length) {
                        score += 300; 
                    }
                    
                    if (totalCardsLeft === group.length && isSpecial) {
                        score -= 5000; 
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
                if (jokers.length > 0 && totalCardsLeft > 1) { 
                    let jCard = { ...jokers[0] };
                    if (botDifficulty === 'hard' && nextPlayerDanger) jCard.jokerValue = 'A';
                    else if (forced) jCard.jokerValue = '7';
                    else if (effTop) jCard.jokerValue = (effTop.rank === 'Joker' ? effTop.jokerValue : effTop.rank);
                    else jCard.jokerValue = '2';
                    
                    if(jCard.jokerValue === '10') jCard.jokerValue = 'J';
                    bestPlay = [jCard];
                }
            }
        }

        if (bestPlay.length > 0) {
            executePlay(bot.id, bestPlay, source);
        } else {
            executeTakePile(bot.id);
        }
    };

    const getPlayerCoords = (playerId) => {
        if (playerId === 'player') {
            const el = document.getElementById('player-node-player');
            if (el) {
                const rect = el.getBoundingClientRect();
                return { x: rect.left + rect.width / 2 - window.innerWidth / 2, y: rect.top + rect.height / 2 - window.innerHeight / 2 };
            }
            return { x: 0, y: 300 };
        }

        const suffixes = ['-mob-land', '-mobile', ''];
        for (let suf of suffixes) {
            const el = document.getElementById(`player-node-${playerId}${suf}`);
            if (el && window.getComputedStyle(el).display !== 'none') {
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    const x = rect.left + rect.width / 2 - window.innerWidth / 2;
                    const y = rect.top + rect.height / 2 - window.innerHeight / 2;
                    return { x, y };
                }
            }
        }
        return { x: 0, y: -300 };
    };

    const getDrawPileCoords = () => {
        const el = document.getElementById('draw-pile');
        if (el) {
            const rect = el.getBoundingClientRect();
            return { x: rect.left + rect.width / 2 - window.innerWidth / 2, y: rect.top + rect.height / 2 - window.innerHeight / 2 };
        }
        return { x: -40, y: 0 };
    };

    const triggerShake = (cards) => {
        setInvalidCards(cards.map(c => c.id));
        setTimeout(() => setInvalidCards([]), 400); 
        setSelectedCards([]); 
    };

    const executePlay = (playerId, cardsToPlay, source, faceDownIndex = -1) => {
        const coords = getPlayerCoords(playerId);
        const rankToPlay = cardsToPlay[0].rank === 'Joker' ? cardsToPlay[0].jokerValue : cardsToPlay[0].rank;

        const jokerCard = cardsToPlay.find(c => c.rank === 'Joker');
        if (jokerCard) {
            const jokerName = window.TRANSLATIONS[lang].jokerNames[jokerCard.variant] || 'Joker';
            setJokerPopup({ value: jokerCard.jokerValue || rankToPlay, name: jokerName });
            setTimeout(() => setJokerPopup(null), 1500);
        }
        
        const localAnimDur = playerId === 'player' ? getBaseAnimDuration() : ANIMATION_DURATION;
        const playerScale = playerId === 'player' ? 1 : 0.6;

        const top = getEffectiveTopCard(gameState.playPile);
        let isValidPlay = localCanPlayCard(cardsToPlay[0], top, gameState.forcedUnder7, cardsToPlay.length);
        let isBlocked = isBlockedBy7(rankToPlay, gameState.forcedUnder7);
        let isBurnBlock = false;
        
        if (top && top.rank === '7') {
            let virtualPile = [];
            for (let i = 0; i < gameState.playPile.length; i++) {
                const c = gameState.playPile[i];
                const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                if (r !== '5') virtualPile.push(r);
            }
            if (virtualPile.filter(r => r === rankToPlay).length + cardsToPlay.length >= 4) {
                if (RANK_VALUES[rankToPlay] > 7) isBurnBlock = true;
            }
        }
        
        let pTemp = gameState.players.find(pl => pl.id === playerId);
        let newlyDrawn = [];
        
        if (isValidPlay && !isBlocked && !isBurnBlock) {
            let projectedHandLength = source === 'hand' ? (pTemp.hand.length - cardsToPlay.length) : pTemp.hand.length;
            let cardsToDrawCount = Math.max(0, 4 - projectedHandLength);
            cardsToDrawCount = Math.min(cardsToDrawCount, gameState.deck.length); 
            
            for(let i = 0; i < cardsToDrawCount; i++) {
                newlyDrawn.push(gameState.deck[gameState.deck.length - 1 - i]);
            }
        }

        if (localAnimDur > 0) {
            const animCards = cardsToPlay.map((c, i) => ({
                ...c,
                animationStyle: {
                    '--throw-from-x': `${coords.x}px`, '--throw-from-y': `${coords.y}px`, '--throw-from-rot': `0deg`,
                    '--throw-from-scale': `${playerScale}`,
                    '--throw-mid-x': `${coords.x * 0.3}px`, '--throw-mid-y': `${coords.y * 0.3 - 40}px`, '--throw-mid-rot': `${(i * 15) - 10}deg`,
                    '--throw-to-rot': `${(Math.random() * 20 - 10)}deg`,
                    '--anim-duration': `${localAnimDur}ms`,
                    animationDelay: `${i * (30 / (playerId === 'player' ? 1 : speedMultiplier))}ms`
                }
            }));
            setAnimatingCards(animCards);
        }

        const stateUpdateDelay = localAnimDur > 0 ? localAnimDur * 0.85 : 0;

        setTimeout(() => {
            if (newlyDrawn.length > 0 && localAnimDur > 0) {
                const targetCoords = getPlayerCoords(playerId);
                const drawPileCoords = getDrawPileCoords();
                
                const anims = newlyDrawn.map((c, i) => ({
                    ...c,
                    animationStyle: {
                        '--draw-from-x': `${drawPileCoords.x}px`,
                        '--draw-from-y': `${drawPileCoords.y}px`,
                        '--draw-to-x': `${targetCoords.x}px`,
                        '--draw-to-y': `${targetCoords.y}px`,
                        '--draw-to-scale': `${playerScale}`,
                        '--draw-rot': `${Math.random() * 30 - 15}deg`,
                        '--anim-duration': `${localAnimDur * 0.75}ms`,
                        animationDelay: `${i * 60}ms`
                    }
                }));
                setAnimatingDraws(anims);
            }

            setGameState(prev => {
                let nextState = { ...prev };
                let p = nextState.players.find(pl => pl.id === playerId);
                const pName = p.name;
                const top = getEffectiveTopCard(nextState.playPile);

                if (playerId === 'player' && source !== 'faceDown') {
                    let isValidPlay = localCanPlayCard(cardsToPlay[0], top, nextState.forcedUnder7, cardsToPlay.length);
                    let isBlocked = isBlockedBy7(rankToPlay, nextState.forcedUnder7);
                    let isBurnBlock = false;
                    if (top && top.rank === '7') {
                        let virtualPile = [];
                        for (let i = 0; i < nextState.playPile.length; i++) {
                            const c = nextState.playPile[i];
                            const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                            if (r !== '5') virtualPile.push(r);
                        }
                        if (virtualPile.filter(r => r === rankToPlay).length + cardsToPlay.length >= 4) {
                            if (window.RANK_VALUES[rankToPlay] > 7) isBurnBlock = true;
                        }
                    }
                    if (!isValidPlay || isBlocked || isBurnBlock) {
                        if (playerId === 'player') isProcessing.current = false;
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
                        nextState.history.unshift(`🙈 ${pName} ${window.TRANSLATIONS[lang].logTake}`);
                        const pileToTake = nextState.playPile.map(c => c.rank === 'Joker' ? { ...c, jokerValue: null } : c);
                        p.hand = [...pileToTake, ...cardsToPlay];
                        nextState.playPile = [];
                        nextState.forcedUnder7 = false;
                        nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
                        nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                        if (playerId === 'player') isProcessing.current = false;
                        
                        if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                            window.gameSocket.emit("update_gamestate", { newState: nextState });
                        }
                        
                        return nextState;
                    }
                }

                const totalLeft = p.hand.length + p.faceUp.filter(c=>c).length + p.faceDown.filter(c=>c).length;
                const specialRanks = ['2', '5', '7', '8', '10', 'Joker'];

                const specialBypass = (source === 'faceDown' && rankToPlay === '10' && totalLeft === 0 && !nextState.forcedUnder7);

                if (totalLeft === 0 && specialRanks.includes(cardsToPlay[0].rank) && !specialBypass) {
                    nextState.history.unshift(`❌ ${pName} ${lang === 'de' ? 'darf nicht mit einer Spezialkarte beenden!' : 'cannot finish with a special card!'}`);
                    const pileToTake = nextState.playPile.map(c => c.rank === 'Joker' ? { ...c, jokerValue: null } : c);
                    p.hand = [...pileToTake, ...cardsToPlay];
                    nextState.playPile = [];
                    nextState.forcedUnder7 = false;
                    nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
                    nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                    if (playerId === 'player') isProcessing.current = false;
                    
                    if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                        window.gameSocket.emit("update_gamestate", { newState: nextState });
                    }
                    
                    return nextState;
                }

                nextState.playPile = [...nextState.playPile, ...cardsToPlay];
                nextState.history.unshift(`➡️ ${pName} ${window.TRANSLATIONS[lang].logPlays} ${cardsToPlay.length > 1 ? cardsToPlay.length + 'x ' : ''}${rankToPlay}.`);

                let drawnCards = [];
                while (p.hand.length < 4 && nextState.deck.length > 0) {
                    const drawn = nextState.deck.pop();
                    p.hand.push(drawn);
                    drawnCards.push(drawn);
                }

                let justFinished = false;
                if (totalLeft === 0) {
                    p.finishedRank = nextState.players.filter(pl => pl.finishedRank).length + 1;
                    nextState.history.unshift(`🏆 ${pName} ${window.TRANSLATIONS[lang].logFinished} (${p.finishedRank}${window.TRANSLATIONS[lang].place})!`);
                    justFinished = true;
                    if (nextState.players.filter(pl => !pl.finishedRank).length <= 1) {
                        nextState.phase = 'finished';
                        if (playerId === 'player') isProcessing.current = false; 
                        
                        if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                            window.gameSocket.emit("update_gamestate", { newState: nextState });
                        }
                        
                        return nextState;
                    }
                }

                let skipCount = 1; 
                let isBurn = false;

                if (rankToPlay === '10') {
                    nextState.history.unshift(`🔥 ${pName} ${window.TRANSLATIONS[lang].logBurn}`);
                    nextState.burningPile = [...nextState.playPile];
                    nextState.playPile = [];
                    skipCount = 0;
                    isBurn = true;
                    nextState.forcedUnder7 = false;
                } else if (rankToPlay === '8') {
                    nextState.history.unshift(`⏭️ ${pName} ${window.TRANSLATIONS[lang].logSkip} ${cardsToPlay.length}x!`);
                    
                    // HIER GEFIXT: 8er überspringen ab jetzt nur noch Genger. Man überspringt nie mehr sich selbst!
                    let activeCount = nextState.players.filter(pl => !pl.finishedRank).length;
                    if (activeCount <= 2) {
                        skipCount = 2; // Im 1vs1 kommst du nach einer (oder mehreren) 8ern immer wieder selbst dran.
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
                    let virtualPile = [];
                    for (let i = 0; i < nextState.playPile.length; i++) {
                        const c = nextState.playPile[i];
                        const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                        if (r !== '5') virtualPile.push(r);
                    }
                    if (virtualPile.length >= 4) {
                        const top4 = virtualPile.slice(-4);
                        if (top4.every(r => r === top4[0])) {
                            nextState.history.unshift(window.TRANSLATIONS[lang].logFourBurn);
                            nextState.burningPile = [...nextState.playPile];
                            nextState.playPile = [];
                            skipCount = 0;
                            nextState.forcedUnder7 = false; 
                        }
                    }
                }

                if (skipCount > 0) nextState.currentPlayerIndex = getNextPlayerIndex(nextState, skipCount);
                else {
                    if (justFinished) nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
                    else nextState.history.unshift(`🔥 ${pName} ${window.TRANSLATIONS[lang].logAgain}`);
                }
                nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                
                if (playerId === 'player') isProcessing.current = false; 
                
                if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                    window.gameSocket.emit("update_gamestate", { newState: nextState });
                    
                    window.gameSocket.emit("game_action", {
                        roomCode: nextState.roomCode,
                        type: 'play_cards',
                        playerId: p.realId || window.gameSocket.id,
                        cards: cardsToPlay
                    });
                }
                
                return nextState;
            });
            setSelectedCards([]);
        }, stateUpdateDelay); 
    };

    const executeTakePile = (playerId) => {
        if (playerId === 'player') {
            if (isProcessing.current) return;
            isProcessing.current = true;
        }

        const localAnimDur = playerId === 'player' ? getBaseAnimDuration() : ANIMATION_DURATION;

        if (localAnimDur > 0 && gameState.playPile.length > 0) {
            const targetCoords = getPlayerCoords(playerId);
            const scale = playerId === 'player' ? 1 : 0.6;
            
            const takeAnims = gameState.playPile.map((c, i) => ({
                ...c,
                animationStyle: {
                    '--draw-from-x': `0px`,
                    '--draw-from-y': `0px`,
                    '--draw-to-x': `${targetCoords.x}px`,
                    '--draw-to-y': `${targetCoords.y}px`,
                    '--draw-to-scale': `${scale}`,
                    '--draw-rot': `${Math.random() * 40 - 20}deg`,
                    '--anim-duration': `${localAnimDur * 0.8}ms`,
                    animationDelay: `${Math.min(i * 15, 400)}ms` 
                }
            }));
            setAnimatingDraws(takeAnims);
        }

        setTimeout(() => {
            setGameState(prev => {
                let nextState = { ...prev };
                let p = nextState.players.find(pl => pl.id === playerId);
                const pName = p.name;
                const pileToTake = nextState.playPile.map(c => c.rank === 'Joker' ? { ...c, jokerValue: null } : c);
                let faceUpToTake = [];
                
                if (p.hand.length === 0 && p.faceUp.some(c=>c)) {
                    if (p.id === 'player' && selectedCards.length > 0 && sourceHasOnlyFaceUpSelected(selectedCards, p.faceUp)) {
                        faceUpToTake = [...selectedCards];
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
                    nextState.history.unshift(`🤦‍♂️ ${pName} ${window.TRANSLATIONS[lang].logTakeFaceUp}`);
                } else {
                    nextState.history.unshift(`🤦‍♂️ ${pName} ${window.TRANSLATIONS[lang].logTake}`);
                }

                p.hand = [...p.hand, ...pileToTake, ...faceUpToTake];
                nextState.playPile = [];
                nextState.forcedUnder7 = false;
                nextState.currentPlayerIndex = getNextPlayerIndex(nextState, 1);
                nextState.turnCounter = (nextState.turnCounter || 0) + 1;
                
                if (playerId === 'player') isProcessing.current = false; 
                
                if (nextState.isOnline && window.gameSocket && (playerId === 'player' || (p.isBot && me.isHost))) {
                    window.gameSocket.emit("update_gamestate", { newState: nextState });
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

    const attemptPlay = (cardsToPlay, source) => {
        if (cardsToPlay.length === 0) {
            isProcessing.current = false;
            return;
        }

        // HIER GEFIXT: Notfall-Failsafe! Das Schloss öffnet sich immer automatisch nach 2.5s falls mal etwas hängt.
        setTimeout(() => {
            if (isProcessing.current) {
                console.warn("Failsafe: Resetting stuck processing state");
                isProcessing.current = false;
            }
        }, 2500);
        
        const hasJoker = cardsToPlay.some(c => c.rank === 'Joker');
        const nonJokers = cardsToPlay.filter(c => c.rank !== 'Joker');

        if (hasJoker) {
            if (nonJokers.length > 0) {
                const targetRank = nonJokers[0].rank;
                const cards = cardsToPlay.map(c => c.rank === 'Joker' ? { ...c, jokerValue: targetRank } : c);
                let isBurnBlock = false;
                if (effectiveTop && effectiveTop.rank === '7') {
                    let virtualPile = [];
                    for (let i = 0; i < gameState.playPile.length; i++) {
                        const c = gameState.playPile[i];
                        const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                        if (r !== '5') virtualPile.push(r);
                    }
                    if (virtualPile.filter(r => r === cards[0].jokerValue).length + cards.length >= 4) {
                        if (RANK_VALUES[cards[0].jokerValue] > 7) isBurnBlock = true;
                    }
                }
                if (localCanPlayCard(cards[0], effectiveTop, gameState.forcedUnder7, cards.length) && !isBurnBlock && !isBlockedBy7(targetRank, gameState.forcedUnder7)) {
                    executePlay('player', cards, source);
                } else {
                    triggerShake(cardsToPlay);
                    isProcessing.current = false;
                }
            } else {
                setPendingPlay(cardsToPlay);
                setShowJokerModal(true);
                isProcessing.current = false; 
            }
        } else {
            let isBurnBlock = false;
            if (effectiveTop && effectiveTop.rank === '7') {
                let virtualPile = [];
                for (let i = 0; i < gameState.playPile.length; i++) {
                    const c = gameState.playPile[i];
                    const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                    if (r !== '5') virtualPile.push(r);
                }
                if (virtualPile.filter(r => r === cardsToPlay[0].rank).length + cardsToPlay.length >= 4) {
                    if (RANK_VALUES[cardsToPlay[0].rank] > 7) isBurnBlock = true;
                }
            }
            if (localCanPlayCard(cardsToPlay[0], effectiveTop, gameState.forcedUnder7, cardsToPlay.length) && !isBurnBlock && !isBlockedBy7(cardsToPlay[0].rank, gameState.forcedUnder7)) {
                executePlay('player', cardsToPlay, source);
            } else {
                triggerShake(cardsToPlay);
                isProcessing.current = false;
            }
        }
    };

    const toggleCardSelection = (card, source) => {
        if (!isMyTurn || hostLeft) return; 
        if (source === 'faceUp' && hasHand) return;
        if (source === 'faceDown' && (hasHand || hasFaceUp)) return;

        if (source === 'faceDown') {
            const idx = me?.faceDown.findIndex(c => c && c.id === card.id);
            if (!hasHand && !hasFaceUp) {
                if (isProcessing.current) return;
                isProcessing.current = true;
                
                if (card.rank === 'Joker') {
                    setPendingPlay([{...card, source: 'faceDown', faceDownIndex: idx}]);
                    setShowJokerModal(true);
                    isProcessing.current = false; 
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
                const nonJoker = selectedCards.find(c => c.rank !== 'Joker');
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
        
        if (!localCanPlayCard(card, effectiveTop, gameState.forcedUnder7, 1)) {
            triggerShake([card]);
            return; 
        }

        isProcessing.current = true;

        let currentSelection = [...latestSelectedCards.current];
        if (!currentSelection.find(c => c.id === card.id)) {
            const nonJoker = currentSelection.find(c => c.rank !== 'Joker');
            if (currentSelection.length > 0 && nonJoker && card.rank !== 'Joker' && card.rank !== nonJoker.rank) {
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
        
        isProcessing.current = true;
        const source = hasHand ? 'hand' : 'faceUp';
        attemptPlay(selectedCards, source);
    };

    const confirmJokerPlay = (value) => {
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
        let cards = playArray.map(c => c.rank === 'Joker' ? { ...c, jokerValue: value } : c);
        
        let isBurnBlock = false;
        if (effectiveTop && effectiveTop.rank === '7') {
            let virtualPile = [];
            for (let i = 0; i < gameState.playPile.length; i++) {
                const c = gameState.playPile[i];
                const r = c.rank === 'Joker' ? c.jokerValue : c.rank;
                if (r !== '5') virtualPile.push(r);
            }
            if (virtualPile.filter(r => r === cards[0].jokerValue).length + cards.length >= 4) {
                if (RANK_VALUES[cards[0].jokerValue] > 7) isBurnBlock = true;
            }
        }

        if (isFaceDown) {
            isProcessing.current = true;
            executePlay('player', cards, 'faceDown', fdIdx);
        } else {
            if (localCanPlayCard(cards[0], effectiveTop, gameState.forcedUnder7, cards.length) && !isBurnBlock && !isBlockedBy7(cards[0].jokerValue, gameState.forcedUnder7)) {
                const source = hasHand ? 'hand' : 'faceUp';
                isProcessing.current = true;
                executePlay('player', cards, source);
            } else {
                setInvalidCards(playArray.map(c => c.id));
                setTimeout(() => setInvalidCards([]), 400);
            }
        }
        setPendingPlay(null);
        setSelectedCards([]); 
    };

    const sortedHand = useMemo(() => {
        if (!me) return [];
        return [...me.hand].sort((a, b) => {
            const valA = a.rank === 'Joker' ? 100 : RANK_VALUES[a.rank];
            const valB = b.rank === 'Joker' ? 100 : RANK_VALUES[b.rank];
            return valA - valB;
        });
    }, [me?.hand]);

    if (!me) return null;

    return (
        <div className="w-full h-[100dvh] relative font-sans bg-game overflow-hidden pb-safe pt-safe">
            
            {hostLeft && (
                <div className="absolute inset-0 z-[99999] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
                    <div className="bg-gradient-to-b from-[#4a0a14] to-black border-2 border-orange-500/50 p-6 sm:p-10 rounded-[2rem] shadow-[0_0_50px_rgba(249,115,22,0.3)] max-w-md w-full flex flex-col items-center text-center animate-pop">
                        <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center mb-6 border border-orange-500/50 shadow-[0_0_30px_rgba(249,115,22,0.4)]">
                            <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-orange-500 mb-3 uppercase tracking-widest drop-shadow-md">
                            {lang === 'de' ? "Lobby Geschlossen" : "Lobby Closed"}
                        </h2>
                        <p className="text-orange-200/70 font-medium text-sm sm:text-base mb-8">
                            {lang === 'de' ? "Der Host hat das Spiel verlassen. Die Runde wurde beendet." : "The host has left the game. The match was ended."}
                        </p>
                        <button 
                            onClick={() => setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }))}
                            className="w-full py-4 font-black rounded-xl transition-all text-sm border bg-black/50 text-orange-400 border-orange-500/30 hover:bg-orange-900/30 hover:border-orange-400 hover:-translate-y-1 active:translate-y-0 active:scale-95 uppercase tracking-wider"
                        >
                            {lang === 'de' ? "Zurück zum Menü" : "Back to Menu"}
                        </button>
                    </div>
                </div>
            )}

            <TopOverlays jokerPopup={jokerPopup} lang={lang} />
            <ActionPanel isMyTurn={isMyTurn} me={me} history={gameState.history} lang={lang} simulationSpeed={simulationSpeed} setSimulationSpeed={setSimulationSpeed} />
            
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

            {/* HIER GEFIXT: Wir übergeben die `currentPlayerId` statt nur dem Array-Index, damit Online-Spieler immer exakt leuchten! */}
            <BotsArea bots={bots} currentPlayerId={gameState.players[gameState.currentPlayerIndex]?.id} isTestMode={gameState.isTestMode} lang={lang} />

            <CenterPlayArea 
                deckLength={gameState.deck.length} 
                playPile={gameState.playPile} 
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
            />

            <AnimationsLayer animatingCards={animatingCards} animatingDraws={animatingDraws} burningPile={gameState.burningPile} ANIMATION_DURATION={ANIMATION_DURATION} />

            {showJokerModal && !hostLeft && (
                <JokerModal onSelect={confirmJokerPlay} onCancel={() => { setShowJokerModal(false); setSelectedCards([]); setPendingPlay(null); }} forcedUnder7={gameState.forcedUnder7} lang={lang} />
            )}
        </div>
    );
};

window.PlayingPhase = PlayingPhase;