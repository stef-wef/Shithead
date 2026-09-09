/**
 * SHITHEAD GAME - PLAYING PHASE PLAYER (Bottom Hand & Table Cards)
 */
const { Card, getEffectiveTopCard } = window; 

const PlayerHandArea = ({ me, isMyTurn, hasHand, hasFaceUp, selectedCards, toggleCardSelection, handleDoubleClick, sortedHand, invalidCards, playPile, forcedUnder7, localCanPlayCard }) => {
    const isFaceDownActive = !hasHand && !hasFaceUp && isMyTurn;
    const isFaceUpActive = !hasHand && isMyTurn;
    const isHandActive = hasHand && isMyTurn;

    const effectiveTop = getEffectiveTopCard(playPile);

    return (
        /* Abstand unten auch für den Hochformat-Modus (Portrait) erhöht */
        <div id="player-node-player" className="player-hand-area absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center justify-end pointer-events-none z-30 w-full max-w-5xl px-1 sm:px-2 pb-1 sm:pb-4">
            
            <div className="flex justify-center gap-2 sm:gap-8 mb-4 sm:mb-6 pointer-events-auto relative z-10 transition-all duration-300">
                {me.faceDown.map((card, i) => {
                    const isInvalid = card && invalidCards.includes(card.id);
                    const isFaceUpSelected = me.faceUp[i] && !!selectedCards.find(c => c.id === me.faceUp[i].id);
                    
                    let isValidToPlayFaceUp = false;
                    if (isFaceUpActive && me.faceUp[i]) {
                        isValidToPlayFaceUp = localCanPlayCard(me.faceUp[i], effectiveTop, forcedUnder7, 1);
                    }
                    
                    return (
                    <div key={`td-${i}`} className={`relative w-[4.5rem] h-[6.5rem] sm:w-[5.5rem] sm:h-[8rem] md:w-20 md:h-32 lg:w-24 lg:h-36 shrink-0 ${isInvalid ? 'animate-shake' : ''}`}>
                        
                        {card && (
                            <div className={`absolute top-0 left-0 w-full h-full z-20 transition-all duration-300 ease-out origin-bottom ${isFaceDownActive ? 'hover:-translate-y-4 sm:hover:-translate-y-8 hover:scale-105 hover:z-50 cursor-pointer drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]' : ''}`}>
                                <Card 
                                    card={card} hidden={true} 
                                    onClick={() => isFaceDownActive && toggleCardSelection(card, 'faceDown')}
                                    disabled={!isFaceDownActive} 
                                    className={`w-full h-full shadow-[2px_2px_15px_rgba(0,0,0,0.6)] ${isFaceDownActive ? 'border-yellow-400' : ''}`}
                                />
                            </div>
                        )}

                        {me.faceUp[i] && (
                            <div className={`absolute top-1 left-1 w-full h-full z-30 transition-all duration-300 ease-out origin-bottom ${isFaceUpSelected ? '-translate-y-6 sm:-translate-y-12 scale-110' : (isFaceUpActive ? 'hover:-translate-y-4 sm:hover:-translate-y-8 hover:scale-105 hover:z-50 cursor-pointer' : '')}`}>
                                <Card 
                                    card={me.faceUp[i]} 
                                    onClick={() => isFaceUpActive && toggleCardSelection(me.faceUp[i], 'faceUp')}
                                    onDoubleClick={() => isFaceUpActive && handleDoubleClick(me.faceUp[i], 'faceUp')}
                                    selected={isFaceUpSelected} 
                                    disabled={!isFaceUpActive}
                                    className={`w-full h-full shadow-[4px_4px_20px_rgba(0,0,0,0.8)] ${isValidToPlayFaceUp && !isFaceUpSelected ? 'shadow-[0_0_25px_rgba(250,204,21,0.8)] border-yellow-400 scale-105' : ''}`}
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

            <div className="relative w-full flex justify-center items-end pointer-events-auto z-[100] h-[14vh] sm:h-[15vh]">
                {sortedHand.length === 0 ? (
                    <div className="text-gray-400 italic text-sm sm:text-xl font-bold py-2 mb-2"></div>
                ) : (
                    <div className="flex justify-center items-end max-w-full">
                        {sortedHand.map((card, i) => {
                            const isSelected = !!selectedCards.find(c => c.id === card.id);
                            const isInvalid = invalidCards.includes(card.id);
                            
                            let isValidToPlayHand = false;
                            if (isHandActive) {
                                isValidToPlayHand = localCanPlayCard(card, effectiveTop, forcedUnder7, 1);
                            }
                            
                            let mlClass = "";
                            if (i > 0) {
                                if (sortedHand.length <= 5) mlClass = "sm:ml-2 portrait:-ml-4 landscape:-ml-3 md:landscape:ml-2";
                                else if (sortedHand.length <= 9) mlClass = "sm:-ml-6 portrait:-ml-8 landscape:-ml-6 md:landscape:-ml-6";
                                else if (sortedHand.length <= 15) mlClass = "sm:-ml-10 portrait:-ml-10 landscape:-ml-8 md:landscape:-ml-10";
                                else mlClass = "sm:-ml-12 md:-ml-14 portrait:-ml-12 landscape:-ml-10 md:landscape:-ml-14"; 
                            }

                            const fanAngle = (i - (sortedHand.length - 1) / 2) * Math.min(6, 45 / sortedHand.length);
                            const fanY = Math.abs(fanAngle) * 0.8;

                            return (
                                <div key={card.id} 
                                    className={`relative transition-all duration-300 ease-out group ${mlClass} ${isInvalid ? 'animate-shake' : ''}`} 
                                    style={{ zIndex: isSelected ? 150 : i }}>

                                    <div className={`transition-all duration-300 ease-out origin-bottom mobile-fan cursor-pointer
                                        ${isSelected ? 'mobile-fan-selected -translate-y-6 sm:-translate-y-12 scale-110' : (isMyTurn ? 'hover:-translate-y-4 sm:hover:-translate-y-8 hover:scale-105' : '')}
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
                    </div>
                )}
            </div>
        </div>
    );
};

window.PlayerHandArea = PlayerHandArea;