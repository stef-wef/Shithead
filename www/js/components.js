/**
 * SHITHEAD GAME - UI KOMPONENTEN (BALATRO, COSMIC & ORIGAMI DESIGNS)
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

const JOKER_ARTWORK_STYLES = ['balatro', 'cosmic', 'neon'];

const JokerFaceSVG = ({ className, variant }) => {
  const jokerStyle = useJokerStyle();
  const safeVariant = [0, 1, 2].includes(variant) ? variant : 0;

  if (USE_PNG_JOKERS) {
    return <img src={`joker_${safeVariant}.png`} alt={`Joker ${safeVariant}`} className={`${className} object-contain drop-shadow-2xl`} />;
  }

  if (JOKER_ARTWORK_STYLES.includes(jokerStyle)) {
    return (
      <img
        src={`images/joker_${jokerStyle}_${safeVariant}.jpg`}
        alt={`Joker ${jokerStyle} ${safeVariant}`}
        className="w-full h-full object-cover pointer-events-none select-none"
        draggable={false}
      />
    );
  }

  // Origami (unverändert)

  if (safeVariant === 0) {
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
    if (safeVariant === 1) {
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
};

const Card = ({ card, hidden, onClick, onDoubleClick, selected, disabled, isOnPile = false, className = "", small = false, style = {} }) => {
  const jokerStyle = useJokerStyle();

  if (!card && !hidden) return null;

  const sizeClass = small
    ? 'w-[3.2rem] h-[4.5rem] sm:w-[4rem] sm:h-[6rem] xl:w-[4.7rem] xl:h-[6.8rem] 2xl:w-[5.2rem] 2xl:h-[7.5rem]'
    : 'w-[4.8rem] h-[6.8rem] sm:w-[6rem] sm:h-[8.5rem] lg:w-[6.7rem] lg:h-[9.6rem] xl:w-[7.2rem] xl:h-[10.4rem] 2xl:w-[8rem] 2xl:h-[11.5rem]';

  const isTen = card && card.rank === '10';
  const rankText = small
    ? (isTen ? 'text-[0.95rem] sm:text-[1.25rem] xl:text-[1.45rem]' : 'text-[1.1rem] sm:text-2xl xl:text-[1.7rem]')
    : (isTen ? 'text-[1.3rem] sm:text-[1.95rem] lg:text-[2.2rem] xl:text-[2.45rem] 2xl:text-[2.7rem]' : 'text-2xl sm:text-4xl lg:text-[2.65rem] xl:text-[2.95rem] 2xl:text-[3.25rem]');
  const suitText = small ? 'text-sm sm:text-xl xl:text-2xl' : 'text-xl sm:text-3xl lg:text-4xl 2xl:text-[2.6rem]';
  const jokerRankText = small ? 'text-sm sm:text-xl xl:text-2xl' : 'text-xl sm:text-3xl lg:text-4xl';
  const watermarkText = small ? 'text-[1.75rem] sm:text-[2.25rem] xl:text-[2.8rem]' : 'text-[3rem] sm:text-[4.5rem] lg:text-[5.5rem] 2xl:text-[6.5rem]';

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

  const isArtworkJoker = isJoker && JOKER_ARTWORK_STYLES.includes(jokerStyle);

  if (isJoker) {
      if (jokerStyle === 'balatro') {
          textColClass = "text-white";
          jFontClass = "font-black tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]";
          jFontStyle = { fontFamily: "'Inter', sans-serif" };
          bgClass = "bg-slate-950 border-amber-300/75 shadow-[inset_0_0_20px_rgba(250,204,21,0.25)]";
      } else if (jokerStyle === 'cosmic') {
          textColClass = "text-yellow-100";
          jFontClass = "font-black drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]";
          jFontStyle = { fontFamily: "'Inter', sans-serif", textShadow: '0 0 10px rgba(254,240,138,0.85)' };
          bgClass = "bg-slate-950 border-amber-400/75 shadow-[inset_0_0_20px_rgba(249,115,22,0.25)]";
      } else if (jokerStyle === 'neon') {
          textColClass = "text-cyan-200";
          jFontClass = "font-black drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]";
          jFontStyle = { fontFamily: "'Inter', sans-serif", textShadow: '0 0 10px rgba(34,211,238,0.9)' };
          bgClass = "bg-slate-950 border-cyan-400/80 shadow-[inset_0_0_20px_rgba(34,211,238,0.28)]";
      } else {
          bgClass = "bg-origami-joker text-gray-800";
      }
  }

  const centerWatermark = !isJoker && (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06]">
          <span className={`${watermarkText} leading-none drop-shadow-sm`}>{symbol}</span>
      </div>
  );

  // Dezenter innerer Rahmen für digitale Joker-Sets
  const jokerInnerFrame = isArtworkJoker && (
      <>
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/45 pointer-events-none z-[5]"></div>
          <div className={`absolute inset-1 sm:inset-1.5 rounded-lg border pointer-events-none z-[6] ${jokerStyle === 'neon' ? 'border-cyan-300/35' : 'border-yellow-200/30'}`}></div>
      </>
  );

  const cornerWidthClass = small
    ? (isTen ? 'w-6 sm:w-8' : 'w-5 sm:w-6')
    : (isTen ? 'w-8 sm:w-11 lg:w-12 2xl:w-14' : 'w-7 sm:w-9 lg:w-11 2xl:w-12');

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
      {isArtworkJoker && (
        <div className="absolute inset-0 pointer-events-none z-0">
          <JokerFaceSVG className="w-full h-full" variant={card.variant} />
        </div>
      )}

      {centerWatermark}
      {jokerInnerFrame}

      <div className={`absolute top-1 left-1 sm:top-1.5 sm:left-1.5 flex flex-col items-center leading-none pointer-events-none z-10 ${cornerWidthClass}`}>
        {isJoker ? (
          <div className={`${jokerRankText} ${jFontClass}`} style={jFontStyle}>J</div>
        ) : (
          <>
            <div className={`${rankText} font-black drop-shadow-sm ${isTen ? 'tracking-[-0.04em]' : 'tracking-tighter'}`}>{card.rank}</div>
            <div className={`${suitText} leading-[0.85] drop-shadow-sm mt-0`}>{symbol}</div>
          </>
        )}
      </div>

      <div className={`absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center leading-none rotate-180 pointer-events-none z-10 ${cornerWidthClass}`}>
        {isJoker ? (
          <div className={`${jokerRankText} ${jFontClass}`} style={jFontStyle}>J</div>
        ) : (
          <>
            <div className={`${rankText} font-black drop-shadow-sm ${isTen ? 'tracking-[-0.04em]' : 'tracking-tighter'}`}>{card.rank}</div>
            <div className={`${suitText} leading-[0.85] drop-shadow-sm mt-0`}>{symbol}</div>
          </>
        )}
      </div>

      {isJoker && !isArtworkJoker && (
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-95 pointer-events-none">
          <JokerFaceSVG className="w-[66%] max-w-[82px] h-auto drop-shadow-2xl" variant={card.variant} />
        </div>
      )}

      {isJoker && card.jokerValue && (
        <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-black/90 text-yellow-400 px-1.5 py-0.5 rounded shadow-[0_0_10px_rgba(250,204,21,0.5)] border border-yellow-500/50 font-black text-[8px] sm:text-[10px] z-20 leading-none backdrop-blur-sm">
          {card.jokerValue}
        </div>
      )}
    </div>
  );
};

window.JokerFaceSVG = JokerFaceSVG;
window.Card = Card;