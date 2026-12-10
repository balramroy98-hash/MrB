import React, { useEffect, useRef, useState } from 'react';
import { Home, Trash2, Lock } from 'lucide-react';
import { MrBState, PlacedSticker } from '../types';
import { STICKERS } from '../data/curriculum';
import { playPop, playStickerPop, speak, stopSpeaking } from '../lib/audio';

interface StickerWorldProps {
  state: MrBState;
  onGoHome: () => void;
  onChangeScene: (scene: MrBState['stickerScene']) => void;
  onPlaceSticker: (stickerId: string) => void;
  onMoveSticker: (instanceId: string, x: number, y: number) => void;
  onRemoveSticker: (instanceId: string) => void;
  onClearScene: () => void;
}

const SCENES: { id: MrBState['stickerScene']; label: string; emoji: string; bg: string }[] = [
  { id: 'meadow', label: 'Meadow', emoji: '🌻', bg: 'from-[#7DD3FC] via-[#BAE6FD] to-[#86EFAC]' },
  { id: 'space', label: 'Space', emoji: '🚀', bg: 'from-[#1E1B4B] via-[#312E81] to-[#4C1D95]' },
  { id: 'ocean', label: 'Ocean', emoji: '🐳', bg: 'from-[#38BDF8] via-[#0EA5E9] to-[#0369A1]' },
  { id: 'castle', label: 'Castle', emoji: '🌈', bg: 'from-[#FBCFE8] via-[#DDD6FE] to-[#FEF08A]' },
];

export const StickerWorld: React.FC<StickerWorldProps> = ({
  state,
  onGoHome,
  onChangeScene,
  onPlaceSticker,
  onMoveSticker,
  onRemoveSticker,
  onClearScene,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [bouncingId, setBouncingId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    speak('Welcome to your Sticker World! Tap a sticker to put it in your picture, or drag it around!');
    return () => stopSpeaking();
  }, []);

  const currentScene = SCENES.find((s) => s.id === state.stickerScene) || SCENES[0];

  const handleStagePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
    onMoveSticker(draggingId, x, y);
  };

  const handleStickerTap = (ps: PlacedSticker) => {
    const def = STICKERS.find((s) => s.id === ps.stickerId);
    if (!def) return;
    setBouncingId(ps.instanceId);
    playStickerPop();
    speak(def.soundPhrase);
    setTimeout(() => setBouncingId(null), 500);
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#FFF9EE] overflow-hidden select-none">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-6 pt-3 pb-2 max-w-5xl w-full mx-auto">
        <button
          type="button"
          onClick={() => {
            playPop();
            onGoHome();
          }}
          aria-label="Go Home"
          className="btn-squish flex items-center justify-center w-12 h-12 rounded-2xl bg-white text-[#2B2240] shadow-[0_4px_0_#D8D0E5] border-2 border-[#EAE4F2]"
        >
          <Home className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1">
          {SCENES.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                playPop();
                onChangeScene(sc.id);
                speak(`${sc.label} scene!`);
              }}
              className={`btn-squish px-3 py-2 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center gap-1.5 border-2 shrink-0 ${
                state.stickerScene === sc.id
                  ? 'bg-[#FF9F1C] text-white border-[#FFD166] shadow-[0_4px_0_#D67B00]'
                  : 'bg-white text-[#4C3E6B] border-[#EAE4F2] shadow-[0_3px_0_#E2DAF0]'
              }`}
            >
              <span>{sc.emoji}</span>
              <span className="hidden sm:inline">{sc.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playPop();
            onClearScene();
            speak('Fresh clean picture!');
          }}
          aria-label="Clear scene"
          className="btn-squish flex items-center justify-center w-12 h-12 rounded-2xl bg-white text-rose-500 shadow-[0_4px_0_#F2D8DF] border-2 border-rose-100"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </header>

      {/* Interactive Sticker Canvas Stage */}
      <div className="flex-1 min-h-0 px-3 sm:px-6 pb-2 max-w-5xl w-full mx-auto flex flex-col">
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerUp={() => setDraggingId(null)}
          onPointerCancel={() => setDraggingId(null)}
          className={`relative flex-1 w-full rounded-[32px] bg-gradient-to-b ${currentScene.bg} border-4 border-white shadow-[0_10px_0_rgba(43,34,64,0.08)] overflow-hidden`}
          style={{ touchAction: 'none' }}
        >
          {/* Decorative background accents */}
          {state.stickerScene === 'meadow' && (
            <>
              <div className="absolute bottom-0 inset-x-0 h-[34%] bg-gradient-to-t from-[#4ADE80] to-[#86EFAC] rounded-t-[50%] scale-x-125 pointer-events-none" />
              <div className="absolute top-6 left-8 text-5xl opacity-75 pointer-events-none">☁️</div>
              <div className="absolute top-10 right-14 text-4xl opacity-65 pointer-events-none">☁️</div>
            </>
          )}
          {state.stickerScene === 'space' && (
            <div className="absolute inset-0 pointer-events-none opacity-60 text-2xl">
              <span className="absolute top-6 left-10">✨</span>
              <span className="absolute top-16 right-16">⭐</span>
              <span className="absolute bottom-14 left-1/4">✨</span>
              <span className="absolute top-1/3 left-1/2">🌟</span>
            </div>
          )}
          {state.stickerScene === 'ocean' && (
            <div className="absolute bottom-0 inset-x-0 h-[22%] bg-[#FDE68A] rounded-t-[45%] scale-x-125 pointer-events-none opacity-90" />
          )}

          {state.placedStickers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
              <div className="bg-white/85 px-5 py-3 rounded-full font-display text-lg sm:text-xl font-bold text-[#2B2240] shadow-md text-center">
                👇 Tap any sticker below to decorate!
              </div>
            </div>
          )}

          {state.placedStickers.map((ps) => {
            const def = STICKERS.find((s) => s.id === ps.stickerId);
            if (!def) return null;
            const isDragging = draggingId === ps.instanceId;
            return (
              <div
                key={ps.instanceId}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  setDraggingId(ps.instanceId);
                  handleStickerTap(ps);
                }}
                onDoubleClick={() => onRemoveSticker(ps.instanceId)}
                style={{
                  left: `${ps.x}%`,
                  top: `${ps.y}%`,
                  transform: `translate(-50%, -50%) scale(${isDragging ? 1.25 : ps.scale})`,
                  zIndex: isDragging ? 30 : 10,
                  touchAction: 'none',
                }}
                className={`absolute cursor-grab active:cursor-grabbing select-none drop-shadow-lg transition-transform ${
                  bouncingId === ps.instanceId ? 'animate-wiggle' : ''
                }`}
                title={`${def.name} (drag to move, double-tap to remove)`}
              >
                <span className="text-5xl sm:text-6xl leading-none block">{def.emoji}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Sticker Drawer */}
      <div className="shrink-0 bg-white border-t-4 border-[#F1EAF9] px-3 sm:px-6 py-2.5">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-display text-base sm:text-lg font-bold text-[#2B2240]">
              🎨 Your Stickers ({state.unlockedStickers.length} / {STICKERS.length})
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#7C7196]">
              Play worlds to unlock more!
            </span>
          </div>
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5">
            {STICKERS.map((st) => {
              const unlocked = state.unlockedStickers.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    if (unlocked) {
                      playStickerPop();
                      speak(`${st.name}! ${st.soundPhrase}`);
                      onPlaceSticker(st.id);
                    } else {
                      playPop();
                      speak('Play a learning world to unlock this mystery sticker!');
                    }
                  }}
                  className={`btn-squish shrink-0 w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-2 flex flex-col items-center justify-center relative ${
                    unlocked
                      ? 'bg-[#FFF9EE] border-[#FFE38A] shadow-[0_4px_0_#F2D27A]'
                      : 'bg-[#F4F2F8] border-[#E7E2F0] opacity-65'
                  }`}
                  aria-label={unlocked ? `Add ${st.name}` : 'Locked sticker'}
                >
                  {unlocked ? (
                    <span className="text-3xl sm:text-4xl leading-none">{st.emoji}</span>
                  ) : (
                    <>
                      <span className="text-2xl grayscale opacity-25">{st.emoji}</span>
                      <Lock className="w-4 h-4 text-[#8A7FA0] absolute" />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
