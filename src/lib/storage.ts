import { MrBState, PlacedSticker, WorldId, WorldProgress } from '../types';
import { STICKERS, WORLDS } from '../data/curriculum';

const STORAGE_KEY = 'mrb_play_world_state_v1';

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
}

function createEmptyWorldProgress(): Record<WorldId, WorldProgress> {
  const map = {} as Record<WorldId, WorldProgress>;
  for (const w of WORLDS) {
    map[w.id] = {
      sessionsCompleted: 0,
      starsEarned: 0,
      firstTryHits: 0,
      totalRounds: 0,
      lastPlayedAt: null,
    };
  }
  return map;
}

export function createInitialState(): MrBState {
  const today = getLocalDateString();
  return {
    settings: {
      childName: 'Little Explorer',
      ageTier: '3-4',
      soundEnabled: true,
      voiceEnabled: true,
      voiceRate: 0.92,
      voiceName: 'neural:en-IN-NeerjaExpressiveNeural',
      calmMode: false,
      dailyLimitMinutes: 20,
    },
    totalStars: 0,
    dailyStreak: 0,
    lastActiveDate: null,
    minutesToday: 0,
    minutesDate: today,
    worldProgress: createEmptyWorldProgress(),
    // Start with 4 friendly starter stickers so Sticker World is immediately fun!
    unlockedStickers: ['bear', 'sun', 'rainbow', 'puppy'],
    stickerScene: 'meadow',
    placedStickers: [
      { instanceId: 'starter-1', stickerId: 'sun', x: 82, y: 20, scale: 1.15 },
      { instanceId: 'starter-2', stickerId: 'rainbow', x: 25, y: 24, scale: 1.2 },
    ],
    recentSessions: [],
  };
}

export function loadState(): MrBState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<MrBState>;
    const base = createInitialState();
    const today = getLocalDateString();
    const minutesToday = parsed.minutesDate === today ? (parsed.minutesToday ?? 0) : 0;

    // Validate streak isn't stale beyond yesterday
    let streak = parsed.dailyStreak ?? 0;
    const yesterday = getYesterdayDateString();
    if (parsed.lastActiveDate && parsed.lastActiveDate !== today && parsed.lastActiveDate !== yesterday) {
      streak = 0;
    }

    const mergedSettings = { ...base.settings, ...(parsed.settings ?? {}) };
    // Auto-upgrade any legacy robotic browser 'auto-en-IN' default to Natural Neural Neerja once
    const migratedKey = 'mrb_neural_voice_upgraded_v2';
    if (!localStorage.getItem(migratedKey)) {
      if (!mergedSettings.voiceName || mergedSettings.voiceName === 'auto-en-IN') {
        mergedSettings.voiceName = 'neural:en-IN-NeerjaExpressiveNeural';
      }
      localStorage.setItem(migratedKey, '1');
    }

    return {
      ...base,
      ...parsed,
      settings: mergedSettings,
      worldProgress: { ...base.worldProgress, ...(parsed.worldProgress ?? {}) },
      dailyStreak: streak,
      minutesToday,
      minutesDate: today,
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: MrBState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function recordCompletedAdventure(
  prev: MrBState,
  worldId: WorldId,
  firstTryHits: number,
  totalRounds: number
): { nextState: MrBState; starsEarned: number; unlockedStickerId: string | null } {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();

  // Properly compute working daily streak!
  let nextStreak = prev.dailyStreak;
  if (prev.lastActiveDate === today) {
    nextStreak = Math.max(1, prev.dailyStreak);
  } else if (prev.lastActiveDate === yesterday) {
    nextStreak = prev.dailyStreak + 1;
  } else {
    nextStreak = 1;
  }

  const starsEarned = 5;
  const wp = prev.worldProgress[worldId];
  const updatedWorldProgress: Record<WorldId, WorldProgress> = {
    ...prev.worldProgress,
    [worldId]: {
      sessionsCompleted: wp.sessionsCompleted + 1,
      starsEarned: wp.starsEarned + starsEarned,
      firstTryHits: wp.firstTryHits + firstTryHits,
      totalRounds: wp.totalRounds + totalRounds,
      lastPlayedAt: new Date().toISOString(),
    },
  };

  // Unlock a brand-new sticker every completed adventure until all 36 are collected!
  const locked = STICKERS.filter((s) => !prev.unlockedStickers.includes(s.id));
  const unlockedStickerId = locked.length > 0 ? locked[Math.floor(Math.random() * locked.length)].id : null;
  const nextUnlocked = unlockedStickerId ? [...prev.unlockedStickers, unlockedStickerId] : prev.unlockedStickers;

  const session = {
    id: `sess_${Date.now()}`,
    worldId,
    completedAt: new Date().toISOString(),
    starsEarned,
    firstTryRate: totalRounds > 0 ? Math.round((firstTryHits / totalRounds) * 100) : 100,
    stickerUnlocked: unlockedStickerId ?? undefined,
  };

  const nextState: MrBState = {
    ...prev,
    totalStars: prev.totalStars + starsEarned,
    dailyStreak: nextStreak,
    lastActiveDate: today,
    worldProgress: updatedWorldProgress,
    unlockedStickers: nextUnlocked,
    recentSessions: [session, ...prev.recentSessions].slice(0, 30),
  };

  return { nextState, starsEarned, unlockedStickerId };
}

export function addPlacedSticker(prev: MrBState, stickerId: string): MrBState {
  const item: PlacedSticker = {
    instanceId: `ps_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    stickerId,
    x: 24 + Math.random() * 52,
    y: 26 + Math.random() * 48,
    scale: 1,
  };
  return {
    ...prev,
    placedStickers: [...prev.placedStickers, item],
  };
}
