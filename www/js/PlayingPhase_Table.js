/**
 * SHITHEAD GAME - PLAYING PHASE TABLE (Center Pile, Bots, Animations & Turn Timer)
 */
const { Card } = window; 

const CenterPlayArea = ({ deckLength, playPile, liftedIds, isMyTurn, selectedCardsLength, isSelectedValid, validMovesAvailable, handlePlayClick, executeTakePile, topConsecutiveCount, topRankLabel, lang, isMaxBots, turnTimeLeft, isOnline }) => (
    // HIER GEFIXT: z-40 wurde auf z-[300] erhöht, damit der mittlere Stapel NIEMALS vom unsichtbaren Scroll-Feld der Handkarten verdeckt wird!
    <div id="player-node-center" className="center-play-area absolute top-[50%] portrait:top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-[300] w-max px-2 pointer-events-none portrait:scale-[0.70]">
        <div className="relative flex flex-row items-center justify-center gap-6 sm:gap-10 w-max pointer-events-none">
            
            <div id="draw-pile" className="relative w-[4.8rem] h-[6.8rem] sm:w-[6rem] sm:h-[8.5rem] lg:w-[6.7rem] lg:h-[9.6rem] xl:w-[7.2rem] xl:h-[10.4rem] 2xl:w-[8rem] 2xl:h-[11.5rem] shrink-0 pointer-events-auto">
                {deckLength > 0 ? (
                    <>
                        {Array.from({ length: Math.min(Math.ceil(deckLength / 4), 5) }).map((_, i) => (
                            <Card key={`deckstack-${i}`} hidden className="absolute shadow-[2px_2px_10px_rgba(0,0,0,0.8)]" style={{ top: `-${i*2}px`, left: `-${i*2}px`, zIndex: i }} />
                        ))}
                        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center" style={{ zIndex: 10, top: `-${Math.min(Math.ceil(deckLength / 4), 5) * 2}px`, left: `-${Math.min(Math.ceil(deckLength / 4), 5) * 2}px` }}>
                            <div className="bg-black/80 rounded-full w-8 h-8 sm:w-12 sm:h-12 xl:w-14 xl:h-14 flex items-center justify-center backdrop-blur-sm shadow-[inset_0_0_15px_rgba(255,255,255,0.2)] border border-white/20">
                                <span className="text-white font-bold text-sm sm:text-xl xl:text-2xl">{deckLength}</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="w-full h-full border-2 border-dashed border-white/20 rounded-xl flex items-center justify-center text-white/30 text-xs sm:text-base font-bold bg-black/20 backdrop-blur-sm">{lang === 'de' ? 'Leer' : 'Empty'}</div>
                )}
            </div>

            <div 
                id="play-pile"
                className={`relative w-[4.8rem] h-[6.8rem] sm:w-[6rem] sm:h-[8.5rem] lg:w-[6.7rem] lg:h-[9.6rem] xl:w-[7.2rem] xl:h-[10.4rem] 2xl:w-[8rem] 2xl:h-[11.5rem] shrink-0 pointer-events-auto transition-all duration-300 ${isMyTurn && selectedCardsLength > 0 && isSelectedValid ? 'cursor-pointer hover:scale-105 drop-shadow-[0_0_25px_rgba(74,222,128,0.5)] z-[150]' : isMyTurn && !validMovesAvailable && playPile.length > 0 ? 'cursor-pointer hover:scale-105 drop-shadow-[0_0_25px_rgba(220,38,38,0.6)] z-[150]' : isMyTurn && validMovesAvailable && !isSelectedValid && selectedCardsLength > 0 ? 'cursor-not-allowed drop-shadow-[0_0_25px_rgba(220,38,38,0.6)] z-[150]' : isMyTurn && validMovesAvailable ? 'cursor-pointer hover:scale-103 drop-shadow-[0_0_15px_rgba(250,204,21,0.3)] z-[140]' : ''}`}
                onClick={() => {
                    if (isMyTurn) {
                        if (selectedCardsLength > 0 && isSelectedValid) handlePlayClick(); 
                        else if (!validMovesAvailable && playPile.length > 0) executeTakePile(); 
                    }
                }}
            >
                {playPile.length > 0 && topConsecutiveCount > 1 && (
                    <div className="absolute -top-4 sm:-top-5 lg:-top-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black border-2 border-yellow-200 text-[10px] sm:text-sm font-black px-3 py-0.5 rounded-full whitespace-nowrap shadow-[0_0_15px_rgba(250,204,21,0.8)] z-[100] pointer-events-none scale-[0.85] sm:scale-100">
                        {topConsecutiveCount}x {topRankLabel}
                    </div>
                )}

                {playPile.length === 0 ? (
                    <div className={`w-full h-full rounded-xl flex flex-col items-center justify-center border-2 bg-white/[0.03] backdrop-blur-sm transition-all ${isMyTurn && selectedCardsLength > 0 && isSelectedValid ? 'border-green-400 text-green-400 bg-green-400/10 shadow-[inset_0_0_15px_rgba(74,222,128,0.2)]' : 'border-white/10 text-white/20'}`}>
                        <svg className="w-8 h-8 sm:w-12 sm:h-12 mb-1 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">{lang === 'de' ? 'LEGEN' : 'PLAY'}</span>
                    </div>
                ) : (
                    playPile.map((card, i) => {
                        if (i < playPile.length - 8) return null; 
                        const rotation = window.getPileRotation(i);
                        const isTopCard = i === playPile.length - 1;
                        
                        let underCardIndicator = null;
                        if (isTopCard && (card.rank === '5' || (card.rank === 'Joker' && card.jokerValue === '5'))) {
                            if (topConsecutiveCount <= 1) {
                                const effTop = window.getEffectiveTopCard(playPile);
                                const isRed = effTop && (effTop.suit === 'Hearts' || effTop.suit === 'Diamonds');
                                underCardIndicator = (
                                    <div className="absolute bottom-1 left-1 bg-black/95 border border-yellow-500/80 rounded-full px-2 py-1 flex items-center justify-center shadow-[0_0_15px_rgba(250,204,21,0.6)] z-30 backdrop-blur-sm animate-pop">
                                        {effTop ? <span className={`text-sm sm:text-base font-black leading-none drop-shadow-md ${isRed ? 'text-red-500' : 'text-gray-100'}`}>{effTop.rank === 'Joker' ? effTop.jokerValue : effTop.rank}</span> : <span className="text-sm sm:text-base font-black text-green-400 leading-none">Ø</span>}
                                    </div>
                                );
                            }
                        }

                        return (
                            <div key={`pile-${card.id}`} className={`absolute top-0 left-0 pointer-events-none ${liftedIds.has(card.id) ? 'invisible' : ''}`} style={{ transform: `rotate(${rotation}deg)` }}>
                                <Card card={card} isOnPile={true} className="shadow-[0_10px_25px_-5px_rgba(0,0,0,0.6)] saturate-[1.1]" />
                                {underCardIndicator}
                            </div>
                        )
                    })
                )}

                {isMyTurn && !validMovesAvailable && playPile.length > 0 && (
                    <div className="absolute inset-0 bg-red-600/20 rounded-xl z-[160] pointer-events-none shadow-[inset_0_0_50px_rgba(220,38,38,0.8)] animate-pulse flex items-center justify-center">
                        <span className="text-xs sm:text-sm font-black bg-red-700/90 text-white px-3 py-1.5 rounded shadow-md tracking-wider uppercase drop-shadow-md">{lang === 'de' ? 'NEHMEN' : 'TAKE'}</span>
                    </div>
                )}

                {isMyTurn && validMovesAvailable && selectedCardsLength > 0 && isSelectedValid && (
                    <div className="absolute inset-0 bg-green-500/20 rounded-xl z-[160] pointer-events-none shadow-[inset_0_0_50px_rgba(74,222,128,0.8)] animate-pulse flex items-center justify-center">
                        <span className="text-xs sm:text-sm font-black bg-green-600/90 text-white px-3 py-1.5 rounded shadow-md tracking-wider uppercase drop-shadow-md">{lang === 'de' ? 'LEGEN' : 'PLAY'}</span>
                    </div>
                )}

                {isMyTurn && validMovesAvailable && selectedCardsLength > 0 && !isSelectedValid && (
                    <div className="absolute inset-0 bg-red-600/20 rounded-xl z-[160] pointer-events-none shadow-[inset_0_0_50px_rgba(220,38,38,0.8)] animate-pulse flex items-center justify-center">
                        <span className="text-xs sm:text-sm font-black bg-red-700/90 text-white px-3 py-1.5 rounded shadow-md tracking-wider uppercase drop-shadow-md">{lang === 'de' ? 'GESPERRT' : 'LOCKED'}</span>
                    </div>
                )}

                {playPile.length > 0 && (
                    <div className="absolute -bottom-6 sm:-bottom-8 lg:-bottom-10 left-1/2 -translate-x-1/2 bg-black/80 border border-white/20 text-white text-[10px] sm:text-[13px] font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-lg z-[100] pointer-events-none block">
                        {window.TRANSLATIONS[lang].playPile.split(' ')[0]}: {playPile.length}
                    </div>
                )}
            </div>
        </div>

        <div className={`mt-10 xl:mt-0 xl:absolute xl:left-full xl:top-1/2 xl:-translate-y-1/2 xl:ml-6 landscape:mt-0 landscape:absolute landscape:left-full landscape:top-1/2 landscape:-translate-y-1/2 landscape:ml-6 w-max flex flex-col items-center gap-1.5 pointer-events-none transition-all duration-300 ${isMyTurn ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <div className="bg-gradient-to-r from-yellow-600/90 via-yellow-500/90 to-yellow-600/90 border border-yellow-300 text-black px-5 sm:px-6 py-1.5 sm:py-2 rounded-full font-black text-xs sm:text-sm tracking-[0.18em] shadow-[0_0_20px_rgba(250,204,21,0.6)] animate-pulse whitespace-nowrap">
                {lang === 'de' ? 'DEIN ZUG' : 'YOUR TURN'}
            </div>
            
            {(isOnline || turnTimeLeft <= 15) && (
                <div className={`px-3 py-0.5 rounded-full text-xs font-black border backdrop-blur-md transition-all shadow-md whitespace-nowrap ${turnTimeLeft <= 7 ? 'bg-red-600/80 text-white border-red-400 animate-bounce' : 'bg-black/60 text-yellow-400 border-yellow-500/30'}`}>
                    ⏱️ {turnTimeLeft}s
                </div>
            )}
        </div>
    </div>
);

const BurnParticlesCanvas = ({ active }) => {
    const canvasRef = React.useRef(null);

    React.useEffect(() => {
        if (!active) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.scale(dpr, dpr);

        const pileEl = document.getElementById('play-pile');
        let originX = w / 2;
        let originY = h / 2;
        if (pileEl) {
            const r = pileEl.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
                originX = r.left + r.width / 2;
                originY = r.top + r.height / 2;
            }
        }

        const palette = ['#fff7cc', '#fde047', '#facc15', '#fb923c', '#f97316', '#ef4444', '#dc2626'];
        const particles = Array.from({ length: 78 }, (_, idx) => {
            const angle = Math.random() * Math.PI * 2;
            const speed = (idx < 20 ? 3.5 : 1.4) + Math.random() * (idx < 20 ? 6.5 : 4.8);
            return {
                x: originX + (Math.random() - 0.5) * 46,
                y: originY + (Math.random() - 0.5) * 58,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - (1.8 + Math.random() * 2.6),
                size: (idx < 18 ? 3.5 : 2) + Math.random() * 4.5,
                alpha: 1,
                decay: 0.014 + Math.random() * 0.02,
                color: palette[Math.floor(Math.random() * palette.length)],
                spark: idx < 22
            };
        });

        let rafId = null;
        const tick = () => {
            ctx.clearRect(0, 0, w, h);
            ctx.globalCompositeOperation = 'lighter';
            let alive = 0;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (p.alpha <= 0) continue;
                alive++;
                p.x += p.vx + (Math.random() - 0.5) * 0.4;
                p.y += p.vy;
                p.vx *= 0.965;
                p.vy = p.vy * 0.97 - 0.09; // Thermischer Auftrieb
                p.alpha -= p.decay;
                p.size *= 0.988;

                if (p.alpha <= 0) continue;
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.alpha);
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = p.spark ? 14 : 9;
                ctx.beginPath();
                if (p.spark) {
                    ctx.ellipse(p.x, p.y, p.size * 1.4, p.size * 0.55, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
                } else {
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                }
                ctx.fill();
                ctx.restore();
            }

            if (alive > 0) {
                rafId = requestAnimationFrame(tick);
            } else {
                ctx.clearRect(0, 0, w, h);
            }
        };

        rafId = requestAnimationFrame(tick);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            ctx.clearRect(0, 0, w, h);
        };
    }, [active]);

    if (!active) return null;
    return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-[9960]" />;
};

const AnimationsLayer = ({ animatingCards, animatingDraws, burningPile, ANIMATION_DURATION, getPileCoords }) => {
    const isBurning = Array.isArray(burningPile) && burningPile.length > 0;
    const pile = isBurning ? getPileCoords() : null;
    return (
        <div className="absolute inset-0 pointer-events-none overflow-visible flex items-center justify-center z-[9900]">
            <BurnParticlesCanvas active={isBurning} />
            {isBurning && (
                <div
                    style={{ marginLeft: `${pile.x}px`, marginTop: `${pile.y}px` }}
                    className="fixed left-1/2 top-1/2 w-36 h-36 sm:w-44 sm:h-44 rounded-full border-orange-400/90 shadow-[0_0_50px_rgba(249,115,22,0.85),inset_0_0_30px_rgba(250,204,21,0.5)] animate-burn-ring pointer-events-none z-[9950]"
                />
            )}
            {animatingCards.map((card, i) => (
                <div key={`anim-${card.id}-${i}`} className="absolute rounded-xl animate-throw" style={card.animationStyle}>
                    {card.blind === 'ok' ? (
                        <div className="throw-flip relative">
                            <div className="reveal-face"><Card card={card} /></div>
                            <div className="reveal-face reveal-face-back absolute inset-0"><Card hidden={true} /></div>
                        </div>
                    ) : <Card card={card} hidden={card.blind === 'fail'} />}
                </div>
            ))}
            {isBurning && (
                <div className="absolute flex items-center justify-center w-0 h-0" style={{ transform: `translate(${pile.x}px, ${pile.y}px) scale(${pile.scale})` }}>
                    {burningPile.map((card, i) => {
                        if (i < burningPile.length - 8) return null;
                        return (
                            <div key={`burn-${card.id}-${i}`} className="absolute rounded-xl force-animate-burn" style={{ '--rot': `${window.getPileRotation(i)}deg`, '--anim-duration': `${Math.min(1100, ANIMATION_DURATION + 350)}ms` }}>
                                <Card card={card} />
                            </div>
                        );
                    })}
                </div>
            )}
            {animatingDraws.filter(c => !c.ghost).map((card, i) => (
                <div key={`draw-${card.id || i}-${i}`} className="absolute rounded-xl shadow-2xl animate-draw" style={{ zIndex: 1000 + i, ...card.animationStyle }}>
                    <Card card={card} hidden={!card.showFace} />
                </div>
            ))}
        </div>
    );
};

const getBotPositionClass = (index, totalBots) => {
    let baseClass = "";
    if (totalBots === 1) {
        baseClass = "top-[5%] portrait:top-[8%] landscape:top-[4%] left-1/2 -translate-x-1/2"; 
    } else if (totalBots === 2) {
        baseClass = index === 0 ? "top-[15%] portrait:top-[20%] portrait:left-[-1rem] landscape:top-[38%] left-2 sm:left-[8%] landscape:-translate-y-1/2" 
                                : "top-[15%] portrait:top-[20%] portrait:right-[-1rem] landscape:top-[38%] right-2 sm:right-[8%] landscape:-translate-y-1/2"; 
    } else if (totalBots === 3) {
        if (index === 0) baseClass = "top-[25%] portrait:top-[26%] portrait:left-[-1rem] landscape:top-[38%] left-1 sm:left-[6%] landscape:-translate-y-1/2"; 
        if (index === 1) baseClass = "top-[5%] portrait:top-[8%] landscape:top-[4%] left-1/2 -translate-x-1/2"; 
        if (index === 2) baseClass = "top-[25%] portrait:top-[26%] portrait:right-[-1rem] landscape:top-[38%] right-1 sm:right-[6%] landscape:-translate-y-1/2"; 
    } else if (totalBots === 4) {
        if (index === 0) baseClass = "top-[28%] portrait:top-[27%] portrait:left-[-0.5rem] landscape:top-[35%] landscape:left-[4%] landscape:-translate-y-1/2"; 
        if (index === 1) baseClass = "top-[6%] portrait:top-[9%] portrait:left-[-0.25rem] landscape:top-[4%] landscape:left-[30%] landscape:-translate-x-1/2"; 
        if (index === 2) baseClass = "top-[6%] portrait:top-[9%] portrait:right-[-0.25rem] landscape:top-[4%] landscape:right-[30%] landscape:translate-x-1/2"; 
        if (index === 3) baseClass = "top-[28%] portrait:top-[27%] portrait:right-[-0.5rem] landscape:top-[35%] landscape:right-[4%] landscape:-translate-y-1/2"; 
    }
    return `absolute ${baseClass} bot-pos-${index}-${totalBots} bot-container origin-top`; 
};

const BotsArea = ({ bots, currentPlayerId, isTestMode, lang, isOnline, isHost, handleKick, turnTimeLeft, flyingIds, arrivals }) => (
    <>
        {bots.map((p, idx) => {
            const posClass = getBotPositionClass(idx, bots.length);
            const isBotTurn = currentPlayerId === p.id;
            
            const botHasHand = p.hand.length > 0;
            const botHasFaceUp = p.faceUp.some(c => c !== null);
            const botHasFaceDown = p.faceDown.some(c => c !== null);

            let scaleClass = "";
            if (bots.length === 1) {
                scaleClass = 'scale-[0.72] lg:scale-[0.9] xl:scale-[1.0] 2xl:scale-[1.08] portrait:scale-[0.74]';
            } else if (bots.length >= 4) {
                scaleClass = 'scale-[0.66] lg:scale-[0.82] xl:scale-[0.92] 2xl:scale-[1.0] portrait:scale-[0.5]';
            } else {
                scaleClass = 'scale-[0.68] lg:scale-[0.86] xl:scale-[0.96] 2xl:scale-[1.04] portrait:scale-[0.5]';
            }

            const highlightHand = isBotTurn && botHasHand;
            const highlightTableFaceUp = isBotTurn && !botHasHand && botHasFaceUp;
            const highlightTableFaceDown = isBotTurn && !botHasHand && !botHasFaceUp && botHasFaceDown;

            return (
                <div key={`bot-${p.id}`} id={`player-node-${p.id}`} className={`${posClass} flex flex-col items-center p-1 transition-all duration-300 z-10 pointer-events-none ${scaleClass}`}>
                    
                    {!p.finishedRank && (
                        <div id={`player-hand-${p.id}`} className={`relative z-20 h-[4.5rem] sm:h-[5.5rem] xl:h-[6.4rem] 2xl:h-[7rem] w-full min-w-[5rem] flex justify-center items-end transition-all duration-300 ${highlightHand ? 'drop-shadow-[0_0_24px_rgba(250,204,21,0.98)] scale-[1.1] -translate-y-1' : ''}`}>
                            {p.hand.map((card, i) => {
                                const botSpacing = Math.min(12, Math.max(4, 80 / p.hand.length));
                                const angle = (i - (p.hand.length - 1) / 2) * Math.min(5, 30 / p.hand.length);
                                const yOffset = Math.abs(angle) * 0.35; 
                                return (
                                    <div key={card.id} data-cid={card.id} className={`absolute bottom-0 origin-bottom ${flyingIds.has(card.id) ? 'invisible' : ''} ${arrivals.has(card.id) ? 'animate-card-arrive' : ''}`} style={{ animationDelay: `${arrivals.get(card.id) || 0}ms`, transform: `translateX(-50%) rotate(${angle}deg) translateY(${yOffset}px)`, left: `calc(50% + ${(i - (p.hand.length - 1) / 2) * botSpacing}px)` }}>
                                        <window.Card card={card} hidden={!isTestMode} small={true} className={`shadow-lg transition-all duration-300 ${highlightHand ? 'border-yellow-300 ring-1 ring-yellow-400/70' : 'border-white/40'}`} />
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {!p.finishedRank && (
                        <div className={`flex justify-center gap-1.5 mt-2 sm:mt-2.5 mb-0.5 relative z-10 min-w-max transition-all duration-300 ${(highlightTableFaceUp || highlightTableFaceDown) ? 'scale-[1.08]' : ''}`}>
                            {[0, 1, 2].map(i => {
                                const fd = p.faceDown[i];
                                const fu = p.faceUp[i];
                                if (!fd && !fu) return <div key={i} className="bot-card-placeholder border-2 border-dashed border-white/10 bg-black/20 rounded-xl shrink-0"></div>;
                                const highlightFaceUp = highlightTableFaceUp && !!fu;
                                const highlightFaceDown = highlightTableFaceDown && !!fd;
                                return (
                                    <div key={i} className="relative bot-card-placeholder shrink-0">
                                        {fd && !flyingIds.has(fd.id) && <window.Card card={fd} hidden={!isTestMode} small={true} className={`absolute top-0 left-0 shadow-none w-full h-full transition-all duration-300 ${highlightFaceDown ? 'border-yellow-400 ring-2 ring-yellow-400/70 shadow-[0_0_22px_rgba(250,204,21,0.95)]' : 'border-white/50'}`} />}
                                        {fu && !flyingIds.has(fu.id) && <window.Card card={fu} small={true} className={`absolute top-1 left-1 shadow-[2px_2px_8px_rgba(0,0,0,0.8)] z-10 w-full h-full transition-all duration-300 ${highlightFaceUp ? 'border-yellow-400 ring-2 ring-yellow-400/70 shadow-[0_0_22px_rgba(250,204,21,0.95)]' : ''}`} />}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="flex items-center gap-1 mt-2">
                        <div className={`text-xs sm:text-sm lg:text-base font-black text-white drop-shadow-md px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all duration-300 flex items-center gap-2 ${isBotTurn ? 'bg-yellow-500 text-black shadow-[0_0_20px_rgba(250,204,21,1)] scale-110' : 'bg-black/60 border border-white/10'}`}>
                            <span>{p.name}</span>
                            {p.finishedRank && <span className="text-yellow-400">({p.finishedRank}{window.TRANSLATIONS[lang].place})</span>}
                            {!isTestMode && !p.finishedRank && <span className={isBotTurn ? 'text-black/60 font-bold' : 'text-gray-400'}>({p.hand.length})</span>}
                            {isOnline && isBotTurn && (
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-black ${turnTimeLeft <= 7 ? 'bg-red-600 text-white animate-pulse' : 'bg-black/20 text-black'}`}>
                                    {turnTimeLeft}s
                                </span>
                            )}
                        </div>

                        {isOnline && isHost && handleKick && (
                            <button 
                                onClick={() => handleKick(p.realId || p.id)} 
                                className="pointer-events-auto bg-red-600/80 hover:bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border border-red-400 shadow-md ml-1"
                                title="Spieler kicken"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>
            );
        })}
    </>
);

window.CenterPlayArea = CenterPlayArea;
window.AnimationsLayer = AnimationsLayer;
window.BotsArea = BotsArea;