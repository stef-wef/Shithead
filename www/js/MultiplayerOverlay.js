/**
 * SHITHEAD GAME - MULTIPLAYER OVERLAY
 */

const SERVER_URL = window.location.origin;

const MultiplayerOverlay = ({ onClose, onStartGame, playerName, lang, initialJoinCode, rejoinRoomCode }) => {
    const { useState, useEffect } = window;
    
    const [view, setView] = useState(rejoinRoomCode ? 'auto-rejoin' : (initialJoinCode ? 'auto-join' : 'select'));
    const [inviteCode, setInviteCode] = useState(rejoinRoomCode || "");
    const [joinCodeInput, setJoinCodeInput] = useState(rejoinRoomCode || initialJoinCode || "");
    const [copied, setCopied] = useState(false);
    const [lobbyPlayers, setLobbyPlayers] = useState([]);
    const [errorMessage, setErrorMessage] = useState(""); 
    const [isConnecting, setIsConnecting] = useState(false);
    
    const isLocalFile = window.location.protocol === 'file:';
    const MAX_PLAYERS = 5;

    const translations = {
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
            kickedDesc: "Du wurdest aus der Lobby entfernt.",
            roomNotFound: "Fehler: Dieser Raum existiert nicht!",
            roomFull: "Fehler: Dieser Raum ist bereits voll!",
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
            kickedDesc: "You have been removed from the lobby.",
            roomNotFound: "Error: This room does not exist!",
            roomFull: "Error: This room is already full!",
            lobbyClosedTitle: "Lobby Closed",
            lobbyClosedDesc: "The host has closed the lobby.",
            localWarning: "⚠️ You opened the game as a local file! For multiplayer, everyone needs to access the Host's IP via browser (e.g., http://192.168.X.X:3000)."
        }
    };
    const T = translations[lang] || translations.en;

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

    const handleJoinLobby = (codeToJoin = joinCodeInput) => {
        if (codeToJoin.length < 3) {
            if (view === 'auto-join') setView('join');
            return;
        }
        setErrorMessage("");
        setIsConnecting(true);
        
        if (window.io && window.gameSocket && !isLocalFile) {
            const clientId = window.getClientId ? window.getClientId() : null;
            if (window.gameSocket.connected) {
                window.gameSocket.emit('join_room', { roomCode: codeToJoin, playerName: playerName, clientId });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('join_room', { roomCode: codeToJoin, playerName: playerName, clientId });
                    } else if (checks > 30) {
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
        } else if (view === 'auto-rejoin' && rejoinRoomCode) {
            setErrorMessage("");
            setIsConnecting(true);
            if (window.io && window.gameSocket && !isLocalFile) {
                const clientId = window.getClientId ? window.getClientId() : null;
                if (window.gameSocket.connected) {
                    window.gameSocket.emit('return_to_lobby', { roomCode: rejoinRoomCode, playerName, clientId });
                } else {
                    window.gameSocket.connect();
                    let checks = 0;
                    const checkInterval = setInterval(() => {
                        checks++;
                        if (window.gameSocket.connected) {
                            clearInterval(checkInterval);
                            window.gameSocket.emit('return_to_lobby', { roomCode: rejoinRoomCode, playerName, clientId });
                        } else if (checks > 30) {
                            clearInterval(checkInterval);
                            setIsConnecting(false);
                            setErrorMessage(T.roomNotFound);
                            setView('select');
                        }
                    }, 150);
                }
            } else {
                setIsConnecting(false);
                setInviteCode("LOKAL");
                setLobbyPlayers([{ id: "lokal", name: playerName, isHost: true }]);
                setView('host');
            }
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

            s.off('returned_to_lobby').on('returned_to_lobby', (data) => {
                setInviteCode(data.roomCode);
                setJoinCodeInput(data.roomCode);
                setView(data.isHost ? 'host' : 'waiting');
                setIsConnecting(false);
            });
            
            s.off('update_players').on('update_players', (players) => {
                setLobbyPlayers(players);
                const meInLobby = players.find(p => p.id === s.id);
                if (meInLobby && meInLobby.isHost) {
                    setInviteCode(prev => prev || currentRoomCode);
                    setView(prev => (prev === 'waiting' || prev === 'auto-rejoin') ? 'host' : prev);
                }
            });
            
            s.off('kicked').on('kicked', () => {
                setView('kicked');
            });
            
            s.off('error_message').on('error_message', (data) => {
                if (data.message === "room_not_found") {
                    setErrorMessage(T.roomNotFound);
                    setView('join'); 
                } else if (data.message === "room_full") {
                    setErrorMessage(T.roomFull);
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
                window.gameSocket.off('returned_to_lobby');
                window.gameSocket.off('update_players');
                window.gameSocket.off('kicked');
                window.gameSocket.off('error_message');
                window.gameSocket.off('game_started');
            }
        };
    }, [playerName, onStartGame, onClose, T.roomNotFound, T.roomFull, isLocalFile, currentRoomCode, view]); 

    const handleCreateLobby = () => {
        setErrorMessage("");
        setIsConnecting(true);
        
        if (window.io && window.gameSocket && !isLocalFile) {
            const clientId = window.getClientId ? window.getClientId() : null;
            if (window.gameSocket.connected) {
                window.gameSocket.emit('create_room', { playerName: playerName, clientId });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('create_room', { playerName: playerName, clientId });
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
                {(view === 'auto-join' || view === 'auto-rejoin') && (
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
