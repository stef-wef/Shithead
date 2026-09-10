/**
 * SHITHEAD GAME - HAUPT-APP & MENÜ
 */
const { useState, generateDeck, BOT_NAMES, SetupPhase, PlayingPhase, Card, JokerFaceSVG } = window; 

const MENU_BG_CARDS = [
    { id: 'm_j0', suit: 'None', rank: 'Joker', variant: 0, rot: -15, top: '5%', left: '8%', z: 1, delay: '-2s', dur: '14s' },
    { id: 'm_j1', suit: 'None', rank: 'Joker', variant: 1, rot: 15, bottom: '8%', right: '12%', z: 2, delay: '-7s', dur: '15s' },
    { id: 'm_j2', suit: 'None', rank: 'Joker', variant: 2, rot: -5, top: '8%', right: '35%', z: 0, delay: '-5s', dur: '13s' },
    { id: 'm_s1', suit: 'Hearts', rank: '10', rot: 25, bottom: '18%', left: '12%', z: 2, delay: '-4s', dur: '12s' },
    { id: 'm_s2', suit: 'Spades', rank: '8', rot: -20, top: '25%', right: '5%', z: 1, delay: '-9s', dur: '16s' },
    { id: 'm_s3', suit: 'Clubs', rank: '7', rot: 35, top: '45%', left: '-2%', z: 0, delay: '-8s', dur: '18s' },
    { id: 'm_s4', suit: 'Diamonds', rank: '2', rot: -35, bottom: '2%', left: '45%', z: 1, delay: '-3s', dur: '14s' },
];

const BugReporter = () => {
    const [bugScreenshot, setBugScreenshot] = useState(null);
    const [bugDescription, setBugDescription] = useState('');
    const [isCapturing, setIsCapturing] = useState(false);

    const handleBugReport = async () => {
        if (isCapturing) return;
        setIsCapturing(true);
        
        const btn = document.getElementById('bug-button');
        if (btn) btn.style.display = 'none';
        
        try {
            const canvas = await window.html2canvas(document.body, { 
                useCORS: true, 
                logging: false
            });
            
            setBugScreenshot(canvas.toDataURL("image/png"));
            setBugDescription('');
        } catch (e) {
            alert("Fehler beim Erstellen des Screenshots.");
        }

        if (btn) btn.style.display = 'flex';
        setIsCapturing(false);
    };

    const saveBugReport = () => {
        const count = parseInt(localStorage.getItem('shithead_bug_count') || '0') + 1;
        localStorage.setItem('shithead_bug_count', count.toString());

        const aiPrompt = `Fehlerbericht Shithead:\n\nBeschreibung:\n"${bugDescription}"\n\nBitte analysiere das Bild und korrigiere den Code.`;
        navigator.clipboard.writeText(aiPrompt).catch(() => console.log("Clipboard access denied"));

        const img = new Image();
        img.src = bugScreenshot;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            const extraHeight = 220;
            canvas.width = img.width;
            canvas.height = img.height + extraHeight;
            
            ctx.drawImage(img, 0, 0);
            
            ctx.fillStyle = '#111827';
            ctx.fillRect(0, img.height, canvas.width, extraHeight);
            
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 24px Arial';
            ctx.fillText(`🐛 Bug-Report #${count}`, 30, img.height + 40);
            
            ctx.fillStyle = '#fbbf24'; 
            ctx.font = 'bold 16px Courier New';
            ctx.fillText(`[GEMINI_BUG_DESCRIPTION]`, 30, img.height + 70);
            
            ctx.fillStyle = '#ffffff'; 
            ctx.font = '20px Arial';
            
            const words = bugDescription.split(' ');
            let line = '';
            let y = img.height + 100;
            const maxWidth = canvas.width - 60;

            for(let n = 0; n < words.length; n++) {
                let testLine = line + words[n] + ' ';
                let metrics = ctx.measureText(testLine);
                if (metrics.width > maxWidth && n > 0) {
                    ctx.fillText(line, 30, y);
                    line = words[n] + ' ';
                    y += 30;
                } else {
                    line = testLine;
                }
            }
            ctx.fillText(line, 30, y);
            
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 16px Courier New';
            ctx.fillText(`[/GEMINI_BUG_DESCRIPTION]`, 30, y + 30);
            
            const link = document.createElement('a');
            link.download = `Shithead_BugReport_${count}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            
            setBugScreenshot(null);
            
            setTimeout(() => {
                alert("Screenshot gespeichert! 📸 Der Text wurde in die Zwischenablage kopiert (Strg+V). Füge ihn mit dem Bild in den Chat ein.");
            }, 300);
        };
    };

    return (
        <>
            <button 
                id="bug-button"
                onClick={handleBugReport}
                className="fixed bottom-4 right-4 z-[99999] bg-red-600 hover:bg-red-500 hover:scale-110 text-white w-12 h-12 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.6)] transition-all hidden sm:flex items-center justify-center text-xl group"
                title="Fehler melden"
            >
                🐛
            </button>

            {bugScreenshot && (
                <div className="fixed inset-0 z-[999999] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-gray-900 border-2 border-red-500 rounded-xl max-w-4xl w-full flex flex-col max-h-[95dvh] shadow-[0_0_50px_rgba(220,38,38,0.3)]">
                        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/50">
                            <h2 className="text-xl md:text-2xl font-black text-red-500">🐛 Fehlerbericht #{parseInt(localStorage.getItem('shithead_bug_count') || '0') + 1}</h2>
                            <button onClick={() => setBugScreenshot(null)} className="text-gray-400 hover:text-white text-3xl">&times;</button>
                        </div>
                        
                        <div className="flex-1 overflow-auto p-4 flex flex-col md:flex-row gap-4">
                            <div className="md:w-1/2 flex flex-col gap-2">
                                <label className="text-gray-400 font-bold uppercase tracking-wider text-xs">Vorschau</label>
                                <img src={bugScreenshot} className="w-full rounded border border-white/20 object-contain max-h-[60vh] bg-black" alt="Screenshot Preview" />
                            </div>
                            
                            <div className="md:w-1/2 flex flex-col gap-2">
                                <label className="text-gray-400 font-bold uppercase tracking-wider text-xs">Fehlerbeschreibung</label>
                                <textarea 
                                    value={bugDescription}
                                    onChange={(e) => setBugDescription(e.target.value)}
                                    placeholder="Was ist passiert? Beschreibe den Fehler kurz..."
                                    className="w-full flex-1 min-h-[150px] bg-black/60 border border-white/20 rounded-lg p-4 text-white text-lg focus:outline-none focus:border-red-500 resize-none transition-colors custom-scrollbar"
                                />
                            </div>
                        </div>
                        
                        <div className="p-4 border-t border-white/10 flex gap-4 bg-black/50">
                            <button onClick={() => setBugScreenshot(null)} className="flex-1 py-3 md:py-4 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-700 transition-colors">Abbrechen</button>
                            <button onClick={saveBugReport} className="flex-1 py-3 md:py-4 bg-gradient-to-r from-red-600 to-red-800 text-white rounded-lg font-black tracking-widest hover:from-red-500 hover:to-red-700 transition-colors shadow-lg shadow-red-600/30 uppercase">Speichern & Kopieren</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

const SERVER_URL = window.location.origin;

const MultiplayerOverlay = ({ onClose, onStartGame, playerName, lang, initialJoinCode }) => {
    const { useState, useEffect } = window;
    
    const [view, setView] = useState(initialJoinCode ? 'auto-join' : 'select');
    const [inviteCode, setInviteCode] = useState("");
    const [joinCodeInput, setJoinCodeInput] = useState(initialJoinCode || "");
    const [copied, setCopied] = useState(false);
    const [lobbyPlayers, setLobbyPlayers] = useState([]);
    const [errorMessage, setErrorMessage] = useState(""); 
    const [isConnecting, setIsConnecting] = useState(false);
    
    const isLocalFile = window.location.protocol === 'file:';
    const MAX_PLAYERS = 5;

    const T = {
        de: {
            title: "Online Multiplayer",
            descSelect: `Wie möchtest du spielen, ${playerName}?`,
            hostBtn: "Lobby Erstellen",
            joinBtn: "Lobby Beitreten",
            hostTitle: "Deine Lobby",
            roomCode: "Raum-Code",
            copyLink: "Einladen",
            copied: "Kopiert!",
            players: "Spieler",
            kick: "Kicken",
            startBtn: "Spiel Starten",
            startDisabled: "Warte auf Spieler...",
            joinTitle: "Lobby Beitreten",
            enterCode: "Raum-Code eingeben",
            joinRoomBtn: "Beitreten",
            back: "Zurück",
            waitingTitle: "Warte auf Host...",
            waitingDesc: "Der Host wird das Spiel in Kürze starten.",
            loadingPlayers: "Lade Spieler...",
            full: "Voll",
            kickedTitle: "Gekickt",
            kickedDesc: "Du wurdest vom Host aus der Lobby entfernt.",
            roomNotFound: "Fehler: Dieser Raum existiert nicht!",
            lobbyClosedTitle: "Lobby Geschlossen",
            lobbyClosedDesc: "Der Host hat die Lobby aufgelöst.",
            localWarning: "⚠️ Du hast das Spiel als lokale Datei geöffnet! Für Multiplayer müssen alle Spieler über den Browser auf die IP-Adresse des Hosts zugreifen (z.B. http://192.168.X.X:3000)."
        },
        en: {
            title: "Online Multiplayer",
            descSelect: `How do you want to play, ${playerName}?`,
            hostBtn: "Create Lobby",
            joinBtn: "Join Lobby",
            hostTitle: "Your Lobby",
            roomCode: "Room Code",
            copyLink: "Invite Friends",
            copied: "Copied!",
            players: "Players",
            kick: "Kick",
            startBtn: "Start Game",
            startDisabled: "Waiting for players...",
            joinTitle: "Join Lobby",
            enterCode: "Enter Room Code",
            joinRoomBtn: "Join",
            back: "Back",
            waitingTitle: "Waiting for Host...",
            waitingDesc: "The host will start the game shortly.",
            loadingPlayers: "Loading Players...",
            full: "Full",
            kickedTitle: "Kicked",
            kickedDesc: "You have been removed from the lobby by the host.",
            roomNotFound: "Error: This room does not exist!",
            lobbyClosedTitle: "Lobby Closed",
            lobbyClosedDesc: "The host has closed the lobby.",
            localWarning: "⚠️ You opened the game as a local file! For multiplayer, everyone needs to access the Host's IP via browser (e.g., http://192.168.X.X:3000)."
        }
    }[lang] || T.en;

    const currentRoomCode = inviteCode || joinCodeInput;
    const fullInviteLink = `${window.location.origin}${window.location.pathname}?room=${currentRoomCode}`;
    const shareText = lang === 'de' 
        ? `Lass uns eine Runde Shithead spielen! 💩🃏\n\nKomm in meine Lobby:` 
        : `Let's play a round of Shithead! 💩🃏\n\nJoin my lobby:`;

    const handleShare = async () => {
        const shareData = {
            title: 'Shithead Multiplayer',
            text: shareText,
            url: fullInviteLink
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.log("Teilen abgebrochen", err);
            }
        } else {
            const fallbackText = `${shareText} ${fullInviteLink}`;
            const textArea = document.createElement("textarea");
            textArea.value = fallbackText;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err) {
                console.error("Kopieren fehlgeschlagen", err);
            }
            document.body.removeChild(textArea);
        }
    };

    // HIER GEFIXT: Intelligente Warteschleife beim Beitreten
    const handleJoinLobby = (codeToJoin = joinCodeInput) => {
        if (codeToJoin.length < 3) {
            if (view === 'auto-join') setView('join');
            return;
        }
        setErrorMessage("");
        setIsConnecting(true);
        
        if (window.io && window.gameSocket && !isLocalFile) {
            if (window.gameSocket.connected) {
                window.gameSocket.emit('join_room', { roomCode: codeToJoin, playerName: playerName });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('join_room', { roomCode: codeToJoin, playerName: playerName });
                    } else if (checks > 30) { // 4.5 Sekunden Timeout
                        clearInterval(checkInterval);
                        setIsConnecting(false);
                        setErrorMessage("Verbindung zum Backend gescheitert. Bitte prüfe, ob der Server läuft!");
                        setView('join');
                    }
                }, 150);
            }
        } else if (isLocalFile) {
            setIsConnecting(false);
            setErrorMessage("Keine Serververbindung möglich (Lokale Datei).");
            setView('join');
        } else {
            // Skript ist noch nicht geladen - warte bis zu 3 Sekunden!
            let checks = 0;
            const waitScriptInterval = setInterval(() => {
                checks++;
                if (window.io && window.gameSocket) {
                    clearInterval(waitScriptInterval);
                    handleJoinLobby(codeToJoin); 
                } else if (checks > 30) {
                    clearInterval(waitScriptInterval);
                    setIsConnecting(false);
                    setErrorMessage("Keine Serververbindung möglich. Bitte Internet prüfen.");
                    setView('join');
                }
            }, 100);
        }
    };

    useEffect(() => {
        if (view === 'auto-join') {
            handleJoinLobby(initialJoinCode);
        }
    }, [view]);

    useEffect(() => {
        const initSocketListeners = (s) => {
            s.off('room_created').on('room_created', (data) => {
                setInviteCode(data.roomCode);
                setView('host');
                setIsConnecting(false);
            });
            
            s.off('room_joined').on('room_joined', () => {
                setView('waiting'); 
                setIsConnecting(false);
            });
            
            s.off('update_players').on('update_players', (players) => {
                setLobbyPlayers(players);
            });
            
            s.off('kicked').on('kicked', () => {
                setView('kicked');
            });
            
            s.off('error_message').on('error_message', (data) => {
                if (data.message === "room_not_found") {
                    setErrorMessage(T.roomNotFound);
                    setView('join'); 
                }
                setIsConnecting(false);
            });
            
            s.off('game_started').on('game_started', (data) => {
                if (onStartGame && data && data.players) {
                    onStartGame(data.players, currentRoomCode);
                } else if (onStartGame) {
                    onStartGame(lobbyPlayers, currentRoomCode); 
                } else {
                    onClose();
                }
            });
        };

        if (!window.io) {
            const script = document.createElement('script');
            script.src = "https://cdn.socket.io/4.7.4/socket.io.min.js";
            script.crossOrigin = "anonymous";
            script.onload = () => {
                window.gameSocket = window.io(SERVER_URL, {
                    transports: ['websocket', 'polling']
                });
                initSocketListeners(window.gameSocket);
            };
            script.onerror = () => {
                if (view !== 'auto-join') {
                    setErrorMessage("Socket.io konnte nicht geladen werden (Internetverbindung prüfen).");
                }
            }
            document.head.appendChild(script);
        } else {
            if (!window.gameSocket || !window.gameSocket.io) {
                window.gameSocket = window.io(SERVER_URL, {
                    transports: ['websocket', 'polling']
                });
            }
            if (window.gameSocket.disconnected) {
                window.gameSocket.connect();
            }
            initSocketListeners(window.gameSocket);
        }

        return () => {
            if (window.gameSocket && window.gameSocket.off) {
                window.gameSocket.off('room_created');
                window.gameSocket.off('room_joined');
                window.gameSocket.off('update_players');
                window.gameSocket.off('kicked');
                window.gameSocket.off('error_message');
                window.gameSocket.off('game_started');
            }
        };
    }, [playerName, onStartGame, onClose, T.roomNotFound, isLocalFile, currentRoomCode, view]); 

    // HIER GEFIXT: Intelligente Warteschleife beim Erstellen (Host)
    const handleCreateLobby = () => {
        setErrorMessage("");
        setIsConnecting(true);
        
        if (window.io && window.gameSocket && !isLocalFile) {
            if (window.gameSocket.connected) {
                window.gameSocket.emit('create_room', { playerName: playerName });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('create_room', { playerName: playerName });
                    } else if (checks > 20) { 
                        clearInterval(checkInterval);
                        setIsConnecting(false);
                        setErrorMessage("Server offline! Lokale Lobby erstellt.");
                        setInviteCode("LOKAL");
                        setLobbyPlayers([{ id: "lokal", name: playerName, isHost: true }]);
                        setView('host');
                    }
                }, 150);
            }
        } else if (isLocalFile) {
            setIsConnecting(false);
            setInviteCode("LOKAL");
            setLobbyPlayers([{ id: "lokal", name: playerName, isHost: true }]);
            setView('host');
        } else {
            // Skript ist noch nicht geladen - warte
            let checks = 0;
            const waitScriptInterval = setInterval(() => {
                checks++;
                if (window.io && window.gameSocket) {
                    clearInterval(waitScriptInterval);
                    handleCreateLobby();
                } else if (checks > 30) { 
                    clearInterval(waitScriptInterval);
                    setIsConnecting(false);
                    setInviteCode("LOKAL");
                    setLobbyPlayers([{ id: "lokal", name: playerName, isHost: true }]);
                    setView('host');
                }
            }, 100);
        }
    };

    const handleKickPlayer = (playerId) => {
        if (window.gameSocket) {
            window.gameSocket.emit('kick_player', { roomCode: inviteCode, playerId: playerId });
        }
    }

    const handleStartGame = () => {
        if (window.gameSocket && !isLocalFile && window.gameSocket.connected) {
            window.gameSocket.emit('start_game', { roomCode: inviteCode });
        } else {
            if (onStartGame) onStartGame(lobbyPlayers);
            else onClose();
        }
    }

    const handleLeaveLobby = () => {
        if (window.gameSocket && !isLocalFile) {
            window.gameSocket.emit('leave_lobby');
        }
        setView('select');
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
            
            <div className="bg-gradient-to-b from-[#4a0a14] to-black border-2 border-yellow-500/50 p-6 sm:p-10 rounded-[2rem] shadow-[0_0_50px_rgba(250,204,21,0.2)] max-w-md w-full relative overflow-hidden animate-pop">
                
                <button 
                    onClick={() => {
                        if (view === 'host' || view === 'waiting') handleLeaveLobby();
                        onClose();
                    }} 
                    className="absolute top-4 right-4 z-[9999] w-8 h-8 flex items-center justify-center bg-black/50 border border-white/20 rounded-full text-gray-400 hover:text-white hover:bg-red-500 hover:border-red-400 hover:scale-110 transition-all shadow-md focus:outline-none"
                    style={{ padding: 0 }}
                >
                    <svg className="w-5 h-5 pointer-events-none" style={{ display: 'block', margin: 'auto' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6L18 18" />
                    </svg>
                </button>

                <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 mb-6 text-center drop-shadow-md uppercase tracking-tight mt-2">
                    {T.title}
                </h1>

                {/* MODUS WÄHLEN */}
                {view === 'select' && (
                    <div className="animate-fade-in">
                        {isLocalFile && (
                            <div className="bg-red-500/20 border border-red-500 p-3 rounded-lg mb-6 text-xs text-red-200 font-bold text-center shadow-[0_0_15px_rgba(220,38,38,0.3)] animate-pulse">
                                {T.localWarning}
                            </div>
                        )}
                        <p className="text-center text-yellow-100/80 mb-8 font-medium tracking-wide">{T.descSelect}</p>
                        
                        {errorMessage && (
                            <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm text-center mb-4 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="flex flex-col gap-4">
                            <button onClick={handleCreateLobby} disabled={isConnecting} className={`w-full py-5 font-black rounded-xl transition-all text-xl border flex items-center justify-center gap-3 ${isConnecting ? 'bg-yellow-700 text-yellow-900 border-yellow-800 cursor-wait' : 'bg-gradient-to-b from-yellow-500 to-yellow-700 hover:from-yellow-400 hover:to-yellow-600 text-black border-yellow-400 shadow-[0_5px_15px_rgba(250,204,21,0.3)] hover:shadow-[0_0_20px_rgba(250,204,21,0.5)] hover:-translate-y-1 active:translate-y-0 active:scale-95'}`}>
                                {isConnecting ? (
                                    <div className="w-6 h-6 border-4 border-black/30 border-t-black rounded-full animate-spin"></div>
                                ) : (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                )}
                                {T.hostBtn}
                            </button>
                            
                            <button onClick={() => { setErrorMessage(""); setView('join'); }} disabled={isConnecting} className="w-full py-5 font-black rounded-xl transition-all text-xl border bg-black/50 text-yellow-400 border-yellow-500/50 hover:bg-yellow-900/30 hover:border-yellow-400 hover:-translate-y-1 active:translate-y-0 active:scale-95 flex items-center justify-center gap-3">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                {T.joinBtn}
                            </button>
                        </div>
                    </div>
                )}

                {/* AUTO-JOIN LOADING SCREEN */}
                {view === 'auto-join' && (
                    <div className="flex flex-col items-center justify-center py-10 animate-pop w-full">
                        <div className="w-12 h-12 border-4 border-yellow-500/30 border-t-yellow-400 rounded-full animate-spin mb-6 shadow-[0_0_15px_rgba(250,204,21,0.5)]"></div>
                        <h2 className="text-xl font-black text-yellow-400 text-center uppercase tracking-wide drop-shadow-md">
                            {lang === 'de' ? 'Lobby wird betreten...' : 'Joining Lobby...'}
                        </h2>
                    </div>
                )}

                {/* HOST LOBBY */}
                {view === 'host' && (
                    <div className="animate-fade-in">
                        <h2 className="text-xl font-bold text-yellow-300 text-center mb-4 uppercase tracking-wider">{T.hostTitle}</h2>
                        
                        <div className="bg-black/40 border border-yellow-500/30 rounded-xl p-4 mb-6 flex flex-col items-center shadow-inner">
                            <span className="text-gray-400 text-sm font-bold uppercase mb-1">{T.roomCode}</span>
                            <div className="text-4xl font-black tracking-widest text-white mb-4 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]">{inviteCode}</div>
                            
                            <button onClick={handleShare} className={`w-full py-3 rounded-lg font-bold text-sm sm:text-base transition-all border flex items-center justify-center gap-2 ${copied ? 'bg-green-500 text-black border-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-white/10 text-yellow-300 border-white/20 hover:bg-white/20 hover:border-yellow-500/50 shadow-md'}`}>
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                                {copied ? T.copied : T.copyLink}
                            </button>
                        </div>

                        <div className="mb-6">
                            <h3 className="text-gray-400 text-sm font-bold uppercase mb-3 flex items-center justify-between">
                                <span>{T.players} ({lobbyPlayers.length}/{MAX_PLAYERS})</span>
                                {lobbyPlayers.length === MAX_PLAYERS && <span className="text-green-400 text-xs px-2 py-0.5 bg-green-500/20 rounded border border-green-500/30">{T.full}</span>}
                            </h3>
                            <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                                {lobbyPlayers.map(p => (
                                    <div key={p.id} className="flex justify-between items-center bg-white/5 border border-white/10 p-3 rounded-lg hover:border-yellow-500/30 transition-colors">
                                        <span className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
                                            {p.isHost && <span className="text-yellow-500 text-sm drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]">(Host)</span>}
                                            {p.name}
                                        </span>
                                        {!p.isHost && p.id !== "lokal" && (
                                            <button onClick={() => handleKickPlayer(p.id)} className="text-red-500 text-[10px] sm:text-xs font-black hover:text-red-400 uppercase bg-red-500/10 px-2 py-1 rounded border border-red-500/20 transition-all hover:bg-red-500/20">
                                                {T.kick}
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button onClick={handleStartGame} disabled={lobbyPlayers.length < 2 && inviteCode !== "LOKAL"} className={`w-full py-4 font-black rounded-xl transition-all text-lg sm:text-xl border uppercase tracking-wider ${lobbyPlayers.length >= 2 || inviteCode === "LOKAL" ? 'bg-gradient-to-b from-green-500 to-green-700 hover:from-green-400 hover:to-green-600 text-white border-green-400 shadow-[0_5px_15px_rgba(74,222,128,0.3)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed opacity-70'}`}>
                            {lobbyPlayers.length >= 2 || inviteCode === "LOKAL" ? T.startBtn : T.startDisabled}
                        </button>
                        
                        <button onClick={handleLeaveLobby} className="btn-back-elegant w-full mt-4 justify-center text-sm">
                            <span className="text-lg leading-none mb-[2px]">←</span> {T.back}
                        </button>
                    </div>
                )}

                {/* LOBBY BEITRETEN */}
                {view === 'join' && (
                    <div className="animate-fade-in">
                        <h2 className="text-xl font-bold text-yellow-300 text-center mb-6 uppercase tracking-wider">{T.joinTitle}</h2>
                        
                        {errorMessage && (
                            <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm text-center mb-4 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="mb-8">
                            <label className="block text-gray-400 text-xs sm:text-sm font-bold mb-2 uppercase">{T.enterCode}</label>
                            <input 
                                type="text" 
                                value={joinCodeInput} 
                                onChange={e => {
                                    setJoinCodeInput(e.target.value.toUpperCase());
                                    setErrorMessage(""); 
                                }}
                                maxLength={6}
                                placeholder="XXXXXX"
                                className="w-full p-4 rounded-xl bg-black/50 border-2 border-yellow-500/30 text-yellow-400 font-black text-center text-3xl tracking-widest focus:outline-none focus:border-yellow-400 focus:shadow-[0_0_15px_rgba(250,204,21,0.2)] transition-all placeholder-gray-700 uppercase"
                            />
                        </div>
                        <button onClick={() => handleJoinLobby()} disabled={joinCodeInput.length < 3 || isConnecting} className={`w-full py-4 font-black rounded-xl transition-all text-xl border uppercase tracking-wider flex items-center justify-center gap-3 ${joinCodeInput.length >= 3 && !isConnecting ? 'bg-gradient-to-b from-yellow-500 to-yellow-700 hover:from-yellow-400 hover:to-yellow-600 text-black border-yellow-400 hover:-translate-y-1 active:translate-y-0 active:scale-95 shadow-[0_5px_15px_rgba(250,204,21,0.3)]' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed opacity-70'}`}>
                            {isConnecting ? <div className="w-5 h-5 border-4 border-gray-500 border-t-gray-300 rounded-full animate-spin"></div> : null}
                            {T.joinRoomBtn}
                        </button>
                        
                        <button onClick={() => setView('select')} className="btn-back-elegant w-full mt-4 justify-center text-sm">
                            <span className="text-lg leading-none mb-[2px]">←</span> {T.back}
                        </button>
                    </div>
                )}

                {/* WARTE AUF HOST */}
                {view === 'waiting' && (
                    <div className="flex flex-col items-center justify-center py-4 animate-pop w-full">
                        <h2 className="text-xl font-black text-yellow-400 text-center mb-1 uppercase tracking-wide drop-shadow-md">{T.waitingTitle}</h2>
                        <p className="text-yellow-100/50 text-center font-medium text-sm mb-6">{T.waitingDesc}</p>
                        
                        <div className="bg-black/40 border border-yellow-500/30 rounded-xl p-4 mb-6 flex flex-col items-center shadow-inner w-full">
                            <span className="text-gray-400 text-xs font-bold uppercase mb-1">{T.roomCode}</span>
                            <div className="text-3xl font-black tracking-widest text-white mb-4 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]">{currentRoomCode}</div>
                            
                            <button onClick={handleShare} className={`w-full py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all border flex items-center justify-center gap-2 ${copied ? 'bg-green-500 text-black border-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-white/10 text-yellow-300 border-white/20 hover:bg-white/20 hover:border-yellow-500/50 shadow-md'}`}>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                                {copied ? T.copied : T.copyLink}
                            </button>
                        </div>
                        
                        <div className="w-full bg-black/40 border border-white/10 rounded-xl p-4 mb-6 shadow-inner text-left">
                            <h3 className="text-gray-400 text-sm font-bold uppercase mb-3 flex items-center justify-between">
                                <span>{T.players} ({lobbyPlayers.length}/{MAX_PLAYERS})</span>
                            </h3>
                            <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                                {lobbyPlayers.length > 0 ? lobbyPlayers.map(p => (
                                    <div key={p.id} className="flex justify-between items-center bg-white/5 border border-white/10 p-2 rounded-lg">
                                        <span className="font-bold text-white flex items-center gap-2 text-sm">
                                            {p.isHost && <span className="text-yellow-500 text-xs drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]">(Host)</span>}
                                            {p.name}
                                        </span>
                                    </div>
                                )) : (
                                    <div className="text-center text-gray-500 text-sm italic">{T.loadingPlayers}</div>
                                )}
                            </div>
                        </div>
                        
                        <button onClick={handleLeaveLobby} className="btn-back-elegant w-full justify-center text-sm">
                            <span className="text-lg leading-none mb-[2px]">←</span> {T.back}
                        </button>
                    </div>
                )}

                {/* GEKICKT ANSICHT */}
                {view === 'kicked' && (
                    <div className="flex flex-col items-center justify-center py-6 animate-pop w-full text-center">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-red-500 mb-2 uppercase tracking-widest drop-shadow-md">{T.kickedTitle}</h2>
                        <p className="text-red-200/70 font-medium text-sm mb-8">{T.kickedDesc}</p>
                        
                        <button onClick={() => setView('select')} className="w-full py-4 font-black rounded-xl transition-all text-sm border bg-black/50 text-red-400 border-red-500/30 hover:bg-red-900/30 hover:border-red-400 hover:-translate-y-1 active:translate-y-0 active:scale-95 uppercase tracking-wider">
                            {T.back}
                        </button>
                    </div>
                )}

                {/* LOBBY GESCHLOSSEN */}
                {view === 'closed' && (
                    <div className="flex flex-col items-center justify-center py-6 animate-pop w-full text-center">
                        <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-4 border border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.3)]">
                            <svg className="w-8 h-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-orange-500 mb-2 uppercase tracking-widest drop-shadow-md">{T.lobbyClosedTitle}</h2>
                        <p className="text-orange-200/70 font-medium text-sm mb-8">{T.lobbyClosedDesc}</p>
                        
                        <button onClick={() => setView('select')} className="w-full py-4 font-black rounded-xl transition-all text-sm border bg-black/50 text-orange-400 border-orange-500/30 hover:bg-orange-900/30 hover:border-orange-400 hover:-translate-y-1 active:translate-y-0 active:scale-95 uppercase tracking-wider">
                            {T.back}
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
};

window.MultiplayerOverlay = MultiplayerOverlay;

const AppContent = () => {
    const [gameState, setGameState] = useState({ phase: 'menu', language: 'de', players: [], deck: [], playPile: [], currentPlayerIndex: 0, history: [], forcedUnder7: false, turnCounter: 0, isTestMode: false, difficulty: 'normal', roomCode: null, isOnline: false });
    
    const [menuScreen, setMenuScreen] = useState('home'); 
    const [showMultiplayer, setShowMultiplayer] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showRulesModal, setShowRulesModal] = useState(false); 
    const [playerName, setPlayerName] = useState("");
    const [botCount, setBotCount] = useState(3);
    const [difficulty, setDifficulty] = useState("normal");
    const [isTestMode, setIsTestMode] = useState(false);

    const [urlRoomCode, setUrlRoomCode] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('room');
    });

    const lang = gameState.language || 'de';
    const isVIP = playerName.trim().toLowerCase() === 'stef';

    React.useEffect(() => {
        const bg = localStorage.getItem('shithead_table_bg') || 'red';
        document.body.setAttribute('data-table-bg', bg);
        const cardBg = localStorage.getItem('shithead_card_design') || 'red';
        document.body.setAttribute('data-card-design', cardBg);
        const jokerDesign = localStorage.getItem('shithead_joker_design') || 'origami';
        document.body.setAttribute('data-joker-design', jokerDesign);
        window.dispatchEvent(new Event('settingsChanged')); 
    }, []);

    React.useEffect(() => {
        if (urlRoomCode) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, [urlRoomCode]);

    React.useEffect(() => {
        if (gameState.isOnline && window.gameSocket) {
            const onGameStateUpdate = (newState) => {
                setGameState(prev => {
                    const mappedState = { ...newState };
                    mappedState.players = newState.players.map(p => {
                        let newP = { ...p };
                        if (newP.id === 'player') newP.id = newP.realId;
                        if (newP.realId === window.gameSocket.id) newP.id = 'player';
                        return newP;
                    });
                    return { ...prev, ...mappedState };
                });
            };

            const onKicked = () => {
                setGameState(prev => ({ ...prev, phase: 'menu', isOnline: false, roomCode: null }));
                alert(lang === 'de' ? "Du wurdest aus der Lobby entfernt." : "You have been kicked from the lobby.");
            };

            window.gameSocket.off('gamestate_updated');
            window.gameSocket.off('kicked');
            
            window.gameSocket.on('gamestate_updated', onGameStateUpdate);
            window.gameSocket.on('kicked', onKicked);

            return () => {
                window.gameSocket.off('gamestate_updated', onGameStateUpdate);
                window.gameSocket.off('kicked', onKicked);
            };
        }
    }, [gameState.isOnline, lang]);

    const startOfflineGame = () => {
        if (playerName.trim() === "") return;
        setGameState(prev => ({ ...prev, phase: 'loading' }));

        setTimeout(() => {
            const deck = generateDeck(botCount + 1); 
            let players = [{ id: 'player', name: playerName.trim(), isBot: false, index: 0, hand: [], faceDown: [], faceUp: [], finishedRank: null }];
            for (let i = 0; i < botCount; i++) players.push({ id: `bot_${i}`, name: BOT_NAMES[i], isBot: true, index: i + 1, hand: [], faceDown: [], faceUp: [], finishedRank: null });
            
            players.forEach(p => {
                for(let i=0; i<3; i++) p.faceDown.push(deck.pop());
            });

            if (isTestMode) {
                const specialRanks = ['2', '5', '7', '8', '10', 'Joker'];
                let godHand = [];
                specialRanks.forEach(rank => {
                    const cardIdx = deck.findIndex(c => c.rank === rank);
                    if (cardIdx !== -1) {
                        godHand.push(deck.splice(cardIdx, 1)[0]);
                    }
                });
                if (deck.length > 0) godHand.push(deck.pop());
                players[0].hand = godHand;

                for (let i = 1; i < players.length; i++) {
                    for (let j = 0; j < 7; j++) {
                        players[i].hand.push(deck.pop());
                    }
                }
            } else {
                players.forEach(p => {
                    for(let i=0; i<7; i++) p.hand.push(deck.pop());
                });
            }

            const startIndex = Math.floor(Math.random() * players.length);
            const starterLog = players[startIndex].id === 'player' 
                ? `${window.TRANSLATIONS[lang].logYouTurn}` 
                : `${players[startIndex].name} ${window.TRANSLATIONS[lang].logTurn}`;
            
            setGameState(prev => ({ 
                ...prev, 
                phase: 'setup', 
                players, 
                deck, 
                playPile: [], 
                currentPlayerIndex: startIndex, 
                history: [window.TRANSLATIONS[lang].logDistributed, starterLog], 
                forcedUnder7: false, 
                turnCounter: 0, 
                isTestMode: isTestMode,
                difficulty: difficulty,
                isOnline: false,
                roomCode: null
            }));
        }, 2000); 
    };

    const startOnlineGame = (lobbyPlayers, activeRoomCode) => {
        setGameState(prev => ({ ...prev, phase: 'loading', isOnline: true, roomCode: activeRoomCode }));

        const isDealer = lobbyPlayers[0].id === window.gameSocket?.id;

        if (isDealer) {
            setTimeout(() => {
                const deck = generateDeck(); 
                
                let players = lobbyPlayers.map((p, index) => ({
                    id: p.id === window.gameSocket?.id ? 'player' : p.id,
                    realId: p.id,
                    name: p.name,
                    isBot: false,
                    isHost: index === 0,
                    index: index,
                    hand: [], faceDown: [], faceUp: [], finishedRank: null
                }));

                players.forEach(p => {
                    for(let i=0; i<3; i++) p.faceDown.push(deck.pop());
                    for(let i=0; i<7; i++) p.hand.push(deck.pop());
                });

                const newState = { 
                    phase: 'setup', 
                    language: lang,
                    players, 
                    deck, 
                    playPile: [], 
                    currentPlayerIndex: 0, 
                    history: [window.TRANSLATIONS[lang].logDistributed], 
                    forcedUnder7: false, 
                    turnCounter: 0, 
                    isTestMode: false,
                    difficulty: 'normal',
                    isOnline: true,
                    roomCode: activeRoomCode
                };

                setGameState(prev => ({ ...prev, ...newState }));
                window.gameSocket.emit("update_gamestate", { newState });
            }, 2000);
        }
    };

    let currentView = null;

    if (gameState.phase === 'loading') {
        currentView = (
            <div className="bg-game flex flex-col items-center justify-center h-[100dvh] w-full p-4 z-50 relative overflow-hidden">
                <div className="flex flex-col items-center">
                    <div className="mb-8"><JokerFaceSVG className="w-20 h-20 sm:w-28 sm:h-28" variant={0} /></div>
                    <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 tracking-widest uppercase animate-pulse">
                        {window.TRANSLATIONS[lang].loading}
                    </h2>
                    <div className="mt-6 flex gap-3">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                </div>
            </div>
        );
    } else if (gameState.phase === 'menu') {
        const isNameValid = playerName.trim().length > 0;

        currentView = (
            <div className="bg-menu flex flex-col items-center justify-center h-[100dvh] w-full p-2 sm:p-4 z-10 relative overflow-hidden pt-safe pb-safe">
                
                {showMultiplayer && (
                    <MultiplayerOverlay 
                        onClose={() => setShowMultiplayer(false)} 
                        playerName={playerName} 
                        lang={lang} 
                        onStartGame={(players, code) => startOnlineGame(players, code)}
                        initialJoinCode={urlRoomCode}
                    />
                )}
                
                {showSettings && <window.SettingsModalBox onClose={() => setShowSettings(false)} lang={lang} setShowRulesModal={setShowRulesModal} />}
                {showRulesModal && <window.RulesModalBox setShowRulesModal={setShowRulesModal} lang={lang} />} 

                <div className="absolute z-[9999] pointer-events-auto flex gap-2" style={{ top: 'max(16px, env(safe-area-inset-top, 16px))', right: 'max(16px, env(safe-area-inset-right, 16px))' }}>
                    <button onClick={() => setShowSettings(true)} className="bg-black/60 p-1.5 sm:p-2 rounded-lg border border-white/20 text-gray-400 hover:text-white hover:border-yellow-400 transition-all" title="Einstellungen">
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                    <button onClick={() => setGameState(prev => ({...prev, language: 'de'}))} className={`px-2 py-1 rounded-lg font-bold border transition-colors text-xs sm:text-sm flex items-center ${lang === 'de' ? 'bg-yellow-500 text-black border-yellow-400' : 'bg-black/50 text-gray-400 border-white/20 hover:text-white'}`}>DE</button>
                    <button onClick={() => setGameState(prev => ({...prev, language: 'en'}))} className={`px-2 py-1 rounded-lg font-bold border transition-colors text-xs sm:text-sm flex items-center ${lang === 'en' ? 'bg-yellow-500 text-black border-yellow-400' : 'bg-black/50 text-gray-400 border-white/20 hover:text-white'}`}>EN</button>
                </div>

                {MENU_BG_CARDS.map(c => (
                    <div key={c.id} className="absolute animate-float-slow opacity-80 pointer-events-none" style={{ top: c.top, bottom: c.bottom, left: c.left, right: c.right, zIndex: c.z, '--start-rot': `${c.rot}deg`, '--float-dist': '30px', '--float-time': c.dur, animationDelay: c.delay }}>
                        <Card card={c} hidden={c.hidden} disabled={true} className="shadow-[0_15px_35px_rgba(0,0,0,0.8)] scale-75 sm:scale-110 md:scale-125" />
                    </div>
                ))}

                <div className="bg-black/60 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-md max-w-lg w-full border border-yellow-500/20 relative z-20 flex flex-col landscape:max-h-[90dvh]">
                    
                    <div className="shrink-0 mb-4 sm:mb-6 mt-4 sm:mt-0">
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-0 text-center text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 drop-shadow-xl tracking-tight leading-none">SHITHEAD</h1>
                        <p className="text-center text-yellow-500/80 mt-1 font-bold tracking-widest text-[8px] sm:text-xs uppercase">{window.TRANSLATIONS[lang].beta}</p>
                    </div>

                    <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden custom-scrollbar">
                        
                        {menuScreen === 'home' && (
                            <div className="animate-fade-in flex flex-col h-full justify-center">
                                <div className="mb-6 sm:mb-8 px-1">
                                    <label className="block text-gray-300 text-xs sm:text-sm font-bold mb-2 uppercase tracking-wide">{window.TRANSLATIONS[lang].nameLabel}</label>
                                    <input 
                                        type="text" 
                                        placeholder={lang === 'de' ? "Dein Name..." : "Your name..."}
                                        value={playerName} 
                                        onChange={(e) => setPlayerName(e.target.value)} 
                                        className={`w-full p-3 sm:p-4 rounded-xl bg-black/50 border-2 text-white focus:outline-none transition-all text-base sm:text-xl placeholder-gray-600 shadow-inner ${!isNameValid && playerName.length > 0 ? 'border-red-500' : 'border-white/10 focus:border-yellow-500 focus:bg-black/80'}`}
                                    />
                                </div>

                                {urlRoomCode ? (
                                    <div className="flex flex-col gap-3 sm:gap-4 shrink-0 px-1 py-1 animate-pop">
                                        <div className="bg-yellow-500/20 border border-yellow-500/50 p-3 rounded-lg text-yellow-400 font-bold text-center text-sm shadow-[0_0_15px_rgba(250,204,21,0.2)]">
                                            {lang === 'de' ? `Du wurdest in Raum ${urlRoomCode} eingeladen!` : `You've been invited to room ${urlRoomCode}!`}
                                        </div>
                                        <button 
                                            onClick={() => setShowMultiplayer(true)} 
                                            disabled={!isNameValid}
                                            className={`w-full py-4 sm:py-4 font-black rounded-xl transition-all text-base sm:text-xl border relative z-[100] duration-300 ${isNameValid ? 'bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white border-blue-500 shadow-[0_5px_15px_rgba(0,100,255,0.3)] hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-900 text-gray-600 border-gray-800 cursor-not-allowed opacity-60'}`}
                                        >
                                            {lang === 'de' ? 'Lobby beitreten' : 'Join Lobby'}
                                        </button>
                                        <button onClick={() => setUrlRoomCode(null)} className="text-gray-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors w-full py-2">
                                            {lang === 'de' ? 'Einladung ignorieren' : 'Ignore Invite'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3 sm:gap-4 shrink-0 px-1 py-1">
                                        <button 
                                            onClick={() => setMenuScreen('offline')} 
                                            disabled={!isNameValid}
                                            className={`w-full py-4 sm:py-4 font-black rounded-xl transition-all text-base sm:text-xl border relative z-[100] duration-300 ${isNameValid ? 'bg-gradient-to-b from-yellow-500 to-yellow-700 hover:from-yellow-400 hover:to-yellow-600 text-black border-yellow-400 shadow-[0_5px_15px_rgba(250,204,21,0.3)] hover:shadow-[0_0_20px_rgba(250,204,21,0.6)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed opacity-60'}`}
                                        >
                                            {lang === 'de' ? 'Offline spielen' : 'Play Offline'}
                                        </button>

                                        <button 
                                            onClick={() => setShowMultiplayer(true)} 
                                            disabled={!isNameValid}
                                            className={`w-full py-4 sm:py-4 font-black rounded-xl transition-all text-base sm:text-xl border relative z-[100] duration-300 ${isNameValid ? 'bg-gradient-to-b from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white border-blue-500 shadow-[0_5px_15px_rgba(0,100,255,0.3)] hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] hover:-translate-y-1 active:translate-y-0 active:scale-95' : 'bg-gray-900 text-gray-600 border-gray-800 cursor-not-allowed opacity-60'}`}
                                        >
                                            {lang === 'de' ? 'Online spielen' : 'Play Online'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {menuScreen === 'offline' && (
                            <div className="animate-fade-in flex flex-col h-full px-1 pt-1 pb-2">
                                
                                <div className="flex flex-col gap-4 sm:gap-4 flex-grow">
                                    
                                    <div>
                                        <label className="block text-gray-400 text-[10px] font-bold mb-1.5 uppercase tracking-wide">{window.TRANSLATIONS[lang].botsLabel}</label>
                                        <div className="flex justify-between gap-1.5 sm:gap-2">
                                            {[1, 2, 3, 4].map(num => (
                                                <button key={num} onClick={() => setBotCount(num)} className={`flex-1 py-2 sm:py-2 rounded-lg font-bold text-sm sm:text-lg transition-all border ${botCount === num ? 'bg-gradient-to-b from-yellow-400 to-yellow-600 text-black shadow-[0_0_15px_rgba(250,204,21,0.4)] border-yellow-300 scale-105' : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white'}`}>{num}</button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-gray-400 text-[10px] font-bold mb-1.5 uppercase tracking-wide">
                                            {lang === 'de' ? 'Bot-Stärke' : 'Bot Difficulty'}
                                        </label>
                                        <div className="flex justify-between gap-1.5 sm:gap-2">
                                            {[
                                                { id: 'easy', de: 'Leicht', en: 'Easy', color: 'from-green-500/20 to-green-600/40 border-green-500/60 shadow-green-500/20' },
                                                { id: 'normal', de: 'Normal', en: 'Normal', color: 'from-yellow-500/20 to-yellow-600/40 border-yellow-500/60 shadow-yellow-500/20' },
                                                { id: 'hard', de: 'Schwer', en: 'Hard', color: 'from-red-500/20 to-red-600/40 border-red-500/60 shadow-red-500/20' }
                                            ].map(tier => (
                                                <button 
                                                    key={tier.id} 
                                                    onClick={() => setDifficulty(tier.id)} 
                                                    className={`flex-1 py-2 sm:py-2 rounded-lg font-bold text-[10px] sm:text-sm uppercase tracking-wider transition-all border ${
                                                        difficulty === tier.id 
                                                            ? `bg-gradient-to-b ${tier.color} text-white shadow-[0_0_15px_1px] scale-105 font-black` 
                                                            : 'bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white'
                                                    }`}
                                                >
                                                    {lang === 'de' ? tier.de : tier.en}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {isVIP && (
                                        <div className="bg-white/[0.02] p-3 sm:p-3 rounded-lg border border-white/10 flex items-center gap-3 sm:gap-3 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setIsTestMode(!isTestMode)}>
                                            <div className={`w-5 h-5 sm:w-5 sm:h-5 rounded flex items-center justify-center border-2 shrink-0 transition-all ${isTestMode ? 'bg-yellow-500 border-yellow-500 shadow-[0_0_10px_rgba(250,204,21,0.4)]' : 'border-gray-500'}`}>
                                                {isTestMode && <svg className="w-3.5 h-3.5 sm:w-3.5 sm:h-3.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" /></svg>}
                                            </div>
                                            <div className="flex flex-col text-left">
                                                <span className="text-white font-bold text-[10px] sm:text-xs uppercase tracking-wide">{window.TRANSLATIONS[lang].testModeLabel}</span>
                                                <span className="text-gray-400 text-[9px] sm:text-[10px] mt-0.5 leading-tight">
                                                    {window.TRANSLATIONS[lang].testModeDesc}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-3 shrink-0">
                                    <button onClick={startOfflineGame} className={`w-full py-4 sm:py-4 font-black rounded-xl shadow-[0_10px_25px_rgba(0,0,0,0.5)] transition-all text-base sm:text-xl border bg-gradient-to-b from-green-500 to-green-700 hover:from-green-400 hover:to-green-600 text-white hover:-translate-y-1 active:translate-y-0 active:scale-95 border-green-400 uppercase tracking-widest relative z-[100] duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.6)]`}>
                                        {window.TRANSLATIONS[lang].startGame}
                                    </button>
                                    
                                    <button onClick={() => setMenuScreen('home')} className="text-gray-500 hover:text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors w-full py-2.5 relative z-[100] bg-white/5 rounded-lg">
                                        <span className="text-sm sm:text-base leading-none mb-[2px]">←</span> {window.TRANSLATIONS[lang].backToMenu}
                                    </button>
                                </div>
                                
                            </div>
                        )}
                    </div>
                </div>

                <div className="absolute bottom-2 right-4 text-white/30 text-[10px] font-bold tracking-widest z-50 pointer-events-none">
                    {window.APP_VERSION || "v1.7.0"}
                </div>
            </div>
        );
    } else if (gameState.phase === 'finished') {
        currentView = (
            <div className="bg-finished flex flex-col items-center justify-center h-[100dvh] w-full p-4 z-10 font-sans">
                <div className="bg-black/60 p-6 md:p-12 rounded-[2rem] shadow-[0_0_60px_rgba(250,204,21,0.2)] max-w-lg w-full text-center border-2 border-yellow-500/50 backdrop-blur-md relative overflow-hidden animate-pop">
                    
                    <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 mb-6 drop-shadow-md">{window.TRANSLATIONS[lang].finishedTitle}</h2>
                    
                    <div className="space-y-2 sm:space-y-3 mb-8 text-base md:text-xl relative z-10">
                        {gameState.players.sort((a,b) => (a.finishedRank || 99) - (b.finishedRank || 99)).map((p, index) => (
                            <div key={p.id} className={`flex justify-between items-center p-3 sm:p-4 rounded-xl border ${!p.finishedRank ? 'bg-red-900/40 border-red-500/50' : index === 0 ? 'bg-yellow-500/20 border-yellow-500 shadow-[0_0_15px_rgba(250,204,21,0.3)]' : 'bg-white/5 border-white/10'}`}>
                                <span className={`font-black flex items-center gap-2 ${!p.finishedRank ? 'text-red-400' : index === 0 ? 'text-yellow-400' : 'text-gray-300'}`}>
                                    {index === 0 && p.finishedRank ? '1. Platz' : p.finishedRank ? `${p.finishedRank}${window.TRANSLATIONS[lang].place}` : window.TRANSLATIONS[lang].shithead}
                                </span>
                                <span className="font-bold text-white">{p.name}</span>
                            </div>
                        ))}
                    </div>
                    
                    <button onClick={() => setGameState(prev => ({...prev, phase: 'menu'}))} className="px-6 py-4 bg-gradient-to-b from-yellow-400 to-yellow-600 text-black font-black rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.5)] hover:from-yellow-300 hover:to-yellow-500 hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all text-lg w-full border border-yellow-300">
                        {window.TRANSLATIONS[lang].newGame}
                    </button>
                </div>
            </div>
        );
    } else {
        currentView = (
            <div className="h-[100dvh] w-full relative overflow-hidden pb-safe pt-safe bg-game">
                {gameState.phase === 'setup' && <SetupPhase gameState={gameState} setGameState={setGameState} />}
                {gameState.phase === 'playing' && <PlayingPhase gameState={gameState} setGameState={setGameState} />}
            </div>
        );
    }

    return (
        <>
            {currentView}
            {isVIP && <BugReporter />}
        </>
    );
};

const App = () => {
    return <AppContent />;
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);