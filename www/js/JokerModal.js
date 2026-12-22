/**
 * SHITHEAD GAME - JOKER MODAL
 */

const JokerModal = ({ onSelect, onCancel, effectiveTop, forcedUnder7, lang, allowCancel = true }) => {
    // Die 10 ist laut deinen Regeln beim Joker blockiert, daher nicht in der Liste
    const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', 'J', 'Q', 'K', 'A'];
    
    const title = lang === 'de' ? 'JOKER WERT WÄHLEN' : 'CHOOSE JOKER VALUE';
    const closeText = lang === 'de' ? 'SCHLIESSEN' : 'CLOSE';
    const forcedHint = lang === 'de'
        ? 'Verdeckter Joker aufgedeckt — wähle einen Wert!'
        : 'Face-down Joker revealed — choose a value!';

    // Fallback-Werte, absolut sicher als Zahlen (Integer) konvertiert
    const getRankValue = (r) => {
        const vals = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
        const rawValue = window.RANK_VALUES && window.RANK_VALUES[r] !== undefined 
            ? window.RANK_VALUES[r] 
            : vals[r];
        return parseInt(rawValue, 10) || 0;
    };

    React.useEffect(() => {
        if (!allowCancel) return;
        const onKey = (e) => { if (e.key === 'Escape' && onCancel) onCancel(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onCancel, allowCancel]);

    return (
        <div
            className="fixed inset-0 flex items-center justify-center z-[9999] p-3 sm:p-4 modal-backdrop-blur pointer-events-auto"
            onClick={() => { if (allowCancel && onCancel) onCancel(); }}
        >
            <div className="modal-velvet rounded-[1.5rem] p-4 sm:p-6 max-w-sm w-full max-h-[92dvh] overflow-y-auto custom-scrollbar animate-pop flex flex-col" onClick={e => e.stopPropagation()}>
                <h2 className="text-lg sm:text-2xl font-black text-yellow-400 mb-2 text-center uppercase tracking-widest drop-shadow-md shrink-0">
                    {title}
                </h2>
                {!allowCancel && (
                    <p className="text-yellow-200/80 text-xs text-center mb-3 font-semibold">
                        {forcedHint}
                    </p>
                )}
                
                <div className={`grid grid-cols-4 gap-2 sm:gap-3 ${allowCancel ? 'mb-4 sm:mb-6' : 'mt-2 mb-1'}`}>
                    {ranks.map(val => {
                        let isValid = true;
                        const myValue = getRankValue(val);
                        
                        let topRank = null;
                        if (effectiveTop) {
                            if (Array.isArray(effectiveTop)) {
                                const topCard = effectiveTop[effectiveTop.length - 1];
                                if (topCard) topRank = topCard.rank === 'Joker' ? topCard.jokerValue : topCard.rank;
                            } else if (effectiveTop.rank) {
                                topRank = effectiveTop.rank === 'Joker' ? effectiveTop.jokerValue : effectiveTop.rank;
                            } else if (typeof effectiveTop === 'string') {
                                topRank = effectiveTop;
                            }
                        }
                        
                        // forcedUnder7 greift immer, unabhängig von topRank!
                        if (val === '2' || val === '5' || val === '7') {
                            isValid = true; 
                        } else if (forcedUnder7) {
                            isValid = myValue <= 7; 
                        } else if (topRank) {
                            const topValue = getRankValue(topRank);
                            isValid = myValue >= topValue; 
                        }

                        return (
                            <button
                                key={val}
                                onClick={() => isValid && onSelect(val)}
                                disabled={!isValid}
                                className={`relative overflow-hidden py-2.5 sm:py-3.5 rounded-xl font-black text-base sm:text-xl transition-all border-2 
                                    ${isValid 
                                        ? 'border-yellow-600 text-white hover:bg-yellow-500/20 hover:border-yellow-400 hover:scale-105 hover:shadow-[0_0_15px_rgba(250,204,21,0.4)] active:scale-95 cursor-pointer' 
                                        : 'border-gray-700 text-gray-600 bg-black/40 opacity-60 cursor-not-allowed shadow-inner'
                                    }`}
                            >
                                {val}
                                
                                {/* HIER GEFIXT: Das exakt zentrierte, rote Kreuz (SVG) über blockierten Werten */}
                                {!isValid && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-90">
                                        <svg viewBox="0 0 100 100" className="w-[80%] h-[80%] drop-shadow-[0_0_8px_rgba(220,38,38,0.8)]">
                                            <line x1="20" y1="20" x2="80" y2="80" stroke="#ef4444" strokeWidth="12" strokeLinecap="round" />
                                            <line x1="80" y1="20" x2="20" y2="80" stroke="#ef4444" strokeWidth="12" strokeLinecap="round" />
                                        </svg>
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {allowCancel && (
                    <button 
                        onClick={onCancel} 
                        className="w-full py-2.5 sm:py-3 bg-red-900/40 text-red-400 font-black rounded-xl hover:bg-red-900/60 hover:text-red-300 transition-all border border-red-900 hover:border-red-500 uppercase tracking-widest text-xs sm:text-sm shrink-0"
                    >
                        {closeText}
                    </button>
                )}
            </div>
        </div>
    );
};

window.JokerModal = JokerModal;