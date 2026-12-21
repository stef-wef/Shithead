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

const JokerFaceSVG = ({ className, variant }) => {
  const jokerStyle = useJokerStyle();

  if (USE_PNG_JOKERS) {
    return <img src={`joker_${variant}.png`} alt={`Joker ${variant}`} className={`${className} object-contain drop-shadow-2xl`} />;
  }

  if (jokerStyle === 'balatro') {
    if (variant === 0) {
      // Balatro 0: Royal Neon Jester Crown & Mask
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 5px 10px rgba(0,0,0,0.65))' }}>
          <defs>
            <linearGradient id="balV0Gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a"/>
              <stop offset="55%" stopColor="#f59e0b"/>
              <stop offset="100%" stopColor="#b45309"/>
            </linearGradient>
            <linearGradient id="balV0Red" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fb7185"/>
              <stop offset="100%" stopColor="#be123c"/>
            </linearGradient>
            <linearGradient id="balV0Blue" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8"/>
              <stop offset="100%" stopColor="#1d4ed8"/>
            </linearGradient>
          </defs>
          {/* Jester Cap Prongs */}
          <path d="M50 42 C36 32 18 28 10 38 C16 47 28 50 42 48 Z" fill="url(#balV0Red)" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round"/>
          <path d="M50 42 C64 32 82 28 90 38 C84 47 72 50 58 48 Z" fill="url(#balV0Blue)" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round"/>
          <path d="M36 44 C40 20 46 12 50 10 C54 12 60 20 64 44 Z" fill="url(#balV0Gold)" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round"/>
          {/* Bells */}
          <circle cx="10" cy="38" r="5" fill="#fde047" stroke="#0f172a" strokeWidth="2"/>
          <circle cx="90" cy="38" r="5" fill="#fde047" stroke="#0f172a" strokeWidth="2"/>
          <circle cx="50" cy="10" r="5.5" fill="#fde047" stroke="#0f172a" strokeWidth="2"/>
          {/* Geometric Jester Mask */}
          <path d="M27 46 H73 L68 72 L50 84 L32 72 Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round"/>
          <path d="M50 46 H73 L68 72 L50 84 Z" fill="#e2e8f0" opacity="0.55"/>
          {/* Diamond Eyes & Wicked Grin */}
          <polygon points="39,55 44,60 39,65 34,60" fill="#be123c"/>
          <polygon points="61,55 66,60 61,65 56,60" fill="#1d4ed8"/>
          <path d="M39 71 Q50 79 61 71" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" fill="none"/>
          {/* Collar */}
          <polygon points="32,80 42,91 50,84" fill="url(#balV0Red)" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round"/>
          <polygon points="68,80 58,91 50,84" fill="url(#balV0Blue)" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round"/>
          <polygon points="44,85 50,94 56,85" fill="url(#balV0Gold)" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      );
    }
    if (variant === 1) {
      // Balatro 1: Polychrome Foil Prism Gem
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 4px 12px rgba(236,72,153,0.45))' }}>
          <defs>
            <linearGradient id="balV1Top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff"/>
              <stop offset="45%" stopColor="#f0abfc"/>
              <stop offset="100%" stopColor="#38bdf8"/>
            </linearGradient>
            <linearGradient id="balV1Bot" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047"/>
              <stop offset="50%" stopColor="#ec4899"/>
              <stop offset="100%" stopColor="#6366f1"/>
            </linearGradient>
          </defs>
          {/* Outer Halo Diamond */}
          <polygon points="50,6 92,50 50,94 8,50" fill="rgba(15,23,42,0.55)" stroke="url(#balV1Top)" strokeWidth="2.5" strokeLinejoin="round"/>
          {/* Faceted Crystal */}
          <polygon points="50,15 78,50 50,50" fill="url(#balV1Top)" opacity="0.92"/>
          <polygon points="50,15 22,50 50,50" fill="#ffffff" opacity="0.82"/>
          <polygon points="22,50 50,85 50,50" fill="url(#balV1Bot)" opacity="0.9"/>
          <polygon points="78,50 50,85 50,50" fill="#1e1b4b" opacity="0.72"/>
          <polygon points="50,15 78,50 50,85 22,50" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round"/>
          {/* Inner Mystic Star Core */}
          <path d="M50 32 L54.5 45.5 L68 50 L54.5 54.5 L50 68 L45.5 54.5 L32 50 L45.5 45.5 Z" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round"/>
          <circle cx="50" cy="50" r="4" fill="#ffffff"/>
        </svg>
      );
    }
    // Balatro 2: Blueprint Holo-Joker Schematic
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 10px rgba(56,189,248,0.65))' }}>
        <circle cx="50" cy="50" r="39" stroke="#7dd3fc" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.85"/>
        <circle cx="50" cy="50" r="29" stroke="#e0f2fe" strokeWidth="1.5" opacity="0.6"/>
        {/* Technical Crown Blueprint */}
        <path d="M24 62 L29 34 L43 47 L50 24 L57 47 L71 34 L76 62 Z" fill="rgba(56,189,248,0.16)" stroke="#ffffff" strokeWidth="2.6" strokeLinejoin="round"/>
        <line x1="24" y1="68" x2="76" y2="68" stroke="#7dd3fc" strokeWidth="2.4" strokeLinecap="round"/>
        {/* Corner Measurement Nodes */}
        <circle cx="29" cy="34" r="3.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5"/>
        <circle cx="50" cy="24" r="4" fill="#fde047" stroke="#ffffff" strokeWidth="1.5"/>
        <circle cx="71" cy="34" r="3.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5"/>
        <polygon points="50,47 55,53 50,59 45,53" fill="#e0f2fe"/>
        {/* Crosshair ticks */}
        <line x1="50" y1="6" x2="50" y2="14" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="50" y1="86" x2="50" y2="94" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="6" y1="50" x2="14" y2="50" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round"/>
        <line x1="86" y1="50" x2="94" y2="50" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    );
  } else if (jokerStyle === 'cosmic') {
    if (variant === 0) {
      // Kosmos 0: Golden Solar Eclipse & Orbital Rings
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 14px rgba(251,146,60,0.75))' }}>
          <defs>
            <radialGradient id="cosV0Corona" cx="50%" cy="50%" r="50%">
              <stop offset="45%" stopColor="#fef08a" stopOpacity="0.95"/>
              <stop offset="72%" stopColor="#f97316" stopOpacity="0.65"/>
              <stop offset="100%" stopColor="#7c2d12" stopOpacity="0"/>
            </radialGradient>
            <linearGradient id="cosV0Ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a"/>
              <stop offset="50%" stopColor="#fb923c"/>
              <stop offset="100%" stopColor="#f43f5e"/>
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="44" fill="url(#cosV0Corona)"/>
          {/* Rays */}
          <path d="M50 8 L53 20 L47 20 Z M50 92 L53 80 L47 80 Z M8 50 L20 47 L20 53 Z M92 50 L80 47 L80 53 Z" fill="#fef08a" opacity="0.9"/>
          {/* Orbital Ring */}
          <ellipse cx="50" cy="50" rx="44" ry="14" stroke="url(#cosV0Ring)" strokeWidth="2.4" transform="rotate(-22 50 50)"/>
          {/* Eclipsed Obsidian Core */}
          <circle cx="50" cy="50" r="24" fill="#090407" stroke="#fde047" strokeWidth="2.4"/>
          {/* Crescent Corona Highlight */}
          <path d="M35 34 A22 22 0 0 1 68 38 A20 20 0 0 0 35 34 Z" fill="#fef08a" opacity="0.9"/>
          <circle cx="79" cy="24" r="2.2" fill="#fef08a"/>
          <circle cx="21" cy="76" r="1.8" fill="#fdba74"/>
        </svg>
      );
    }
    if (variant === 1) {
      // Kosmos 1: Astral Crescent & Celestial Astrolabe
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 14px rgba(56,189,248,0.75))' }}>
          <defs>
            <linearGradient id="cosV1Moon" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#ffffff"/>
              <stop offset="50%" stopColor="#7dd3fc"/>
              <stop offset="100%" stopColor="#0284c7"/>
            </linearGradient>
          </defs>
          {/* Astrolabe Circles */}
          <circle cx="50" cy="50" r="40" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.75"/>
          <circle cx="50" cy="50" r="32" stroke="#bae6fd" strokeWidth="1.2" opacity="0.5"/>
          <ellipse cx="50" cy="50" rx="40" ry="16" stroke="#7dd3fc" strokeWidth="1.4" transform="rotate(28 50 50)" opacity="0.65"/>
          {/* Crisp Crescent Moon */}
          <path d="M57 22 A28 28 0 1 0 74 68 A22 22 0 1 1 57 22 Z" fill="url(#cosV1Moon)" stroke="#e0f2fe" strokeWidth="1.5" strokeLinejoin="round"/>
          {/* Guiding North Star */}
          <path d="M67 30 L69.5 37.5 L77 40 L69.5 42.5 L67 50 L64.5 42.5 L57 40 L64.5 37.5 Z" fill="#fef08a"/>
          <circle cx="25" cy="24" r="2" fill="#e0f2fe"/>
          <circle cx="76" cy="75" r="1.8" fill="#7dd3fc"/>
        </svg>
      );
    }
    // Kosmos 2: Violet Singularity & Star Vortex
    return (
      <svg viewBox="0 0 100 100" fill="none" className={className} style={{ filter: 'drop-shadow(0px 0px 15px rgba(217,70,239,0.8))' }}>
        <defs>
          <radialGradient id="cosV2Aura" cx="50%" cy="50%" r="50%">
            <stop offset="25%" stopColor="#1e0530"/>
            <stop offset="62%" stopColor="#a21caf" stopOpacity="0.65"/>
            <stop offset="100%" stopColor="#000000" stopOpacity="0"/>
          </radialGradient>
          <linearGradient id="cosV2Disk" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a"/>
            <stop offset="45%" stopColor="#e879f9"/>
            <stop offset="100%" stopColor="#38bdf8"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="44" fill="url(#cosV2Aura)"/>
        {/* Spiral Arms */}
        <path d="M50 50 C52 28 74 20 86 34" stroke="url(#cosV2Disk)" strokeWidth="2.8" strokeLinecap="round" opacity="0.85"/>
        <path d="M50 50 C48 72 26 80 14 66" stroke="url(#cosV2Disk)" strokeWidth="2.8" strokeLinecap="round" opacity="0.85"/>
        {/* Accretion Ring */}
        <ellipse cx="50" cy="50" rx="44" ry="13" stroke="url(#cosV2Disk)" strokeWidth="3.2" transform="rotate(-18 50 50)"/>
        <ellipse cx="50" cy="50" rx="44" ry="13" stroke="#ffffff" strokeWidth="0.9" transform="rotate(-18 50 50)" opacity="0.75"/>
        {/* Event Horizon */}
        <circle cx="50" cy="50" r="18" fill="#05010a" stroke="#f0abfc" strokeWidth="2.2"/>
        {/* Sparkles */}
        <path d="M24 24 L25.8 29.2 L31 31 L25.8 32.8 L24 38 L22.2 32.8 L17 31 L22.2 29.2 Z" fill="#fef08a"/>
        <circle cx="78" cy="70" r="2.2" fill="#e879f9"/>
        <circle cx="72" cy="20" r="1.6" fill="#ffffff"/>
      </svg>
    );
  } else {
    // Origami (unverändert belassen)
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

  if (isJoker) {
      if (jokerStyle === 'balatro') {
          textColClass = "text-white";
          jFontClass = "font-black tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]";
          jFontStyle = { fontFamily: "'Inter', sans-serif" };

          if (card.variant === 0) {
              bgClass = "border-amber-400/70 shadow-[inset_0_0_24px_rgba(245,158,11,0.28)]";
              customStyle.background = "radial-gradient(circle at 50% 35%, #2e1065 0%, #17102a 55%, #090714 100%)";
          } else if (card.variant === 1) {
              bgClass = "border-fuchsia-300/80 shadow-[inset_0_0_26px_rgba(232,121,249,0.38)]";
              customStyle.background = "linear-gradient(145deg, #312e81 0%, #701a75 45%, #be185d 78%, #1e1b4b 100%)";
          } else if (card.variant === 2) {
              bgClass = "border-sky-300/85 shadow-[inset_0_0_24px_rgba(56,189,248,0.35)]";
              customStyle.backgroundColor = "#0f2957";
              customStyle.backgroundImage = "linear-gradient(rgba(125,211,252,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.22) 1px, transparent 1px), radial-gradient(circle at 50% 50%, rgba(56,189,248,0.18), transparent 70%)";
              customStyle.backgroundSize = "14px 14px, 14px 14px, 100% 100%";
              customStyle.backgroundPosition = "center center";
          }
      } else if (jokerStyle === 'cosmic') {
          textColClass = "text-yellow-100";
          jFontClass = "font-black";
          jFontStyle = { fontFamily: "'Inter', sans-serif", textShadow: '0 0 10px rgba(254,240,138,0.75)' };

          if (card.variant === 0) {
              bgClass = "border-amber-400/75 shadow-[inset_0_0_32px_rgba(249,115,22,0.35)]";
              customStyle.background = "radial-gradient(circle at 50% 42%, #451a03 0%, #1a0806 58%, #070204 100%)";
          } else if (card.variant === 1) {
              bgClass = "border-sky-400/75 shadow-[inset_0_0_32px_rgba(56,189,248,0.35)]";
              customStyle.background = "radial-gradient(circle at 50% 42%, #0c4a6e 0%, #071b2e 58%, #030712 100%)";
          } else if (card.variant === 2) {
              bgClass = "border-fuchsia-400/75 shadow-[inset_0_0_32px_rgba(217,70,239,0.38)]";
              customStyle.background = "radial-gradient(circle at 50% 42%, #4a044e 0%, #1b0626 58%, #05010a 100%)";
          }
      } else {
          bgClass = "bg-origami-joker text-gray-800";
      }
  }

  const centerWatermark = !isJoker && (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06]">
          <span className={`${watermarkText} leading-none drop-shadow-sm`}>{symbol}</span>
      </div>
  );

  // Dezenter innerer Rahmen für Balatro & Kosmos Joker
  const jokerInnerFrame = isJoker && jokerStyle !== 'origami' && (
      <div className={`absolute inset-1 sm:inset-1.5 rounded-lg border pointer-events-none ${jokerStyle === 'balatro' ? 'border-white/20' : 'border-yellow-200/20'}`}></div>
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
      {centerWatermark}
      {jokerInnerFrame}

      <div className={`absolute top-1 left-1 sm:top-1.5 sm:left-1.5 flex flex-col items-center leading-none pointer-events-none ${cornerWidthClass}`}>
        {isJoker ? (
          <div className={`${jokerRankText} ${jFontClass}`} style={jFontStyle}>J</div>
        ) : (
          <>
            <div className={`${rankText} font-black drop-shadow-sm ${isTen ? 'tracking-[-0.04em]' : 'tracking-tighter'}`}>{card.rank}</div>
            <div className={`${suitText} leading-[0.85] drop-shadow-sm mt-0`}>{symbol}</div>
          </>
        )}
      </div>

      <div className={`absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center leading-none rotate-180 pointer-events-none ${cornerWidthClass}`}>
        {isJoker ? (
          <div className={`${jokerRankText} ${jFontClass}`} style={jFontStyle}>J</div>
        ) : (
          <>
            <div className={`${rankText} font-black drop-shadow-sm ${isTen ? 'tracking-[-0.04em]' : 'tracking-tighter'}`}>{card.rank}</div>
            <div className={`${suitText} leading-[0.85] drop-shadow-sm mt-0`}>{symbol}</div>
          </>
        )}
      </div>

      {isJoker && (
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-95 pointer-events-none">
          <JokerFaceSVG className="w-[66%] max-w-[82px] h-auto drop-shadow-2xl" variant={card.variant} />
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