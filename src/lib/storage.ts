import type { CustomContentBundle, DraftChallenge, FootballPlayer, PlayerId } from '../shared/types.ts';

const CONTENT_KEY = 'champions_draft_custom_content_v1';
const SESSION_KEY = 'champions_draft_online_session_v1';

export interface SavedOnlineSession {
  roomCode: string;
  token: string;
  playerId: PlayerId;
  playerName: string;
}

export function loadCustomContent(): CustomContentBundle {
  if (typeof window === 'undefined') return { players: [], challenges: [] };
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) return { players: [], challenges: [] };
    const parsed = JSON.parse(raw) as Partial<CustomContentBundle>;
    return {
      players: Array.isArray(parsed.players) ? parsed.players : [],
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
    };
  } catch {
    return { players: [], challenges: [] };
  }
}

export function saveCustomContent(bundle: CustomContentBundle): void {
  try {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(bundle));
  } catch {
    // ignore storage quota errors
  }
}

export function addCustomPlayer(player: FootballPlayer): CustomContentBundle {
  const current = loadCustomContent();
  const next = { ...current, players: [player, ...current.players] };
  saveCustomContent(next);
  return next;
}

export function removeCustomPlayer(playerId: string): CustomContentBundle {
  const current = loadCustomContent();
  const next = { ...current, players: current.players.filter((p) => p.id !== playerId) };
  saveCustomContent(next);
  return next;
}

export function addCustomChallenge(challenge: DraftChallenge): CustomContentBundle {
  const current = loadCustomContent();
  const next = { ...current, challenges: [challenge, ...current.challenges] };
  saveCustomContent(next);
  return next;
}

export function removeCustomChallenge(challengeId: string): CustomContentBundle {
  const current = loadCustomContent();
  const next = { ...current, challenges: current.challenges.filter((c) => c.id !== challengeId) };
  saveCustomContent(next);
  return next;
}

export function saveOnlineSession(session: SavedOnlineSession | null): void {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore
  }
}

export function loadOnlineSession(): SavedOnlineSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedOnlineSession;
    if (parsed?.roomCode && parsed?.token && parsed?.playerId) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}
