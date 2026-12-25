/**
 * SHITHEAD GAME - KARTEN-ENTHÜLLUNG (nicht spielbare Karte) & "FERTIG"-MELDUNG
 */

// Ablauf der Enthüllung in ms: aufdecken und ablehnen (HOLD), danach Flug zum Spieler (EXIT)
window.REVEAL_HOLD_MS = 1750;
window.REVEAL_EXIT_MS = 550;

const REVEAL_RANK_NAMES = {
    de: { J: 'Bube', Q: 'Dame', K: 'König', A: 'Ass' },
    en: { J: 'Jack', Q: 'Queen', K: 'King', A: 'Ace' }
};

const CardReveal = ({ banner, isMe, pile, target, speed = 1, lang }) => {
    const de = lang === 'de';
    const rankName = (rank) => REVEAL_RANK_NAMES[de ? 'de' : 'en'][rank] || rank;

    const headline = banner.reason === 'special'
        ? (de ? 'Spezialkarte darf nicht beenden' : "Can't finish on a special card")
        : banner.reason === 'under7'
            ? (de ? 'Muss 7 oder tiefer sein' : 'Must be 7 or lower')
            : (de ? `Passt nicht auf ${rankName(banner.topRank)}` : `Can't beat ${rankName(banner.topRank)}`);

    const count = banner.pile?.length || 0;
    let sub;
    if (count === 0) sub = de ? 'Karte geht zurück auf die Hand' : 'Card returns to the hand';
    else if (isMe) sub = de ? `Du nimmst den Stapel (${count})` : `You pick up the pile (${count})`;
    else sub = de ? `${banner.playerName} nimmt den Stapel (${count})` : `${banner.playerName} picks up the pile (${count})`;

    return (
        <div
            className="fixed inset-0 z-[9950] pointer-events-none overflow-hidden"
            role="status"
            style={{
                '--rv-hold': `${window.REVEAL_HOLD_MS / speed}ms`,
                '--rv-exit': `${window.REVEAL_EXIT_MS / speed}ms`,
                '--rv-px': `${pile.x}px`, '--rv-py': `${pile.y}px`, '--rv-ps': pile.scale,
                '--rv-tx': `${target.x}px`, '--rv-ty': `${target.y}px`, '--rv-ts': target.scale
            }}
        >
            <div className="reveal-vignette absolute inset-0"></div>

            <div className="reveal-fly absolute left-1/2 top-1/2 w-0 h-0 flex items-center justify-center">
                <div className="reveal-shake relative">
                    <div className="reveal-flip relative">
                        <div className="reveal-face"><window.Card card={banner.card} disabled={true} className="reveal-card" /></div>
                        <div className="reveal-face reveal-face-back absolute inset-0"><window.Card hidden={true} disabled={true} /></div>
                    </div>
                    <div className="reveal-stamp absolute -top-3 -right-3 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-red-500 to-red-700 border-2 border-red-200 flex items-center justify-center text-white">
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3.4" aria-hidden="true">
                            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </div>
                </div>
            </div>

            <div className="reveal-caption absolute left-1/2 w-[92vw] max-w-sm text-center">
                <div className="inline-flex flex-col items-center rounded-2xl px-5 py-2.5 bg-[#1c080d]/95 border border-red-400/45 shadow-[0_16px_40px_rgba(0,0,0,0.6)]">
                    <span className="text-[11px] font-bold text-yellow-300">
                        {isMe ? (de ? 'Deine Karte' : 'Your card') : banner.playerName}
                    </span>
                    <span className="text-base sm:text-lg font-black text-white leading-tight">{headline}</span>
                    <span className="text-xs font-semibold text-red-200/85 mt-0.5">{sub}</span>
                </div>
            </div>
        </div>
    );
};

const FinishToast = ({ banner, isMe, lang }) => {
    const de = lang === 'de';
    return (
        <div className="fixed top-[33%] sm:top-[35%] inset-x-0 z-[9940] pointer-events-none flex justify-center px-3" role="status">
            <div className="finish-toast flex items-center gap-3 rounded-2xl px-5 py-3 bg-[#201405]/95 border border-yellow-400/60 shadow-[0_16px_44px_rgba(0,0,0,0.6),0_0_34px_rgba(250,204,21,0.25)]">
                <span className="w-10 h-10 rounded-full bg-gradient-to-b from-yellow-200 to-amber-500 text-black font-black text-lg flex items-center justify-center shrink-0">
                    {banner.place}
                </span>
                <span className="text-left">
                    <span className="block text-base font-black text-white leading-tight">
                        {isMe ? (de ? 'Du bist fertig!' : 'You are done!') : (de ? `${banner.playerName} ist fertig` : `${banner.playerName} is done`)}
                    </span>
                    <span className="block text-xs font-semibold text-yellow-200/85 mt-0.5">
                        {de ? `${banner.place}. Platz` : `Place ${banner.place}`}
                    </span>
                </span>
            </div>
        </div>
    );
};

window.CardReveal = CardReveal;
window.FinishToast = FinishToast;
