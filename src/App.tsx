import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { WifiOff, X } from 'lucide-react';
import { GameEngine } from './shared/GameEngine.ts';
import { BUILT_IN_CHALLENGES } from './shared/playersData.ts';
import type {
  ClientToServerEvents,
  DefensiveDepth,
  FormationId,
  MatchPhase,
  PlayerId,
  SanitizedMatchState,
  ServerToClientEvents,
  TacticId,
} from './shared/types.ts';
import { sound } from './lib/audio.ts';
import {
  loadOnlineSession,
  saveOnlineSession,
} from './lib/storage.ts';
import { useOnlineStatus } from './lib/usePWAInstall.ts';
import { Header } from './components/Header.tsx';
import { LobbyScreen } from './components/LobbyScreen.tsx';
import { WaitingRoomScreen } from './components/WaitingRoomScreen.tsx';
import { PreRoundBriefScreen } from './components/PreRoundBriefScreen.tsx';
import { PassDeviceScreen } from './components/PassDeviceScreen.tsx';
import { GameBoard } from './components/GameBoard.tsx';
import { LineupSetupScreen } from './components/LineupSetupScreen.tsx';
import { MatchSimScreen } from './components/MatchSimScreen.tsx';
import { MatchFinishedModal } from './components/MatchFinishedModal.tsx';

interface ToastItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

export default function App() {
  const isBrowserOnline = useOnlineStatus();
  const [muted, setMuted] = useState(() => sound.isMuted());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const localEngineRef = useRef<GameEngine | null>(null);
  const [activeState, setActiveState] = useState<SanitizedMatchState | null>(null);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const aiTimerRef = useRef<number | null>(null);

  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [onlineBusy, setOnlineBusy] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [onlineRoomCode, setOnlineRoomCode] = useState<string | null>(null);
  const [onlineRole, setOnlineRole] = useState<PlayerId>('p1');

  const initialRoomCode = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').replace(/\D/g, '').slice(0, 6);
  }, []);

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const syncLocalState = useCallback(() => {
    const eng = localEngineRef.current;
    if (!eng) return;
    const st = eng.getState();
    const viewer: PlayerId =
      st.mode === 'LOCAL'
        ? st.phase === 'LINEUP_SETUP' || st.phase === 'HALFTIME_ADJUST'
          ? st.lineupTurn
          : st.phase === 'MANAGER_DRAFT'
            ? st.managerTurn
            : st.currentTurn
        : 'p1';
    setActiveState(eng.sanitizeForPlayer(viewer));
  }, []);

  const clearAITimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setIsAIThinking(false);
  }, []);

  const ensureSocket = useCallback(() => {
    if (socketRef.current) return socketRef.current;

    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 4000,
      timeout: 10000,
    });

    socket.on('connect', () => {
      setSocketConnected(true);
      const saved = loadOnlineSession();
      if (saved) {
        socket.emit('room:rejoin', { roomCode: saved.roomCode, token: saved.token }, (res) => {
          if (!res?.ok) saveOnlineSession(null);
        });
      }
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('room:joined', ({ roomCode, playerId, token, state }) => {
      setOnlineRoomCode(roomCode);
      setOnlineRole(playerId);
      setActiveState(state);
      setOnlineBusy(false);
      setOnlineError(null);
      saveOnlineSession({
        roomCode,
        token,
        playerId,
        playerName: state.players[playerId].name,
      });
    });

    socket.on('room:state', (state) => {
      setActiveState(state);
    });

    socket.on('room:tick', ({ timeRemaining, currentTurn, phase }) => {
      setActiveState((prev) =>
        prev ? { ...prev, timeRemaining, currentTurn, phase } : prev
      );
      if (timeRemaining <= 5 && timeRemaining > 0) sound.playWarning();
    });

    socket.on('turn:timeout', ({ message }) => {
      sound.playTrap();
      pushToast('warning', message);
    });

    socket.on('room:notice', ({ type, message }) => {
      pushToast(type, message);
    });

    socket.on('room:error', ({ message }) => {
      pushToast('error', message);
    });

    socketRef.current = socket;
    return socket;
  }, [pushToast]);

  useEffect(() => {
    const saved = loadOnlineSession();
    if (saved) ensureSocket();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const session = loadOnlineSession();
        if (session && socketRef.current) {
          if (!socketRef.current.connected) socketRef.current.connect();
          else {
            socketRef.current.emit('room:rejoin', {
              roomCode: session.roomCode,
              token: session.token,
            });
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [ensureSocket]);

  useEffect(() => {
    return () => {
      clearAITimer();
      socketRef.current?.disconnect();
    };
  }, [clearAITimer]);

  // Offline Countdown Clock (PLAYING + MANAGER_DRAFT + LINEUP_SETUP + HALFTIME_ADJUST)
  useEffect(() => {
    if (
      !activeState ||
      activeState.mode === 'ONLINE' ||
      (activeState.phase !== 'PLAYING' &&
        activeState.phase !== 'MANAGER_DRAFT' &&
        activeState.phase !== 'LINEUP_SETUP' &&
        activeState.phase !== 'HALFTIME_ADJUST')
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      const eng = localEngineRef.current;
      if (!eng) return;
      const ph = eng.getState().phase;
      if (
        ph !== 'PLAYING' &&
        ph !== 'MANAGER_DRAFT' &&
        ph !== 'LINEUP_SETUP' &&
        ph !== 'HALFTIME_ADJUST'
      ) {
        return;
      }
      const tick = eng.tickSecond();
      if (tick.timedOut && tick.message) {
        sound.playTrap();
        pushToast('warning', tick.message);
      } else if (eng.getState().timeRemaining <= 5 && eng.getState().timeRemaining > 0) {
        sound.playWarning();
      }
      syncLocalState();
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeState?.mode, activeState?.phase, pushToast, syncLocalState]);

  // SOLO_AI Turn Driver
  useEffect(() => {
    if (
      !activeState ||
      activeState.mode !== 'SOLO_AI' ||
      activeState.phase !== 'PLAYING' ||
      activeState.currentTurn !== 'p2'
    ) {
      return;
    }
    if (aiTimerRef.current !== null) return;

    setIsAIThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      const eng = localEngineRef.current;
      if (eng && eng.getState().phase === 'PLAYING' && eng.getState().currentTurn === 'p2') {
        const move = eng.chooseAIMove();
        if (move.playerId) {
          const pickRes = eng.pickPlayer('p2', move.playerId);
          if (pickRes.ok && pickRes.notice) {
            sound.playPick();
            pushToast('info', `روبوت التكتيك: ${pickRes.notice}`);
          }
        }
      }
      setIsAIThinking(false);
      syncLocalState();
    }, 1300);
  }, [
    activeState?.mode,
    activeState?.phase,
    activeState?.currentTurn,
    activeState?.roundNumber,
    activeState?.players.p2.picks.length,
    pushToast,
    syncLocalState,
  ]);

  const handleStartLocal = (p1Name: string, p2Name: string, challengeId: string, turnSeconds: number) => {
    sound.playClick();
    clearAITimer();
    saveOnlineSession(null);
    setOnlineRoomCode(null);
    localEngineRef.current = new GameEngine({
      mode: 'LOCAL',
      p1Name,
      p2Name,
      challengeId,
      turnSeconds,
    });
    syncLocalState();
  };

  const handleStartAI = (p1Name: string, challengeId: string, turnSeconds: number) => {
    sound.playClick();
    clearAITimer();
    saveOnlineSession(null);
    setOnlineRoomCode(null);
    localEngineRef.current = new GameEngine({
      mode: 'SOLO_AI',
      p1Name,
      challengeId,
      turnSeconds,
    });
    syncLocalState();
  };

  const handleCreateOnline = (playerName: string, challengeId: string, turnSeconds: number) => {
    sound.playClick();
    setOnlineBusy(true);
    setOnlineError(null);
    localEngineRef.current = null;
    const socket = ensureSocket();

    const emitCreate = () => {
      socket.emit('room:create', { playerName, challengeId, turnSeconds }, (res) => {
        setOnlineBusy(false);
        if (!res?.ok) {
          setOnlineError(res?.error ?? 'تعذر إنشاء الغرفة.');
          pushToast('error', res?.error ?? 'تعذر إنشاء الغرفة.');
        } else {
          pushToast('success', `تم إنشاء الغرفة (${res.roomCode})`);
        }
      });
    };

    if (socket.connected) emitCreate();
    else socket.once('connect', emitCreate);
  };

  const handleJoinOnline = (roomCode: string, playerName: string) => {
    sound.playClick();
    setOnlineBusy(true);
    setOnlineError(null);
    localEngineRef.current = null;
    const socket = ensureSocket();

    const emitJoin = () => {
      socket.emit('room:join', { roomCode, playerName }, (res) => {
        setOnlineBusy(false);
        if (!res?.ok) {
          setOnlineError(res?.error ?? 'تعذر الانضمام للغرفة.');
          pushToast('error', res?.error ?? 'تعذر الانضمام للغرفة.');
        } else {
          pushToast('success', 'تم الانضمام للغرفة!');
        }
      });
    };

    if (socket.connected) emitJoin();
    else socket.once('connect', emitJoin);
  };

  const guardOnlineEmit = useCallback((): Socket<ServerToClientEvents, ClientToServerEvents> | null => {
    const socket = socketRef.current;
    if (!socket || !socket.connected) {
      pushToast('warning', 'الاتصال منقطع مؤقتاً...');
      socket?.connect();
      return null;
    }
    return socket;
  }, [pushToast]);

  const handleStartBrief = () => {
    sound.playClick();
    if (activeState?.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('brief:ready');
      return;
    }
    localEngineRef.current?.startFromBrief();
    syncLocalState();
  };

  const handleConfirmPass = () => {
    sound.playClick();
    localEngineRef.current?.confirmPassDevice();
    syncLocalState();
  };

  const handlePickPlayer = (playerId: string) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('draft:pick', { playerId }, (res) => {
        if (res?.ok) sound.playPick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.currentTurn : 'p1';
    const res = eng.pickPlayer(actor, playerId);
    if (!res.ok) {
      pushToast('warning', res.error ?? 'تعذر اختيار اللاعب.');
      return;
    }
    sound.playPick();
    if (res.notice) pushToast('success', res.notice);
    syncLocalState();
  };

  const handlePickManager = (managerId: string) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('manager:pick', { managerId }, (res) => {
        if (res?.ok) sound.playPick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.managerTurn : 'p1';
    const res = eng.pickManager(actor, managerId);
    if (!res.ok) {
      pushToast('warning', res.error ?? 'تعذر اختيار المدرب.');
      return;
    }
    sound.playPick();
    if (res.notice) pushToast('success', res.notice);
    syncLocalState();
  };

  const handlePickByName = (query: string) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('draft:pickByName', { query }, (res) => {
        if (res?.ok) sound.playPick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.currentTurn : 'p1';
    const res = eng.pickPlayerByName(actor, query);
    if (!res.ok) {
      pushToast('warning', res.error ?? 'لم يتم العثور على اللاعب.');
      return;
    }
    sound.playPick();
    if (res.notice) pushToast('success', res.notice);
    syncLocalState();
  };

  const handlePassTurn = () => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('turn:pass', (res) => {
        if (!res?.ok && res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.currentTurn : 'p1';
    const res = eng.passTurn(actor);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر التمرير.');
    else {
      sound.playWarning();
      syncLocalState();
    }
  };

  const handleSwapLineup = (slotA: string, slotB: string) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('lineup:swap', { slotA, slotB }, (res) => {
        if (res?.ok) sound.playClick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.lineupTurn : 'p1';
    const res = eng.swapLineupSlots(actor, slotA, slotB);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر التبديل.');
    else {
      sound.playClick();
      syncLocalState();
    }
  };

  const handleLineupFormation = (formation: FormationId) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('lineup:formation', { formation }, (res) => {
        if (res?.ok) sound.playClick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.lineupTurn : 'p1';
    const res = eng.changeLineupFormation(actor, formation);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر تغيير الخطة.');
    else {
      sound.playClick();
      syncLocalState();
    }
  };

  const handleLineupTactic = (tactic: TacticId) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('lineup:tactic', { tactic }, (res) => {
        if (res?.ok) sound.playClick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.lineupTurn : 'p1';
    const res = eng.changeLineupTactic(actor, tactic);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر تغيير الأسلوب.');
    else {
      sound.playClick();
      syncLocalState();
    }
  };

  const handleLineupDepth = (depth: DefensiveDepth) => {
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('lineup:depth', { depth }, (res) => {
        if (res?.ok) sound.playClick();
        else if (res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.lineupTurn : 'p1';
    const res = eng.changeLineupDepth(actor, depth);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر تغيير عمق الدفاع.');
    else {
      sound.playClick();
      syncLocalState();
    }
  };

  const handleLineupReady = () => {
    if (!activeState) return;
    sound.playClick();
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('lineup:ready', (res) => {
        if (!res?.ok && res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.lineupTurn : 'p1';
    const res = eng.confirmLineup(actor);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر التأكيد.');
    else syncLocalState();
  };

  const handleH1Done = () => {
    if (activeState?.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('sim:h1Done');
      return;
    }
    localEngineRef.current?.enterHalftime();
    syncLocalState();
  };

  const handleHalftimeReady = () => {
    if (!activeState) return;
    sound.playClick();
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('halftime:ready', (res) => {
        if (!res?.ok && res?.error) pushToast('warning', res.error);
      });
      return;
    }
    const eng = localEngineRef.current;
    if (!eng) return;
    const actor: PlayerId = activeState.mode === 'LOCAL' ? activeState.lineupTurn : 'p1';
    const res = eng.confirmHalftime(actor);
    if (!res.ok) pushToast('warning', res.error ?? 'تعذر التأكيد.');
    else syncLocalState();
  };

  const handleFinishSimulation = () => {
    if (activeState?.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('sim:finish');
      return;
    }
    localEngineRef.current?.finishSimulation();
    syncLocalState();
  };

  const handleEndMatch = () => {
    sound.playWhistle();
    clearAITimer();
    if (activeState?.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('match:end');
      return;
    }
    localEngineRef.current?.endMatchEarly();
    syncLocalState();
  };

  const handleRematch = () => {
    sound.playClick();
    clearAITimer();
    if (!activeState) return;
    if (activeState.mode === 'ONLINE') {
      guardOnlineEmit()?.emit('match:rematch');
      return;
    }
    if (activeState.mode === 'SOLO_AI') {
      handleStartAI(activeState.players.p1.name, activeState.challenge.id, activeState.turnSeconds);
    } else {
      handleStartLocal(
        activeState.players.p1.name,
        activeState.players.p2.name,
        activeState.challenge.id,
        activeState.turnSeconds
      );
    }
  };

  const handleGoHome = () => {
    sound.playClick();
    clearAITimer();
    if (activeState?.mode === 'ONLINE') {
      socketRef.current?.emit('room:leave');
      saveOnlineSession(null);
      setOnlineRoomCode(null);
    }
    localEngineRef.current = null;
    setActiveState(null);
    setOnlineError(null);
  };

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  const phase: MatchPhase = activeState?.phase ?? 'LOBBY';
  const viewerId: PlayerId =
    !activeState
      ? 'p1'
      : activeState.mode === 'ONLINE'
        ? onlineRole
        : activeState.mode === 'LOCAL'
          ? activeState.phase === 'LINEUP_SETUP' || activeState.phase === 'HALFTIME_ADJUST'
            ? activeState.lineupTurn
            : activeState.phase === 'MANAGER_DRAFT'
              ? activeState.managerTurn
              : activeState.currentTurn
          : 'p1';

  const isSocketDisconnected = activeState?.mode === 'ONLINE' && !socketConnected;

  return (
    <div className="min-h-screen flex flex-col text-[#0F2418]">
      <Header
        phase={phase}
        roomCode={activeState?.mode === 'ONLINE' ? onlineRoomCode ?? activeState.roomCode : null}
        muted={muted}
        isSocketDisconnected={isSocketDisconnected}
        onToggleMute={handleToggleMute}
        onEndMatch={handleEndMatch}
        onGoHome={handleGoHome}
      />

      {(isSocketDisconnected || !isBrowserOnline) && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-bold text-amber-900 flex items-center justify-center gap-2">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>
            {!isBrowserOnline
              ? 'أنت الآن دون اتصال بالإنترنت — اللعب المحلي وضد الروبوت يعملان بالكامل.'
              : 'انقطع الاتصال مؤقتاً — جارٍ إعادة الاتصال...'}
          </span>
        </div>
      )}

      <main className="flex-1">
        {!activeState && (
          <LobbyScreen
            challenges={BUILT_IN_CHALLENGES}
            initialRoomCode={initialRoomCode}
            onStartLocal={handleStartLocal}
            onStartAI={handleStartAI}
            onCreateOnline={handleCreateOnline}
            onJoinOnline={handleJoinOnline}
            onlineBusy={onlineBusy}
            onlineError={onlineError}
          />
        )}

        {activeState?.phase === 'WAITING_FOR_OPPONENT' && (
          <WaitingRoomScreen
            roomCode={onlineRoomCode ?? activeState.roomCode ?? '------'}
            challenge={activeState.challenge}
            hostName={activeState.players.p1.name}
            onCancel={handleGoHome}
          />
        )}

        {activeState?.phase === 'PRE_ROUND_BRIEF' && (
          <PreRoundBriefScreen state={activeState} onStart={handleStartBrief} />
        )}

        {activeState?.phase === 'PASS_DEVICE' && activeState.passTargetPlayer && (
          <PassDeviceScreen
            targetName={activeState.players[activeState.passTargetPlayer].name}
            reason={activeState.passReason ?? 'مرر الجهاز للمدرب الآخر.'}
            onConfirm={handleConfirmPass}
          />
        )}

        {(activeState?.phase === 'PLAYING' || activeState?.phase === 'MANAGER_DRAFT') && (
          <GameBoard
            state={activeState}
            viewerId={viewerId}
            onPickPlayer={handlePickPlayer}
            onPickManager={handlePickManager}
            onPickByName={handlePickByName}
            onPassTurn={handlePassTurn}
            isAIThinking={isAIThinking}
            controlsDisabled={isSocketDisconnected}
          />
        )}

        {(activeState?.phase === 'LINEUP_SETUP' || activeState?.phase === 'HALFTIME_ADJUST') && (
          <LineupSetupScreen
            state={activeState}
            viewerId={viewerId}
            isHalftime={activeState.phase === 'HALFTIME_ADJUST'}
            waitingForOpponent={
              activeState.mode === 'ONLINE' &&
              (activeState.phase === 'HALFTIME_ADJUST'
                ? activeState.players[onlineRole].halftimeConfirmed
                : activeState.players[onlineRole].lineupConfirmed)
            }
            controlsDisabled={isSocketDisconnected}
            onSwapSlots={handleSwapLineup}
            onChangeFormation={handleLineupFormation}
            onChangeTactic={handleLineupTactic}
            onChangeDepth={handleLineupDepth}
            onReady={activeState.phase === 'HALFTIME_ADJUST' ? handleHalftimeReady : handleLineupReady}
          />
        )}

        {activeState?.phase === 'SIMULATING_H1' && activeState.simulation && (
          <MatchSimScreen
            state={activeState}
            simulation={activeState.simulation}
            half={1}
            onComplete={handleH1Done}
          />
        )}

        {activeState?.phase === 'SIMULATING_H2' && activeState.simulation && (
          <MatchSimScreen
            state={activeState}
            simulation={activeState.simulation}
            half={2}
            onComplete={handleFinishSimulation}
          />
        )}

        {activeState?.phase === 'MATCH_FINISHED' && (
          <MatchFinishedModal
            state={activeState}
            onRematch={handleRematch}
            onGoHome={handleGoHome}
          />
        )}
      </main>

      <footer className="border-t border-[#D2E0D6] bg-white/60 py-3.5 px-4 text-center text-xs font-semibold text-[#4B6355]">
        درافت الأبطال
      </footer>

      {toasts.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-80 z-50 flex flex-col gap-2 pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold shadow-lg ${
                toast.type === 'success'
                  ? 'border-emerald-300 bg-emerald-50 text-[#14532D]'
                  : toast.type === 'warning'
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : toast.type === 'error'
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : 'border-sky-300 bg-sky-50 text-sky-900'
              }`}
            >
              <span className="leading-relaxed">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="opacity-70 hover:opacity-100 shrink-0"
                aria-label="إغلاق"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
