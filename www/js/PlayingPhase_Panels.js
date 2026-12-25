/**
 * SHITHEAD GAME - PLAYING PHASE PANELS, SETTINGS & HISTORY
 */

const JokerStylePreview = ({ styleId }) => {
    if (styleId === 'balatro' || styleId === 'cosmic' || styleId === 'neon') {
        const borderClass = styleId === 'neon' ? 'border-cyan-400/80' : 'border-amber-300/75';
        return (
            <div className={`w-6 h-[34px] sm:w-7 sm:h-10 lg:w-10 lg:h-14 rounded lg:rounded-md border-2 ${borderClass} shadow-md relative overflow-hidden bg-slate-950 shrink-0`}>
                <img
                    src={`images/joker_${styleId}_0.jpg?v=2.16.0`}
                    alt={styleId}
                    className="w-full h-full object-fill"
                    style={styleId === 'balatro' ? { imageRendering: 'pixelated' } : undefined}
                />
            </div>
        );
    }
    return (
        <div className="w-6 h-[34px] sm:w-7 sm:h-10 lg:w-10 lg:h-14 rounded lg:rounded-md border-2 border-gray-300 shadow-md flex items-center justify-center relative overflow-hidden shrink-0"
             style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)' }}>
            <svg viewBox="0 0 100 100" className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8" fill="none">
                <polygon points="50,50 20,14 38,44" fill="#f97316"/>
                <polygon points="50,50 80,14 62,44" fill="#ea580c"/>
                <polygon points="50,50 38,44 12,56 50,88" fill="#fef3c7"/>
                <polygon points="50,50 62,44 88,56 50,88" fill="#fb923c"/>
            </svg>
        </div>
    );
};

const ExitConfirmModal = ({ lang, isOnline, onCancel, onConfirm }) => {
    const title = lang === 'de' ? 'Spiel verlassen?' : 'Leave match?';
    const desc = isOnline
        ? (lang === 'de'
            ? 'Du verlässt die laufende Online-Runde. Deine Mitspieler spielen ohne dich weiter.'
            : 'You will leave the ongoing online match. Other players will continue without you.')
        : (lang === 'de'
            ? 'Dein aktueller Fortschritt in dieser Runde geht verloren.'
            : 'Your progress in the current round will be lost.');

    React.useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && onCancel) onCancel(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onCancel]);

    return (
        <div className="fixed inset-0 z-[100001] flex items-center justify-center p-4 modal-backdrop-blur pointer-events-auto" onClick={onCancel}>
            <div className="modal-velvet rounded-2xl p-6 max-w-sm w-full max-h-[92dvh] overflow-y-auto custom-scrollbar animate-pop text-center relative" onClick={e => e.stopPropagation()}>
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-500/15 border border-red-400/40 flex items-center justify-center shadow-[0_0_24px_rgba(239,68,68,0.22)]">
                    <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                </div>

                <h3 className="text-xl font-black text-white uppercase tracking-wide mb-2">{title}</h3>
                <p className="text-gray-300/85 text-sm leading-relaxed mb-6">{desc}</p>

                <div className="flex flex-col-reverse sm:flex-row gap-2.5">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm uppercase tracking-wider transition-all active:scale-95"
                    >
                        {lang === 'de' ? 'Weiterspielen' : 'Keep Playing'}
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 border border-red-400/70 text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_16px_rgba(220,38,38,0.35)] transition-all active:scale-95"
                    >
                        {lang === 'de' ? 'Verlassen' : 'Leave'}
                    </button>
                </div>
            </div>
        </div>
    );
};

window.ExitConfirmModal = ExitConfirmModal;

const SettingsModalBox = ({ onClose, lang, onBackToMenu, setShowRulesModal, isOnline = false, onChangeLanguage }) => {
    const [animSpeed, setAnimSpeed] = React.useState(() => localStorage.getItem('shithead_anim_speed') || 'normal');
    const [cardDesign, setCardDesign] = React.useState(() => localStorage.getItem('shithead_card_design') || 'red');
    const [jokerDesign, setJokerDesign] = React.useState(() => localStorage.getItem('shithead_joker_design') || 'origami');
    const [tableBg, setTableBg] = React.useState(() => localStorage.getItem('shithead_table_bg') || 'red');
    const [soundOn, setSoundOn] = React.useState(() => localStorage.getItem('shithead_sound') !== 'off');
    const [sfxVolume, setSfxVolume] = React.useState(() => Math.round((window.ShitheadSFX ? window.ShitheadSFX.getSfxVolume() : 0.75) * 100));
    const [musicOn, setMusicOn] = React.useState(() => localStorage.getItem('shithead_music') !== 'off');
    const [musicVolume, setMusicVolume] = React.useState(() => Math.round((window.ShitheadSFX ? window.ShitheadSFX.getMusicVolume() : 0.45) * 100));
    const [showExitConfirm, setShowExitConfirm] = React.useState(false);

    React.useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && !showExitConfirm && onClose) onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, showExitConfirm]);

    React.useEffect(() => {
        let duration = '0.45s';
        if (animSpeed === 'fast') duration = '0.25s';
        if (animSpeed === 'slow') duration = '0.8s';
        document.documentElement.style.setProperty('--anim-duration', duration);
        localStorage.setItem('shithead_anim_speed', animSpeed);
    }, [animSpeed]);

    React.useEffect(() => {
        document.body.setAttribute('data-card-design', cardDesign);
        localStorage.setItem('shithead_card_design', cardDesign);
    }, [cardDesign]);

    React.useEffect(() => {
        document.body.setAttribute('data-joker-design', jokerDesign);
        localStorage.setItem('shithead_joker_design', jokerDesign);
        window.dispatchEvent(new Event('settingsChanged'));
    }, [jokerDesign]);

    React.useEffect(() => {
        document.body.setAttribute('data-table-bg', tableBg);
        localStorage.setItem('shithead_table_bg', tableBg);
    }, [tableBg]);

    React.useEffect(() => {
        if (window.ShitheadSFX && window.ShitheadSFX.setSfxEnabled) {
            window.ShitheadSFX.setSfxEnabled(soundOn);
        } else {
            localStorage.setItem('shithead_sound', soundOn ? 'on' : 'off');
        }
    }, [soundOn]);

    React.useEffect(() => {
        if (window.ShitheadSFX && window.ShitheadSFX.setSfxVolume) {
            window.ShitheadSFX.setSfxVolume(sfxVolume / 100);
        }
    }, [sfxVolume]);

    React.useEffect(() => {
        if (window.ShitheadSFX && window.ShitheadSFX.setMusicEnabled) {
            window.ShitheadSFX.setMusicEnabled(musicOn);
        } else {
            localStorage.setItem('shithead_music', musicOn ? 'on' : 'off');
        }
    }, [musicOn]);

    React.useEffect(() => {
        if (window.ShitheadSFX && window.ShitheadSFX.setMusicVolume) {
            window.ShitheadSFX.setMusicVolume(musicVolume / 100);
        }
    }, [musicVolume]);

    const T = window.TRANSLATIONS[lang] || window.TRANSLATIONS['en'];

    return (
        <>
            <div className="fixed inset-0 flex items-center justify-center z-[99999] p-2.5 sm:p-4 lg:p-6 modal-backdrop-blur pointer-events-auto text-white" onClick={onClose}>
                <div
                    className="modal-velvet rounded-[1.4rem] lg:rounded-[1.75rem] p-3.5 sm:p-5 lg:p-7 max-w-md lg:max-w-2xl w-full max-h-[94dvh] animate-pop flex flex-col relative overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    <button
                        onClick={onClose}
                        aria-label={T.rulesClose}
                        className="absolute top-3 right-3 lg:top-5 lg:right-5 w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-gray-300 hover:text-white flex items-center justify-center transition-all active:scale-90 z-10"
                    >
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" /><line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                        </svg>
                    </button>

                    <div className="text-center pb-2 mb-2.5 lg:pb-3.5 lg:mb-4 border-b border-white/10 shrink-0">
                        <h2 className="text-base sm:text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500 uppercase tracking-wider">
                            {T.settingsTitle}
                        </h2>
                    </div>

                    {/* Mittelteil: kompakt auf Handy (ohne Scrollen), großzügig auf PC */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2.5 lg:space-y-4 pr-0.5">
                        {/* Kartenrücken (4 Designs) */}
                        <div>
                            <label className="block text-yellow-200/70 text-[10px] lg:text-xs font-bold mb-1 lg:mb-2 uppercase tracking-widest">{T.designLabel}</label>
                            <div className="grid grid-cols-4 gap-1.5 lg:gap-3">
                                {[
                                    {
                                        id: 'red',
                                        label: T.designRed,
                                        boxClass: 'bg-red-800 border-yellow-400',
                                        pattern: { backgroundImage: 'repeating-linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)', backgroundSize: '5px 5px', opacity: 0.35 }
                                    },
                                    {
                                        id: 'blue',
                                        label: T.designBlue,
                                        boxClass: 'bg-blue-800 border-blue-300',
                                        pattern: { backgroundImage: 'repeating-linear-gradient(45deg, #fff 25%, transparent 25%, transparent 75%, #fff 75%, #fff)', backgroundSize: '5px 5px', opacity: 0.3 }
                                    },
                                    {
                                        id: 'green',
                                        label: T.designGreen,
                                        boxClass: 'bg-emerald-900 border-yellow-400',
                                        pattern: { backgroundImage: 'repeating-conic-gradient(from 0deg, #facc15 0deg 15deg, transparent 15deg 30deg)', backgroundSize: '10px 10px', opacity: 0.45 }
                                    },
                                    {
                                        id: 'black',
                                        label: T.designBlack,
                                        boxClass: 'bg-gray-900 border-amber-400',
                                        pattern: { backgroundImage: 'repeating-linear-gradient(45deg, #f59e0b 25%, transparent 25%, transparent 75%, #f59e0b 75%, #f59e0b)', backgroundSize: '5px 5px', opacity: 0.28 }
                                    }
                                ].map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => setCardDesign(item.id)}
                                        className={`py-1 lg:py-2.5 px-1 lg:px-2 flex flex-col items-center gap-0.5 lg:gap-1.5 rounded-xl font-bold transition-all border ${cardDesign === item.id ? 'bg-yellow-500/15 text-yellow-200 border-yellow-400 shadow-[0_0_16px_rgba(250,204,21,0.28)]' : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.09] text-gray-300'}`}
                                    >
                                        <div className={`w-5 h-7 sm:w-6 sm:h-8 lg:w-10 lg:h-14 rounded lg:rounded-md border-2 shadow-md relative overflow-hidden ${item.boxClass}`}>
                                            <div className="absolute inset-0" style={item.pattern}></div>
                                        </div>
                                        <span className="text-[10px] lg:text-xs text-center leading-tight">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Joker-Stil (4 Designs) */}
                        <div>
                            <label className="block text-yellow-200/70 text-[10px] lg:text-xs font-bold mb-1 lg:mb-2 uppercase tracking-widest">{T.jokerDesignLabel}</label>
                            <div className="grid grid-cols-4 gap-1.5 lg:gap-3">
                                {[
                                    { id: 'origami', label: T.jokerOrigami },
                                    { id: 'balatro', label: T.jokerBalatro },
                                    { id: 'cosmic', label: T.jokerCosmic },
                                    { id: 'neon', label: T.jokerNeon }
                                ].map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => setJokerDesign(item.id)}
                                        className={`py-1 lg:py-2.5 px-1 lg:px-2 flex flex-col items-center gap-0.5 lg:gap-1.5 rounded-xl font-bold transition-all border ${jokerDesign === item.id ? 'bg-yellow-500/15 text-yellow-200 border-yellow-400 shadow-[0_0_16px_rgba(250,204,21,0.28)]' : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.09] text-gray-300'}`}
                                    >
                                        <JokerStylePreview styleId={item.id} />
                                        <span className="text-[10px] lg:text-xs text-center leading-tight">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tischfarbe (4 Farben) */}
                        <div>
                            <label className="block text-yellow-200/70 text-[10px] lg:text-xs font-bold mb-1 lg:mb-2 uppercase tracking-widest">{T.bgLabel}</label>
                            <div className="grid grid-cols-4 gap-1.5 lg:gap-3">
                                {[
                                    { id: 'red', label: T.bgRed, hex: '#4a0a14' },
                                    { id: 'blue', label: T.bgBlue, hex: '#0f172a' },
                                    { id: 'green', label: T.bgGreen, hex: '#064e3b' },
                                    { id: 'purple', label: T.bgPurple, hex: '#2e1065' }
                                ].map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => setTableBg(item.id)}
                                        className={`h-7 sm:h-8 lg:h-11 rounded-xl border-2 transition-all flex items-center justify-center gap-1.5 font-bold text-[11px] lg:text-xs ${tableBg === item.id ? 'border-yellow-400 text-white shadow-[0_0_14px_rgba(250,204,21,0.38)]' : 'border-white/15 text-white/75 hover:border-white/35'}`}
                                        style={{ backgroundColor: item.hex }}
                                    >
                                        {tableBg === item.id && (
                                            <svg className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-yellow-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                        <span>{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Audio: Soundeffekte & Lobby-Musik mit Lautstärke-Reglern */}
                        <div className="grid grid-cols-2 gap-2 lg:gap-4">
                            {/* Soundeffekte Slider */}
                            <div className="rounded-xl bg-black/35 border border-white/10 px-2.5 py-2 lg:px-3.5 lg:py-2.5 flex flex-col gap-1.5">
                                <div className="flex items-center justify-between gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const next = !soundOn;
                                            setSoundOn(next);
                                            if (next && sfxVolume === 0) setSfxVolume(75);
                                            if (next && window.ShitheadSFX) {
                                                setTimeout(() => window.ShitheadSFX.playCard(), 20);
                                            }
                                        }}
                                        aria-label={T.soundLabel}
                                        className="flex items-center gap-1.5 min-w-0 group"
                                    >
                                        <svg className={`w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0 transition-colors ${soundOn && sfxVolume > 0 ? 'text-yellow-300' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            {soundOn && sfxVolume > 0 ? (
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5zm4.54 3.46a5 5 0 010 7.07m2.83-9.9a9 9 0 010 12.73" />
                                            ) : (
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5zm10 4l-6 6m0-6l6 6" />
                                            )}
                                        </svg>
                                        <span className="text-[10px] lg:text-xs font-bold uppercase tracking-wider text-yellow-200/80 group-hover:text-white truncate">
                                            {lang === 'de' ? 'Effekte' : 'SFX'}
                                        </span>
                                    </button>
                                    <span className="text-[10px] lg:text-xs font-black tabular-nums text-yellow-300/90 shrink-0">
                                        {soundOn ? `${sfxVolume}%` : (lang === 'de' ? 'Aus' : 'Off')}
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="1"
                                    aria-label={T.soundLabel}
                                    value={soundOn ? sfxVolume : 0}
                                    onChange={(e) => {
                                        const val = Number(e.target.value);
                                        setSfxVolume(val);
                                        if (val > 0 && !soundOn) setSoundOn(true);
                                        if (val === 0 && soundOn) setSoundOn(false);
                                    }}
                                    onMouseUp={() => { if (soundOn && sfxVolume > 0 && window.ShitheadSFX) window.ShitheadSFX.playCard(); }}
                                    onTouchEnd={() => { if (soundOn && sfxVolume > 0 && window.ShitheadSFX) window.ShitheadSFX.playCard(); }}
                                    className="audio-slider w-full"
                                    style={{ background: `linear-gradient(to right, #facc15 0%, #facc15 ${soundOn ? sfxVolume : 0}%, rgba(255,255,255,0.16) ${soundOn ? sfxVolume : 0}%, rgba(255,255,255,0.16) 100%)` }}
                                />
                            </div>

                            {/* Lobby-Musik Slider */}
                            <div className="rounded-xl bg-black/35 border border-white/10 px-2.5 py-2 lg:px-3.5 lg:py-2.5 flex flex-col gap-1.5">
                                <div className="flex items-center justify-between gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!musicOn && musicVolume === 0) setMusicVolume(45);
                                            setMusicOn(!musicOn);
                                        }}
                                        aria-label={lang === 'de' ? 'Lobby-Musik' : 'Lobby Music'}
                                        className="flex items-center gap-1.5 min-w-0 group"
                                    >
                                        <svg className={`w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0 transition-colors ${musicOn && musicVolume > 0 ? 'text-yellow-300' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-2v13M9 19a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm12-2a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                        </svg>
                                        <span className="text-[10px] lg:text-xs font-bold uppercase tracking-wider text-yellow-200/80 group-hover:text-white truncate">
                                            {lang === 'de' ? 'Musik' : 'Music'}
                                        </span>
                                    </button>
                                    <span className="text-[10px] lg:text-xs font-black tabular-nums text-yellow-300/90 shrink-0">
                                        {musicOn ? `${musicVolume}%` : (lang === 'de' ? 'Aus' : 'Off')}
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="1"
                                    aria-label={lang === 'de' ? 'Lobby-Musik' : 'Lobby Music'}
                                    value={musicOn ? musicVolume : 0}
                                    onChange={(e) => {
                                        const val = Number(e.target.value);
                                        setMusicVolume(val);
                                        if (val > 0 && !musicOn) setMusicOn(true);
                                        if (val === 0 && musicOn) setMusicOn(false);
                                    }}
                                    className="audio-slider w-full"
                                    style={{ background: `linear-gradient(to right, #facc15 0%, #facc15 ${musicOn ? musicVolume : 0}%, rgba(255,255,255,0.16) ${musicOn ? musicVolume : 0}%, rgba(255,255,255,0.16) 100%)` }}
                                />
                            </div>
                        </div>

                        {/* Animationen + Sprache */}
                        <div className={`grid ${onChangeLanguage ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'} gap-2 lg:gap-4`}>
                            <div>
                                <label className="block text-yellow-200/70 text-[10px] lg:text-xs font-bold mb-1 lg:mb-1.5 uppercase tracking-widest">{T.speedLabel}</label>
                                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/35 border border-white/10">
                                    {[
                                        { id: 'fast', label: T.speedFast },
                                        { id: 'normal', label: T.speedNormal },
                                        { id: 'slow', label: T.speedSlow }
                                    ].map(item => (
                                        <button
                                            key={item.id}
                                            onClick={() => setAnimSpeed(item.id)}
                                            className={`py-1 sm:py-1.5 lg:py-2 px-1 rounded-lg font-bold text-xs lg:text-sm transition-all ${animSpeed === item.id ? 'bg-gradient-to-b from-yellow-300 to-yellow-500 text-black shadow-[0_2px_10px_rgba(250,204,21,0.35)]' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {onChangeLanguage && (
                                <div>
                                    <label className="block text-yellow-200/70 text-[10px] lg:text-xs font-bold mb-1 lg:mb-1.5 uppercase tracking-widest">
                                        {lang === 'de' ? 'Sprache' : 'Language'}
                                    </label>
                                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/35 border border-white/10">
                                        {[{ id: 'de', label: 'DE' }, { id: 'en', label: 'EN' }].map(item => (
                                            <button
                                                key={item.id}
                                                onClick={() => onChangeLanguage(item.id)}
                                                className={`py-1 sm:py-1.5 lg:py-2 rounded-lg text-xs lg:text-sm font-bold transition-all ${lang === item.id ? 'bg-gradient-to-b from-yellow-300 to-yellow-500 text-black' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Fixierter Footer: Schliessen + Regeln & Spiel verlassen immer direkt sichtbar ohne Scrollen */}
                    <div className="mt-2.5 lg:mt-5 pt-2.5 lg:pt-4 border-t border-white/10 flex flex-col gap-1.5 lg:gap-2.5 shrink-0">
                        <button onClick={onClose} className="btn-gold w-full py-2 sm:py-2.5 lg:py-3 rounded-xl font-black uppercase tracking-wider text-xs sm:text-sm lg:text-base">
                            {T.rulesClose}
                        </button>

                        {(setShowRulesModal || onBackToMenu) && (
                            <div className={`grid ${setShowRulesModal && onBackToMenu ? 'grid-cols-2' : 'grid-cols-1'} gap-1.5 lg:gap-3`}>
                                {setShowRulesModal && (
                                    <button
                                        onClick={() => { setShowRulesModal(true); onClose(); }}
                                        className="w-full py-2 lg:py-2.5 px-2 bg-white/[0.06] border border-white/15 text-yellow-300 font-bold rounded-xl hover:bg-white/12 hover:border-yellow-400/50 transition-all uppercase tracking-wider text-[11px] lg:text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                                    >
                                        <svg className="w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                        <span className="truncate">{T.rulesTitle}</span>
                                    </button>
                                )}

                                {onBackToMenu && (
                                    <button
                                        onClick={() => setShowExitConfirm(true)}
                                        className="w-full py-2 lg:py-2.5 px-2 bg-red-950/70 text-red-200 font-bold rounded-xl hover:bg-red-900/80 hover:text-white transition-all border border-red-500/45 hover:border-red-400/80 uppercase tracking-wider text-[11px] lg:text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
                                    >
                                        <svg className="w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        <span className="truncate">{lang === 'de' ? 'Verlassen' : 'Leave'}</span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showExitConfirm && (
                <ExitConfirmModal
                    lang={lang}
                    isOnline={isOnline}
                    onCancel={() => setShowExitConfirm(false)}
                    onConfirm={() => {
                        setShowExitConfirm(false);
                        onBackToMenu();
                    }}
                />
            )}
        </>
    );
};

window.SettingsModalBox = SettingsModalBox;

const TopOverlays = ({ tableBanner }) => {
    if (!tableBanner || tableBanner.kind !== 'burn') return null;

    return (
        <div className="fixed top-[33%] sm:top-[35%] left-1/2 -translate-x-1/2 z-[9970] pointer-events-none px-3 w-full max-w-md flex justify-center">
            <div key={tableBanner.id} style={{ animationDelay: '0.45s' }} className="animate-pop relative overflow-hidden flex items-center gap-3.5 pl-4 pr-6 py-3 rounded-2xl border border-orange-300/30 bg-gradient-to-b from-[#2a130b]/95 to-[#120705]/95 shadow-[0_18px_44px_rgba(0,0,0,0.65),0_0_32px_rgba(249,115,22,0.2),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-orange-400/80 to-transparent"></div>
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-b from-amber-400/25 to-orange-600/15 border border-orange-300/35 flex items-center justify-center shrink-0 text-amber-300">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                    </svg>
                </div>
                <div className="min-w-0 text-left">
                    <div className="text-base sm:text-lg font-black tracking-wide leading-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-orange-400">
                        {tableBanner.title}
                    </div>
                    {tableBanner.sub && (
                        <div className="text-[11px] sm:text-xs font-medium leading-snug mt-0.5 text-orange-100/70 truncate">
                            {tableBanner.sub}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const LOG_STYLES = {
    system: { badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30', accent: 'border-l-amber-400/70', text: 'text-amber-100/90' },
    take: { badge: 'bg-red-500/20 text-red-300 border-red-400/35', accent: 'border-l-red-400/80', text: 'text-red-100' },
    finish: { badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/35', accent: 'border-l-yellow-400/80', text: 'text-yellow-100' },
    burn: { badge: 'bg-orange-500/20 text-orange-300 border-orange-400/35', accent: 'border-l-orange-400/80', text: 'text-orange-100' },
    skip: { badge: 'bg-purple-500/20 text-purple-300 border-purple-400/35', accent: 'border-l-purple-400/80', text: 'text-purple-100' },
    joker: { badge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/35', accent: 'border-l-fuchsia-400/80', text: 'text-fuchsia-100' },
    play: { badge: 'bg-white/[0.08] text-yellow-200/85 border-white/15', accent: 'border-l-yellow-400/55', text: 'text-gray-200' }
};

// Ganze Satzteile aus PlayingPhase.js / config.js (de + en), damit Spielernamen nichts auslösen.
// "take" steht vor "joker", weil ein aufgenommener Joker eine Aufnahme ist.
const LOG_PATTERNS = [
    ['system', /hat das spiel verlassen|wegen inaktivität|left the game|for inactivity|karten verteilt|cards dealt|(fängt|fängst) an!|\bstarts?!/],
    ['take', /nimmt (den )?stapel|picks up (the )?pile|takes pile|spezialkarte beenden|with a special card/],
    ['finish', /ist fertig \(|finished \(/],
    ['burn', /[- ]burn!|verbrennt den stapel|burns the pile|vierling!|4-of-a-kind!|ist nochmal dran|plays again/],
    ['skip', /überspringt \d+x|skips \d+x/],
    ['joker', /(hat|played) (\d+x )?joker|\d+x joker/]
];

const getLogMeta = (raw) => {
    const text = String(raw || '').toLowerCase();
    const match = LOG_PATTERNS.find(([, pattern]) => pattern.test(text));
    const kind = match ? match[0] : 'play';
    return { kind, ...LOG_STYLES[kind] };
};

const LogCategoryIcon = ({ kind }) => {
    switch (kind) {
        case 'joker':
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3z" />
                </svg>
            );
        case 'burn':
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.5 3 5 5.6 5 9.2A5 5 0 017 12.2C7 9.8 8.3 7.8 9.6 6.4c.1 1.4.8 2.4 1.8 2.9C11.2 7 11.4 4.8 12 3z" />
                </svg>
            );
        case 'finish':
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 17h14l1-9-4.5 3.5L12 5l-3.5 6.5L4 8l1 9z" />
                </svg>
            );
        case 'skip':
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
            );
        case 'take':
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v12m0 0l-4-4m4 4l4-4M4 19h16" />
                </svg>
            );
        case 'system':
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            );
        default:
            return (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <rect x="6" y="4" width="12" height="16" rx="2" />
                    <path strokeLinecap="round" d="M9.5 9h5" />
                </svg>
            );
    }
};

const ActionPanel = ({ me, history, lang, simulationSpeed, setSimulationSpeed, isOnline, roundNumber = 1 }) => {
    const [isCollapsed, setIsCollapsed] = React.useState(false);
    const [showMobileHistory, setShowMobileHistory] = React.useState(false);
    // Kartensymbole (♠♣♥♦) bleiben erhalten
    const removeLogEmojis = (text) => String(text || '').replace(/[\u{1F300}-\u{1FAFF}]|(?![\u2660\u2663\u2665\u2666])[\u{2600}-\u{27BF}]|\uFE0F|\u200D/gu, '').trim();

    const entries = history.slice(0, 20);
    const roundLabel = (window.TRANSLATIONS[lang] && window.TRANSLATIONS[lang].roundLabel) || (lang === 'en' ? 'Round' : 'Runde');

    return (
        <>
            {/* Top-Left HUD: Runden-Anzeige + Verlauf-Button im Handy-Hochformat */}
            <div className="hidden portrait:flex items-center gap-2 absolute z-[240] pointer-events-auto"
                 style={{ top: 'max(16px, env(safe-area-inset-top, 16px))', left: 'max(16px, env(safe-area-inset-left, 16px))' }}>
                <div className="bg-black/75 px-2.5 py-2 rounded-xl backdrop-blur-md border border-yellow-500/30 shadow-md flex items-center gap-1.5 select-none">
                    <span className="text-[9px] font-black uppercase tracking-[0.14em] text-yellow-200/75">{roundLabel}</span>
                    <span className="text-xs font-black text-yellow-300 tabular-nums leading-none">{roundNumber}</span>
                </div>

                <button
                    onClick={() => setShowMobileHistory(true)}
                    aria-label={window.TRANSLATIONS[lang].actions}
                    className="bg-black/75 px-2.5 py-2 rounded-xl backdrop-blur-md border border-yellow-500/30 shadow-md text-yellow-400 hover:border-yellow-400 active:scale-95 transition-all flex items-center gap-1.5"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h12M4 18h8" />
                    </svg>
                    {history.length > 0 && (
                        <span className="text-[10px] font-black text-yellow-200/90 tabular-nums">{history.length}</span>
                    )}
                </button>
            </div>

            {/* Top-Left HUD: Runden-Anzeige am PC / Landscape */}
            <div className="portrait:hidden flex items-center absolute z-[240] pointer-events-none"
                 style={{ top: 'max(16px, env(safe-area-inset-top, 16px))', left: 'max(16px, env(safe-area-inset-left, 16px))' }}>
                <div className="bg-black/65 px-3.5 py-2 rounded-xl backdrop-blur-md border border-yellow-500/30 shadow-[0_8px_22px_rgba(0,0,0,0.45)] flex items-center gap-2 select-none">
                    <svg className="w-4 h-4 text-yellow-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.16em] text-yellow-200/80">{roundLabel}</span>
                    <span className="text-sm sm:text-base font-black text-yellow-300 tabular-nums leading-none">{roundNumber}</span>
                </div>
            </div>

            {/* Aktionen-Drawer für Handy-Hochformat */}
            {showMobileHistory && (
                <div className="hidden portrait:flex fixed inset-0 z-[99990] items-end justify-center p-3 modal-backdrop-blur pointer-events-auto" onClick={() => setShowMobileHistory(false)}>
                    <div className="modal-velvet rounded-2xl p-4 w-full max-w-md max-h-[60dvh] flex flex-col animate-pop" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-2.5">
                            <div className="flex items-center gap-2">
                                <h3 className="font-black text-yellow-400 text-sm uppercase tracking-wider">{window.TRANSLATIONS[lang].actions}</h3>
                                <span className="px-2 py-0.5 rounded-full bg-yellow-500/15 border border-yellow-400/30 text-yellow-300 text-[10px] font-black uppercase tracking-wider tabular-nums">
                                    {roundLabel} {roundNumber}
                                </span>
                            </div>
                            <button onClick={() => setShowMobileHistory(false)} aria-label={window.TRANSLATIONS[lang].rulesClose} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 flex items-center justify-center transition-colors">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" /><line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pr-1">
                            {entries.map((log, i) => {
                                const clean = removeLogEmojis(log);
                                const meta = getLogMeta(clean);
                                return (
                                    <div key={i} className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs leading-snug border-l-2 ${meta.accent} ${i === 0 ? 'bg-yellow-500/12 border border-yellow-500/25' : 'bg-white/[0.03] border border-white/[0.05]'}`}>
                                        <span className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${meta.badge}`}>
                                            <LogCategoryIcon kind={meta.kind} />
                                        </span>
                                        <span className={`${i === 0 ? 'font-bold text-white' : meta.text}`}>{clean}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <div className="action-panel-container absolute z-[250] pointer-events-none transition-all duration-300 w-52 sm:w-80 flex flex-col gap-2"
                 style={{ bottom: 'max(16px, env(safe-area-inset-bottom, 16px))', left: 'max(12px, env(safe-area-inset-left, 12px))' }}>
                
                {/* Desktop / Landscape Aktionsleiste */}
                <div className="portrait:hidden flex p-3 sm:p-3.5 rounded-2xl flex-col h-auto w-full backdrop-blur-md border border-yellow-500/25 bg-black/60 shadow-[0_14px_34px_rgba(0,0,0,0.6)] pointer-events-auto transition-all duration-300">
                    <div
                        className={`flex justify-between items-center w-full cursor-pointer group ${!isCollapsed ? 'border-b border-white/10 pb-2 mb-2.5' : ''}`}
                        onClick={() => setIsCollapsed(!isCollapsed)}
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <h3 className="font-black text-yellow-400 text-[10px] sm:text-xs tracking-[0.16em] uppercase select-none group-hover:text-yellow-300 transition-colors">
                                {window.TRANSLATIONS[lang].actions}
                            </h3>
                            <span className="px-1.5 py-0.5 rounded-md bg-yellow-500/12 border border-yellow-400/25 text-yellow-200 text-[9px] font-black uppercase tracking-wider tabular-nums leading-none">
                                {roundLabel} {roundNumber}
                            </span>
                        </div>
                        <svg className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-transform duration-300 shrink-0 ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                    {!isCollapsed && (
                        <div className="flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pr-1 max-h-32 sm:max-h-48 text-left">
                            {entries.map((log, i) => {
                                const clean = removeLogEmojis(log);
                                const meta = getLogMeta(clean);
                                return (
                                    <div
                                        key={history.length - i}
                                        className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-[10px] sm:text-xs leading-snug border-l-2 ${meta.accent} ${i === 0 ? 'bg-yellow-500/12 border border-yellow-500/25 animate-log-in' : 'bg-white/[0.025] border border-transparent hover:bg-white/[0.05]'}`}
                                    >
                                        <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${meta.badge}`}>
                                            <LogCategoryIcon kind={meta.kind} />
                                        </span>
                                        <span className={`${i === 0 ? 'font-bold text-white' : `${meta.text} opacity-85`}`}>
                                            {clean}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Spectator Mode nur Offline */}
                {me.finishedRank && !isOnline && (
                    <div className="modal-velvet p-3 sm:p-4 rounded-2xl pointer-events-auto flex flex-col gap-2 sm:gap-2.5 w-[184px] sm:w-full mt-1 portrait:mb-[12vh] animate-pop">
                        <div className="text-[10px] sm:text-xs font-black text-yellow-400 text-center uppercase tracking-[0.15em]">{window.TRANSLATIONS[lang].spectatorMode}</div>
                        <div className="flex justify-between gap-1.5">
                            <button onClick={() => setSimulationSpeed(5)} className={`flex-1 py-2 rounded-lg text-[10px] sm:text-xs font-black transition-all ${simulationSpeed === 5 ? 'bg-yellow-400 text-black shadow-[0_0_12px_rgba(250,204,21,0.45)]' : 'bg-white/10 text-white hover:bg-white/20'}`}>5x</button>
                            <button onClick={() => setSimulationSpeed(10)} className={`flex-1 py-2 rounded-lg text-[10px] sm:text-xs font-black transition-all ${simulationSpeed === 10 ? 'bg-yellow-400 text-black shadow-[0_0_12px_rgba(250,204,21,0.45)]' : 'bg-white/10 text-white hover:bg-white/20'}`}>10x</button>
                            <button onClick={() => setSimulationSpeed('skip')} className={`flex-1 py-2 rounded-lg text-[10px] sm:text-xs font-black transition-all ${simulationSpeed === 'skip' ? 'bg-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.45)]' : 'bg-red-500/20 text-red-200 border border-red-500/30 hover:bg-red-500/40'}`}>{lang === 'de' ? 'Sofort' : 'Skip'}</button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

const RulesButton = ({ setShowSettings, lang = 'de' }) => {
    return (
        <div className="rules-panel-container absolute z-[200] pointer-events-auto flex flex-row gap-2 sm:gap-3"
             style={{ top: 'max(16px, env(safe-area-inset-top, 16px))', right: 'max(16px, env(safe-area-inset-right, 16px))' }}>
            <button
                onClick={() => setShowSettings(true)}
                aria-label={lang === 'en' ? 'Settings' : 'Einstellungen'}
                className="bg-black/75 p-2.5 sm:px-3.5 sm:py-2.5 rounded-xl backdrop-blur-md border border-yellow-500/30 shadow-md text-yellow-400 hover:bg-black/90 hover:border-yellow-400 hover:scale-105 active:scale-95 transition-all flex items-center justify-center group"
            >
                <svg className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-45 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
        </div>
    );
};

const RuleMiniCard = ({ type, rank, suit, color, ringClass, translucent = false, jokerStyle = 'origami' }) => {
    if (type === 'four') {
        const suits = [
            { s: '♠', c: 'text-slate-900', rot: '-12deg', x: '-6px', y: '2px' },
            { s: '♥', c: 'text-red-600', rot: '-4deg', x: '-2px', y: '0px' },
            { s: '♦', c: 'text-red-600', rot: '4deg', x: '2px', y: '0px' },
            { s: '♣', c: 'text-slate-900', rot: '12deg', x: '6px', y: '2px' }
        ];
        return (
            <div className="relative w-12 h-14 sm:w-14 sm:h-16 flex items-center justify-center shrink-0 select-none" aria-hidden="true">
                {suits.map((item, i) => (
                    <div
                        key={i}
                        className="absolute w-7 h-10 sm:w-8 sm:h-11 rounded-md bg-white border border-amber-400/80 shadow-md flex flex-col items-center justify-center leading-none"
                        style={{ transform: `translate(${item.x}, ${item.y}) rotate(${item.rot})`, zIndex: i + 1 }}
                    >
                        <span className={`text-[9px] sm:text-[10px] font-black ${item.c}`}>K</span>
                        <span className={`text-[10px] sm:text-xs leading-none ${item.c}`}>{item.s}</span>
                    </div>
                ))}
            </div>
        );
    }

    if (type === 'joker') {
        return (
            <div className="w-12 h-14 sm:w-14 sm:h-16 flex items-center justify-center shrink-0 select-none" aria-hidden="true">
                <div className="scale-110 sm:scale-100">
                    <JokerStylePreview styleId={jokerStyle} />
                </div>
            </div>
        );
    }

    return (
        <div className="w-12 h-14 sm:w-14 sm:h-16 flex items-center justify-center shrink-0 select-none" aria-hidden="true">
            <div className={`w-10 h-14 sm:w-11 sm:h-[60px] rounded-lg border-2 shadow-[0_6px_16px_rgba(0,0,0,0.5)] relative flex flex-col justify-between p-1 leading-none ${translucent ? 'bg-white/75 backdrop-blur-sm border-dashed' : 'bg-white'} ${ringClass}`}>
                <div className={`flex flex-col items-center self-start ${color}`}>
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tighter leading-none">{rank}</span>
                    <span className="text-[8px] sm:text-[9px] leading-none mt-0.5">{suit}</span>
                </div>
                <div className={`absolute inset-0 flex items-center justify-center text-base sm:text-lg ${color} ${translucent ? 'opacity-65' : 'opacity-90'}`}>
                    {suit}
                </div>
                <div className={`flex flex-col items-center self-end rotate-180 ${color}`}>
                    <span className="text-[9px] sm:text-[10px] font-black tracking-tighter leading-none">{rank}</span>
                </div>
            </div>
        </div>
    );
};

const RulesModalBox = ({ setShowRulesModal, lang }) => {
    const activeJokerStyle = localStorage.getItem('shithead_joker_design') || 'origami';

    React.useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setShowRulesModal(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [setShowRulesModal]);

    return (
        <div className="fixed inset-0 flex items-center justify-center z-[99999] p-2.5 sm:p-4 lg:p-6 modal-backdrop-blur pointer-events-auto" onClick={() => setShowRulesModal(false)}>
            <div
                className="modal-velvet rounded-[1.4rem] lg:rounded-[1.75rem] p-4 sm:p-6 lg:p-7 max-w-2xl lg:max-w-3xl w-full max-h-[92dvh] overflow-hidden animate-pop flex flex-col relative"
                onClick={e => e.stopPropagation()}
            >
                <button
                    onClick={() => setShowRulesModal(false)}
                    aria-label={window.TRANSLATIONS[lang].rulesClose}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 lg:top-5 lg:right-5 w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-gray-300 hover:text-white flex items-center justify-center transition-all active:scale-90 z-10"
                >
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" /><line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                    </svg>
                </button>

                <h2 className="text-lg sm:text-2xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500 mb-2.5 lg:mb-4 border-b border-white/10 pb-2 lg:pb-3 text-center uppercase tracking-wider shrink-0">
                    {window.TRANSLATIONS[lang].rulesTitle}
                </h2>

                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar text-gray-200 text-xs sm:text-sm lg:text-[15px] pr-0.5">
                    <p className="mb-3 lg:mb-4 leading-relaxed text-center px-1 lg:px-4 text-gray-300">
                        {lang === 'en'
                            ? "Be the first to play all your cards. Your card must be equal to or higher than the top card. Pick up the pile if you can't play."
                            : "Werde als Erster alle Karten los. Lege eine Karte, die mindestens so hoch ist wie die auf dem Tisch. Kannst du nicht, nimmst du den ganzen Stapel auf."}
                    </p>

                    {/* 3-Phasen-Übersicht auf Tablet & PC */}
                    <div className="hidden sm:grid grid-cols-3 gap-2.5 lg:gap-3 mb-4 lg:mb-5">
                        {[
                            { step: '1', label: lang === 'en' ? 'Hand Cards' : 'Handkarten', desc: lang === 'en' ? 'Play first & draw up to 4' : 'Zuerst spielen & auf 4 ziehen' },
                            { step: '2', label: lang === 'en' ? 'Face-Up Cards' : 'Offene Karten', desc: lang === 'en' ? 'Play once hand is empty' : 'Wenn die Hand leer ist' },
                            { step: '3', label: lang === 'en' ? 'Face-Down Cards' : 'Verdeckte Karten', desc: lang === 'en' ? 'Blind flip at the end!' : 'Blind aufdecken am Schluss!' }
                        ].map(p => (
                            <div key={p.step} className="bg-black/30 border border-yellow-400/20 rounded-xl p-2.5 lg:p-3 text-center">
                                <div className="text-[10px] lg:text-xs font-black text-yellow-400 uppercase tracking-widest mb-0.5">{p.step}. {p.label}</div>
                                <div className="text-[11px] lg:text-xs text-gray-300/85">{p.desc}</div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3">
                        {[
                            {
                                id: '2',
                                card: { rank: '2', suit: '♥', color: 'text-red-600', ringClass: 'border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.3)]' },
                                title: 'Reset',
                                tag: '2',
                                tagClass: 'bg-yellow-400/15 text-yellow-300 border-yellow-400/35',
                                desc: lang === 'en' ? 'Playable on any card. The next player may play anything.' : 'Auf alles spielbar. Danach darf jede Karte folgen.'
                            },
                            {
                                id: '5',
                                card: { rank: '5', suit: '♠', color: 'text-slate-900', ringClass: 'border-slate-300', translucent: true },
                                title: lang === 'en' ? 'Invisible' : 'Unsichtbar',
                                tag: '5',
                                tagClass: 'bg-slate-400/15 text-slate-200 border-slate-300/35',
                                desc: lang === 'en' ? 'Playable on any card. Transparent: the card below still counts (including a 7).' : 'Auf alles spielbar. Durchsichtig: Es zählt weiter die Karte darunter (auch eine 7).'
                            },
                            {
                                id: '7',
                                card: { rank: '7', suit: '♦', color: 'text-red-600', ringClass: 'border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.28)]' },
                                title: lang === 'en' ? 'Lower (≤ 7)' : 'Runter (≤ 7)',
                                tag: '7',
                                tagClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
                                desc: lang === 'en' ? 'Playable on any card. The next card MUST be 7 or lower.' : 'Auf alles spielbar. Die nächste Karte MUSS 7 oder kleiner sein.'
                            },
                            {
                                id: '8',
                                card: { rank: '8', suit: '♣', color: 'text-slate-900', ringClass: 'border-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.28)]' },
                                title: lang === 'en' ? 'Skip' : 'Aussetzen',
                                tag: '8',
                                tagClass: 'bg-purple-500/15 text-purple-300 border-purple-400/35',
                                desc: lang === 'en' ? 'Skips the next player; multiple 8s skip multiple. With two players you go again.' : 'Überspringt den nächsten Spieler, mehrere 8er entsprechend mehrere. Zu zweit bist du nochmal dran.'
                            },
                            {
                                id: '10',
                                card: { rank: '10', suit: '♥', color: 'text-red-600', ringClass: 'border-orange-500 shadow-[0_0_14px_rgba(249,115,22,0.35)]' },
                                title: 'Burn',
                                tag: '10',
                                tagClass: 'bg-orange-500/15 text-orange-300 border-orange-400/35',
                                desc: lang === 'en' ? 'Burns the pile and you play again. Not playable while 7 or lower applies.' : 'Verbrennt den Stapel und du bist nochmal dran. Nicht spielbar, solange 7 oder kleiner gilt.'
                            },
                            {
                                id: '4x',
                                card: { type: 'four' },
                                title: lang === 'en' ? '4-of-a-Kind' : 'Vierling',
                                tag: '4×',
                                tagClass: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
                                desc: lang === 'en' ? 'Four of the same rank in a row burn the pile too. Jokers count, 5s in between do not matter.' : 'Vier gleiche Werte am Stück verbrennen den Stapel ebenfalls. Joker zählen mit, 5er dazwischen stören nicht.'
                            },
                            {
                                id: 'joker',
                                card: { type: 'joker', jokerStyle: activeJokerStyle },
                                title: 'Joker',
                                tag: lang === 'en' ? 'Wild' : 'Wunsch',
                                tagClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35',
                                desc: lang === 'en' ? 'Wild card — choose any valid rank (except 10). Can also be added to matching cards.' : 'Wunschkarte — wähle jeden gültigen Wert (ausser 10). Lässt sich auch zu gleichen Karten dazulegen.'
                            }
                        ].map((rule, idx) => (
                            <div
                                key={rule.id}
                                className={`flex gap-3 lg:gap-3.5 items-center bg-white/[0.04] hover:bg-white/[0.07] p-2.5 lg:p-3 rounded-2xl border border-white/10 transition-colors ${idx === 6 ? 'sm:col-span-2' : ''}`}
                            >
                                <RuleMiniCard {...rule.card} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="font-black text-white text-xs sm:text-sm tracking-wide">{rule.title}</span>
                                        <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border leading-none ${rule.tagClass}`}>
                                            {rule.tag}
                                        </span>
                                    </div>
                                    <p className="leading-snug text-[11px] sm:text-xs text-gray-300/90">
                                        {rule.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-2.5 lg:mt-3 rounded-2xl border border-yellow-400/20 bg-black/30 p-3 space-y-1.5 text-[11px] sm:text-xs leading-snug text-gray-300/90">
                        <p>
                            <span className="font-black text-yellow-300">{lang === 'en' ? 'Last card: ' : 'Letzte Karte: '}</span>
                            {lang === 'en'
                                ? 'You cannot finish with 2, 5, 7, 8, 10 or a Joker, otherwise you pick up the pile. Exception: a 10 flipped from your face-down cards, unless 7 or lower applies.'
                                : 'Mit 2, 5, 7, 8, 10 oder Joker kannst du nicht beenden, sonst nimmst du den Stapel auf. Ausnahme: eine blind aufgedeckte 10, solange nicht 7 oder kleiner gilt.'}
                        </p>
                        <p>
                            <span className="font-black text-yellow-300">{lang === 'en' ? 'Picking up: ' : 'Aufnehmen: '}</span>
                            {lang === 'en'
                                ? 'If your hand is empty, you also take one of your face-up cards (or several of the same rank).'
                                : 'Ist deine Hand leer, nimmst du zusätzlich eine deiner offenen Karten mit (oder mehrere gleiche).'}
                        </p>
                    </div>
                </div>

                <div className="mt-3 lg:mt-5 pt-2.5 lg:pt-4 border-t border-white/10 shrink-0">
                    <button onClick={() => setShowRulesModal(false)} className="btn-gold w-full py-2.5 lg:py-3 rounded-xl font-black uppercase tracking-wider text-xs sm:text-sm lg:text-base">
                        {window.TRANSLATIONS[lang].rulesClose}
                    </button>
                </div>
            </div>
        </div>
    );
};

window.TopOverlays = TopOverlays;
window.ActionPanel = ActionPanel;
window.RulesButton = RulesButton;
window.RulesModalBox = RulesModalBox;