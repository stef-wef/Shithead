/**
 * SHITHEAD GAME - MULTIPLAYER OVERLAY & LOBBY
 */

const SERVER_URL = window.location.origin;

const getPlayerInitials = (name) => {
    const clean = String(name || '?').trim();
    if (!clean) return '?';
    return clean.slice(0, 2).toUpperCase();
};

const AVATAR_COLORS = [
    'from-amber-400 to-orange-600 text-black',
    'from-sky-400 to-blue-600 text-white',
    'from-emerald-400 to-teal-600 text-black',
    'from-fuchsia-400 to-purple-600 text-white',
    'from-rose-400 to-red-600 text-white'
];

const MultiplayerOverlay = ({ onClose, onStartGame, playerName, lang, initialJoinCode, rejoinRoomCode }) => {
    const { useState, useEffect, useRef } = window;

    const [view, setView] = useState(rejoinRoomCode ? 'auto-rejoin' : (initialJoinCode ? 'auto-join' : 'select'));
    const [inviteCode, setInviteCode] = useState(rejoinRoomCode || "");
    const [joinCodeInput, setJoinCodeInput] = useState(rejoinRoomCode || initialJoinCode || "");
    const [copyState, setCopyState] = useState(null); // 'code' | 'link' | 'share' | null
    const [lobbyPlayers, setLobbyPlayers] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [isConnecting, setIsConnecting] = useState(false);

    // Server-Status & Live-Ping
    const [serverStatus, setServerStatus] = useState('checking'); // 'online' | 'checking' | 'offline' | 'local'
    const [pingMs, setPingMs] = useState(null);
    const [serverRooms, setServerRooms] = useState(null);

    const isLocalFile = window.location.protocol === 'file:';
    const MAX_PLAYERS = 5;

    const translations = {
        de: {
            title: "Online Multiplayer",
            descSelect: `Wie möchtest du spielen, ${playerName}?`,
            hostBtn: "Lobby erstellen",
            hostSub: "Neuen Raum öffnen & Freunde einladen",
            joinBtn: "Lobby beitreten",
            joinSub: "Mit 6-stelligem Raum-Code",
            hostTitle: "Deine Lobby",
            roomCode: "Raum-Code",
            tapToCopy: "Tippen zum Kopieren",
            codeCopied: "Code kopiert!",
            copyLinkBtn: "Link kopieren",
            linkCopied: "Link kopiert!",
            shareBtn: "Teilen",
            players: "Spieler",
            emptySeat: "Freier Platz – lade Freunde ein",
            startBtn: "Spiel starten",
            needMoreOne: "Noch 1 Spieler benötigt...",
            needMoreMany: (n) => `Noch ${n} Spieler benötigt...`,
            joinTitle: "Lobby beitreten",
            enterCode: "Raum-Code eingeben",
            joinRoomBtn: "Beitreten",
            back: "Zurück",
            waitingTitle: "Warte auf Host...",
            waitingDesc: "Sobald alle da sind, startet der Host das Spiel.",
            loadingPlayers: "Lade Spieler...",
            full: "Voll",
            youBadge: "Du",
            kickedTitle: "Entfernt",
            kickedDesc: "Du wurdest aus der Lobby entfernt.",
            roomNotFound: "Dieser Raum existiert nicht (mehr).",
            roomFull: "Dieser Raum ist bereits voll (5/5).",
            gameInProgress: "In diesem Raum läuft bereits eine Runde.",
            notEnoughPlayers: "Mindestens 2 Spieler nötig.",
            lobbyClosedTitle: "Lobby geschlossen",
            lobbyClosedDesc: "Der Host hat die Lobby aufgelöst.",
            serverOnline: "Server online",
            serverChecking: "Verbinde...",
            serverOffline: "Server offline",
            serverLocal: "Lokale Datei",
            roomsActive: (n) => `${n} ${n === 1 ? 'Raum' : 'Räume'} aktiv`,
            localWarning: "Du hast das Spiel als lokale Datei geöffnet. Für Online-Multiplayer öffne die Server-Adresse im Browser (z.B. http://192.168.X.X:3000)."
        },
        en: {
            title: "Online Multiplayer",
            descSelect: `How do you want to play, ${playerName}?`,
            hostBtn: "Create Lobby",
            hostSub: "Open a new room & invite friends",
            joinBtn: "Join Lobby",
            joinSub: "With a 6-character room code",
            hostTitle: "Your Lobby",
            roomCode: "Room Code",
            tapToCopy: "Tap to copy",
            codeCopied: "Code copied!",
            copyLinkBtn: "Copy Link",
            linkCopied: "Link copied!",
            shareBtn: "Share",
            players: "Players",
            emptySeat: "Open seat – invite a friend",
            startBtn: "Start Game",
            needMoreOne: "Waiting for 1 more player...",
            needMoreMany: (n) => `Waiting for ${n} more players...`,
            joinTitle: "Join Lobby",
            enterCode: "Enter Room Code",
            joinRoomBtn: "Join",
            back: "Back",
            waitingTitle: "Waiting for Host...",
            waitingDesc: "The host will start the game shortly.",
            loadingPlayers: "Loading players...",
            full: "Full",
            youBadge: "You",
            kickedTitle: "Removed",
            kickedDesc: "You have been removed from the lobby.",
            roomNotFound: "This room does not exist (anymore).",
            roomFull: "This room is already full (5/5).",
            gameInProgress: "A match is already in progress in this room.",
            notEnoughPlayers: "At least 2 players are required.",
            lobbyClosedTitle: "Lobby Closed",
            lobbyClosedDesc: "The host has closed the lobby.",
            serverOnline: "Server online",
            serverChecking: "Connecting...",
            serverOffline: "Server offline",
            serverLocal: "Local file",
            roomsActive: (n) => `${n} ${n === 1 ? 'room' : 'rooms'} active`,
            localWarning: "You opened the game as a local file. For online multiplayer, open the server address in your browser (e.g. http://192.168.X.X:3000)."
        }
    };
    const T = translations[lang] || translations.en;

    const currentRoomCode = inviteCode || joinCodeInput;
    const fullInviteLink = `${window.location.origin}${window.location.pathname}?room=${currentRoomCode}`;
    const shareText = lang === 'de'
        ? `Lass uns eine Runde Shithead spielen! 💩🃏\nKomm in meine Lobby (Code: ${currentRoomCode}):`
        : `Let's play a round of Shithead! 💩🃏\nJoin my lobby (Code: ${currentRoomCode}):`;

    // Refs gegen stale Closures in Socket-Callbacks
    const onStartGameRef = useRef(onStartGame);
    const onCloseRef = useRef(onClose);
    const currentRoomCodeRef = useRef(currentRoomCode);
    const lobbyPlayersRef = useRef(lobbyPlayers);
    const viewRef = useRef(view);
    const TRef = useRef(T);
    const copyTimerRef = useRef(null);

    useEffect(() => { onStartGameRef.current = onStartGame; }, [onStartGame]);
    useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
    useEffect(() => { currentRoomCodeRef.current = currentRoomCode; }, [currentRoomCode]);
    useEffect(() => { lobbyPlayersRef.current = lobbyPlayers; }, [lobbyPlayers]);
    useEffect(() => { viewRef.current = view; }, [view]);
    useEffect(() => { TRef.current = T; }, [T]);

    const flashCopy = (type) => {
        setCopyState(type);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopyState(null), 2000);
    };

    const copyText = async (text, type) => {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                flashCopy(type);
                return true;
            }
        } catch (err) {}

        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
            if (ok) flashCopy(type);
        } catch (err) {}
        document.body.removeChild(textArea);
        return ok;
    };

    const handleCopyCode = () => {
        if (!currentRoomCode) return;
        copyText(currentRoomCode, 'code');
    };

    const handleCopyLink = () => {
        if (!currentRoomCode) return;
        copyText(fullInviteLink, 'link');
    };

    const handleShare = async () => {
        if (!currentRoomCode) return;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Shithead Multiplayer',
                    text: shareText,
                    url: fullInviteLink
                });
                flashCopy('share');
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }
        await copyText(`${shareText} ${fullInviteLink}`, 'share');
    };

    const checkServerStatus = () => {
        if (isLocalFile) {
            setServerStatus('local');
            setPingMs(null);
            setServerRooms(null);
            return;
        }
        setServerStatus(prev => prev === 'online' ? 'online' : 'checking');

        if (window.gameSocket && window.gameSocket.connected) {
            const started = performance.now();
            let settled = false;
            const timeout = setTimeout(() => {
                if (!settled) {
                    settled = true;
                    setServerStatus('offline');
                    setPingMs(null);
                }
            }, 2500);

            window.gameSocket.emit('ping_check', {}, (res) => {
                if (settled) return;
                settled = true;
                clearTimeout(timeout);
                if (res && res.ok) {
                    setServerStatus('online');
                    setPingMs(Math.max(1, Math.round(performance.now() - started)));
                    setServerRooms(typeof res.rooms === 'number' ? res.rooms : null);
                } else {
                    setServerStatus('offline');
                }
            });
            return;
        }

        const started = performance.now();
        fetch('/api/status', { cache: 'no-store' })
            .then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP')))
            .then(data => {
                if (data && data.ok) {
                    setServerStatus('online');
                    setPingMs(Math.max(1, Math.round(performance.now() - started)));
                    setServerRooms(typeof data.rooms === 'number' ? data.rooms : null);
                } else {
                    setServerStatus('offline');
                }
            })
            .catch(() => {
                setServerStatus('offline');
                setPingMs(null);
            });
    };

    const handleJoinLobby = (codeToJoin = joinCodeInput) => {
        const cleaned = String(codeToJoin || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        setJoinCodeInput(cleaned);
        if (cleaned.length < 3) {
            if (viewRef.current === 'auto-join') setView('join');
            return;
        }
        setErrorMessage("");
        setIsConnecting(true);

        if (window.io && window.gameSocket && !isLocalFile) {
            const clientId = window.getClientId ? window.getClientId() : null;
            if (window.gameSocket.connected) {
                window.gameSocket.emit('join_room', { roomCode: cleaned, playerName, clientId });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('join_room', { roomCode: cleaned, playerName, clientId });
                    } else if (checks > 30) {
                        clearInterval(checkInterval);
                        setIsConnecting(false);
                        setServerStatus('offline');
                        setErrorMessage(lang === 'de' ? "Verbindung zum Server fehlgeschlagen." : "Could not connect to server.");
                        setView('join');
                    }
                }, 150);
            }
        } else if (isLocalFile) {
            setIsConnecting(false);
            setErrorMessage(lang === 'de' ? "Keine Serververbindung möglich (lokale Datei)." : "Server unavailable (local file).");
            setView('join');
        } else {
            let checks = 0;
            const waitScriptInterval = setInterval(() => {
                checks++;
                if (window.io && window.gameSocket) {
                    clearInterval(waitScriptInterval);
                    handleJoinLobby(cleaned);
                } else if (checks > 30) {
                    clearInterval(waitScriptInterval);
                    setIsConnecting(false);
                    setErrorMessage(lang === 'de' ? "Keine Serververbindung möglich." : "No server connection available.");
                    setView('join');
                }
            }, 100);
        }
    };

    const handleCreateLobby = () => {
        setErrorMessage("");
        setIsConnecting(true);

        if (window.io && window.gameSocket && !isLocalFile) {
            const clientId = window.getClientId ? window.getClientId() : null;
            if (window.gameSocket.connected) {
                window.gameSocket.emit('create_room', { playerName, clientId });
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        window.gameSocket.emit('create_room', { playerName, clientId });
                    } else if (checks > 20) {
                        clearInterval(checkInterval);
                        setIsConnecting(false);
                        setServerStatus('offline');
                        setErrorMessage(lang === 'de' ? "Server offline – lokale Vorschau-Lobby erstellt." : "Server offline – created local preview lobby.");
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

    // Auto-Join / Auto-Rejoin beim Öffnen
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
                            setErrorMessage(TRef.current.roomNotFound);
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

    // Einmalige Socket-Initialisierung & Listener ohne Flackern
    useEffect(() => {
        const initSocketListeners = (s) => {
            s.off('connect', handleConnect).on('connect', handleConnect);
            s.off('disconnect', handleDisconnect).on('disconnect', handleDisconnect);
            s.off('connect_error', handleDisconnect).on('connect_error', handleDisconnect);

            s.off('room_created').on('room_created', (data) => {
                setInviteCode(data.roomCode);
                setJoinCodeInput("");
                setErrorMessage("");
                setView('host');
                setIsConnecting(false);
                checkServerStatus();
            });

            s.off('room_joined').on('room_joined', (data) => {
                if (data && data.roomCode) setInviteCode(data.roomCode);
                setErrorMessage("");
                setView('waiting');
                setIsConnecting(false);
                checkServerStatus();
            });

            s.off('returned_to_lobby').on('returned_to_lobby', (data) => {
                setInviteCode(data.roomCode);
                setJoinCodeInput(data.roomCode);
                setErrorMessage("");
                setView(data.isHost ? 'host' : 'waiting');
                setIsConnecting(false);
                checkServerStatus();
            });

            s.off('update_players').on('update_players', (players) => {
                setLobbyPlayers(players);
                const meInLobby = players.find(p => p.id === s.id);
                if (meInLobby && meInLobby.isHost) {
                    setInviteCode(prev => prev || currentRoomCodeRef.current);
                    setView(prev => (prev === 'waiting' || prev === 'auto-rejoin') ? 'host' : prev);
                }
            });

            s.off('kicked').on('kicked', () => {
                setView('kicked');
            });

            s.off('error_message').on('error_message', (data) => {
                const t = TRef.current;
                if (data.message === "room_not_found") {
                    setErrorMessage(t.roomNotFound);
                    setView(prev => prev === 'auto-rejoin' ? 'select' : 'join');
                } else if (data.message === "room_full") {
                    setErrorMessage(t.roomFull);
                    setView('join');
                } else if (data.message === "game_in_progress") {
                    setErrorMessage(t.gameInProgress);
                    setView('join');
                } else if (data.message === "not_enough_players") {
                    setErrorMessage(t.notEnoughPlayers);
                }
                setIsConnecting(false);
            });

            s.off('game_started').on('game_started', (data) => {
                const code = (data && data.roomCode) || currentRoomCodeRef.current;
                if (onStartGameRef.current) {
                    onStartGameRef.current((data && data.players) || lobbyPlayersRef.current, code);
                } else if (onCloseRef.current) {
                    onCloseRef.current();
                }
            });
        };

        const handleConnect = () => {
            checkServerStatus();
        };
        const handleDisconnect = () => {
            if (!isLocalFile) {
                setServerStatus('offline');
                setPingMs(null);
            }
        };

        if (isLocalFile) {
            setServerStatus('local');
            return;
        }

        if (!window.io) {
            const script = document.createElement('script');
            script.src = "https://cdn.socket.io/4.7.4/socket.io.min.js";
            script.crossOrigin = "anonymous";
            script.onload = () => {
                window.gameSocket = window.io(SERVER_URL, {
                    transports: ['websocket', 'polling']
                });
                initSocketListeners(window.gameSocket);
                checkServerStatus();
            };
            script.onerror = () => {
                setServerStatus('offline');
                if (viewRef.current !== 'auto-join') {
                    setErrorMessage(lang === 'de' ? "Socket.io konnte nicht geladen werden." : "Could not load Socket.io.");
                }
            };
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
            checkServerStatus();
        }

        const pingInterval = setInterval(checkServerStatus, 8000);

        return () => {
            clearInterval(pingInterval);
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            if (window.gameSocket && window.gameSocket.off) {
                window.gameSocket.off('connect', handleConnect);
                window.gameSocket.off('disconnect', handleDisconnect);
                window.gameSocket.off('connect_error', handleDisconnect);
                window.gameSocket.off('room_created');
                window.gameSocket.off('room_joined');
                window.gameSocket.off('returned_to_lobby');
                window.gameSocket.off('update_players');
                window.gameSocket.off('kicked');
                window.gameSocket.off('error_message');
                window.gameSocket.off('game_started');
            }
        };
    }, [isLocalFile]);

    const [isStarting, setIsStarting] = useState(false);

    useEffect(() => {
        if (view !== 'host') setIsStarting(false);
    }, [view]);

    const handleStartGame = () => {
        if (isStarting) return;
        setIsStarting(true);
        setErrorMessage("");
        if (window.gameSocket && !isLocalFile && window.gameSocket.connected) {
            window.gameSocket.emit('start_game', { roomCode: inviteCode });
            setTimeout(() => setIsStarting(false), 3000);
        } else {
            if (onStartGame) onStartGame(lobbyPlayers, inviteCode || 'LOKAL');
            else onClose();
        }
    };

    const handleLeaveLobby = () => {
        setIsStarting(false);
        if (window.gameSocket && !isLocalFile) {
            window.gameSocket.emit('leave_lobby');
        }
        setInviteCode("");
        setJoinCodeInput("");
        setLobbyPlayers([]);
        setErrorMessage("");
        setView('select');
    };

    const handleCloseOverlay = () => {
        if (view === 'host' || view === 'waiting') handleLeaveLobby();
        onClose();
    };

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') handleCloseOverlay(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [view]);

    const isTouchOrMobile = typeof navigator !== 'undefined' && (
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
        (navigator.maxTouchPoints > 0 && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
    );
    const canNativeShare = Boolean(typeof navigator !== 'undefined' && typeof navigator.share === 'function' && isTouchOrMobile);

    const renderPlayerSlots = () => {
        const mySocketId = window.gameSocket?.id;
        const emptyCount = Math.max(0, MAX_PLAYERS - lobbyPlayers.length);

        return (
            <div className="space-y-1.5">
                {lobbyPlayers.map((p, idx) => {
                    const isMe = p.id === mySocketId || p.id === 'lokal';
                    const avatarClass = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                    return (
                        <div
                            key={p.id}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all animate-fade-in ${isMe ? 'bg-yellow-500/12 border-yellow-400/40' : 'bg-white/[0.05] border-white/10'}`}
                        >
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${avatarClass} font-black text-[11px] flex items-center justify-center shrink-0 shadow-sm`}>
                                    {getPlayerInitials(p.name)}
                                </div>
                                <span className="font-bold text-white truncate text-sm">{p.name}</span>
                                {isMe && (
                                    <span className="px-1.5 py-0.5 rounded bg-white/12 text-yellow-200 text-[9px] font-black uppercase tracking-wider shrink-0">
                                        {T.youBadge}
                                    </span>
                                )}
                            </div>
                            {p.isHost && (
                                <span className="px-2 py-0.5 rounded-full bg-yellow-400/20 border border-yellow-400/45 text-yellow-300 text-[10px] font-black uppercase tracking-wider shrink-0">
                                    👑 Host
                                </span>
                            )}
                        </div>
                    );
                })}

                {emptyCount > 0 && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-dashed border-white/14 bg-black/20 text-gray-400 text-xs">
                        <span className="font-medium truncate">
                            {lang === 'de'
                                ? `${emptyCount} ${emptyCount === 1 ? 'freier Platz' : 'freie Plätze'} – lade Freunde ein`
                                : `${emptyCount} open ${emptyCount === 1 ? 'seat' : 'seats'} – invite friends`}
                        </span>
                        <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                            {Array.from({ length: MAX_PLAYERS }).map((_, i) => (
                                <span
                                    key={i}
                                    className={`w-2 h-2 rounded-full transition-colors ${i < lobbyPlayers.length ? 'bg-yellow-400' : 'bg-white/15'}`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderInviteCard = () => (
        <div className="bg-black/40 border border-yellow-500/30 rounded-2xl p-3 sm:p-3.5 mb-3.5 shadow-inner">
            <button
                type="button"
                onClick={handleCopyCode}
                title={T.tapToCopy}
                className="w-full flex flex-col items-center group cursor-pointer active:scale-[0.98] transition-transform"
            >
                <span className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.18em] mb-0.5">
                    {copyState === 'code' ? (
                        <span className="text-emerald-400">✓ {T.codeCopied}</span>
                    ) : (
                        `${T.roomCode} · ${T.tapToCopy}`
                    )}
                </span>
                <div className={`text-3xl font-black tracking-[0.22em] pl-[0.22em] mb-2.5 transition-colors ${copyState === 'code' ? 'text-emerald-300' : 'text-white group-hover:text-yellow-200 drop-shadow-[0_0_12px_rgba(250,204,21,0.38)]'}`}>
                    {currentRoomCode}
                </div>
            </button>

            <div className={canNativeShare ? 'grid grid-cols-2 gap-2' : 'flex'}>
                <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs transition-all border flex items-center justify-center gap-1.5 active:scale-95 ${copyState === 'link' ? 'bg-emerald-500 text-black border-emerald-300' : 'bg-white/[0.08] text-yellow-200 border-white/15 hover:bg-white/[0.14] hover:border-yellow-400/50'}`}
                >
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <span className="truncate">{copyState === 'link' ? T.linkCopied : T.copyLinkBtn}</span>
                </button>

                {canNativeShare && (
                    <button
                        type="button"
                        onClick={handleShare}
                        className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs transition-all border flex items-center justify-center gap-1.5 active:scale-95 ${copyState === 'share' ? 'bg-emerald-500 text-black border-emerald-300' : 'bg-white/[0.08] text-white border-white/15 hover:bg-white/[0.14] hover:border-yellow-400/50'}`}
                    >
                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        <span className="truncate">{copyState === 'share' ? (lang === 'de' ? 'Geteilt!' : 'Shared!') : T.shareBtn}</span>
                    </button>
                )}
            </div>
        </div>
    );

    const statusBadgeConfig = {
        online: { dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]', text: 'text-emerald-300', label: pingMs ? `${T.serverOnline} · ${pingMs}ms` : T.serverOnline },
        checking: { dot: 'bg-yellow-400 animate-pulse', text: 'text-yellow-300', label: T.serverChecking },
        offline: { dot: 'bg-red-500', text: 'text-red-300', label: T.serverOffline },
        local: { dot: 'bg-orange-400', text: 'text-orange-300', label: T.serverLocal }
    }[serverStatus];

    const missingPlayers = Math.max(0, 2 - lobbyPlayers.length);

    const isLobbyView = view === 'host' || view === 'waiting';

    return (
        <div className="fixed inset-0 modal-backdrop-blur z-[9999] flex items-center justify-center p-2.5 sm:p-4 lg:p-6" onClick={handleCloseOverlay}>

            <div className={`modal-velvet p-4 sm:p-6 lg:p-7 rounded-[1.5rem] sm:rounded-[1.75rem] ${isLobbyView ? 'max-w-md lg:max-w-2xl' : 'max-w-md lg:max-w-lg'} w-full max-h-[92dvh] flex flex-col overflow-hidden relative animate-pop transition-all`} onClick={e => e.stopPropagation()}>

                {/* Schliessen (immer oben rechts fixiert) */}
                <button
                    onClick={handleCloseOverlay}
                    aria-label={lang === 'en' ? 'Close' : 'Schließen'}
                    className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 lg:top-5 lg:right-5 z-20 w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center bg-white/5 border border-white/15 rounded-full text-gray-300 hover:text-white hover:bg-red-500/80 hover:border-red-400 transition-all active:scale-90"
                >
                    <svg className="w-4 h-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
                        <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
                    </svg>
                </button>

                {/* Fixierter Header: Live Server-Status Pill + Titel */}
                <div className="shrink-0">
                    <div className="flex items-center justify-center mb-1.5 lg:mb-2">
                        <button
                            type="button"
                            onClick={checkServerStatus}
                            title={serverRooms !== null ? T.roomsActive(serverRooms) : statusBadgeConfig.label}
                            className="inline-flex items-center gap-2 px-3 py-1 lg:px-3.5 lg:py-1.5 rounded-full bg-black/40 border border-white/10 hover:border-white/25 transition-all text-[11px] lg:text-xs font-bold"
                        >
                            <span className={`w-2 h-2 rounded-full ${statusBadgeConfig.dot}`}></span>
                            <span className={statusBadgeConfig.text}>{statusBadgeConfig.label}</span>
                            {serverStatus === 'online' && serverRooms !== null && serverRooms > 0 && (
                                <span className="text-gray-400 border-l border-white/15 pl-2 text-[10px] lg:text-[11px]">
                                    {T.roomsActive(serverRooms)}
                                </span>
                            )}
                        </button>
                    </div>

                    <h1 className="text-xl sm:text-3xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500 mb-3 sm:mb-4 lg:mb-5 text-center uppercase tracking-tight">
                        {T.title}
                    </h1>
                </div>

                {/* Scrollbarer Mittelbereich */}
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">

                {/* MODUS WÄHLEN */}
                {view === 'select' && (
                    <div className="animate-fade-in">
                        {isLocalFile && (
                            <div className="bg-red-500/15 border border-red-400/50 p-3 rounded-xl mb-4 text-xs text-red-200 font-medium text-center leading-relaxed">
                                {T.localWarning}
                            </div>
                        )}
                        <p className="text-center text-gray-300/85 mb-5 text-sm lg:text-base font-medium">{T.descSelect}</p>

                        {errorMessage && (
                            <div className="bg-red-500/18 border border-red-400/50 text-red-200 p-3 rounded-xl text-xs sm:text-sm text-center mb-4 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="flex flex-col gap-3 lg:gap-3.5">
                            <button
                                onClick={handleCreateLobby}
                                disabled={isConnecting}
                                className={`w-full p-4 lg:p-5 rounded-2xl text-left transition-all flex items-center gap-3.5 lg:gap-4 ${isConnecting ? 'bg-yellow-700/60 text-yellow-100 cursor-wait border border-yellow-500/30' : 'btn-gold'}`}
                            >
                                <div className="w-11 h-11 lg:w-12 lg:h-12 rounded-xl bg-black/15 flex items-center justify-center shrink-0">
                                    {isConnecting ? (
                                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                                    ) : (
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="font-black text-base sm:text-lg lg:text-xl leading-tight uppercase tracking-wide">{T.hostBtn}</span>
                                    <span className="text-[11px] sm:text-xs lg:text-sm font-semibold opacity-75 truncate">{T.hostSub}</span>
                                </div>
                            </button>

                            <button
                                onClick={() => { setErrorMessage(""); setView('join'); }}
                                disabled={isConnecting}
                                className="w-full p-4 lg:p-5 rounded-2xl text-left transition-all flex items-center gap-3.5 lg:gap-4 bg-white/[0.06] border border-yellow-400/35 text-white hover:bg-white/[0.11] hover:border-yellow-400/70 active:scale-[0.98]"
                            >
                                <div className="w-11 h-11 lg:w-12 lg:h-12 rounded-xl bg-yellow-400/15 border border-yellow-400/30 text-yellow-300 flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                    </svg>
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="font-black text-base sm:text-lg lg:text-xl leading-tight uppercase tracking-wide text-yellow-200">{T.joinBtn}</span>
                                    <span className="text-[11px] sm:text-xs lg:text-sm text-gray-300/75 truncate">{T.joinSub}</span>
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {/* AUTO-JOIN LOADING SCREEN */}
                {(view === 'auto-join' || view === 'auto-rejoin') && (
                    <div className="flex flex-col items-center justify-center py-10 animate-pop w-full">
                        <div className="w-12 h-12 border-4 border-yellow-500/30 border-t-yellow-400 rounded-full animate-spin mb-5 shadow-[0_0_18px_rgba(250,204,21,0.4)]"></div>
                        <h2 className="text-lg font-black text-yellow-300 text-center uppercase tracking-wider">
                            {lang === 'de' ? 'Lobby wird betreten...' : 'Joining Lobby...'}
                        </h2>
                    </div>
                )}

                {/* HOST LOBBY */}
                {view === 'host' && (
                    <div className="animate-fade-in">
                        <h2 className="text-sm font-black text-yellow-300/85 text-center mb-2.5 lg:mb-4 uppercase tracking-[0.18em]">{T.hostTitle}</h2>

                        {errorMessage && (
                            <div className="bg-red-500/18 border border-red-400/50 text-red-200 p-2.5 rounded-xl text-xs text-center mb-3 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="lg:grid lg:grid-cols-2 lg:gap-5 lg:items-start">
                            <div>{renderInviteCard()}</div>

                            <div className="mb-3 lg:mb-0">
                                <h3 className="text-gray-300/80 text-[11px] lg:text-xs font-bold uppercase tracking-widest mb-2 flex items-center justify-between">
                                    <span>{T.players} ({lobbyPlayers.length}/{MAX_PLAYERS})</span>
                                    {lobbyPlayers.length === MAX_PLAYERS && (
                                        <span className="text-emerald-300 text-[10px] px-2 py-0.5 bg-emerald-500/20 rounded-full border border-emerald-400/40">{T.full}</span>
                                    )}
                                </h3>
                                {renderPlayerSlots()}
                            </div>
                        </div>

                        <div className="mt-3 lg:mt-5 pt-3 border-t border-white/10 flex flex-col lg:flex-row-reverse gap-2 lg:gap-3">
                            <button
                                onClick={handleStartGame}
                                disabled={isStarting || (lobbyPlayers.length < 2 && inviteCode !== "LOKAL")}
                                className={`w-full lg:flex-[2] py-3 sm:py-3.5 font-black rounded-xl text-sm sm:text-base uppercase tracking-wider transition-all ${!isStarting && (lobbyPlayers.length >= 2 || inviteCode === "LOKAL") ? 'btn-emerald' : 'bg-white/[0.06] text-gray-400 border border-white/10 cursor-not-allowed'}`}
                            >
                                {isStarting
                                    ? (lang === 'de' ? 'Startet...' : 'Starting...')
                                    : (lobbyPlayers.length >= 2 || inviteCode === "LOKAL"
                                        ? T.startBtn
                                        : (missingPlayers === 1 ? T.needMoreOne : T.needMoreMany(missingPlayers)))}
                            </button>

                            <button onClick={handleLeaveLobby} className="btn-back-elegant w-full lg:flex-1 justify-center text-xs lg:text-sm py-2.5">
                                <span className="text-base leading-none">←</span> {T.back}
                            </button>
                        </div>
                    </div>
                )}

                {/* LOBBY BEITRETEN */}
                {view === 'join' && (
                    <form
                        onSubmit={(e) => { e.preventDefault(); handleJoinLobby(); }}
                        className="animate-fade-in"
                    >
                        <h2 className="text-sm font-black text-yellow-300/85 text-center mb-4 uppercase tracking-[0.18em]">{T.joinTitle}</h2>

                        {errorMessage && (
                            <div className="bg-red-500/18 border border-red-400/50 text-red-200 p-3 rounded-xl text-xs sm:text-sm text-center mb-4 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="mb-5">
                            <label htmlFor="join-code-input" className="block text-yellow-200/75 text-[11px] lg:text-xs font-bold mb-2 uppercase tracking-widest">
                                {T.enterCode}
                            </label>
                            <input
                                id="join-code-input"
                                type="text"
                                autoFocus
                                autoCapitalize="characters"
                                autoComplete="off"
                                enterKeyHint="go"
                                spellCheck={false}
                                value={joinCodeInput}
                                onChange={e => {
                                    setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
                                    setErrorMessage("");
                                }}
                                maxLength={6}
                                placeholder="ABC123"
                                className="w-full py-4 px-3 rounded-2xl bg-black/50 border-2 border-yellow-500/35 text-yellow-300 font-black text-center text-3xl tracking-[0.28em] pl-[0.28em] focus:outline-none focus:border-yellow-400 focus:shadow-[0_0_20px_rgba(250,204,21,0.22)] transition-all placeholder-white/15 uppercase"
                            />
                            <p className="text-[10px] lg:text-xs text-gray-400/80 text-center mt-2">
                                {lang === 'de' ? 'Mit Enter direkt beitreten' : 'Press Enter to join directly'}
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={joinCodeInput.length < 3 || isConnecting}
                            className={`w-full py-3.5 sm:py-4 font-black rounded-xl text-base sm:text-lg uppercase tracking-wider flex items-center justify-center gap-2.5 ${joinCodeInput.length >= 3 && !isConnecting ? 'btn-gold' : 'bg-white/[0.06] text-gray-500 border border-white/10 cursor-not-allowed'}`}
                        >
                            {isConnecting && <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>}
                            {T.joinRoomBtn}
                        </button>

                        <button type="button" onClick={() => { setErrorMessage(""); setView('select'); }} className="btn-back-elegant w-full mt-3 justify-center text-xs lg:text-sm py-2.5">
                            <span className="text-base leading-none">←</span> {T.back}
                        </button>
                    </form>
                )}

                {/* WARTE AUF HOST */}
                {view === 'waiting' && (
                    <div className="flex flex-col w-full animate-fade-in">
                        <div className="flex flex-col items-center text-center mb-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/12 border border-yellow-400/30 text-yellow-300 text-xs font-bold mb-1.5">
                                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                                {T.waitingTitle}
                            </div>
                            <p className="text-gray-300/75 text-xs lg:text-sm">{T.waitingDesc}</p>
                        </div>

                        <div className="lg:grid lg:grid-cols-2 lg:gap-5 lg:items-start mb-4">
                            <div>{renderInviteCard()}</div>

                            <div>
                                <h3 className="text-gray-300/80 text-[11px] lg:text-xs font-bold uppercase tracking-widest mb-2 flex items-center justify-between">
                                    <span>{T.players} ({lobbyPlayers.length}/{MAX_PLAYERS})</span>
                                </h3>
                                {lobbyPlayers.length > 0 ? renderPlayerSlots() : (
                                    <div className="text-center text-gray-400 text-sm italic py-4">{T.loadingPlayers}</div>
                                )}
                            </div>
                        </div>

                        <button onClick={handleLeaveLobby} className="btn-back-elegant w-full justify-center text-xs lg:text-sm py-2.5">
                            <span className="text-base leading-none">←</span> {T.back}
                        </button>
                    </div>
                )}

                {/* GEKICKT ANSICHT */}
                {view === 'kicked' && (
                    <div className="flex flex-col items-center justify-center py-5 animate-pop w-full text-center">
                        <div className="w-16 h-16 bg-red-500/15 rounded-2xl flex items-center justify-center mb-4 border border-red-400/45 shadow-[0_0_24px_rgba(239,68,68,0.28)]">
                            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-red-400 mb-2 uppercase tracking-wider">{T.kickedTitle}</h2>
                        <p className="text-gray-300/80 font-medium text-sm mb-6">{T.kickedDesc}</p>

                        <button onClick={() => setView('select')} className="btn-back-elegant w-full justify-center py-3 text-xs">
                            <span className="text-base leading-none">←</span> {T.back}
                        </button>
                    </div>
                )}

                {/* LOBBY GESCHLOSSEN */}
                {view === 'closed' && (
                    <div className="flex flex-col items-center justify-center py-5 animate-pop w-full text-center">
                        <div className="w-16 h-16 bg-orange-500/15 rounded-2xl flex items-center justify-center mb-4 border border-orange-400/45 shadow-[0_0_24px_rgba(249,115,22,0.28)]">
                            <svg className="w-8 h-8 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-orange-400 mb-2 uppercase tracking-wider">{T.lobbyClosedTitle}</h2>
                        <p className="text-gray-300/80 font-medium text-sm mb-6">{T.lobbyClosedDesc}</p>

                        <button onClick={() => setView('select')} className="btn-back-elegant w-full justify-center py-3 text-xs">
                            <span className="text-base leading-none">←</span> {T.back}
                        </button>
                    </div>
                )}
                </div>
            </div>
        </div>
    );
};

window.MultiplayerOverlay = MultiplayerOverlay;
