/**
 * SHITHEAD GAME - PLAYING PHASE PANELS & SETTINGS
 */

const SettingsModalBox = ({ onClose, lang, onBackToMenu, setShowRulesModal }) => {
    const [animSpeed, setAnimSpeed] = React.useState(() => localStorage.getItem('shithead_anim_speed') || 'normal');
    const [cardDesign, setCardDesign] = React.useState(() => localStorage.getItem('shithead_card_design') || 'red');
    const [jokerDesign, setJokerDesign] = React.useState(() => localStorage.getItem('shithead_joker_design') || 'origami');
    const [tableBg, setTableBg] = React.useState(() => localStorage.getItem('shithead_table_bg') || 'red');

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

    const T = window.TRANSLATIONS[lang] || window.TRANSLATIONS['en'];

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[99999] p-4 backdrop-blur-sm pointer-events-auto text-white">
            <div className="bg-gradient-to-b from-[#1e293b] to-black border-2 border-yellow-500 rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-[0_0_50px_rgba(250,204,21,0.3)] animate-pop flex flex-col">
                <h2 className="text-xl sm:text-2xl font-black text-yellow-400 mb-4 sm:mb-6 pb-2 border-b border-white/10 text-center uppercase tracking-wide">{T.settingsTitle}</h2>
                
                <div className="mb-4 sm:mb-6">
                    <label className="block text-gray-300 text-xs sm:text-sm font-bold mb-2 uppercase tracking-wider">{T.speedLabel}</label>
                    <div className="flex gap-2">
                        {[{ id: 'fast', label: T.speedFast }, { id: 'normal', label: T.speedNormal }, { id: 'slow', label: T.speedSlow }].map(item => (
                            <button key={item.id} onClick={() => setAnimSpeed(item.id)} className={`flex-1 py-1.5 sm:py-2 px-1 rounded-lg font-bold text-xs sm:text-sm transition-all border ${animSpeed === item.id ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>{item.label}</button>
                        ))}
                    </div>
                </div>

                <div className="mb-4 sm:mb-6">
                    <label className="block text-gray-300 text-xs sm:text-sm font-bold mb-2 uppercase tracking-wider">{T.designLabel}</label>
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={() => setCardDesign('red')} className={`py-2 px-1 flex flex-col items-center gap-1.5 rounded-lg font-bold transition-all border ${cardDesign === 'red' ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'}`}>
                            <div className="w-5 h-8 sm:w-8 sm:h-12 bg-red-800 rounded border border-yellow-500 shadow-inner relative overflow-hidden">
                                <div className="absolute inset-0 opacity-30" style={{backgroundImage: 'repeating-linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)', backgroundSize: '4px 4px'}}></div>
                            </div>
                            <span className="text-[9px] sm:text-xs text-center leading-tight">{T.designRed}</span>
                        </button>
                        <button onClick={() => setCardDesign('blue')} className={`py-2 px-1 flex flex-col items-center gap-1.5 rounded-lg font-bold transition-all border ${cardDesign === 'blue' ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'}`}>
                            <div className="w-5 h-8 sm:w-8 sm:h-12 bg-blue-800 rounded border border-blue-300 shadow-inner relative overflow-hidden">
                                <div className="absolute inset-0 opacity-30" style={{backgroundImage: 'repeating-linear-gradient(45deg, #fff 25%, transparent 25%, transparent 75%, #fff 75%, #fff)', backgroundSize: '4px 4px'}}></div>
                            </div>
                            <span className="text-[9px] sm:text-xs text-center leading-tight">{T.designBlue}</span>
                        </button>
                        <button onClick={() => setCardDesign('green')} className={`py-2 px-1 flex flex-col items-center gap-1.5 rounded-lg font-bold transition-all border ${cardDesign === 'green' ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'}`}>
                            <div className="w-5 h-8 sm:w-8 sm:h-12 bg-emerald-900 rounded border border-yellow-500 shadow-inner relative overflow-hidden">
                                <div className="absolute inset-0 opacity-40" style={{backgroundImage: 'repeating-conic-gradient(from 0deg, #facc15 0deg 15deg, transparent 15deg 30deg)', backgroundSize: '10px 10px'}}></div>
                            </div>
                            <span className="text-[9px] sm:text-xs text-center leading-tight">{T.designGreen}</span>
                        </button>
                    </div>
                </div>

                <div className="mb-4 sm:mb-6">
                    <label className="block text-gray-300 text-xs sm:text-sm font-bold mb-2 uppercase tracking-wider">{T.jokerDesignLabel}</label>
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={() => setJokerDesign('origami')} className={`py-1.5 sm:py-2 px-1 rounded-lg font-bold text-[10px] sm:text-sm transition-all border ${jokerDesign === 'origami' ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'}`}>{T.jokerOrigami}</button>
                        <button onClick={() => setJokerDesign('balatro')} className={`py-1.5 sm:py-2 px-1 rounded-lg font-bold text-[10px] sm:text-sm transition-all border ${jokerDesign === 'balatro' ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'}`}>{T.jokerBalatro}</button>
                        <button onClick={() => setJokerDesign('cosmic')} className={`py-1.5 sm:py-2 px-1 rounded-lg font-bold text-[10px] sm:text-sm transition-all border ${jokerDesign === 'cosmic' ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black border-yellow-300 shadow-[0_0_10px_rgba(250,204,21,0.4)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white'}`}>{T.jokerCosmic}</button>
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-gray-300 text-xs sm:text-sm font-bold mb-2 uppercase tracking-wider">{T.bgLabel}</label>
                    <div className="flex gap-2">
                        <button onClick={() => setTableBg('red')} className={`flex-1 h-8 sm:h-10 rounded-lg border-2 transition-all ${tableBg === 'red' ? 'border-yellow-400 scale-110 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'border-white/20'}`} style={{backgroundColor: '#4a0a14'}}></button>
                        <button onClick={() => setTableBg('blue')} className={`flex-1 h-8 sm:h-10 rounded-lg border-2 transition-all ${tableBg === 'blue' ? 'border-yellow-400 scale-110 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'border-white/20'}`} style={{backgroundColor: '#0f172a'}}></button>
                        <button onClick={() => setTableBg('green')} className={`flex-1 h-8 sm:h-10 rounded-lg border-2 transition-all ${tableBg === 'green' ? 'border-yellow-400 scale-110 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'border-white/20'}`} style={{backgroundColor: '#064e3b'}}></button>
                    </div>
                </div>

                {setShowRulesModal && (
                    <div className="mb-6">
                        <button onClick={() => { setShowRulesModal(true); onClose(); }} className="w-full py-3 bg-black/40 border border-white/20 text-yellow-400 font-bold rounded-lg hover:bg-black/60 hover:border-yellow-400 transition-all uppercase tracking-wider flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            {T.rulesClick || "Spielregeln anzeigen"}
                        </button>
                    </div>
                )}

                <div className="mt-auto border-t border-white/10 pt-4 flex flex-col gap-2">
                    <button onClick={onClose} className="w-full py-2.5 sm:py-3 bg-yellow-500 text-black font-black rounded-lg hover:bg-yellow-400 transition-all border-b-4 border-yellow-700 active:translate-y-0.5 active:border-b-0 uppercase tracking-wider text-xs sm:text-sm">
                        {T.rulesClose}
                    </button>
                    
                    {onBackToMenu && (
                        <button onClick={() => {
                            if(window.confirm(lang === 'de' ? "Willst du das Spiel wirklich abbrechen?" : "Do you really want to quit the current match?")) {
                                onBackToMenu();
                            }
                        }} className="w-full py-2 bg-red-900/40 text-red-400 font-black rounded-lg hover:bg-red-500 hover:text-white transition-all border border-red-900 hover:border-red-400 uppercase tracking-wider text-[10px] sm:text-xs">
                            {T.backToMenu}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

window.SettingsModalBox = SettingsModalBox;

const TopOverlays = ({ jokerPopup, lang }) => (
    <>
        {jokerPopup && (
            <div className="joker-popup-container fixed inset-0 z-[500] flex items-center justify-center pointer-events-none">
                <div className="bg-black/90 backdrop-blur-md text-white font-black px-8 py-4 rounded-2xl shadow-[0_0_30px_rgba(250,204,21,0.3)] border border-yellow-500/50 animate-pop text-center min-w-[12rem] sm:min-w-[16rem]">
                    <div className="text-gray-400 text-[10px] sm:text-xs uppercase tracking-widest mb-1">
                        {jokerPopup.name}
                    </div>
                    <div className="text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 drop-shadow-md">
                        {jokerPopup.value}
                    </div>
                </div>
            </div>
        )}
    </>
);

const ActionPanel = ({ isMyTurn, me, history, lang, simulationSpeed, setSimulationSpeed }) => {
    const [isCollapsed, setIsCollapsed] = React.useState(false);
    const removeLogEmojis = (text) => text.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|➡️|⏭️|🎲/gu, '').trim();

    // HIER GEFIXT: Das portrait:hidden wurde nur auf das Verlaufs-Fenster gelegt.
    // Das Zuschauer-Panel wird auf dem Handy jetzt separat und sauber angezeigt.
    return (
        <div className="action-panel-container absolute z-[250] pointer-events-none transition-all duration-300 w-40 sm:w-80 flex flex-col gap-2"
             style={{ bottom: 'max(16px, env(safe-area-inset-bottom, 16px))', left: 'max(8px, env(safe-area-inset-left, 8px))' }}>
            
            {/* Verlauf - nur auf Desktop/Landscape sichtbar */}
            <div className="portrait:hidden flex p-2 sm:p-5 rounded-xl sm:rounded-2xl flex-col h-auto w-full backdrop-blur-md border border-white/10 bg-black/40 shadow-2xl pointer-events-auto transition-all duration-500">
                <div 
                    className={`flex justify-between items-center w-full cursor-pointer group ${!isCollapsed ? 'border-b border-white/10 pb-1 sm:pb-2 mb-1.5 sm:mb-2' : ''}`}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    <h3 className="font-bold text-yellow-400 text-[10px] sm:text-sm tracking-wider uppercase select-none group-hover:text-yellow-300 transition-colors">
                        {window.TRANSLATIONS[lang].actions}
                    </h3>
                    <svg className={`w-3 h-3 sm:w-5 sm:h-5 text-gray-400 group-hover:text-white transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
                {!isCollapsed && (
                    <div className="flex flex-col gap-1 overflow-y-auto custom-scrollbar pr-1 max-h-24 sm:max-h-48 text-left">
                        {history.slice(0, 15).map((log, i) => (
                            <div key={i} className="text-gray-300 text-[9px] sm:text-sm leading-tight mb-1 border-b border-white/5 pb-1 font-medium tracking-wide">
                                {removeLogEmojis(log)}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Zuschauer Modus - immer sichtbar, auf dem Handy extra stylisch positioniert */}
            {me.finishedRank && (
                <div className="bg-black/60 p-3 sm:p-4 rounded-xl border-2 border-yellow-500/50 shadow-[0_0_20px_rgba(250,204,21,0.2)] pointer-events-auto flex flex-col gap-2 sm:gap-3 w-[180px] sm:w-full mt-1 backdrop-blur-md portrait:mb-[12vh]">
                    <div className="text-[10px] sm:text-sm font-black text-yellow-400 text-center uppercase tracking-widest">{window.TRANSLATIONS[lang].spectatorMode}</div>
                    <div className="flex justify-between gap-1.5 sm:gap-2">
                        <button onClick={() => setSimulationSpeed(5)} className={`flex-1 py-2 sm:py-2 rounded-lg text-[10px] sm:text-sm font-black transition-all ${simulationSpeed === 5 ? 'bg-yellow-500 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)] scale-105' : 'bg-white/10 text-white hover:bg-white/20'}`}>5x</button>
                        <button onClick={() => setSimulationSpeed(10)} className={`flex-1 py-2 sm:py-2 rounded-lg text-[10px] sm:text-sm font-black transition-all ${simulationSpeed === 10 ? 'bg-yellow-500 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)] scale-105' : 'bg-white/10 text-white hover:bg-white/20'}`}>10x</button>
                        <button onClick={() => setSimulationSpeed('skip')} className={`flex-1 py-2 sm:py-2 rounded-lg text-[10px] sm:text-sm font-black transition-all ${simulationSpeed === 'skip' ? 'bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)] scale-105' : 'bg-red-500/20 text-red-200 border border-red-500/30 hover:bg-red-500/40'}`}>Skip</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const RulesButton = ({ setShowSettings, lang }) => {
    return (
        <div className="rules-panel-container absolute z-[200] pointer-events-auto flex flex-row gap-2 sm:gap-3"
             style={{ top: 'max(16px, env(safe-area-inset-top, 16px))', right: 'max(16px, env(safe-area-inset-right, 16px))' }}>
            <button onClick={() => setShowSettings(true)} className="bg-black/80 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl backdrop-blur-md border border-yellow-500/30 shadow-md text-yellow-400 hover:bg-black/90 hover:border-yellow-400 hover:scale-105 transition-all flex items-center justify-center">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
        </div>
    );
};

const RulesModalBox = ({ setShowRulesModal, lang }) => (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[99999] p-2 backdrop-blur-sm pointer-events-auto">
        <div className="bg-gradient-to-b from-[#4a0a14] to-black border-2 border-yellow-500 rounded-xl p-4 sm:p-5 max-w-2xl w-full shadow-[0_0_50px_rgba(250,204,21,0.3)] animate-pop flex flex-col">
            <h2 className="text-xl sm:text-2xl font-black text-yellow-400 mb-2 border-b border-white/10 pb-1 text-center uppercase tracking-wider">{window.TRANSLATIONS[lang].rulesTitle}</h2>
            <div className="text-gray-200 text-[10px] sm:text-xs">
                <p className="mb-3 leading-tight text-center px-4">
                    {lang === 'en' ? "Be the first to play all your cards. Your card must be equal to or higher than the top card. Pick up the pile if you can't play." : "Werde als Erster alle Karten los. Lege eine Karte, die mindestens so hoch ist wie die auf dem Tisch. Kannst du nicht, nimmst du den ganzen Stapel auf."}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                    <div className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/10">
                        <span className="bg-yellow-500 text-black font-black w-6 h-6 flex items-center justify-center rounded shrink-0">2</span>
                        <span className="leading-tight"><b>Reset:</b> {lang === 'en' ? 'Play on anything.' : 'Auf alles spielbar. Startet neu.'}</span>
                    </div>
                    <div className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/10">
                        <span className="bg-gray-400 text-black font-black w-6 h-6 flex items-center justify-center rounded shrink-0">5</span>
                        <span className="leading-tight"><b>{lang === 'en' ? 'Invisible:' : 'Unsichtbar:'}</b> {lang === 'en' ? 'Next player beats card below.' : 'Nächster überbietet Karte darunter.'}</span>
                    </div>
                    <div className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/10">
                        <span className="bg-blue-500 text-white font-black w-6 h-6 flex items-center justify-center rounded shrink-0">7</span>
                        <span className="leading-tight"><b>{lang === 'en' ? 'Lower:' : 'Runter:'}</b> {lang === 'en' ? 'Next card MUST be ≤ 7.' : 'Nächste Karte MUSS ≤ 7 sein.'}</span>
                    </div>
                    <div className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/10">
                        <span className="bg-purple-500 text-white font-black w-6 h-6 flex items-center justify-center rounded shrink-0">8</span>
                        <span className="leading-tight"><b>{lang === 'en' ? 'Skip:' : 'Aussetzen:'}</b> {lang === 'en' ? 'Skips next player.' : 'Nächster wird übersprungen.'}</span>
                    </div>
                    <div className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/10">
                        <span className="bg-red-500 text-white font-black w-6 h-6 flex items-center justify-center rounded shrink-0">10</span>
                        <span className="leading-tight"><b>Burn:</b> {lang === 'en' ? 'Burns pile, play again.' : 'Stapel kommt weg, du bist nochmal dran.'}</span>
                    </div>
                    <div className="flex gap-2 items-center bg-white/5 p-2 rounded-lg border border-white/10">
                        <span className="bg-gradient-to-br from-yellow-300 to-red-500 text-black font-black w-6 h-6 flex items-center justify-center rounded shrink-0 shadow-inner">4x</span>
                        <span className="leading-tight"><b>{lang === 'en' ? '4-of-a-Kind:' : 'Vierling:'}</b> {lang === 'en' ? 'Also burns the pile!' : 'Verbrennt den Stapel ebenfalls.'}</span>
                    </div>
                </div>
            </div>
            <button onClick={() => setShowRulesModal(false)} className="w-full mt-1 py-2 bg-yellow-500 text-black font-black rounded-lg hover:bg-yellow-400 transition-all border-b-4 border-yellow-700 active:translate-y-0.5 active:border-b-0 uppercase tracking-wider text-sm">
                {window.TRANSLATIONS[lang].rulesClose}
            </button>
        </div>
    </div>
);

window.TopOverlays = TopOverlays;
window.ActionPanel = ActionPanel;
window.RulesButton = RulesButton;
window.RulesModalBox = RulesModalBox;