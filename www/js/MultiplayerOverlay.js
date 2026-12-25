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

// Merkt sich die aktuelle Lobby, falls das Overlay beim Wechsel Desktop <-> Mobil neu aufgebaut wird
const lobbySession = { code: null };

const LOBBY_ICON_PATHS = {
    close: 'M6 6l12 12M18 6L6 18',
    back: 'M10 19l-7-7 7-7M3 12h18',
    plus: 'M12 5v14M5 12h14',
    refresh: 'M4 4v5h5M20 20v-5h-5M5.1 15a7.5 7.5 0 0013.4 1.5M18.9 9A7.5 7.5 0 005.5 7.5',
    globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.6 3.5 5.7 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.7-3.5-9s1-6.4 3.5-9z',
    lock: 'M7 11h10a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2v-5a2 2 0 012-2zM8 11V8a4 4 0 018 0v3',
    copy: 'M10 8h8a2 2 0 012 2v8a2 2 0 01-2 2h-8a2 2 0 01-2-2v-8a2 2 0 012-2zM16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2',
    link: 'M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.300l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1',
    share: 'M12 15V4M8 7.500L12 3.500l4 4M5 12v6a2 2 0 002 2h10a2 2 0 002-2v-6',
    check: 'M5 13l4.500 4.500L19 7',
    crown: 'M5 18h14l1.500-10-4.700 3.500L12 5l-3.800 6.500L3.500 8 5 18z',
    exit: 'M14 4H7a2 2 0 00-2 2v12a2 2 0 002 2h7M11 12h10M17.500 8.500L21 12l-3.500 3.500',
    alert: 'M12 8v5M12 16.500v.01M12 3a9 9 0 100 18 9 9 0 000-18z'
};

const LobbyIcon = ({ name, className = 'w-4 h-4' }) => (
    <svg className={`${className} shrink-0`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={LOBBY_ICON_PATHS[name]} />
    </svg>
);

// Sitzplätze als kleine Spielkarten: gold = besetzt, Umriss = frei
const LobbySeats = ({ filled, total, label }) => (
    <span className="inline-flex items-center gap-1 shrink-0" role="img" aria-label={label} title={label}>
        {Array.from({ length: total }).map((_, i) => (
            <span
                key={i}
                className={`w-2.5 h-3.5 rounded-[3px] border ${i < filled ? 'bg-gradient-to-b from-yellow-300 to-amber-500 border-yellow-200' : 'border-white/30'}`}
            />
        ))}
    </span>
);

const MultiplayerOverlay = ({ onClose, onStartGame, playerName, lang, initialJoinCode, rejoinRoomCode, frameless = false }) => {
    const { useState, useEffect, useRef } = window;

    const isLocalFile = window.location.protocol === 'file:';
    const MAX_PLAYERS = 5;
    const de = lang === 'de';

    const returnCodeRef = useRef(rejoinRoomCode || lobbySession.code || null);

    // 'select' | 'auto-join' | 'auto-rejoin' | 'host' | 'waiting' | 'kicked'
    const [view, setView] = useState(returnCodeRef.current ? 'auto-rejoin' : (initialJoinCode ? 'auto-join' : 'select'));
    const [inviteCode, setInviteCode] = useState('');
    const [joinCodeInput, setJoinCodeInput] = useState('');
    const [copyState, setCopyState] = useState(null); // 'code' | 'link' | 'share' | null
    const [lobbyPlayers, setLobbyPlayers] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [pending, setPendingState] = useState(null); // 'create' | 'return' | Raum-Code des laufenden Beitritts
    const [isStarting, setIsStarting] = useState(false);

    const [serverStatus, setServerStatus] = useState('checking'); // 'online' | 'checking' | 'offline' | 'local'
    const [pingMs, setPingMs] = useState(null);
    const [activeRooms, setActiveRooms] = useState([]);
    const [isLoadingRooms, setIsLoadingRooms] = useState(false);
    const [showAllRooms, setShowAllRooms] = useState(false);
    const [isPublicLobby, setIsPublicLobby] = useState(true);
    const [lobbyNameInput, setLobbyNameInput] = useState('');
    const [activeLobbyName, setActiveLobbyName] = useState('');

    const translations = {
        de: {
            title: "Online spielen",
            close: "Schließen",
            backToMenu: "Zurück zum Menü",
            back: "Zurück",
            openLobbies: "Offene Lobbys",
            refresh: "Aktualisieren",
            join: "Beitreten",
            emptyTitle: "Noch keine offene Lobby",
            emptyDesc: "Mach den Anfang. Andere sehen deine Lobby sofort hier.",
            emptyBtn: "Öffentliche Lobby öffnen",
            offlineTitle: "Server nicht erreichbar",
            offlineDesc: "Prüfe deine Internetverbindung und versuche es noch einmal.",
            retry: "Erneut versuchen",
            moreRooms: "Weitere Räume",
            showAll: (n) => `Alle ${n} anzeigen`,
            showLess: "Weniger anzeigen",
            inGame: "Spiel läuft",
            full: "Voll",
            codeOnly: "Nur mit Code",
            seats: (a, b) => `${a} von ${b} Plätzen besetzt`,
            createTitle: "Lobby erstellen",
            lobbyName: "Name der Lobby",
            defaultLobby: `Lobby von ${playerName || 'Host'}`,
            public: "Öffentlich",
            private: "Privat",
            publicHint: "Alle können direkt beitreten.",
            privateHint: "Beitritt nur mit Code oder Link.",
            codeTitle: "Code eingeben",
            roomCode: "Raum-Code",
            joining: "Lobby wird betreten",
            hostTitle: "Deine Lobby",
            lobbyTitle: "Lobby",
            tapToCopy: "Code kopieren",
            code: "Code",
            link: "Link",
            shareBtn: "Teilen",
            copied: "Kopiert",
            shared: "Geteilt",
            players: "Spieler",
            free: "Frei",
            you: "Du",
            away: "Verbindet",
            startBtn: "Spiel starten",
            starting: "Startet",
            needPlayers: "Warte auf Mitspieler",
            waitingHost: "Warte, bis der Host startet",
            leave: "Lobby verlassen",
            reconnecting: "Verbindung unterbrochen. Verbinde neu",
            kickedTitle: "Entfernt",
            kickedDesc: "Du wurdest aus der Lobby entfernt.",
            roomNotFound: "Diesen Raum gibt es nicht mehr.",
            lobbyLost: "Deine Lobby gibt es nicht mehr. Die Verbindung war zu lange unterbrochen.",
            roomFull: "Dieser Raum ist schon voll (5/5).",
            gameInProgress: "In diesem Raum läuft bereits eine Runde.",
            notEnoughPlayers: "Zum Starten müssen mindestens 2 Spieler verbunden sein.",
            connectFailed: "Keine Verbindung zum Server. Bitte versuche es noch einmal.",
            noAnswer: "Der Server antwortet gerade nicht. Bitte versuche es noch einmal.",
            serverOnline: "Online",
            serverChecking: "Verbinde",
            serverOffline: "Offline",
            serverLocal: "Lokale Datei",
            localWarning: "Das Spiel ist als lokale Datei geöffnet. Öffne für den Online-Modus die Server-Adresse im Browser (z. B. http://192.168.X.X:3000)."
        },
        en: {
            title: "Play Online",
            close: "Close",
            backToMenu: "Back to menu",
            back: "Back",
            openLobbies: "Open lobbies",
            refresh: "Refresh",
            join: "Join",
            emptyTitle: "No open lobby yet",
            emptyDesc: "Be the first. Others will see your lobby here right away.",
            emptyBtn: "Open a public lobby",
            offlineTitle: "Server unreachable",
            offlineDesc: "Check your internet connection and try again.",
            retry: "Try again",
            moreRooms: "Other rooms",
            showAll: (n) => `Show all ${n}`,
            showLess: "Show less",
            inGame: "In game",
            full: "Full",
            codeOnly: "Code only",
            seats: (a, b) => `${a} of ${b} seats taken`,
            createTitle: "Create lobby",
            lobbyName: "Lobby name",
            defaultLobby: `Lobby by ${playerName || 'Host'}`,
            public: "Public",
            private: "Private",
            publicHint: "Anyone can join directly.",
            privateHint: "Join with code or link only.",
            codeTitle: "Enter code",
            roomCode: "Room code",
            joining: "Joining lobby",
            hostTitle: "Your lobby",
            lobbyTitle: "Lobby",
            tapToCopy: "Copy code",
            code: "Code",
            link: "Link",
            shareBtn: "Share",
            copied: "Copied",
            shared: "Shared",
            players: "Players",
            free: "Free",
            you: "You",
            away: "Connecting",
            startBtn: "Start game",
            starting: "Starting",
            needPlayers: "Waiting for players",
            waitingHost: "Waiting for the host to start",
            leave: "Leave lobby",
            reconnecting: "Connection lost. Reconnecting",
            kickedTitle: "Removed",
            kickedDesc: "You have been removed from the lobby.",
            roomNotFound: "This room no longer exists.",
            lobbyLost: "Your lobby no longer exists. The connection was lost for too long.",
            roomFull: "This room is already full (5/5).",
            gameInProgress: "A match is already in progress in this room.",
            notEnoughPlayers: "At least 2 connected players are needed to start.",
            connectFailed: "Could not reach the server. Please try again.",
            noAnswer: "The server is not responding right now. Please try again.",
            serverOnline: "Online",
            serverChecking: "Connecting",
            serverOffline: "Offline",
            serverLocal: "Local file",
            localWarning: "The game was opened as a local file. For online play, open the server address in your browser (e.g. http://192.168.X.X:3000)."
        }
    };
    const T = translations[lang] || translations.en;

    // Aktuelle Werte für Socket-Callbacks (gegen stale Closures)
    const latestRef = useRef({});
    latestRef.current = { onStartGame, onClose, playerName, view, inviteCode, lobbyPlayers, T };

    const pendingRef = useRef(null);
    const waitTimerRef = useRef(null);
    const requestTimerRef = useRef(null);
    const startTimerRef = useRef(null);
    const copyTimerRef = useRef(null);
    const scrollRef = useRef(null);

    const isLobbyView = view === 'host' || view === 'waiting';
    const isAutoView = view === 'auto-join' || view === 'auto-rejoin';

    useEffect(() => {
        if (isLobbyView && inviteCode) lobbySession.code = inviteCode;
        else if (view === 'select' || view === 'kicked') lobbySession.code = null;
    }, [view, inviteCode]);

    // Meldungen stehen oben: auf kleinen Bildschirmen dorthin scrollen
    useEffect(() => {
        if (errorMessage && scrollRef.current) scrollRef.current.scrollTop = 0;
    }, [errorMessage]);

    const setPending = (value) => {
        pendingRef.current = value;
        setPendingState(value);
    };

    // Beendet laufende Verbindungsversuche und Antwort-Timeouts
    const clearRequest = () => {
        clearInterval(waitTimerRef.current);
        clearTimeout(requestTimerRef.current);
        waitTimerRef.current = null;
        requestTimerRef.current = null;
    };

    const finishRequest = () => {
        clearRequest();
        setPending(null);
    };

    const failRequest = (message) => {
        finishRequest();
        setErrorMessage(message);
        setView(prev => (prev === 'auto-join' || prev === 'auto-rejoin') ? 'select' : prev);
    };

    const resetToSelect = (message = '') => {
        finishRequest();
        clearTimeout(startTimerRef.current);
        setIsStarting(false);
        setInviteCode('');
        setActiveLobbyName('');
        setLobbyPlayers([]);
        setErrorMessage(message);
        setView('select');
    };

    const enterLobby = (data, nextView) => {
        finishRequest();
        clearTimeout(startTimerRef.current);
        setIsStarting(false);
        setInviteCode(data.roomCode);
        if (data.lobbyName) setActiveLobbyName(data.lobbyName);
        if (typeof data.isPublic === 'boolean') setIsPublicLobby(data.isPublic);
        if (Array.isArray(data.players)) setLobbyPlayers(data.players);
        setJoinCodeInput('');
        setErrorMessage('');
        setView(nextView);
    };

    const getIdentity = () => ({
        playerName: latestRef.current.playerName,
        clientId: window.getClientId ? window.getClientId() : null
    });

    // Sendet eine Anfrage, sobald die Verbindung steht. Der Timer wird beim Schließen abgebrochen.
    const sendWhenConnected = (kind, event, payload) => {
        clearRequest();
        setErrorMessage('');
        if (isLocalFile) {
            failRequest(T.localWarning);
            return;
        }
        setPending(kind);

        const isReady = () => Boolean(window.gameSocket && window.gameSocket.connected);
        const send = () => {
            window.gameSocket.emit(event, { ...payload, ...getIdentity() });
            requestTimerRef.current = setTimeout(() => failRequest(latestRef.current.T.noAnswer), 8000);
        };

        if (isReady()) {
            send();
            return;
        }
        if (window.gameSocket && !window.gameSocket.active) window.gameSocket.connect();
        const startedAt = Date.now();
        waitTimerRef.current = setInterval(() => {
            if (isReady()) {
                clearRequest();
                send();
            } else if (Date.now() - startedAt > 10000) {
                setServerStatus('offline');
                failRequest(latestRef.current.T.connectFailed);
            }
        }, 150);
    };

    const checkServerStatus = () => {
        if (isLocalFile) {
            setServerStatus('local');
            return;
        }
        setServerStatus(prev => prev === 'online' ? 'online' : 'checking');
        const started = performance.now();
        const report = (ok) => {
            setServerStatus(ok ? 'online' : 'offline');
            setPingMs(ok ? Math.max(1, Math.round(performance.now() - started)) : null);
        };

        if (window.gameSocket && window.gameSocket.connected) {
            window.gameSocket.timeout(4000).emit('ping_check', {}, (err, res) => report(!err && Boolean(res && res.ok)));
            return;
        }
        fetch(`${SERVER_URL}/api/status`, { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : null))
            .then(data => report(Boolean(data && data.ok)))
            .catch(() => report(false));
    };

    const fetchRooms = () => {
        if (isLocalFile) return;
        setIsLoadingRooms(true);
        const apply = (data) => {
            setIsLoadingRooms(false);
            if (data && Array.isArray(data.rooms)) setActiveRooms(data.rooms);
        };
        if (window.gameSocket && window.gameSocket.connected) {
            window.gameSocket.timeout(5000).emit('get_rooms', null, (err, res) => apply(err ? null : res));
            return;
        }
        fetch(`${SERVER_URL}/api/rooms`, { cache: 'no-store' })
            .then(r => (r.ok ? r.json() : null))
            .then(apply)
            .catch(() => apply(null));
    };

    const refreshServer = () => {
        if (!isLocalFile && window.gameSocket && !window.gameSocket.active) window.gameSocket.connect();
        checkServerStatus();
        fetchRooms();
    };

    // Einmalige Socket-Initialisierung & Listener
    useEffect(() => {
        if (isLocalFile) {
            setServerStatus('local');
            return;
        }

        let disposed = false;
        let boundSocket = null;

        const handlers = {
            connect: () => {
                checkServerStatus();
                fetchRooms();
                // Neue Socket-ID nach Verbindungsabbruch: Platz in der Lobby zurückholen
                const { view: currentView, inviteCode: code } = latestRef.current;
                if ((currentView === 'host' || currentView === 'waiting') && code) {
                    boundSocket.emit('return_to_lobby', { roomCode: code, ...getIdentity() });
                }
            },
            disconnect: () => {
                setServerStatus('offline');
                setPingMs(null);
                clearTimeout(startTimerRef.current);
                setIsStarting(false);
            },
            connect_error: () => {
                setServerStatus('offline');
                setPingMs(null);
            },
            rooms_updated: (list) => {
                if (Array.isArray(list)) setActiveRooms(list);
            },
            room_visibility_updated: (data) => {
                if (data && typeof data.isPublic === 'boolean') setIsPublicLobby(data.isPublic);
            },
            room_created: (data) => {
                if (data && data.roomCode) enterLobby(data, 'host');
            },
            room_joined: (data) => {
                if (data && data.roomCode) enterLobby(data, 'waiting');
            },
            returned_to_lobby: (data) => {
                if (data && data.roomCode) enterLobby(data, data.isHost ? 'host' : 'waiting');
            },
            update_players: (players) => {
                if (!Array.isArray(players)) return;
                setLobbyPlayers(players);
                const meInLobby = players.find(p => p.id === boundSocket.id);
                if (!meInLobby) return;
                // Host-Wechsel in beide Richtungen übernehmen
                setView(prev => (prev === 'host' || prev === 'waiting') ? (meInLobby.isHost ? 'host' : 'waiting') : prev);
            },
            kicked: () => {
                resetToSelect();
                setView('kicked');
            },
            error_message: (data) => {
                const { T: t, view: currentView } = latestRef.current;
                const wasInLobby = currentView === 'host' || currentView === 'waiting';
                const message = data && data.message;

                if (message === 'not_enough_players') {
                    clearTimeout(startTimerRef.current);
                    setIsStarting(false);
                    setErrorMessage(t.notEnoughPlayers);
                    return;
                }
                const text = {
                    room_not_found: wasInLobby ? t.lobbyLost : t.roomNotFound,
                    room_full: t.roomFull,
                    game_in_progress: t.gameInProgress
                }[message] || t.noAnswer;
                resetToSelect(text);
                fetchRooms();
            },
            game_started: (data) => {
                const current = latestRef.current;
                clearRequest();
                clearTimeout(startTimerRef.current);
                lobbySession.code = null;
                if (current.onStartGame) {
                    current.onStartGame((data && data.players) || current.lobbyPlayers, (data && data.roomCode) || current.inviteCode);
                } else if (current.onClose) {
                    current.onClose();
                }
            }
        };

        const bindSocket = () => {
            if (disposed) return;
            if (!window.gameSocket || !window.gameSocket.io) {
                window.gameSocket = window.io(SERVER_URL, { transports: ['polling', 'websocket'] });
            } else if (!window.gameSocket.active) {
                window.gameSocket.connect();
            }
            boundSocket = window.gameSocket;
            Object.keys(handlers).forEach(event => boundSocket.on(event, handlers[event]));
            checkServerStatus();
            fetchRooms();
        };

        if (window.io) {
            bindSocket();
        } else {
            const script = document.createElement('script');
            script.src = "https://cdn.socket.io/4.7.4/socket.io.min.js";
            script.crossOrigin = "anonymous";
            script.onload = bindSocket;
            script.onerror = () => { if (!disposed) setServerStatus('offline'); };
            document.head.appendChild(script);
        }

        const pingInterval = setInterval(() => {
            checkServerStatus();
            if (latestRef.current.view === 'select') fetchRooms();
        }, 20000);

        return () => {
            disposed = true;
            clearInterval(pingInterval);
            clearRequest();
            clearTimeout(startTimerRef.current);
            clearTimeout(copyTimerRef.current);
            if (boundSocket) {
                Object.keys(handlers).forEach(event => boundSocket.off(event, handlers[event]));
            }
        };
    }, [isLocalFile]);

    const handleJoinLobby = (codeToJoin) => {
        if (pendingRef.current) return;
        const cleaned = String(codeToJoin || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        if (cleaned.length < 3) {
            failRequest(T.roomNotFound);
            return;
        }
        sendWhenConnected(cleaned, 'join_room', { roomCode: cleaned });
    };

    const handleCreateLobby = (isPublic) => {
        if (pendingRef.current) return;
        sendWhenConnected('create', 'create_room', {
            isPublic,
            lobbyName: lobbyNameInput.trim().slice(0, 28) || T.defaultLobby
        });
    };

    // Auto-Join per Einladungslink / Rückkehr in die Lobby beim Öffnen
    useEffect(() => {
        if (view === 'auto-rejoin') {
            sendWhenConnected('return', 'return_to_lobby', { roomCode: returnCodeRef.current });
        } else if (view === 'auto-join') {
            handleJoinLobby(initialJoinCode);
        }
    }, []);

    const handleToggleVisibility = (nextPublic) => {
        if (view === 'host') {
            if (!window.gameSocket || !window.gameSocket.connected) return;
            window.gameSocket.emit('set_room_visibility', { roomCode: inviteCode, isPublic: nextPublic });
        }
        setIsPublicLobby(nextPublic);
    };

    const connectedCount = lobbyPlayers.filter(p => p.connected !== false).length;
    const isReconnecting = isLobbyView && serverStatus === 'offline';
    const canStart = connectedCount >= 2 && !isStarting && !isReconnecting;

    const handleStartGame = () => {
        if (!canStart) return;
        setErrorMessage('');
        if (!window.gameSocket || !window.gameSocket.connected) {
            setErrorMessage(T.connectFailed);
            return;
        }
        setIsStarting(true);
        window.gameSocket.emit('start_game', { roomCode: inviteCode });
        clearTimeout(startTimerRef.current);
        startTimerRef.current = setTimeout(() => {
            setIsStarting(false);
            setErrorMessage(latestRef.current.T.noAnswer);
        }, 5000);
    };

    const emitLeave = () => {
        lobbySession.code = null;
        if (window.gameSocket && window.gameSocket.connected) window.gameSocket.emit('leave_lobby');
    };

    const handleLeaveLobby = () => {
        emitLeave();
        resetToSelect();
        fetchRooms();
    };

    const handleCloseOverlay = () => {
        // Auch eine gerade erst angefragte Lobby wieder freigeben
        if (isLobbyView || pendingRef.current) emitLeave();
        clearRequest();
        onClose();
    };

    const closeRef = useRef(handleCloseOverlay);
    closeRef.current = handleCloseOverlay;
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') closeRef.current(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    // --- Einladen: Code / Link / Teilen ---
    const fullInviteLink = `${window.location.origin}${window.location.pathname}?room=${inviteCode}`;
    const shareText = de
        ? `Lass uns eine Runde Shithead spielen!\nKomm in meine Lobby (Code: ${inviteCode}):`
        : `Let's play a round of Shithead!\nJoin my lobby (Code: ${inviteCode}):`;

    const flashCopy = (type) => {
        setCopyState(type);
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopyState(null), 2000);
    };

    const copyText = async (text, type) => {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                flashCopy(type);
                return;
            }
        } catch (err) {}

        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        try {
            if (document.execCommand('copy')) flashCopy(type);
        } catch (err) {}
        document.body.removeChild(textArea);
    };

    const handleShare = async () => {
        try {
            await navigator.share({ title: 'Shithead Multiplayer', text: shareText, url: fullInviteLink });
            flashCopy('share');
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            copyText(`${shareText} ${fullInviteLink}`, 'share');
        }
    };

    const isTouchOrMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
        (navigator.maxTouchPoints > 0 && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
    const canNativeShare = typeof navigator.share === 'function' && isTouchOrMobile;

    const inviteActions = [
        { id: 'code', icon: 'copy', label: T.code, done: T.copied, run: () => copyText(inviteCode, 'code') },
        { id: 'link', icon: 'link', label: T.link, done: T.copied, run: () => copyText(fullInviteLink, 'link') }
    ];
    if (canNativeShare) inviteActions.push({ id: 'share', icon: 'share', label: T.shareBtn, done: T.shared, run: handleShare });

    // --- Raumliste: frei beitretbar oben, der Rest gedämpft darunter ---
    const seatsOf = (room) => room.maxPlayers || MAX_PLAYERS;
    const isJoinable = (room) => Boolean(room.phase === 'lobby' && room.isPublic && room.roomCode && room.playerCount < seatsOf(room));
    const joinableRooms = activeRooms.filter(isJoinable);
    const otherRooms = activeRooms.filter(room => !isJoinable(room));
    const visibleJoinable = showAllRooms ? joinableRooms : joinableRooms.slice(0, 4);
    const visibleOther = showAllRooms ? otherRooms : otherRooms.slice(0, 3);
    const hasHiddenRooms = joinableRooms.length > 4 || otherRooms.length > 3;

    const status = {
        online: { dot: 'bg-emerald-400', label: pingMs ? `${T.serverOnline} · ${pingMs} ms` : T.serverOnline },
        checking: { dot: 'bg-yellow-400 animate-pulse', label: T.serverChecking },
        offline: { dot: 'bg-red-500', label: T.serverOffline },
        local: { dot: 'bg-orange-400', label: T.serverLocal }
    }[serverStatus];

    const headingClass = "text-base font-black text-white";
    const spinner = <span className="w-4 h-4 shrink-0 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>;

    const visibilityToggle = (
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/40">
            {[true, false].map(isPublic => (
                <button
                    key={String(isPublic)}
                    type="button"
                    aria-pressed={isPublicLobby === isPublic}
                    onClick={() => handleToggleVisibility(isPublic)}
                    className={`py-2 px-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors ${isPublicLobby === isPublic
                        ? 'bg-white/15 text-white'
                        : 'text-gray-400 hover:text-gray-200'}`}
                >
                    <LobbyIcon name={isPublic ? 'globe' : 'lock'} className={`w-4 h-4 ${isPublicLobby === isPublic ? 'text-yellow-300' : ''}`} />
                    <span>{isPublic ? T.public : T.private}</span>
                </button>
            ))}
        </div>
    );

    const errorBanner = errorMessage ? (
        <div role="alert" className="mb-4 px-3 py-2.5 rounded-xl bg-red-500/20 text-red-100 text-sm font-bold flex items-center gap-2.5 animate-shake">
            <LobbyIcon name="alert" className="w-5 h-5 text-red-300" />
            <span>{errorMessage}</span>
        </div>
    ) : null;

    const outerContainerClass = frameless
        ? "w-full h-full px-8 xl:px-20 py-6 flex flex-col items-center justify-center relative z-20 animate-fade-in"
        : "fixed inset-0 modal-backdrop-blur z-[9999] flex items-center justify-center p-2.5 sm:p-4";

    const innerPanelClass = frameless
        ? `${view === 'select' ? 'max-w-5xl' : 'max-w-2xl'} w-full max-h-full min-h-0 flex flex-col rounded-[1.75rem] bg-[#140709]/90 border border-white/10 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)] p-6 xl:p-8`
        : "modal-velvet max-w-md w-full max-h-[94dvh] flex flex-col rounded-[1.5rem] p-4 sm:p-6 animate-pop";

    const headerTitle = isLobbyView ? (activeLobbyName || (view === 'host' ? T.hostTitle : T.lobbyTitle)) : T.title;

    return (
        <div className={outerContainerClass} onClick={frameless || isLobbyView ? undefined : handleCloseOverlay}>
            <div className={innerPanelClass} onClick={frameless ? undefined : (e => e.stopPropagation())}>

                {/* KOPFZEILE */}
                <div className="shrink-0 flex items-center gap-3 mb-4 lg:mb-6">
                    {frameless && !isLobbyView && (
                        <button
                            type="button"
                            onClick={handleCloseOverlay}
                            aria-label={T.backToMenu}
                            title={T.backToMenu}
                            className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white hover:text-yellow-200 transition-colors active:scale-95"
                        >
                            <LobbyIcon name="back" className="w-5 h-5" />
                        </button>
                    )}
                    <h1 className="flex-1 min-w-0 truncate py-0.5 text-xl sm:text-2xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-yellow-500">
                        {headerTitle}
                    </h1>
                    <button
                        type="button"
                        onClick={refreshServer}
                        title={T.refresh}
                        className="shrink-0 inline-flex items-center gap-2 py-2 text-xs font-bold text-gray-300 hover:text-white transition-colors"
                    >
                        <span className={`w-2 h-2 rounded-full ${status.dot}`}></span>
                        <span>{!frameless && pingMs && status.dot === 'bg-emerald-400' ? `${pingMs} ms` : status.label}</span>
                    </button>
                    {!frameless && (
                        <button
                            type="button"
                            onClick={handleCloseOverlay}
                            aria-label={T.close}
                            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-white/10 text-gray-200 hover:text-white hover:bg-red-500/80 transition-colors active:scale-90"
                        >
                            <LobbyIcon name="close" />
                        </button>
                    )}
                </div>

                {/* SCROLLBARER INHALT */}
                <div ref={scrollRef} className="min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar -mx-1 px-1 pb-2">
                    {isReconnecting && (
                        <div role="status" className="mb-4 px-3 py-2.5 rounded-xl bg-amber-500/20 text-amber-100 text-sm font-bold flex items-center gap-2.5">
                            {spinner}
                            <span>{T.reconnecting}</span>
                        </div>
                    )}
                    {errorBanner}

                    {/* AUSWAHL: 1. offene Lobbys, 2. erstellen, 3. Code */}
                    {view === 'select' && (
                        <div className="animate-fade-in lg:grid lg:grid-cols-[1.3fr_1fr] lg:gap-8">
                            <section aria-labelledby="lobby-list-title" className="min-w-0">
                                <div className="flex items-center justify-between gap-3 mb-1">
                                    <h2 id="lobby-list-title" className={headingClass}>{T.openLobbies}</h2>
                                    <button
                                        type="button"
                                        onClick={refreshServer}
                                        disabled={isLoadingRooms}
                                        aria-label={T.refresh}
                                        title={T.refresh}
                                        className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                                    >
                                        <LobbyIcon name="refresh" className={`w-4 h-4 ${isLoadingRooms ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>

                                {joinableRooms.length > 0 ? (
                                    <ul className="divide-y divide-white/10">
                                        {visibleJoinable.map((room, idx) => {
                                            const name = room.lobbyName || room.hostName;
                                            const showHost = room.hostName && !String(name).includes(room.hostName);
                                            return (
                                                <li key={room.id || idx} className="flex items-center gap-3 py-3">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-bold text-white truncate">{name}</div>
                                                        <div className="mt-1 flex items-center gap-2.5 min-w-0">
                                                            <LobbySeats filled={room.playerCount} total={seatsOf(room)} label={T.seats(room.playerCount, seatsOf(room))} />
                                                            {showHost && <span className="text-xs text-gray-300 truncate">{room.hostName}</span>}
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        disabled={Boolean(pending)}
                                                        onClick={() => handleJoinLobby(room.roomCode)}
                                                        className="btn-sapphire shrink-0 min-w-[104px] px-4 py-2.5 rounded-xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-60"
                                                    >
                                                        {pending === room.roomCode && spinner}
                                                        <span>{T.join}</span>
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <div className="flex flex-col items-center text-center px-4 py-5 lg:py-10">
                                        <div className="flex items-end justify-center mb-4" aria-hidden="true">
                                            {[-16, -8, 0, 8, 16].map((rot, i) => (
                                                <span
                                                    key={rot}
                                                    className={`w-7 h-10 rounded-md border-2 border-dashed ${i === 2 ? 'border-yellow-300 bg-yellow-400/20' : 'border-white/25 bg-black/30'} ${i > 0 ? '-ml-1.5' : ''}`}
                                                    style={{ transform: `translateY(${Math.abs(rot) / 3}px) rotate(${rot}deg)` }}
                                                />
                                            ))}
                                        </div>
                                        <p className="font-bold text-white">{serverStatus === 'offline' ? T.offlineTitle : (isLocalFile ? T.serverLocal : T.emptyTitle)}</p>
                                        <p className="mt-1 mb-4 text-sm text-gray-300 max-w-xs">
                                            {serverStatus === 'offline' ? T.offlineDesc : (isLocalFile ? T.localWarning : T.emptyDesc)}
                                        </p>
                                        {!isLocalFile && (
                                            <button
                                                type="button"
                                                disabled={Boolean(pending)}
                                                onClick={() => (serverStatus === 'offline' ? refreshServer() : handleCreateLobby(true))}
                                                className="btn-sapphire px-5 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 disabled:opacity-60"
                                            >
                                                <LobbyIcon name={serverStatus === 'offline' ? 'refresh' : 'plus'} />
                                                <span>{serverStatus === 'offline' ? T.retry : T.emptyBtn}</span>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {otherRooms.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-white/10">
                                        <h3 className="text-xs font-bold text-gray-400 mb-1">{T.moreRooms}</h3>
                                        <ul>
                                            {visibleOther.map((room, idx) => {
                                                const isLobby = room.phase === 'lobby';
                                                const isFull = room.playerCount >= seatsOf(room);
                                                return (
                                                    <li key={room.id || idx} className="flex items-center gap-3 py-1.5 text-sm text-gray-400">
                                                        <span className="flex-1 min-w-0 truncate">{room.lobbyName || room.hostName}</span>
                                                        <span className="opacity-60 inline-flex">
                                                            <LobbySeats filled={room.playerCount} total={seatsOf(room)} label={T.seats(room.playerCount, seatsOf(room))} />
                                                        </span>
                                                        <span className="w-[104px] shrink-0 inline-flex items-center justify-end gap-1.5 text-xs font-bold">
                                                            {isLobby && !isFull && <LobbyIcon name="lock" className="w-3.5 h-3.5" />}
                                                            {!isLobby ? T.inGame : (isFull ? T.full : T.codeOnly)}
                                                        </span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}

                                {hasHiddenRooms && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAllRooms(prev => !prev)}
                                        className="mt-2 py-2 text-sm font-bold text-sky-300 hover:text-sky-200"
                                    >
                                        {showAllRooms ? T.showLess : T.showAll(activeRooms.length)}
                                    </button>
                                )}
                            </section>

                            <div className="mt-4 pt-4 border-t border-white/10 lg:mt-0 lg:pt-0 lg:border-t-0 lg:border-l lg:pl-8 min-w-0">
                                <form onSubmit={(e) => { e.preventDefault(); handleCreateLobby(isPublicLobby); }}>
                                    <h2 className={`${headingClass} mb-3`}>{T.createTitle}</h2>
                                    <input
                                        id="lobby-name-input"
                                        type="text"
                                        aria-label={T.lobbyName}
                                        maxLength={28}
                                        autoComplete="off"
                                        value={lobbyNameInput}
                                        onChange={(e) => setLobbyNameInput(e.target.value)}
                                        placeholder={T.defaultLobby}
                                        className="w-full px-3.5 py-2.5 mb-2.5 rounded-xl bg-black/40 border border-white/20 focus:border-yellow-400 text-white text-base font-semibold placeholder-gray-400 focus:outline-none transition-colors"
                                    />
                                    {visibilityToggle}
                                    <p className="mt-2 mb-3 text-xs text-gray-300">{isPublicLobby ? T.publicHint : T.privateHint}</p>
                                    <button
                                        type="submit"
                                        disabled={Boolean(pending) || isLocalFile}
                                        className="btn-gold w-full py-3 px-4 rounded-xl font-black text-base flex items-center justify-center gap-2.5 disabled:opacity-60"
                                    >
                                        {pending === 'create' ? spinner : <LobbyIcon name="plus" className="w-5 h-5" />}
                                        <span>{T.createTitle}</span>
                                    </button>
                                </form>

                                <form
                                    onSubmit={(e) => { e.preventDefault(); if (joinCodeInput.length >= 3) handleJoinLobby(joinCodeInput); }}
                                    className="mt-5 pt-4 border-t border-white/10"
                                >
                                    <label htmlFor="quick-join-code-input" className={`${headingClass} block mb-3`}>{T.codeTitle}</label>
                                    <div className="flex items-stretch gap-2">
                                        <input
                                            id="quick-join-code-input"
                                            type="text"
                                            autoCapitalize="characters"
                                            autoComplete="off"
                                            enterKeyHint="go"
                                            spellCheck={false}
                                            value={joinCodeInput}
                                            onChange={(e) => {
                                                setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
                                                setErrorMessage('');
                                            }}
                                            placeholder="ABC123"
                                            className="flex-1 min-w-0 py-2.5 px-3 rounded-xl bg-black/40 border border-white/20 focus:border-yellow-400 text-yellow-300 font-black text-center text-lg tracking-[0.2em] placeholder-white/25 focus:outline-none transition-colors"
                                        />
                                        <button
                                            type="submit"
                                            disabled={joinCodeInput.length < 3 || Boolean(pending)}
                                            className={`shrink-0 px-4 rounded-xl font-black text-sm ${joinCodeInput.length >= 3 && !pending ? 'btn-sapphire' : 'bg-white/10 text-gray-400 cursor-not-allowed'}`}
                                        >
                                            {pending && pending === joinCodeInput ? spinner : T.join}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* LADEANZEIGE BEIM AUTOMATISCHEN BEITRITT */}
                    {isAutoView && (
                        <div role="status" className="flex flex-col items-center justify-center py-12">
                            <div className="w-12 h-12 border-4 border-yellow-500/30 border-t-yellow-400 rounded-full animate-spin mb-5"></div>
                            <p className="text-lg font-black text-white">{T.joining}</p>
                        </div>
                    )}

                    {/* LOBBY (HOST & WARTEND) */}
                    {isLobbyView && (
                        <div className="animate-fade-in">
                            <button
                                type="button"
                                onClick={inviteActions[0].run}
                                aria-label={`${T.tapToCopy}: ${inviteCode}`}
                                title={T.tapToCopy}
                                className="w-full flex justify-center gap-1.5 sm:gap-2 pt-1 active:scale-[0.98] transition-transform"
                            >
                                {inviteCode.split('').map((char, i) => (
                                    <span
                                        key={i}
                                        aria-hidden="true"
                                        className={`w-11 h-14 lg:w-14 lg:h-[72px] rounded-lg flex items-center justify-center text-2xl lg:text-4xl font-black shadow-[0_6px_14px_rgba(0,0,0,0.45)] transition-colors ${copyState === 'code' ? 'bg-emerald-300 text-emerald-950' : 'bg-gradient-to-b from-white to-gray-200 text-gray-900'}`}
                                    >
                                        {char}
                                    </span>
                                ))}
                            </button>

                            <div className="mt-3 flex justify-center gap-2">
                                {inviteActions.map(action => {
                                    const isDone = copyState === action.id;
                                    return (
                                        <button
                                            key={action.id}
                                            type="button"
                                            onClick={action.run}
                                            className={`flex-1 lg:flex-none lg:min-w-[132px] py-2.5 px-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${isDone ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-white hover:bg-white/20'}`}
                                        >
                                            <LobbyIcon name={isDone ? 'check' : action.icon} />
                                            <span>{isDone ? action.done : action.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-5 lg:mt-7 flex items-baseline justify-between">
                                <h2 className={headingClass}>{T.players}</h2>
                                <span className="text-sm font-bold text-gray-300">{lobbyPlayers.length}/{MAX_PLAYERS}</span>
                            </div>
                            <ul className="mt-3 grid grid-cols-5 gap-1.5 lg:gap-4">
                                {Array.from({ length: Math.max(MAX_PLAYERS, lobbyPlayers.length) }).map((_, i) => {
                                    const p = lobbyPlayers[i];
                                    if (!p) {
                                        return (
                                            <li key={`free-${i}`} className="flex flex-col items-center min-w-0">
                                                <span className="w-12 h-12 lg:w-16 lg:h-16 rounded-full border-2 border-dashed border-white/25"></span>
                                                <span className="mt-2 text-xs text-gray-400">{T.free}</span>
                                            </li>
                                        );
                                    }
                                    const isMe = p.id === (window.gameSocket && window.gameSocket.id);
                                    const isAway = p.connected === false;
                                    return (
                                        <li key={p.id} className="flex flex-col items-center min-w-0 animate-pop" title={p.name}>
                                            <span className={`relative w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-base lg:text-xl font-black ${isMe ? 'ring-2 ring-yellow-300 ring-offset-2 ring-offset-black' : ''} ${isAway ? 'opacity-40' : ''}`}>
                                                {getPlayerInitials(p.name)}
                                                {p.isHost && (
                                                    <span role="img" aria-label="Host" title="Host" className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-yellow-400 text-black flex items-center justify-center shadow-md">
                                                        <LobbyIcon name="crown" className="w-3.5 h-3.5" />
                                                    </span>
                                                )}
                                            </span>
                                            <span className="mt-2 max-w-full truncate text-xs lg:text-sm font-bold text-white">{p.name}</span>
                                            {(isAway || isMe) && (
                                                <span className={`max-w-full truncate text-[11px] ${isAway ? 'text-amber-300' : 'text-yellow-300'}`}>{isAway ? T.away : T.you}</span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>

                            {view === 'host' && (
                                <div className="mt-5">
                                    {visibilityToggle}
                                    <p className="mt-2 text-xs text-gray-300 text-center">{isPublicLobby ? T.publicHint : T.privateHint}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ENTFERNT */}
                    {view === 'kicked' && (
                        <div className="flex flex-col items-center text-center py-6">
                            <LobbyIcon name="alert" className="w-12 h-12 text-red-400 mb-3" />
                            <h2 className="text-xl font-black text-white mb-1">{T.kickedTitle}</h2>
                            <p className="text-sm text-gray-300 mb-6">{T.kickedDesc}</p>
                            <button type="button" onClick={() => resetToSelect()} className="btn-back-elegant justify-center text-sm">
                                <LobbyIcon name="back" />
                                <span>{T.back}</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* FESTE FUSSZEILE DER LOBBY: bleibt auch auf kleinen Bildschirmen sichtbar */}
                {isLobbyView && (
                    <div className="shrink-0 pt-3 lg:pt-5 flex flex-col lg:flex-row-reverse gap-2.5 lg:gap-3">
                        {view === 'host' ? (
                            <button
                                type="button"
                                onClick={handleStartGame}
                                disabled={!canStart}
                                className={`w-full lg:flex-[2] py-3 rounded-xl font-black text-base flex items-center justify-center gap-2.5 ${canStart ? 'btn-emerald' : 'bg-white/10 text-gray-300 cursor-not-allowed'}`}
                            >
                                {isStarting && spinner}
                                <span>{isStarting ? T.starting : (connectedCount >= 2 ? `${T.startBtn} (${connectedCount})` : T.needPlayers)}</span>
                            </button>
                        ) : (
                            <div role="status" className="w-full lg:flex-[2] py-3 flex items-center justify-center gap-2.5 text-sm font-bold text-yellow-200">
                                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                                <span>{T.waitingHost}</span>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={handleLeaveLobby}
                            className="w-full lg:flex-1 py-2.5 rounded-xl text-sm font-bold text-gray-300 hover:text-white hover:bg-white/10 flex items-center justify-center gap-2 transition-colors"
                        >
                            <LobbyIcon name="exit" />
                            <span>{T.leave}</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

window.MultiplayerOverlay = MultiplayerOverlay;
