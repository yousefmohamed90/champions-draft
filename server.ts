import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server, type Socket } from 'socket.io';
import { GameEngine } from './src/shared/GameEngine.ts';
import type {
  ClientToServerEvents,
  PlayerId,
  ServerToClientEvents,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT ?? 3000);

interface RoomRecord {
  code: string;
  engine: GameEngine;
  tokens: { p1: string; p2: string | null };
  sockets: { p1: string | null; p2: string | null };
  timer: NodeJS.Timeout | null;
  lastActiveAt: number;
  hostConfig: {
    p1Name: string;
    challengeId: string;
    turnSeconds: number;
  };
}

const rooms = new Map<string, RoomRecord>();

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 30; attempt++) {
    const code = String(100000 + crypto.randomInt(0, 900000));
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-6);
}

function generateToken(): string {
  return crypto.randomBytes(18).toString('hex');
}

function getSocketRole(
  room: RoomRecord,
  socketId: string
): PlayerId | null {
  if (room.sockets.p1 === socketId) return 'p1';
  if (room.sockets.p2 === socketId) return 'p2';
  return null;
}

function emitSanitizedRoomState(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  room: RoomRecord
): void {
  room.lastActiveAt = Date.now();
  if (room.sockets.p1) {
    io.to(room.sockets.p1).emit('room:state', room.engine.sanitizeForPlayer('p1'));
  }
  if (room.sockets.p2) {
    io.to(room.sockets.p2).emit('room:state', room.engine.sanitizeForPlayer('p2'));
  }
}

function emitPresence(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  room: RoomRecord
): void {
  io.to(room.code).emit('room:presence', {
    p1Connected: room.engine.getState().players.p1.connected,
    p2Connected: room.engine.getState().players.p2.connected,
  });
}

function stopRoomClock(room: RoomRecord): void {
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
}

function ensureRoomClock(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  room: RoomRecord
): void {
  if (room.timer) return;
  room.timer = setInterval(() => {
    const st = room.engine.getState();
    if (
      st.phase !== 'PLAYING' &&
      st.phase !== 'MANAGER_DRAFT' &&
      st.phase !== 'LINEUP_SETUP' &&
      st.phase !== 'HALFTIME_ADJUST'
    ) {
      return;
    }
    const tick = room.engine.tickSecond();
    const updated = room.engine.getState();
    if (tick.timedOut && tick.actor) {
      io.to(room.code).emit('turn:timeout', {
        actor: tick.actor,
        message: tick.message ?? 'انتهى وقت الدور وتم الاختيار تلقائياً.',
      });
      emitSanitizedRoomState(io, room);
    } else {
      io.to(room.code).emit('room:tick', {
        timeRemaining: updated.timeRemaining,
        currentTurn: updated.currentTurn,
        phase: updated.phase,
      });
    }
  }, 1000);
}

// Periodic cleanup of stale rooms (2 hours idle)
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    if (room.lastActiveAt < cutoff) {
      stopRoomClock(room);
      rooms.delete(code);
    }
  }
}, 5 * 60 * 1000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').replace(/\D/g, '').slice(0, 6);
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false, message: 'الغرفة غير موجودة أو انتهت.' });
      return;
    }
    const st = room.engine.getState();
    res.json({
      exists: true,
      roomCode: code,
      phase: st.phase,
      challengeTitle: st.challenge.title,
      hostName: st.players.p1.name,
      joinable: st.phase === 'WAITING_FOR_OPPONENT' && !room.tokens.p2,
    });
  });

  const httpServer = http.createServer(app);
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: { origin: true, methods: ['GET', 'POST'] },
    pingInterval: 10000,
    pingTimeout: 20000,
  });

  // Track which room each socket belongs to
  const socketToRoom = new Map<string, string>();

  const detachSocketFromRoom = (socket: Socket) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    socketToRoom.delete(socket.id);
    if (!room) return;
    const role = getSocketRole(room, socket.id);
    if (role) {
      room.sockets[role] = null;
      room.engine.setPlayerConnected(role, false);
      emitPresence(io, room);
      emitSanitizedRoomState(io, room);
    }
    socket.leave(code);
  };

  io.on('connection', (socket) => {
    socket.on('room:create', (payload, ack) => {
      try {
        const playerName = String(payload?.playerName ?? '').trim().slice(0, 24) || 'المدرب الأول';
        const challengeId = String(payload?.challengeId ?? 'world_legends_11');
        const turnSeconds = Number(payload?.turnSeconds ?? 30);
        const code = generateRoomCode();
        const token = generateToken();

        const engine = new GameEngine({
          mode: 'ONLINE',
          p1Name: playerName,
          challengeId,
          turnSeconds,
          roomCode: code,
          customChallenges: Array.isArray(payload?.customChallenges) ? payload.customChallenges.slice(0, 20) : [],
          customPlayers: Array.isArray(payload?.customPlayers) ? payload.customPlayers.slice(0, 50) : [],
        });

        detachSocketFromRoom(socket);

        const room: RoomRecord = {
          code,
          engine,
          tokens: { p1: token, p2: null },
          sockets: { p1: socket.id, p2: null },
          timer: null,
          lastActiveAt: Date.now(),
          hostConfig: { p1Name: playerName, challengeId, turnSeconds },
        };

        rooms.set(code, room);
        socketToRoom.set(socket.id, code);
        socket.join(code);
        ensureRoomClock(io, room);

        const state = engine.sanitizeForPlayer('p1');
        socket.emit('room:joined', { roomCode: code, playerId: 'p1', token, state });
        emitPresence(io, room);
        ack?.({ ok: true, roomCode: code, token });
      } catch {
        ack?.({ ok: false, error: 'تعذر إنشاء الغرفة، حاول مجدداً.' });
      }
    });

    socket.on('room:join', (payload, ack) => {
      const code = String(payload?.roomCode ?? '').replace(/\D/g, '').slice(0, 6);
      const room = rooms.get(code);
      if (!room) {
        ack?.({ ok: false, error: 'كود الغرفة غير صحيح أو الغرفة انتهت.' });
        return;
      }
      if (room.tokens.p2) {
        ack?.({ ok: false, error: 'الغرفة ممتلئة بلاعبين بالفعل.' });
        return;
      }

      const playerName = String(payload?.playerName ?? '').trim().slice(0, 24) || 'المدرب الثاني';
      const joinRes = room.engine.joinOnlineOpponent(playerName);
      if (!joinRes.ok) {
        ack?.({ ok: false, error: joinRes.error });
        return;
      }

      detachSocketFromRoom(socket);
      const token = generateToken();
      room.tokens.p2 = token;
      room.sockets.p2 = socket.id;
      socketToRoom.set(socket.id, code);
      socket.join(code);

      const state = room.engine.sanitizeForPlayer('p2');
      socket.emit('room:joined', { roomCode: code, playerId: 'p2', token, state });
      emitSanitizedRoomState(io, room);
      emitPresence(io, room);
      io.to(code).emit('room:notice', {
        type: 'success',
        message: `انضم ${playerName} إلى الغرفة!`,
      });
      ack?.({ ok: true, roomCode: code, token });
    });

    socket.on('room:rejoin', (payload, ack) => {
      const code = String(payload?.roomCode ?? '').replace(/\D/g, '').slice(0, 6);
      const token = String(payload?.token ?? '');
      const room = rooms.get(code);
      if (!room || !token) {
        ack?.({ ok: false, error: 'تعذر استعادة الغرفة.' });
        return;
      }

      let role: PlayerId | null = null;
      if (room.tokens.p1 === token) role = 'p1';
      else if (room.tokens.p2 === token) role = 'p2';

      if (!role) {
        ack?.({ ok: false, error: 'رمز الجلسة غير مطابق.' });
        return;
      }

      detachSocketFromRoom(socket);
      room.sockets[role] = socket.id;
      room.engine.setPlayerConnected(role, true);
      socketToRoom.set(socket.id, code);
      socket.join(code);
      ensureRoomClock(io, room);

      const state = room.engine.sanitizeForPlayer(role);
      socket.emit('room:joined', { roomCode: code, playerId: role, token, state });
      emitSanitizedRoomState(io, room);
      emitPresence(io, room);
      ack?.({ ok: true });
    });

    socket.on('room:leave', () => {
      detachSocketFromRoom(socket);
    });

    socket.on('brief:ready', () => {
      const code = socketToRoom.get(socket.id);
      if (!code) return;
      const room = rooms.get(code);
      if (!room) return;
      const role = getSocketRole(room, socket.id);
      if (!role) return;

      const res = room.engine.startFromBrief();
      if (res.ok) {
        emitSanitizedRoomState(io, room);
        io.to(code).emit('room:notice', {
          type: 'info',
          message: 'انطلقت جولة الدرافت!',
        });
      }
    });

    socket.on('draft:pick', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.pickPlayer(role, String(payload?.playerId ?? ''));
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'إجراء مرفوض.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) {
        io.to(room.code).emit('room:notice', { type: 'info', message: res.notice });
      }
      ack?.(res);
    });

    socket.on('draft:pickByName', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.pickPlayerByName(role, String(payload?.query ?? ''));
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'لم يتم العثور على اللاعب.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) {
        io.to(room.code).emit('room:notice', { type: 'info', message: res.notice });
      }
      ack?.(res);
    });

    socket.on('manager:pick', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.pickManager(role, String(payload?.managerId ?? ''));
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر اختيار المدرب.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) socket.emit('room:notice', { type: 'success', message: res.notice });
      ack?.(res);
    });

    socket.on('turn:pass', (ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.passTurn(role);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تمرير الدور.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      ack?.(res);
    });

    socket.on('lineup:swap', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.swapLineupSlots(
        role,
        String(payload?.slotA ?? ''),
        String(payload?.slotB ?? '')
      );
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تبديل المركزين.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      ack?.(res);
    });

    socket.on('lineup:formation', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.changeLineupFormation(role, payload.formation);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تغيير الخطة.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) socket.emit('room:notice', { type: 'info', message: res.notice });
      ack?.(res);
    });

    socket.on('lineup:tactic', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.changeLineupTactic(role, payload.tactic);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تغيير الأسلوب.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) socket.emit('room:notice', { type: 'info', message: res.notice });
      ack?.(res);
    });

    socket.on('lineup:depth', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.changeLineupDepth(role, payload.depth);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تغيير عمق خط الدفاع.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) socket.emit('room:notice', { type: 'info', message: res.notice });
      ack?.(res);
    });

    socket.on('lineup:manager', (payload, ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.setManager(role, payload?.managerId ?? null);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تعيين المدرب.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) socket.emit('room:notice', { type: 'info', message: res.notice });
      ack?.(res);
    });

    socket.on('lineup:ready', (ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.confirmLineup(role);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تأكيد التشكيلة.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) io.to(room.code).emit('room:notice', { type: 'success', message: res.notice });
      ack?.(res);
    });

    socket.on('sim:h1Done', () => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) return;
      if (!getSocketRole(room, socket.id)) return;
      room.engine.enterHalftime();
      emitSanitizedRoomState(io, room);
    });

    socket.on('halftime:ready', (ack) => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'لست متصلاً بغرفة نشطة.' });
        return;
      }
      const role = getSocketRole(room, socket.id);
      if (!role) {
        ack?.({ ok: false, error: 'صلاحية غير صالحة.' });
        return;
      }
      const res = room.engine.confirmHalftime(role);
      if (!res.ok) {
        socket.emit('room:notice', { type: 'warning', message: res.error ?? 'تعذر تأكيد الاستراحة.' });
        ack?.(res);
        return;
      }
      emitSanitizedRoomState(io, room);
      if (res.notice) io.to(room.code).emit('room:notice', { type: 'success', message: res.notice });
      ack?.(res);
    });

    socket.on('sim:finish', () => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) return;
      if (!getSocketRole(room, socket.id)) return;
      room.engine.finishSimulation();
      emitSanitizedRoomState(io, room);
    });

    socket.on('match:end', () => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) return;
      if (!getSocketRole(room, socket.id)) return;
      room.engine.endMatchEarly();
      emitSanitizedRoomState(io, room);
      io.to(room.code).emit('room:notice', {
        type: 'warning',
        message: 'تم إنهاء المباراة وحساب النتيجة النهائية.',
      });
    });

    socket.on('match:rematch', () => {
      const code = socketToRoom.get(socket.id);
      const room = code ? rooms.get(code) : undefined;
      if (!room) return;
      const role = getSocketRole(room, socket.id);
      if (!role) return;

      const prevState = room.engine.getState();
      const engine = new GameEngine({
        mode: 'ONLINE',
        p1Name: prevState.players.p1.name,
        challengeId: prevState.challenge.id,
        turnSeconds: prevState.turnSeconds,
        roomCode: room.code,
      });
      engine.joinOnlineOpponent(prevState.players.p2.name);
      engine.setPlayerConnected('p1', room.sockets.p1 !== null);
      engine.setPlayerConnected('p2', room.sockets.p2 !== null);
      room.engine = engine;
      ensureRoomClock(io, room);
      emitSanitizedRoomState(io, room);
      io.to(room.code).emit('room:notice', {
        type: 'success',
        message: 'بدأت مباراة جديدة في نفس الغرفة!',
      });
    });

    socket.on('disconnect', () => {
      detachSocketFromRoom(socket);
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const srcAssets = path.resolve(distPath, 'src/assets');
    if (fs.existsSync(srcAssets)) {
      app.use('/src/assets', express.static(srcAssets));
    }
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Champions Draft server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
