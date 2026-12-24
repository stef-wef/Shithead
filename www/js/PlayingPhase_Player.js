/**
 * SHITHEAD GAME - PLAYING PHASE PLAYER (Bottom Hand & Table Cards)
 */
const { Card, getEffectiveTopCard } = window; 

const PlayerHandArea = ({ me, isMyTurn, hasHand, hasFaceUp, selectedCards, toggleCardSelection, handleDoubleClick, sortedHand, invalidCards, playPile, forcedUnder7, localCanPlayCard, validMovesAvailable, flyingIds, arrivals }) => {
    const isFaceDownActive = !hasHand && !hasFaceUp && isMyTurn;
    const isFaceUpActive = !hasHand && isMyTurn;
    const isHandActive = hasHand && isMyTurn;
    const isPickupFaceUpMode = isFaceUpActive && hasFaceUp && !validMovesAvailable && playPile.length > 0;

    const effectiveTop = getEffectiveTopCard(playPile);

    const handRankCounts = {};
    let handJokerCount = 0;
    if (isHandActive && sortedHand) {
        sortedHand.forEach(c => {
            if (c.rank === 'Joker') handJokerCount++;
            else handRankCounts[c.rank] = (handRankCounts[c.rank] || 0) + 1;
        });
    }

    return (
        <div id="player-node-player" className="player-hand-area absolute bottom-0 portrait:bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center justify-end pointer-events-none z-30 w-full max-w-[98vw] xl:max-w-[90vw] px-0 sm:px-2 pb-1 sm:pb-2 portrait:scale-[0.7] portrait:origin-bottom">
            
            <div className="flex justify-center gap-3 sm:gap-8 mb-1 sm:mb-2 pointer-events-auto relative z-0 transition-all duration-300">
                {me.faceDown.map((card, i) => {
                    const isInvalid = card && invalidCards.includes(card.id);
                    const isFaceUpSelected = me.faceUp[i] && !!selectedCards.find(c => c.id === me.faceUp[i].id);
                    
                    let isValidToPlayFaceUp = false;
                    if (isFaceUpActive && me.faceUp[i] && !isPickupFaceUpMode) {
                        isValidToPlayFaceUp = localCanPlayCard(me.faceUp[i], effectiveTop, forcedUnder7, 1);
                    }
                    
                    return (
                    <div key={`td-${i}`} className={`relative w-[4.5rem] h-[6.5rem] sm:w-[5.5rem] sm:h-[8rem] md:w-[5.8rem] md:h-[8.4rem] lg:w-[6.2rem] lg:h-[8.9rem] xl:w-[6.8rem] xl:h-[9.8rem] 2xl:w-[7.5rem] 2xl:h-[10.8rem] shrink-0 ${isInvalid ? 'animate-shake' : ''}`}>
                        
                        {card && (
                            <div data-cid={card.id} className={`${flyingIds.has(card.id) ? 'invisible' : ''} absolute top-0 left-0 w-full h-full z-20 transition-all duration-300 ease-out origin-bottom ${isFaceDownActive && !selectedCards.some(c => c.id === card.id) ? 'hover:-translate-y-4 sm:hover:-translate-y-8 hover:scale-105 hover:z-50 cursor-pointer drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]' : ''}`}>
                                <Card 
                                    card={card} hidden={true} 
                                    onClick={() => isFaceDownActive && toggleCardSelection(card, 'faceDown')}
                                    disabled={!isFaceDownActive} 
                                    className={`w-full h-full shadow-[2px_2px_15px_rgba(0,0,0,0.6)] ${isFaceDownActive ? 'border-yellow-400' : ''}`}
                                />
                            </div>
                        )}

                        {me.faceUp[i] && (
                            <div data-cid={me.faceUp[i].id} className={`${flyingIds.has(me.faceUp[i].id) ? 'invisible' : ''} absolute top-1 left-1 w-full h-full z-30 transition-all duration-300 ease-out origin-bottom ${isFaceUpSelected ? '-translate-y-5 sm:-translate-y-10 scale-105' : (isFaceUpActive ? 'hover:-translate-y-3 sm:hover:-translate-y-6 hover:scale-105 hover:z-50 cursor-pointer' : '')}`}>
                                <Card 
                                    card={me.faceUp[i]} 
                                    onClick={() => isFaceUpActive && toggleCardSelection(me.faceUp[i], 'faceUp')}
                                    onDoubleClick={() => isFaceUpActive && !isPickupFaceUpMode && handleDoubleClick(me.faceUp[i], 'faceUp')}
                                    selected={isFaceUpSelected} 
                                    disabled={!isFaceUpActive}
                                    className={`w-full h-full shadow-[4px_4px_20px_rgba(0,0,0,0.8)] ${isValidToPlayFaceUp && !isFaceUpSelected ? 'shadow-[0_0_25px_rgba(250,204,21,0.8)] border-yellow-400 scale-105' : ''} ${isPickupFaceUpMode && !isFaceUpSelected ? 'border-amber-400/80 shadow-[0_0_16px_rgba(245,158,11,0.45)]' : ''}`}
                                />
                                {isFaceUpSelected && (
                                    <div className="absolute -top-4 sm:-top-5 left-1/2 -translate-x-1/2 text-yellow-400 text-[10px] sm:text-sm animate-bounce drop-shadow-md">
                                        ▼
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )})}
            </div>

            {/* Genügend vertikaler Platz im Scroll-Container (pt-16 pb-3 -mt-14), damit angehobene Karten am Handy nie oben abgeschnitten werden */}
            <div id="player-hand-player" className="relative w-full overflow-x-auto no-scrollbar pt-16 pb-3 -mt-14 pointer-events-auto z-[200]" style={{ WebkitOverflowScrolling: 'touch' }}>
                {sortedHand.length === 0 ? (
                    <div className="text-gray-400 italic text-sm sm:text-xl font-bold py-2 mb-2 w-full text-center"></div>
                ) : (
                    <div className="flex flex-row items-end w-max mx-auto px-4 sm:px-8 portrait:px-[10vw]">
                        {sortedHand.map((card, i) => {
                            const isSelected = !!selectedCards.find(c => c.id === card.id);
                            const isInvalid = invalidCards.includes(card.id);
                            
                            let isValidToPlayHand = false;
                            if (isHandActive) {
                                const potentialCount = card.rank === 'Joker' ? 1 : (card.rank === '10' ? handRankCounts[card.rank] : (handRankCounts[card.rank] || 0) + handJokerCount);
                                isValidToPlayHand = localCanPlayCard(card, effectiveTop, forcedUnder7, potentialCount >= 4 ? 4 : 1);
                            }
                            
                            // Dynamische Überlappung je nach Handgröße, damit auch bei 12–20+ Karten keine Karte rechts abgeschnitten wird
                            let mlClass = "";
                            if (i > 0) {
                                const count = sortedHand.length;
                                if (count >= 16) {
                                    mlClass = "-ml-11 sm:-ml-14 lg:-ml-[4.5rem] xl:-ml-[5rem]";
                                } else if (count >= 12) {
                                    mlClass = "-ml-9 sm:-ml-12 lg:-ml-[3.75rem] xl:-ml-[4.25rem]";
                                } else if (count >= 9) {
                                    mlClass = "-ml-7 sm:-ml-10 lg:-ml-12 xl:-ml-14";
                                } else {
                                    mlClass = "-ml-6 sm:-ml-8 lg:-ml-10";
                                }
                            }

                            const fanAngle = (i - (sortedHand.length - 1) / 2) * Math.min(5.5, 40 / Math.max(1, sortedHand.length));
                            const fanY = Math.abs(fanAngle) * 0.75;

                            return (
                                <div key={card.id} data-cid={card.id}
                                    className={`${flyingIds.has(card.id) ? 'invisible' : ''} ${arrivals.has(card.id) ? 'animate-card-arrive' : ''} relative transition-all duration-300 ease-out group ${mlClass} shrink-0 ${isInvalid ? 'animate-shake' : ''}`} 
                                    style={{ zIndex: isSelected ? 150 : i, animationDelay: `${arrivals.get(card.id) || 0}ms` }}>

                                    <div className={`transition-all duration-300 ease-out origin-bottom mobile-fan cursor-pointer
                                        ${isSelected ? 'mobile-fan-selected' : (isMyTurn ? 'hover:-translate-y-4 sm:hover:-translate-y-8 hover:scale-105' : '')}
                                    `}
                                    style={{ '--fan-angle': `${fanAngle}deg`, '--fan-y': `${fanY}px` }}
                                    onClick={(e) => { e.stopPropagation(); if(isMyTurn) toggleCardSelection(card, 'hand'); }}
                                    onDoubleClick={(e) => { e.stopPropagation(); if(isMyTurn) handleDoubleClick(card, 'hand'); }}
                                    >
                                        <Card 
                                            card={card} 
                                            selected={isSelected} 
                                            disabled={!isMyTurn} 
                                            className={`shadow-[0_-5px_15px_rgba(0,0,0,0.5)] pointer-events-none 
                                                ${isSelected ? 'shadow-[0_0_30px_rgba(250,204,21,0.8)] border-yellow-400' : ''} 
                                                ${isValidToPlayHand && !isSelected ? 'shadow-[0_0_20px_rgba(250,204,21,0.8)] border-yellow-400' : ''} 
                                                ${isInvalid ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.8)]' : ''}`}
                                        />
                                        {isSelected && (
                                            <div className="absolute -top-4 sm:-top-5 left-1/2 -translate-x-1/2 text-yellow-400 text-[10px] sm:text-sm animate-bounce drop-shadow-md">
                                                ▼
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                        <div className="w-8 shrink-0"></div>
                    </div>
                )}
            </div>
        </div>
    );
};

window.PlayerHandArea = PlayerHandArea;