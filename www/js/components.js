/**
 * SHITHEAD GAME - UI KOMPONENTEN (NEUE BALATRO & COSMIC DESIGNS)
 */

const USE_PNG_JOKERS = false;
const USE_IMAGE_CARDS = false; 

const useJokerStyle = () => {
    const [style, setStyle] = React.useState(() => document.body.getAttribute('data-joker-design') || 'origami');
    React.useEffect(() => {
        const handle = () => setStyle(document.body.getAttribute('data-joker-design') || 'origami');
        window.addEventListener('settingsChanged', handle);
        return () => window.removeEventListener('settingsChanged', handle);
    }, []);
    return style;
};

const JokerFaceSVG = ({ className, variant }) => {
  const jokerStyle = useJokerStyle();

  if (USE_PNG_JOKERS) {
    return <img src={`joker_${variant}.png`} alt={`Joker ${variant}`} className={`${className} object-contain drop-shadow-2xl`} />;
  }

  if (jokerStyle === 'balatro') {
    if (variant === 0) {
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 6px 8px rgba(0,0,0,0.8))' }}>
            <path d="M30 50 Q 50 85 70 50 L 70 40 L 30 40 Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round"/>
            <rect x="38" y="45" width="8" height="10" rx="2" fill="#0f172a"/>
            <rect x="54" y="45" width="8" height="10" rx="2" fill="#0f172a"/>
            <path d="M42 65 Q 50 75 58 65" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M15 45 Q 50 55 85 45 L 50 20 Z" fill="#1e293b" />
            <path d="M15 45 Q 5 20 0 35 Q 10 40 35 35 Z" fill="#ef4444" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M85 45 Q 95 20 100 35 Q 90 40 65 35 Z" fill="#3b82f6" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M35 35 Q 50 0 65 35 Z" fill="#eab308" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round"/>
            <circle cx="0" cy="35" r="5" fill="#facc15" stroke="#0f172a" strokeWidth="1.5"/>
            <circle cx="100" cy="35" r="5" fill="#facc15" stroke="#0f172a" strokeWidth="1.5"/>
            <circle cx="50" cy="6" r="5" fill="#facc15" stroke="#0f172a" strokeWidth="1.5"/>
            <path d="M35 70 L 40 85 L 45 75 Z" fill="#ef4444" opacity="0.8"/>
            <path d="M65 70 L 60 85 L 55 75 Z" fill="#3b82f6" opacity="0.8"/>
        </svg>
      );
    }
    if (variant === 1) {
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 4px 10px rgba(0,0,0,0.7))' }}>
          <path d="M 20 50 Q 50 20 80 50 Q 50 80 20 50 Z" fill="#0f172a" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round"/>
          <circle cx="50" cy="50" r="10" fill="#facc15" stroke="#ffffff" strokeWidth="2"/>
          <path d="M 38 43 L 45 50 L 38 57" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d="M 62 43 L 55 50 L 62 57" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.5))' }}>
          <path d="M30 50 Q 50 80 70 50 L 70 40 L 30 40 Z" fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="5 4"/>
          <path d="M15 45 Q 50 55 85 45 L 50 20 Z" fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="5 4"/>
          <rect x="38" y="45" width="6" height="8" fill="#ffffff"/>
          <rect x="56" y="45" width="6" height="8" fill="#ffffff"/>
          <path d="M42 65 Q 50 75 58 65" fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="3 3"/>
      </svg>
    );
  } else if (jokerStyle === 'cosmic') {
    if (variant === 0) { 
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 12px rgba(239,68,68,0.9))' }}>
           <defs>
             <radialGradient id="MarsGlow" cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#fca5a5" /><stop offset="30%" stopColor="#ef4444" /><stop offset="100%" stopColor="#7f1d1d" /></radialGradient>
           </defs>
           <circle cx="50" cy="50" r="32" fill="url(#MarsGlow)" stroke="#fef08a" strokeWidth="1" opacity="0.9"/>
           <path d="M 30 35 Q 40 45 35 55 Q 25 45 30 35 Z" fill="#7f1d1d" opacity="0.6"/>
           <path d="M 60 45 Q 70 50 65 65 Q 55 60 60 45 Z" fill="#7f1d1d" opacity="0.5"/>
           <path d="M 45 20 Q 55 25 50 30 Z" fill="#7f1d1d" opacity="0.7"/>
           <ellipse cx="50" cy="50" rx="45" ry="12" stroke="#f97316" strokeWidth="2" fill="none" transform="rotate(-15 50 50)" opacity="0.8"/>
           <ellipse cx="50" cy="50" rx="45" ry="12" stroke="#fef08a" strokeWidth="0.5" fill="none" transform="rotate(-15 50 50)" opacity="0.9"/>
        </svg>
      );
    }
    if (variant === 1) { 
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 12px rgba(34,211,238,0.9))' }}>
           <defs>
             <radialGradient id="IcyPlanetGlow" cx="30%" cy="30%" r="70%"><stop offset="0%" stopColor="#ffffff" /><stop offset="40%" stopColor="#22d3ee" /><stop offset="100%" stopColor="#082f49" /></radialGradient>
           </defs>
           <circle cx="50" cy="50" r="28" fill="url(#IcyPlanetGlow)" stroke="#cffafe" strokeWidth="1" opacity="0.9"/>
           <path d="M 35 25 L 45 40 L 30 50 Z" fill="#cffafe" opacity="0.4"/>
           <path d="M 60 55 L 75 70 L 50 80 Z" fill="#cffafe" opacity="0.3"/>
           <path d="M 40 50 L 50 40 L 60 50 L 50 60 Z" stroke="#cffafe" strokeWidth="1" fill="none" opacity="0.8"/>
           <path d="M 50 60 L 60 70 L 50 80" stroke="#cffafe" strokeWidth="1" fill="none" opacity="0.6"/>
           <path d="M 40 50 L 30 60 L 40 70" stroke="#cffafe" strokeWidth="1" fill="none" opacity="0.6"/>
           <line x1="50" y1="5" x2="50" y2="95" stroke="#a5f3fc" strokeWidth="2" opacity="0.7"/>
           <line x1="50" y1="0" x2="50" y2="100" stroke="#ffffff" strokeWidth="0.5" opacity="0.9"/>
        </svg>
      );
    }
    return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 15px rgba(217,70,239,0.9))' }}>
           <defs>
             <radialGradient id="VoidGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#000000"/><stop offset="60%" stopColor="#701a75"/><stop offset="100%" stopColor="#d946ef"/></radialGradient>
             <linearGradient id="AccretionDisk" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fde047"/><stop offset="50%" stopColor="#d946ef"/><stop offset="100%" stopColor="#0ea5e9"/></linearGradient>
           </defs>
           <circle cx="50" cy="50" r="38" fill="url(#VoidGlow)" opacity="0.5"/>
           <ellipse cx="50" cy="50" rx="48" ry="14" fill="none" stroke="url(#AccretionDisk)" strokeWidth="4" transform="rotate(20 50 50)" opacity="0.9"/>
           <ellipse cx="50" cy="50" rx="48" ry="14" fill="none" stroke="#ffffff" strokeWidth="1" transform="rotate(20 50 50)" opacity="0.8"/>
           <circle cx="50" cy="50" r="24" fill="#000000" stroke="#d946ef" strokeWidth="2"/>
           <path d="M 50 26 L 45 5 L 55 5 Z" fill="url(#AccretionDisk)" opacity="0.7"/>
           <path d="M 50 74 L 45 95 L 55 95 Z" fill="url(#AccretionDisk)" opacity="0.7"/>
        </svg>
    );
  } else {
    if (variant === 0) {
        return (
          <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(2px 5px 4px rgba(0,0,0,0.3))' }}>
            <defs>
                <linearGradient id="cr1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#ffffff"/><stop offset="100%" stopColor="#cbd5e1"/></linearGradient>
                <linearGradient id="cr2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#f8fafc"/><stop offset="100%" stopColor="#94a3b8"/></linearGradient>
                <linearGradient id="cr3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#e2e8f0"/><stop offset="100%" stopColor="#64748b"/></linearGradient>
                <linearGradient id="crGold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fef08a"/><stop offset="100%" stopColor="#b45309"/></linearGradient>
            </defs>
            <polygon points="45,45 85,25 60,50" fill="url(#cr3)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,55 15,75 40,60" fill="url(#cr2)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="40,60 50,55 65,65 50,75" fill="url(#cr1)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,55 10,20 40,60" fill="url(#cr1)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,55 40,60 50,85" fill="url(#cr3)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="60,50 80,15 65,65" fill="url(#cr2)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="80,15 95,20 75,25" fill="url(#crGold)" stroke="#475569" strokeWidth="0.5" strokeLinejoin="round"/>
          </svg>
        );
      }
      if (variant === 1) {
        return (
          <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(2px 5px 4px rgba(0,0,0,0.3))' }}>
            <defs>
                <linearGradient id="fx1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#f97316"/><stop offset="100%" stopColor="#9a3412"/></linearGradient>
                <linearGradient id="fx2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fb923c"/><stop offset="100%" stopColor="#c2410c"/></linearGradient>
                <linearGradient id="fx3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fffedd"/><stop offset="100%" stopColor="#d1d5db"/></linearGradient>
                <linearGradient id="fx4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fdba74"/><stop offset="100%" stopColor="#ea580c"/></linearGradient>
            </defs>
            <polygon points="50,50 20,10 35,40" fill="url(#fx1)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="35,40 20,10 40,25" fill="url(#fx3)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,50 80,10 65,40" fill="url(#fx2)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="65,40 80,10 60,25" fill="url(#fx3)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,50 35,40 65,40" fill="url(#fx4)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,50 35,40 10,55 50,90" fill="url(#fx3)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,50 65,40 90,55 50,90" fill="url(#fx1)" stroke="#431407" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,90 43,78 57,78" fill="#1c1917" stroke="#000" strokeWidth="0.5" strokeLinejoin="round"/>
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(2px 5px 4px rgba(0,0,0,0.3))' }}>
            <defs>
                <linearGradient id="lt1" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#fbcfe8"/><stop offset="100%" stopColor="#be185d"/></linearGradient>
                <linearGradient id="lt2" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#f472b6"/><stop offset="100%" stopColor="#9d174d"/></linearGradient>
                <linearGradient id="lt3" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#fdf2f8"/><stop offset="100%" stopColor="#db2777"/></linearGradient>
                <linearGradient id="ltGold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fef08a"/><stop offset="100%" stopColor="#ca8a04"/></linearGradient>
            </defs>
            <polygon points="50,65 15,30 35,65" fill="url(#lt2)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,65 85,30 65,65" fill="url(#lt1)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,75 5,55 40,75" fill="url(#lt1)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,75 95,55 60,75" fill="url(#lt3)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,85 35,15 50,70" fill="url(#lt3)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,85 65,15 50,70" fill="url(#lt2)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,85 40,75 50,95" fill="url(#ltGold)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
            <polygon points="50,85 60,75 50,95" fill="url(#ltGold)" stroke="#831843" strokeWidth="0.5" strokeLinejoin="round"/>
        </svg>
      );
  }
};

const Card = ({ card, hidden, onClick, onDoubleClick, selected, disabled, isOnPile = false, className = "", small = false, style = {} }) => {
  const jokerStyle = useJokerStyle();

  if (!card && !hidden) return null;

  const sizeClass = small 
    ? 'w-[3.2rem] h-[4.5rem] sm:w-[4rem] sm:h-[6rem]' 
    : 'w-[4.8rem] h-[6.8rem] sm:w-[6rem] sm:h-[8.5rem] lg:w-[6.5rem] lg:h-[9.5rem]';
    
  const rankText = small ? 'text-[1.1rem] sm:text-2xl' : 'text-2xl sm:text-4xl lg:text-5xl';
  const suitText = small ? 'text-sm sm:text-xl' : 'text-xl sm:text-3xl lg:text-4xl';
  const jokerRankText = small ? 'text-sm sm:text-xl' : 'text-xl sm:text-3xl lg:text-4xl';
  
  // HIER GEFIXT: Dynamische Größe für das Wasserzeichen, damit es kleine Karten nicht überschneidet
  const watermarkText = small ? 'text-[1.75rem] sm:text-[2.25rem]' : 'text-[3rem] sm:text-[4.5rem] lg:text-[6rem]';

  const handleClick = (e) => {
    if (disabled && hidden && onClick) { onClick(e); return; }
    if (disabled) return;
    if (onClick) onClick(e);
  };

  const handleDoubleClick = (e) => {
    if (disabled) return;
    if (onDoubleClick) onDoubleClick(e);
  };

  if (hidden) {
    return (
      <div 
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        className={`${sizeClass} rounded-xl card-back-pattern shadow-lg shrink-0 ${hidden && disabled ? 'cursor-pointer' : ''} ${className}`}
        style={style}
      ></div>
    );
  }

  if (USE_IMAGE_CARDS) {
      const isJoker = card.rank === 'Joker';
      const imageName = isJoker ? `Joker_${card.variant}.png` : `${card.suit}_${card.rank}.png`;
      return (
        <div 
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
          className={`${sizeClass} rounded-xl border border-gray-300 card-shadow select-none transition-transform duration-200 ease-out relative shrink-0 overflow-hidden bg-white
            ${selected ? 'card-selected' : ''} 
            ${!disabled ? 'cursor-pointer hover:shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-20' : ''} 
            ${className}`}
          style={style}
        >
            <img src={`img/cards/${imageName}`} alt={`${card.rank} of ${card.suit}`} className="w-full h-full object-cover pointer-events-none" />
            {isJoker && card.jokerValue && (
                <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-black/90 text-yellow-400 px-1.5 py-0.5 rounded shadow-[0_0_10px_rgba(250,204,21,0.5)] border border-yellow-500/50 font-black text-[8px] sm:text-[10px] z-10 leading-none backdrop-blur-sm">
                {card.jokerValue}
                </div>
            )}
        </div>
      );
  }

  const isRed = card.suit === 'Hearts' || card.suit === 'Diamonds';
  const isJoker = card.rank === 'Joker';
  const suitSymbols = { Hearts: '♥', Diamonds: '♦', Clubs: '♣', Spades: '♠', None: '' };
  const symbol = suitSymbols[card.suit];

  let specialClass = ""; 
  let bgClass = "bg-gradient-to-br from-[#ffffff] to-[#f8fafc] border-slate-200"; 
  let textColClass = isRed ? 'text-red-600' : 'text-slate-800';
  let customStyle = { ...style }; 

  let jFontClass = "drop-shadow-sm";
  let jFontStyle = { fontFamily: "'Brush Script MT', 'Lucida Handwriting', cursive", fontStyle: 'italic' };

  if (isJoker) {
      if (jokerStyle === 'balatro') {
          textColClass = "text-white"; 
          jFontClass = "font-black drop-shadow-md";
          jFontStyle = { fontFamily: "'Courier New', Courier, monospace" };

          if (card.variant === 0) {
              bgClass = "bg-gradient-to-br from-slate-800 to-slate-900 border-slate-500/50 shadow-[inset_0_0_20px_rgba(15,23,42,0.6)]";
          } else if (card.variant === 1) {
              bgClass = "border-purple-300 shadow-[inset_0_0_30px_rgba(255,255,255,0.4)]";
              customStyle.background = "linear-gradient(135deg, #ef4444 0%, #facc15 25%, #22c55e 50%, #3b82f6 75%, #a855f7 100%)";
          } else if (card.variant === 2) {
              bgClass = "border-blue-400/80 shadow-[inset_0_0_20px_rgba(56,189,248,0.4)]";
              customStyle.backgroundColor = "#1e3a8a";
              customStyle.backgroundImage = "linear-gradient(rgba(56,189,248,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.4) 1px, transparent 1px)";
              customStyle.backgroundSize = "14px 14px";
              customStyle.backgroundPosition = "center center";
          }
      } else if (jokerStyle === 'cosmic') {
          textColClass = "text-white"; 
          jFontClass = "font-black text-white";
          jFontStyle = { fontFamily: "'Arial Black', 'Impact', sans-serif", textShadow: '0 0 8px rgba(255,255,255,0.8), 0 0 15px rgba(255,255,255,0.5)' };

          if (card.variant === 0) {
              bgClass = "border-orange-500 shadow-[inset_0_0_40px_rgba(249,115,22,0.5)]";
              customStyle.background = "radial-gradient(circle at 20% 20%, #431407 0%, #000000 80%)";
          } else if (card.variant === 1) {
              bgClass = "border-cyan-400 shadow-[inset_0_0_40px_rgba(6,182,212,0.4)]";
              customStyle.background = "radial-gradient(circle at 80% 20%, #082f49 0%, #000000 80%)";
          } else if (card.variant === 2) {
              bgClass = "border-fuchsia-500 shadow-[inset_0_0_40px_rgba(217,70,239,0.4)]";
              customStyle.background = "radial-gradient(circle at 50% 50%, #2e1065 0%, #000000 90%)";
          }
      } else {
          bgClass = "bg-origami-joker text-gray-800";
      }
  }

  // HIER GEFIXT: Angepasste Schriftgröße und leicht verringerte Deckkraft
  const centerWatermark = !isJoker && (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06]">
          <span className={`${watermarkText} leading-none drop-shadow-sm`}>{symbol}</span>
      </div>
  );

  return (
    <div 
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      className={`${sizeClass} rounded-xl border card-shadow select-none transition-transform duration-200 ease-out relative shrink-0 overflow-hidden
        ${bgClass} ${textColClass}
        ${selected ? 'card-selected' : ''} 
        ${!disabled ? 'cursor-pointer hover:-translate-y-2 hover:shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-20' : ''} 
        ${specialClass} ${className}`}
      style={customStyle}
    >
      {centerWatermark}

      <div className={`absolute top-1 left-1 sm:top-2 sm:left-1.5 flex flex-col items-center leading-none pointer-events-none ${small ? 'w-5 sm:w-6' : 'w-7 sm:w-9 lg:w-11'}`}>
        {isJoker ? (
          <div className={`${jokerRankText} ${jFontClass}`} style={jFontStyle}>J</div>
        ) : (
          <>
            <div className={`${rankText} font-black drop-shadow-sm ${card.rank === '10' ? 'tracking-[-0.12em] scale-x-[0.82]' : 'tracking-tighter'}`}>{card.rank}</div>
            <div className={`${suitText} leading-[0.85] drop-shadow-sm mt-0`}>{symbol}</div>
          </>
        )}
      </div>
      
      <div className={`absolute bottom-1 right-1 sm:bottom-2 sm:right-1.5 flex flex-col items-center leading-none rotate-180 pointer-events-none ${small ? 'w-5 sm:w-6' : 'w-7 sm:w-9 lg:w-11'}`}>
        {isJoker ? (
          <div className={`${jokerRankText} ${jFontClass}`} style={jFontStyle}>J</div>
        ) : (
          <>
            <div className={`${rankText} font-black drop-shadow-sm ${card.rank === '10' ? 'tracking-[-0.12em] scale-x-[0.82]' : 'tracking-tighter'}`}>{card.rank}</div>
            <div className={`${suitText} leading-[0.85] drop-shadow-sm mt-0`}>{symbol}</div>
          </>
        )}
      </div>

      {isJoker && (
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-90 pointer-events-none">
          <JokerFaceSVG className="w-[65%] max-w-[70px] h-auto drop-shadow-2xl" variant={card.variant} />
        </div>
      )}

      {isJoker && card.jokerValue && (
        <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-black/90 text-yellow-400 px-1.5 py-0.5 rounded shadow-[0_0_10px_rgba(250,204,21,0.5)] border border-yellow-500/50 font-black text-[8px] sm:text-[10px] z-10 leading-none backdrop-blur-sm">
          {card.jokerValue}
        </div>
      )}
    </div>
  );
};

window.JokerFaceSVG = JokerFaceSVG;
window.Card = Card;