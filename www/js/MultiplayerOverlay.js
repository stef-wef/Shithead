/**
 * SHITHEAD GAME - MULTIPLAYER OVERLAY
 */

const SERVER_URL = window.location.origin;

// HIER GEFIXT: initialJoinCode als neuen Parameter entgegengenommen
const MultiplayerOverlay = ({ onClose, onStartGame, playerName, lang, initialJoinCode }) => {
    const { useState, useEffect } = window;
    
    const [view, setView] = useState(initialJoinCode ? 'join' : 'select');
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
            copyLink: "Link kopieren",
            whatsapp: "WhatsApp",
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
            copyLink: "Copy Link",
            whatsapp: "WhatsApp",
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
                    onStartGame(data.players, inviteCode || joinCodeInput);
                } else if (onStartGame) {
                    onStartGame(lobbyPlayers, inviteCode || joinCodeInput); 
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
                setErrorMessage("Socket.io konnte nicht geladen werden (Internetverbindung prüfen).");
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
    }, [playerName, onStartGame, onClose, T.roomNotFound, isLocalFile, inviteCode, joinCodeInput]); 

    const handleCreateLobby = () => {
        setErrorMessage("");
        
        if (window.io && window.gameSocket && !isLocalFile) {
            setIsConnecting(true);
            
            if (window.gameSocket.connected) {
                window.gameSocket.emit('create_room', { playerName: playerName });
                setTimeout(() => setIsConnecting(false), 500);
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('create_room', { playerName: playerName });
                        setIsConnecting(false);
                    } else if (checks > 15) { 
                        clearInterval(checkInterval);
                        setIsConnecting(false);
                        setErrorMessage("Server offline! Lokale Lobby erstellt (Zweiter Tab kann nicht beitreten). Läuft server.js?");
                        setInviteCode("LOKAL");
                        setLobbyPlayers([{ id: "lokal", name: playerName, isHost: true }]);
                        setView('host');
                    }
                }, 150);
            }
        } else {
            setInviteCode("LOKAL");
            setLobbyPlayers([{ id: "lokal", name: playerName, isHost: true }]);
            setView('host');
        }
    };

    const handleJoinLobby = () => {
        if (joinCodeInput.length < 3) return;
        setErrorMessage("");
        
        if (window.io && window.gameSocket && !isLocalFile) {
            setIsConnecting(true);
            
            if (window.gameSocket.connected) {
                window.gameSocket.emit('join_room', { roomCode: joinCodeInput, playerName: playerName });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('join_room', { roomCode: joinCodeInput, playerName: playerName });
                    } else if (checks > 15) {
                        clearInterval(checkInterval);
                        setIsConnecting(false);
                        setErrorMessage("Verbindung zum Backend (Port 3000) gescheitert. Bitte prüfe, ob der Server läuft!");
                    }
                }, 150);
            }
        } else {
            setErrorMessage("Keine Serververbindung möglich.");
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

    // HIER GEFIXT: Dynamische URL Generierung inklusive des Raum-Codes als URL Parameter
    const fullInviteLink = `${window.location.origin}${window.location.pathname}?room=${inviteCode}`;
    const shareText = lang === 'de' ? `Lass uns Shithead spielen! Komm in meine Lobby:` : `Let's play Shithead! Join my lobby:`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + fullInviteLink)}`;

    const handleCopyLink = () => {
        const fallbackCopy = (text) => {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.top = "-9999px";
            textArea.style.left = "-9999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err) {
                console.error("Kopieren fehlgeschlagen:", err);
            }
            document.body.removeChild(textArea);
        };

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(fullInviteLink)
                .then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                })
                .catch(() => fallbackCopy(fullInviteLink));
        } else {
            fallbackCopy(fullInviteLink);
        }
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

                {/* HOST LOBBY */}
                {view === 'host' && (
                    <div className="animate-fade-in">
                        <h2 className="text-xl font-bold text-yellow-300 text-center mb-4 uppercase tracking-wider">{T.hostTitle}</h2>
                        
                        <div className="bg-black/40 border border-yellow-500/30 rounded-xl p-4 mb-6 flex flex-col items-center shadow-inner">
                            <span className="text-gray-400 text-sm font-bold uppercase mb-1">{T.roomCode}</span>
                            <div className="text-4xl font-black tracking-widest text-white mb-4 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]">{inviteCode}</div>
                            
                            {/* HIER GEFIXT: Link-Kopieren und WhatsApp-Button */}
                            <div className="flex gap-2 w-full">
                                <button onClick={handleCopyLink} className={`flex-1 py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all border flex items-center justify-center gap-2 ${copied ? 'bg-green-500 text-black border-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-white/5 text-yellow-300 border-white/10 hover:bg-white/10 hover:border-yellow-500/50'}`}>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                    {copied ? T.copied : T.copyLink}
                                </button>
                                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1 py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all border bg-[#25D366]/20 text-[#25D366] border-[#25D366]/50 hover:bg-[#25D366]/30 hover:border-[#25D366] flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                                    {T.whatsapp}
                                </a>
                            </div>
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
                        <button onClick={handleJoinLobby} disabled={joinCodeInput.length < 3 || isConnecting} className={`w-full py-4 font-black rounded-xl transition-all text-xl border uppercase tracking-wider flex items-center justify-center gap-3 ${joinCodeInput.length >= 3 && !isConnecting ? 'bg-gradient-to-b from-yellow-500 to-yellow-700 hover:from-yellow-400 hover:to-yellow-600 text-black border-yellow-400 hover:-translate-y-1 active:translate-y-0 active:scale-95 shadow-[0_5px_15px_rgba(250,204,21,0.3)]' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed opacity-70'}`}>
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
                        <div className="w-12 h-12 border-4 border-yellow-500/30 border-t-yellow-400 rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(250,204,21,0.5)]"></div>
                        <h2 className="text-xl font-black text-yellow-400 text-center mb-1 uppercase tracking-wide drop-shadow-md">{T.waitingTitle}</h2>
                        <p className="text-yellow-100/50 text-center font-medium text-sm mb-6">{T.waitingDesc}</p>
                        
                        <div className="w-full bg-black/40 border border-yellow-500/30 rounded-xl p-4 mb-6 shadow-inner text-left">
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