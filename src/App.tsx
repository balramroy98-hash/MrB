import { useCallback, useEffect, useState } from 'react';
import { Flame, Settings, Star, Volume2, VolumeX, Music, Palette } from 'lucide-react';
import { AppView, MrBState, ParentSettings, WorldId } from './types';
import { STICKERS, WORLDS } from './data/curriculum';
import {
  addPlacedSticker,
  createInitialState,
  loadState,
  recordCompletedAdventure,
  saveState,
} from './lib/storage';
import { configureAudio, playPop, speak } from './lib/audio';
import { MrBear } from './components/MrBear';
import { WorldPlayer } from './components/WorldPlayer';
import { StickerWorld } from './components/StickerWorld';
import { MusicPlayground } from './components/MusicPlayground';
import { ParentGate } from './components/ParentGate';
import { ParentDashboard } from './components/ParentDashboard';
import { SleepyWindDown } from './components/SleepyWindDown';

export default function App() {
  const [state, setState] = useState<MrBState>(() => loadState());
  const [view, setView] = useState<AppView>({ screen: 'home' });
  const [showParentGate, setShowParentGate] = useState(false);

  // Sync audio & calm mode attributes whenever settings change
  useEffect(() => {
    configureAudio({
      soundEnabled: state.settings.soundEnabled,
      voiceEnabled: state.settings.voiceEnabled,
      voiceRate: state.settings.voiceRate,
      voiceName: state.settings.voiceName,
    });
    document.documentElement.setAttribute('data-calm', state.settings.calmMode ? 'true' : 'false');
    saveState(state);
  }, [state]);

  // Healthy screen-time tracker (ticks every 30s while in kid mode)
  useEffect(() => {
    if (view.screen === 'parent') return;
    const timer = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        minutesToday: +(prev.minutesToday + 0.5).toFixed(1),
      }));
    }, 30000);
    return () => window.clearInterval(timer);
  }, [view.screen]);

  // Guarantee clean scroll-to-top restoration on every navigation (fixes Fyule's broken scroll restoration!)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view]);

  const updateSettings = useCallback((patch: Partial<ParentSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextVal = !prev.settings.soundEnabled;
      return {
        ...prev,
        settings: { ...prev.settings, soundEnabled: nextVal, voiceEnabled: nextVal },
      };
    });
  }, []);

  const handleAdventureComplete = useCallback(
    (worldId: WorldId, firstTryHits: number, totalRounds: number): string | null => {
      let unlocked: string | null = null;
      setState((prev) => {
        const res = recordCompletedAdventure(prev, worldId, firstTryHits, totalRounds);
        unlocked = res.unlockedStickerId;
        return res.nextState;
      });
      return unlocked;
    },
    []
  );

  // Check if daily screen-time limit reached (parent screen bypasses it)
  const isTimeUp =
    state.settings.dailyLimitMinutes > 0 &&
    state.minutesToday >= state.settings.dailyLimitMinutes &&
    view.screen !== 'parent';

  if (isTimeUp) {
    return (
      <>
        <SleepyWindDown
          childName={state.settings.childName || 'Friend'}
          onRequestParentUnlock={() => setShowParentGate(true)}
        />
        {showParentGate && (
          <ParentGate
            onSuccess={() => {
              setShowParentGate(false);
              setView({ screen: 'parent' });
            }}
            onClose={() => setShowParentGate(false)}
          />
        )}
      </>
    );
  }

  if (view.screen === 'parent') {
    return (
      <ParentDashboard
        state={state}
        onUpdateSettings={updateSettings}
        onResetProgress={() => setState(createInitialState())}
        onClose={() => setView({ screen: 'home' })}
      />
    );
  }

  if (view.screen === 'world') {
    return (
      <WorldPlayer
        worldId={view.worldId}
        ageTier={state.settings.ageTier}
        soundEnabled={state.settings.soundEnabled}
        calmMode={state.settings.calmMode}
        onToggleSound={toggleSound}
        onGoHome={() => setView({ screen: 'home' })}
        onOpenStickers={() => setView({ screen: 'stickers' })}
        onAdventureComplete={handleAdventureComplete}
      />
    );
  }

  if (view.screen === 'stickers') {
    return (
      <StickerWorld
        state={state}
        onGoHome={() => setView({ screen: 'home' })}
        onChangeScene={(scene) => setState((prev) => ({ ...prev, stickerScene: scene }))}
        onPlaceSticker={(stickerId) => setState((prev) => addPlacedSticker(prev, stickerId))}
        onMoveSticker={(instanceId, x, y) =>
          setState((prev) => ({
            ...prev,
            placedStickers: prev.placedStickers.map((ps) =>
              ps.instanceId === instanceId ? { ...ps, x, y } : ps
            ),
          }))
        }
        onRemoveSticker={(instanceId) =>
          setState((prev) => ({
            ...prev,
            placedStickers: prev.placedStickers.filter((ps) => ps.instanceId !== instanceId),
          }))
        }
        onClearScene={() => setState((prev) => ({ ...prev, placedStickers: [] }))}
      />
    );
  }

  if (view.screen === 'music') {
    return <MusicPlayground onGoHome={() => setView({ screen: 'home' })} />;
  }

  // HOME HUB — Sunny, spacious, 100% mobile-responsive toddler playground!
  const displayName = state.settings.childName.trim() || 'Little Explorer';

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-b from-[#FFF9EE] via-[#FFF6E5] to-[#FEF2F2] pb-10 select-none overflow-x-hidden">
      {/* Clean Top Bar — Zero Overlaps on 375px mobile! */}
      <header className="sticky top-0 z-30 bg-[#FFF9EE]/92 backdrop-blur-md border-b-2 border-[#F5E8CE] px-3 sm:px-6 py-2.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FFCA3A] to-[#FF9F1C] flex items-center justify-center shadow-[0_4px_0_#D97706] border-2 border-white shrink-0">
              <span className="font-display text-xl font-black text-white leading-none">B</span>
            </div>
            <div className="leading-none">
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#2B2240] tracking-tight">
                Mr<span className="text-[#FF7B00]">B</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold align-middle">
                Ages {state.settings.ageTier}
              </span>
            </div>
          </div>

          {/* Right Controls: Stars, Streak, Sound, Parent Gate */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              className="flex items-center gap-1 bg-white px-2.5 sm:px-3.5 py-1.5 rounded-full border-2 border-[#FFE38A] shadow-xs"
              title="Golden Stars"
            >
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 fill-amber-400" />
              <span className="font-display font-bold text-sm sm:text-base text-[#2B2240]">
                {state.totalStars}
              </span>
            </div>

            <div
              className="flex items-center gap-1 bg-white px-2.5 sm:px-3.5 py-1.5 rounded-full border-2 border-[#FED7AA] shadow-xs"
              title="Daily Streak"
            >
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 fill-orange-400" />
              <span className="font-display font-bold text-sm sm:text-base text-[#2B2240]">
                {state.dailyStreak}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={state.settings.soundEnabled ? 'Mute audio' : 'Unmute audio'}
              className="btn-squish flex items-center justify-center w-11 h-11 rounded-2xl bg-white border-2 border-[#EAE4F2] shadow-[0_3px_0_#DDD4EE]"
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#2EC4B6]" />
              ) : (
                <VolumeX className="w-5 h-5 text-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playPop();
                setShowParentGate(true);
              }}
              aria-label="Parent Corner"
              className="btn-squish flex items-center justify-center w-11 h-11 rounded-2xl bg-white border-2 border-[#EAE4F2] shadow-[0_3px_0_#DDD4EE] text-[#6E6385]"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-5 sm:space-y-7">
        {/* Hero Greeting Card with Interactive Mr. B */}
        <section className="relative bg-gradient-to-r from-[#FFF0C2] via-[#FFE69A] to-[#FFD6A5] rounded-[32px] p-4 sm:p-6 border-4 border-white shadow-[0_10px_0_rgba(217,119,6,0.16)] overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-5 w-full sm:w-auto">
              <MrBear
                mood="happy"
                size={88}
                onClick={() => {
                  playPop();
                  speak(`Hi ${displayName}! I am Mr. B! Tap any colorful world to play and learn!`);
                }}
                className="shrink-0 sm:w-[104px] sm:h-[104px]"
              />
              <div className="min-w-0">
                <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#2B2240] leading-tight">
                  Hi, {displayName}! 👋
                </h1>
                <p className="text-sm sm:text-lg font-bold text-[#6E4B1A] mt-0.5">
                  Tap a world to play with Mr. B!
                </p>
              </div>
            </div>

            {/* Creative Sandbox Shortcuts: Sticker World & Music Box */}
            <div className="grid grid-cols-2 gap-2.5 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setView({ screen: 'stickers' });
                }}
                className="btn-squish flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-white text-[#2B2240] font-display font-bold text-base sm:text-lg border-2 border-white shadow-[0_5px_0_rgba(217,119,6,0.22)]"
              >
                <Palette className="w-5 h-5 text-[#FF7B00] shrink-0" />
                <span>Stickers</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-black">
                  {state.unlockedStickers.length}/{STICKERS.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playPop();
                  setView({ screen: 'music' });
                }}
                className="btn-squish flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-[#EC4899] text-white font-display font-bold text-base sm:text-lg border-2 border-[#F9A8D4] shadow-[0_5px_0_#BE185D]"
              >
                <Music className="w-5 h-5 shrink-0" />
                <span>Music Box</span>
              </button>
            </div>
          </div>
        </section>

        {/* 8 Interactive Play Worlds Grid — 2 cols on mobile, 4 cols on desktop! */}
        <section aria-label="Play Worlds">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B2240]">
              🌟 Play &amp; Learn Worlds
            </h2>
            <button
              type="button"
              onClick={() => {
                playPop();
                speak('Pick any colorful picture to start playing!');
              }}
              className="btn-squish inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#5B4D7A] font-bold text-xs sm:text-sm border border-[#EAE4F2] shadow-xs"
            >
              <Volume2 className="w-4 h-4 text-[#2EC4B6]" /> Read Aloud
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {WORLDS.map((world) => {
              const prog = state.worldProgress[world.id];
              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => {
                    playPop();
                    setView({ screen: 'world', worldId: world.id });
                  }}
                  style={{ boxShadow: `0 8px 0 ${world.borderColor}` }}
                  className={`btn-squish group relative flex flex-col items-center justify-between text-center rounded-[28px] bg-gradient-to-b ${world.gradient} p-4 sm:p-5 border-4 border-white text-white min-h-[178px] sm:min-h-[210px]`}
                >
                  {/* Stars badge if played */}
                  {prog.starsEarned > 0 && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/95 text-amber-600 font-display font-bold text-xs shadow-xs">
                      ⭐ {prog.starsEarned}
                    </span>
                  )}

                  {/* Giant Emoji Medallion */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/92 flex items-center justify-center shadow-md mt-1 group-hover:scale-105 transition-transform">
                    <span className="text-5xl sm:text-6xl leading-none">{world.emoji}</span>
                  </div>

                  <div className="mt-2.5">
                    <div className="font-display text-lg sm:text-xl font-bold leading-tight drop-shadow-xs">
                      {world.title}
                    </div>
                    <div className="mt-1 inline-block px-2.5 py-0.5 rounded-full bg-black/15 text-[11px] sm:text-xs font-extrabold">
                      {world.skillLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {showParentGate && (
        <ParentGate
          onSuccess={() => {
            setShowParentGate(false);
            setView({ screen: 'parent' });
          }}
          onClose={() => setShowParentGate(false)}
        />
      )}
    </div>
  );
}
