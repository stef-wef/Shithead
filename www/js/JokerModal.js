/**
 * SHITHEAD GAME - JOKER MODAL
 */

const JokerModal = ({ onSelect, onCancel, effectiveTop, forcedUnder7, lang, allowCancel = true }) => {
    // Die 10 ist für den Joker verboten und fehlt deshalb. 2, 5 und 7 sind immer erlaubt -> es gibt nie eine Sackgasse
    const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', 'J', 'Q', 'K', 'A'];
    const T = window.TRANSLATIONS[lang] || window.TRANSLATIONS.en;

    const effects = lang === 'de'
        ? { '2': 'Reset', '5': 'Unsichtbar', '7': '≤ 7', '8': 'Aussetzen' }
        : { '2': 'Reset', '5': 'Invisible', '7': '≤ 7', '8': 'Skip' };

    const topRank = effectiveTop ? (effectiveTop.rank === 'Joker' ? effectiveTop.jokerValue : effectiveTop.rank) : null;
    let hint = lang === 'de' ? 'Jeder Wert ist möglich' : 'Any value is possible';
    if (forcedUnder7) hint = lang === 'de' ? 'Es gilt: 7 oder kleiner' : 'Must be 7 or lower';
    else if (topRank) hint = lang === 'de' ? `Mindestens ${topRank} – oder 2, 5, 7` : `At least ${topRank} – or 2, 5, 7`;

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
            <div className="modal-velvet rounded-[1.5rem] p-4 sm:p-6 max-w-sm w-full max-h-[92dvh] overflow-y-auto custom-scrollbar animate-pop flex flex-col text-center" onClick={e => e.stopPropagation()}>
                <h2 className="text-lg sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500 uppercase tracking-wider shrink-0">
                    {T.jokerValueTitle}
                </h2>
                {!allowCancel && (
                    <p className="text-fuchsia-200/90 text-xs sm:text-sm font-semibold mt-1">
                        {lang === 'de' ? 'Du hast einen verdeckten Joker aufgedeckt!' : 'You revealed a face-down Joker!'}
                    </p>
                )}
                <p className="text-gray-300/80 text-xs sm:text-sm mt-1 mb-4">{hint}</p>

                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                    {ranks.map(val => {
                        const isValid = window.canPlayCard({ rank: 'Joker', jokerValue: val }, effectiveTop, forcedUnder7);
                        return (
                            <button
                                key={val}
                                type="button"
                                onClick={() => onSelect(val)}
                                disabled={!isValid}
                                className={`h-14 sm:h-16 rounded-xl border flex flex-col items-center justify-center leading-none transition-all duration-150 ${isValid
                                    ? 'bg-gradient-to-b from-white/[0.12] to-white/[0.04] border-yellow-400/45 text-white shadow-[0_4px_12px_rgba(0,0,0,0.35)] hover:border-yellow-300 hover:from-yellow-400/30 hover:to-yellow-500/10 hover:-translate-y-0.5 active:translate-y-0 active:scale-95'
                                    : 'bg-black/30 border-white/[0.06] text-white/20 cursor-not-allowed'}`}
                            >
                                <span className="text-xl sm:text-2xl font-black">{val}</span>
                                {effects[val] && (
                                    <span className={`text-[9px] sm:text-[10px] font-bold mt-1 ${isValid ? 'text-yellow-200/80' : 'text-white/20'}`}>
                                        {effects[val]}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {allowCancel && (
                    <button type="button" onClick={onCancel} className="btn-back-elegant w-full justify-center mt-4 text-xs sm:text-sm shrink-0">
                        {T.cancel}
                    </button>
                )}
            </div>
        </div>
    );
};

window.JokerModal = JokerModal;