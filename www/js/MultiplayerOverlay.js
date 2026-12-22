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

const MultiplayerOverlay = ({ onClose, onStartGame, playerName, lang, initialJoinCode, rejoinRoomCode, frameless = false }) => {
    const { useState, useEffect, useRef } = window;

    const [view, setView] = useState(rejoinRoomCode ? 'auto-rejoin' : (initialJoinCode ? 'auto-join' : 'select'));
    const [inviteCode, setInviteCode] = useState(rejoinRoomCode || "");
    const [joinCodeInput, setJoinCodeInput] = useState(rejoinRoomCode || initialJoinCode || "");
    const [copyState, setCopyState] = useState(null); // 'code' | 'link' | 'share' | null
    const [lobbyPlayers, setLobbyPlayers] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [isConnecting, setIsConnecting] = useState(false);

    // Server-Status, Live-Ping & Server-Liste
    const [serverStatus, setServerStatus] = useState('checking'); // 'online' | 'checking' | 'offline' | 'local'
    const [pingMs, setPingMs] = useState(null);
    const [serverRooms, setServerRooms] = useState(null);
    const [activeRooms, setActiveRooms] = useState([]);
    const [isLoadingRooms, setIsLoadingRooms] = useState(false);
    const [isPublicLobby, setIsPublicLobby] = useState(true);
    const [lobbyNameInput, setLobbyNameInput] = useState("");
    const [activeLobbyName, setActiveLobbyName] = useState("");
    const [privateHintHost, setPrivateHintHost] = useState(null);
    const quickCodeInputRef = useRef(null);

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
        ? `Lass uns eine Runde Shithead spielen!\nKomm in meine Lobby (Code: ${currentRoomCode}):`
        : `Let's play a round of Shithead!\nJoin my lobby (Code: ${currentRoomCode}):`;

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

    const fetchRooms = () => {
        if (isLocalFile) {
            setActiveRooms([]);
            return;
        }
        setIsLoadingRooms(true);
        if (window.gameSocket && window.gameSocket.connected) {
            window.gameSocket.emit('get_rooms', null, (res) => {
                setIsLoadingRooms(false);
                if (res && Array.isArray(res.rooms)) {
                    setActiveRooms(res.rooms);
                    setServerRooms(res.rooms.length);
                }
            });
            return;
        }
        fetch(`${SERVER_URL}/api/rooms`, { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                setIsLoadingRooms(false);
                if (data && Array.isArray(data.rooms)) {
                    setActiveRooms(data.rooms);
                    setServerRooms(data.rooms.length);
                }
            })
            .catch(() => setIsLoadingRooms(false));
    };

    const handleToggleVisibility = (nextPublic) => {
        setIsPublicLobby(nextPublic);
        if (view === 'host' && inviteCode && inviteCode !== 'LOKAL' && window.gameSocket && window.gameSocket.connected) {
            window.gameSocket.emit('set_room_visibility', { roomCode: inviteCode, isPublic: nextPublic });
        }
    };

    const handleJoinLobby = (codeToJoin = joinCodeInput) => {
        const cleaned = String(codeToJoin || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        setJoinCodeInput(cleaned);
        if (cleaned.length < 3) {
            if (viewRef.current === 'auto-join') setView('join');
            return;
        }
        setErrorMessage("");
        setPrivateHintHost(null);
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
                        setView('select');
                    }
                }, 150);
            }
        } else if (isLocalFile) {
            setIsConnecting(false);
            setErrorMessage(lang === 'de' ? "Keine Serververbindung möglich (lokale Datei)." : "Server unavailable (local file).");
            setView('select');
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
                    setView('select');
                }
            }, 100);
        }
    };

    const connectTimeoutRef = useRef(null);
    const clearConnectTimeout = () => {
        if (connectTimeoutRef.current) {
            clearTimeout(connectTimeoutRef.current);
            connectTimeoutRef.current = null;
        }
    };

    const emitCreateRoomSafe = (targetPublic) => {
        const clientId = window.getClientId ? window.getClientId() : null;
        const defaultLobbyName = lang === 'de'
            ? `Lobby von ${playerName || 'Host'}`
            : `Lobby by ${playerName || 'Host'}`;
        const finalLobbyName = lobbyNameInput.trim().slice(0, 28) || defaultLobbyName;
        clearConnectTimeout();
        connectTimeoutRef.current = setTimeout(() => {
            setIsConnecting(false);
            setErrorMessage(lang === 'de'
                ? "Server antwortet gerade nicht – bitte noch einmal klicken."
                : "Server did not respond in time – please try again.");
            checkServerStatus();
        }, 6500);

        window.gameSocket.emit('create_room', { playerName, clientId, isPublic: targetPublic, lobbyName: finalLobbyName }, (res) => {
            clearConnectTimeout();
            if (res && res.ok && res.roomCode) {
                setInviteCode(res.roomCode);
                if (typeof res.isPublic === 'boolean') setIsPublicLobby(res.isPublic);
                setActiveLobbyName(res.lobbyName || finalLobbyName);
                if (Array.isArray(res.players)) setLobbyPlayers(res.players);
                setJoinCodeInput("");
                setErrorMessage("");
                setView('host');
                setIsConnecting(false);
            }
        });
    };

    const handleCreateLobby = (overridePublic) => {
        const targetPublic = typeof overridePublic === 'boolean' ? overridePublic : isPublicLobby;
        setErrorMessage("");
        setPrivateHintHost(null);
        setIsConnecting(true);

        if (window.io && window.gameSocket && !isLocalFile) {
            if (window.gameSocket.connected) {
                emitCreateRoomSafe(targetPublic);
            } else {
                window.gameSocket.connect();
                let checks = 0;
                const checkInterval = setInterval(() => {
                    checks++;
                    if (window.gameSocket.connected) {
                        clearInterval(checkInterval);
                        emitCreateRoomSafe(targetPublic);
                    } else if (checks > 25) {
                        clearInterval(checkInterval);
                        clearConnectTimeout();
                        setIsConnecting(false);
                        setServerStatus('offline');
                        setErrorMessage(lang === 'de' ? "Verbindung zum Server fehlgeschlagen – bitte erneut versuchen." : "Could not connect to server – please try again.");
                    }
                }, 200);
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
                    handleCreateLobby(targetPublic);
                } else if (checks > 30) {
                    clearInterval(waitScriptInterval);
                    setIsConnecting(false);
                    setErrorMessage(lang === 'de' ? "Keine Serververbindung möglich." : "No server connection available.");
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

            s.off('rooms_updated').on('rooms_updated', (roomsList) => {
                if (Array.isArray(roomsList)) {
                    setActiveRooms(roomsList);
                    setServerRooms(roomsList.length);
                }
            });

            s.off('room_visibility_updated').on('room_visibility_updated', (data) => {
                if (data && typeof data.isPublic === 'boolean') {
                    setIsPublicLobby(data.isPublic);
                }
            });

            s.off('room_created').on('room_created', (data) => {
                clearConnectTimeout();
                setInviteCode(data.roomCode);
                if (typeof data.isPublic === 'boolean') setIsPublicLobby(data.isPublic);
                if (data && data.lobbyName) setActiveLobbyName(data.lobbyName);
                if (Array.isArray(data.players)) setLobbyPlayers(data.players);
                setJoinCodeInput("");
                setErrorMessage("");
                setView('host');
                setIsConnecting(false);
                checkServerStatus();
            });

            s.off('room_joined').on('room_joined', (data) => {
                clearConnectTimeout();
                if (data && data.roomCode) setInviteCode(data.roomCode);
                if (data && data.lobbyName) setActiveLobbyName(data.lobbyName);
                setErrorMessage("");
                setView('waiting');
                setIsConnecting(false);
                checkServerStatus();
            });

            s.off('returned_to_lobby').on('returned_to_lobby', (data) => {
                clearConnectTimeout();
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
                clearConnectTimeout();
                const t = TRef.current;
                if (data.message === "room_not_found") {
                    setErrorMessage(t.roomNotFound);
                    setView(prev => (prev === 'auto-rejoin' || prev === 'auto-join') ? 'select' : prev);
                } else if (data.message === "room_full") {
                    setErrorMessage(t.roomFull);
                } else if (data.message === "game_in_progress") {
                    setErrorMessage(t.gameInProgress);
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
            fetchRooms();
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
                    transports: ['polling', 'websocket']
                });
                initSocketListeners(window.gameSocket);
                checkServerStatus();
                fetchRooms();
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
                    transports: ['polling', 'websocket']
                });
            }
            if (window.gameSocket.disconnected) {
                window.gameSocket.connect();
            }
            initSocketListeners(window.gameSocket);
            checkServerStatus();
            fetchRooms();
        }

        const pingInterval = setInterval(() => {
            checkServerStatus();
            if (viewRef.current === 'select') fetchRooms();
        }, 20000);

        return () => {
            clearInterval(pingInterval);
            clearConnectTimeout();
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            if (window.gameSocket && window.gameSocket.off) {
                window.gameSocket.off('connect', handleConnect);
                window.gameSocket.off('disconnect', handleDisconnect);
                window.gameSocket.off('connect_error', handleDisconnect);
                window.gameSocket.off('rooms_updated');
                window.gameSocket.off('room_visibility_updated');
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
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-400/20 border border-yellow-400/45 text-yellow-300 text-[10px] font-black uppercase tracking-wider shrink-0">
                                    <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 17h14l1-9-4.5 3.5L12 5l-3.5 6.5L4 8l1 9z" />
                                    </svg>
                                    Host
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
    const isHubView = view === 'select';

    const handleSelectPrivateRoom = (room) => {
        setPrivateHintHost(room.hostName || room.lobbyName || 'Host');
        setJoinCodeInput('');
        setErrorMessage('');
        setTimeout(() => {
            if (quickCodeInputRef.current) {
                quickCodeInputRef.current.focus();
                quickCodeInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 40);
    };

    const GlobeIcon = ({ className = "w-3.5 h-3.5 shrink-0" }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
    );

    const LockIcon = ({ className = "w-3.5 h-3.5 shrink-0" }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    );

    const renderVisibilityToggle = (compact = false) => (
        <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10 ${compact ? 'mb-3' : 'mb-2.5'}`}>
            <button
                type="button"
                onClick={() => handleToggleVisibility(true)}
                className={`py-2 px-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 border ${isPublicLobby
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                    : 'bg-transparent text-gray-400 border-transparent hover:text-gray-200 hover:bg-white/[0.04]'}`}
            >
                <GlobeIcon />
                <span>{lang === 'de' ? 'Öffentlich' : 'Public'}</span>
            </button>
            <button
                type="button"
                onClick={() => handleToggleVisibility(false)}
                className={`py-2 px-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 border ${!isPublicLobby
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                    : 'bg-transparent text-gray-400 border-transparent hover:text-gray-200 hover:bg-white/[0.04]'}`}
            >
                <LockIcon />
                <span>{lang === 'de' ? 'Privat' : 'Private'}</span>
            </button>
        </div>
    );

    const serverStatusPill = (
        <button
            type="button"
            onClick={() => { checkServerStatus(); fetchRooms(); }}
            title={serverRooms !== null ? T.roomsActive(serverRooms) : statusBadgeConfig.label}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 border border-white/15 hover:border-yellow-400/40 backdrop-blur-md transition-all text-[11px] lg:text-xs font-bold shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
        >
            <span className={`w-2 h-2 rounded-full ${statusBadgeConfig.dot}`}></span>
            <span className={statusBadgeConfig.text}>{statusBadgeConfig.label}</span>
            {serverStatus === 'online' && serverRooms !== null && (
                <span className="text-gray-300/80 border-l border-white/15 pl-2 text-[10px] lg:text-[11px]">
                    {T.roomsActive(serverRooms)}
                </span>
            )}
        </button>
    );

    const outerContainerClass = frameless
        ? "w-full h-full max-w-[1440px] mx-auto px-12 xl:px-20 py-10 flex flex-col justify-center relative z-20 animate-fade-in"
        : "fixed inset-0 modal-backdrop-blur z-[9999] flex items-center justify-center p-2.5 sm:p-4 lg:p-6";

    const innerPanelClass = frameless
        ? `${isHubView ? 'max-w-5xl' : (isLobbyView ? 'max-w-4xl' : 'max-w-xl')} w-full mx-auto max-h-[88dvh] flex flex-col relative transition-all`
        : `modal-velvet p-4 sm:p-6 lg:p-7 rounded-[1.5rem] sm:rounded-[1.75rem] ${isHubView ? 'max-w-md lg:max-w-4xl' : (isLobbyView ? 'max-w-md lg:max-w-2xl' : 'max-w-md lg:max-w-lg')} w-full max-h-[92dvh] flex flex-col overflow-hidden relative animate-pop transition-all`;

    return (
        <div className={outerContainerClass} onClick={frameless ? undefined : handleCloseOverlay}>

            <div className={innerPanelClass} onClick={frameless ? undefined : (e => e.stopPropagation())}>

                {/* Schliessen (nur im mobilen Modal oben rechts) */}
                {!frameless && (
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
                )}

                {/* Header: Frameless PC-Bühne (wie Offline-Modus) vs. Kompaktes Mobile-Modal */}
                {frameless ? (
                    <div className="shrink-0 flex items-end justify-between gap-4 mb-6">
                        <div>
                            {!isLobbyView && (
                                <button
                                    type="button"
                                    onClick={handleCloseOverlay}
                                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 hover:border-yellow-400/60 text-white hover:text-yellow-200 text-xs sm:text-sm font-black uppercase tracking-[0.14em] shadow-[0_6px_20px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all active:scale-95 mb-4 group"
                                >
                                    <svg className="w-4 h-4 shrink-0 group-hover:-translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                    <span>{lang === 'de' ? 'Zurück zum Menü' : 'Back to Menu'}</span>
                                </button>
                            )}
                            <h1 className="text-3xl xl:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 uppercase tracking-tight leading-none">
                                {T.title}
                            </h1>
                        </div>
                        <div className="pb-1">
                            {serverStatusPill}
                        </div>
                    </div>
                ) : (
                    <div className="shrink-0">
                        <div className="flex items-center justify-center mb-1.5 lg:mb-2">
                            {serverStatusPill}
                        </div>

                        <h1 className="text-xl sm:text-3xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500 mb-3 sm:mb-4 lg:mb-5 text-center uppercase tracking-tight">
                            {T.title}
                        </h1>
                    </div>
                )}

                {/* Scrollbarer Mittelbereich */}
                <div className={`flex-1 min-h-0 overflow-y-auto custom-scrollbar ${frameless ? 'pr-1' : 'pr-0.5'}`}>

                {/* MULTIPLAYER HUB (ERSTELLEN + CODE + LIVE SERVER-LISTE) */}
                {view === 'select' && (
                    <div className="animate-fade-in">
                        {isLocalFile && (
                            <div className="bg-red-500/15 border border-red-400/50 p-3 rounded-xl mb-4 text-xs text-red-200 font-medium text-center leading-relaxed">
                                {T.localWarning}
                            </div>
                        )}

                        {errorMessage && (
                            <div className="bg-red-500/18 border border-red-400/50 text-red-200 p-3 rounded-xl text-xs sm:text-sm text-center mb-4 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
                            {/* LINKE SPALTE: Lobby erstellen + Schnell-Join per Code */}
                            <div className="lg:col-span-5 flex flex-col gap-3.5">
                                {/* Card 1: Neue Lobby erstellen */}
                                <form
                                    onSubmit={(e) => { e.preventDefault(); if (!isConnecting) handleCreateLobby(isPublicLobby); }}
                                    className="rounded-2xl bg-gradient-to-b from-white/[0.06] to-black/35 border border-yellow-500/25 p-4 shadow-inner flex flex-col"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="text-[11px] font-black uppercase tracking-[0.18em] text-yellow-300/90">
                                            {lang === 'de' ? 'Neue Lobby' : 'New Lobby'}
                                        </span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isPublicLobby
                                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                                            : 'bg-amber-500/15 text-amber-300 border-amber-400/35'}`}>
                                            {isPublicLobby
                                                ? (lang === 'de' ? 'Offen für alle' : 'Open to all')
                                                : (lang === 'de' ? 'Nur mit Code' : 'Code required')}
                                        </span>
                                    </div>

                                    {renderVisibilityToggle(false)}

                                    <div className="mb-3">
                                        <label htmlFor="lobby-name-input" className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400 mb-1">
                                            {lang === 'de' ? 'Lobby-Name (optional)' : 'Lobby Name (optional)'}
                                        </label>
                                        <input
                                            id="lobby-name-input"
                                            type="text"
                                            maxLength={28}
                                            autoComplete="off"
                                            value={lobbyNameInput}
                                            onChange={(e) => setLobbyNameInput(e.target.value)}
                                            placeholder={lang === 'de' ? `Lobby von ${playerName || 'Host'}` : `Lobby by ${playerName || 'Host'}`}
                                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 focus:border-yellow-400/75 text-white text-xs sm:text-sm font-semibold placeholder-white/30 focus:outline-none transition-all"
                                        />
                                    </div>

                                    <p className="text-[11px] text-gray-300/75 leading-relaxed mb-3 min-h-[28px]">
                                        {isPublicLobby
                                            ? (lang === 'de'
                                                ? 'Erscheint offen in der Server-Liste – jeder kann mit 1 Klick beitreten.'
                                                : 'Listed openly in the server browser – anyone can join in 1 click.')
                                            : (lang === 'de'
                                                ? 'Erscheint als gesperrt – Beitritt nur per 6-stelligem Raum-Code oder Link.'
                                                : 'Listed as locked – join only with the 6-character room code or link.')}
                                    </p>

                                    <button
                                        type="submit"
                                        disabled={isConnecting}
                                        className={`w-full py-3.5 px-4 rounded-xl font-black text-sm sm:text-base uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 ${isConnecting ? 'bg-yellow-700/60 text-yellow-100 cursor-wait border border-yellow-500/30' : 'btn-gold'}`}
                                    >
                                        {isConnecting ? (
                                            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                                        ) : (
                                            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                            </svg>
                                        )}
                                        <span>{T.hostBtn}</span>
                                    </button>
                                </form>

                                {/* Card 2: Direkt mit Raum-Code beitreten */}
                                <form
                                    onSubmit={(e) => { e.preventDefault(); handleJoinLobby(); }}
                                    className="rounded-2xl bg-black/35 border border-white/12 p-4 flex flex-col"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                        <label htmlFor="quick-join-code-input" className="text-[11px] font-black uppercase tracking-[0.18em] text-gray-300/90">
                                            {lang === 'de' ? 'Mit Raum-Code beitreten' : 'Join with Room Code'}
                                        </label>
                                        <span className="text-[10px] font-bold text-gray-400">Enter ↵</span>
                                    </div>

                                    {privateHintHost && (
                                        <div className="mb-2.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center justify-between gap-2 animate-fade-in">
                                            <span className="truncate inline-flex items-center gap-1.5">
                                                <LockIcon className="w-3 h-3 shrink-0" />
                                                <span className="truncate">{lang === 'de' ? `Code für ${privateHintHost}s Lobby eingeben` : `Enter code for ${privateHintHost}'s lobby`}</span>
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setPrivateHintHost(null)}
                                                className="text-amber-300/80 hover:text-white shrink-0 px-1"
                                                aria-label="Clear"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    )}

                                    <div className="flex items-stretch gap-2">
                                        <input
                                            ref={quickCodeInputRef}
                                            id="quick-join-code-input"
                                            type="text"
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
                                            className={`flex-1 min-w-0 py-2.5 px-3 rounded-xl bg-black/55 border text-yellow-300 font-black text-center text-lg tracking-[0.22em] pl-[0.22em] focus:outline-none transition-all placeholder-white/20 uppercase ${privateHintHost ? 'border-amber-400/70 shadow-[0_0_16px_rgba(245,158,11,0.22)]' : 'border-yellow-500/30 focus:border-yellow-400 focus:shadow-[0_0_14px_rgba(250,204,21,0.2)]'}`}
                                        />
                                        <button
                                            type="submit"
                                            disabled={joinCodeInput.length < 3 || isConnecting}
                                            className={`px-4 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider shrink-0 transition-all ${joinCodeInput.length >= 3 && !isConnecting ? 'btn-emerald' : 'bg-white/[0.06] text-gray-500 border border-white/10 cursor-not-allowed'}`}
                                        >
                                            {T.joinRoomBtn}
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* RECHTE SPALTE: Live Server-Liste */}
                            <div className="lg:col-span-7 rounded-2xl bg-black/40 border border-white/12 p-4 flex flex-col min-h-[240px] lg:min-h-[360px]">
                                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10 shrink-0">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className={`w-2 h-2 rounded-full shrink-0 ${serverStatus === 'online' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse' : 'bg-gray-500'}`}></span>
                                        <h2 className="text-xs sm:text-sm font-black uppercase tracking-[0.16em] text-white truncate">
                                            {lang === 'de' ? 'Live Server-Liste' : 'Live Server List'}
                                        </h2>
                                        <span className="px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/12 text-[11px] font-black text-yellow-300 shrink-0">
                                            {activeRooms.length}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={fetchRooms}
                                        disabled={isLoadingRooms}
                                        title={lang === 'de' ? 'Aktualisieren' : 'Refresh'}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[11px] font-bold text-gray-200 transition-all active:scale-95 shrink-0"
                                    >
                                        <svg className={`w-3.5 h-3.5 ${isLoadingRooms ? 'animate-spin text-yellow-300' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                        <span className="hidden sm:inline">{lang === 'de' ? 'Aktualisieren' : 'Refresh'}</span>
                                    </button>
                                </div>

                                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-0.5 max-h-[260px] lg:max-h-[310px]">
                                    {activeRooms.length === 0 ? (
                                        <div className="h-full min-h-[175px] flex flex-col items-center justify-center text-center px-4 py-6 rounded-xl border border-dashed border-white/12 bg-white/[0.02]">
                                            <div className="w-11 h-11 rounded-2xl bg-yellow-400/10 border border-yellow-400/25 flex items-center justify-center text-yellow-300/80 mb-3">
                                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                                </svg>
                                            </div>
                                            <p className="text-sm font-bold text-gray-200 mb-1">
                                                {lang === 'de' ? 'Aktuell keine Lobbys offen' : 'No active lobbies right now'}
                                            </p>
                                            <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                                                {lang === 'de'
                                                    ? 'Erstelle links eine öffentliche Lobby für alle oder eine private Lobby mit Raum-Code.'
                                                    : 'Create a public lobby for anyone or a private lobby with a room code on the left.'}
                                            </p>
                                        </div>
                                    ) : (
                                        activeRooms.map((room, idx) => {
                                            const isInGame = room.phase !== 'lobby';
                                            const isFull = room.playerCount >= (room.maxPlayers || MAX_PLAYERS);
                                            const canDirectJoin = !isInGame && !isFull && room.isPublic && room.roomCode;
                                            const isLockedOpen = !isInGame && !isFull && !room.isPublic;
                                            const avatarStyle = AVATAR_COLORS[idx % AVATAR_COLORS.length];

                                            return (
                                                <div
                                                    key={room.id || `${room.hostName}-${idx}`}
                                                    className={`rounded-xl p-3 border transition-all flex items-center justify-between gap-3 ${canDirectJoin
                                                        ? 'bg-white/[0.05] hover:bg-white/[0.09] border-emerald-400/25 hover:border-emerald-400/50'
                                                        : (isLockedOpen
                                                            ? 'bg-white/[0.04] hover:bg-white/[0.08] border-amber-400/25 hover:border-amber-400/50'
                                                            : 'bg-black/25 border-white/10 opacity-70')}`}
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${avatarStyle} flex items-center justify-center text-xs font-black shrink-0 shadow-md relative`}>
                                                            {getPlayerInitials(room.hostName)}
                                                            <span className={`absolute -bottom-1 -right-1 bg-black/90 rounded-full p-0.5 border border-white/25 ${room.isPublic ? 'text-emerald-300' : 'text-amber-300'}`}>
                                                                {room.isPublic ? <GlobeIcon className="w-2.5 h-2.5" /> : <LockIcon className="w-2.5 h-2.5" />}
                                                            </span>
                                                        </div>

                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span className="font-black text-sm text-white truncate max-w-[140px] sm:max-w-[190px]">
                                                                    {room.lobbyName || room.hostName}
                                                                </span>
                                                                <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border shrink-0 ${room.isPublic
                                                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                                                                    : 'bg-amber-500/15 text-amber-300 border-amber-400/35'}`}>
                                                                    {room.isPublic
                                                                        ? (lang === 'de' ? 'Öffentlich' : 'Public')
                                                                        : (lang === 'de' ? 'Privat' : 'Private')}
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-[11px] font-bold text-gray-300">
                                                                    {room.playerCount}/{room.maxPlayers || MAX_PLAYERS} {T.players}
                                                                </span>
                                                                <div className="flex items-center gap-1" aria-hidden="true">
                                                                    {Array.from({ length: room.maxPlayers || MAX_PLAYERS }).map((_, dotIdx) => (
                                                                        <span
                                                                            key={dotIdx}
                                                                            className={`w-1.5 h-1.5 rounded-full ${dotIdx < room.playerCount ? 'bg-yellow-400' : 'bg-white/15'}`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="shrink-0">
                                                        {isInGame ? (
                                                            <span className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                                                                {lang === 'de' ? 'Im Spiel' : 'In Game'}
                                                            </span>
                                                        ) : isFull ? (
                                                            <span className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-red-500/15 border border-red-400/30 text-[11px] font-bold text-red-300 uppercase tracking-wider">
                                                                {T.full}
                                                            </span>
                                                        ) : canDirectJoin ? (
                                                            <button
                                                                type="button"
                                                                disabled={isConnecting}
                                                                onClick={() => handleJoinLobby(room.roomCode)}
                                                                className="px-3.5 py-2 rounded-xl btn-emerald text-xs font-black uppercase tracking-wider active:scale-95 transition-transform"
                                                            >
                                                                {T.joinRoomBtn}
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSelectPrivateRoom(room)}
                                                                className="px-3 py-2 rounded-xl bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/45 text-amber-200 text-xs font-black uppercase tracking-wider active:scale-95 transition-all flex items-center gap-1.5"
                                                            >
                                                                <LockIcon className="w-3.5 h-3.5 shrink-0" />
                                                                <span>Code</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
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
                        <h2 className="text-sm font-black text-yellow-300/90 text-center mb-2.5 lg:mb-4 uppercase tracking-[0.16em] truncate px-2">{activeLobbyName || T.hostTitle}</h2>

                        {errorMessage && (
                            <div className="bg-red-500/18 border border-red-400/50 text-red-200 p-2.5 rounded-xl text-xs text-center mb-3 font-bold animate-shake">
                                {errorMessage}
                            </div>
                        )}

                        <div className="lg:grid lg:grid-cols-2 lg:gap-5 lg:items-start">
                            <div>
                                {renderVisibilityToggle(true)}
                                {renderInviteCard()}
                            </div>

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
                            {activeLobbyName && (
                                <h2 className="text-sm font-black text-yellow-300/90 uppercase tracking-[0.16em] mb-1.5 truncate max-w-full px-2">
                                    {activeLobbyName}
                                </h2>
                            )}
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
