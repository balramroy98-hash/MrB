export type WorldId =
  | 'counting'
  | 'colors'
  | 'shapes'
  | 'letters'
  | 'tracing'
  | 'patterns'
  | 'feelings'
  | 'memory';

export type AppView =
  | { screen: 'home' }
  | { screen: 'world'; worldId: WorldId }
  | { screen: 'stickers' }
  | { screen: 'music' }
  | { screen: 'parent' };

export type AgeTier = '2-3' | '3-4' | '4-5';

export interface WorldProgress {
  sessionsCompleted: number;
  starsEarned: number;
  firstTryHits: number;
  totalRounds: number;
  lastPlayedAt: string | null;
}

export interface SessionRecord {
  id: string;
  worldId: WorldId;
  completedAt: string;
  starsEarned: number;
  firstTryRate: number;
  stickerUnlocked?: string;
}

export interface PlacedSticker {
  instanceId: string;
  stickerId: string;
  x: number; // percentage 8..92
  y: number; // percentage 12..88
  scale: number;
}

export interface ParentSettings {
  childName: string;
  ageTier: AgeTier;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  voiceRate: number; // 0.8 to 1.05
  voiceName: string; // 'auto-en-IN' or exact SpeechSynthesisVoice.name
  calmMode: boolean;
  dailyLimitMinutes: number; // 0 = unlimited
}

export interface MrBState {
  settings: ParentSettings;
  totalStars: number;
  dailyStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD local
  minutesToday: number;
  minutesDate: string; // YYYY-MM-DD local
  worldProgress: Record<WorldId, WorldProgress>;
  unlockedStickers: string[];
  stickerScene: 'meadow' | 'space' | 'ocean' | 'castle';
  placedStickers: PlacedSticker[];
  recentSessions: SessionRecord[];
}

export interface WorldMeta {
  id: WorldId;
  title: string;
  shortTitle: string;
  skillLabel: string;
  emoji: string;
  gradient: string;
  borderColor: string;
  accentBg: string;
  voiceIntro: string;
}

export interface StickerItem {
  id: string;
  name: string;
  emoji: string;
  category: 'Animals' | 'Space' | 'Dinos' | 'Vehicles' | 'Nature' | 'Magic';
  soundPhrase: string;
}
