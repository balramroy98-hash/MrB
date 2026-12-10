import React from 'react';
import { Home, Volume2, VolumeX, RotateCcw, Sparkles } from 'lucide-react';
import { MrBear, BearMood } from './MrBear';
import { CelebrationBurst } from './CelebrationBurst';
import { STICKERS } from '../data/curriculum';
import { playPop, speak } from '../lib/audio';

interface GameShellProps {
  title: string;
  accentBg: string;
  roundIndex: number; // 0..totalRounds-1
  totalRounds: number;
  promptText: string;
  bearMood: BearMood;
  soundEnabled: boolean;
  calmMode: boolean;
  celebratingRound: boolean;
  adventureComplete: boolean;
  unlockedStickerId: string | null;
  onRepeatPrompt: () => void;
  onToggleSound: () => void;
  onGoHome: () => void;
  onPlayAgain: () => void;
  onOpenStickers: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  accentBg,
  roundIndex,
  totalRounds,
  promptText,
  bearMood,
  soundEnabled,
  calmMode,
  celebratingRound,
  adventureComplete,
  unlockedStickerId,
  onRepeatPrompt,
  onToggleSound,
  onGoHome,
  onPlayAgain,
  onOpenStickers,
  children,
}) => {
  const unlockedSticker = unlockedStickerId ? STICKERS.find((s) => s.id === unlockedStickerId) : null;

  return (
    <div
      className="h-[100dvh] w-full flex flex-col overflow-hidden select-none"
      style={{ backgroundColor: accentBg }}
    >
      <CelebrationBurst active={celebratingRound || adventureComplete} calmMode={calmMode} />

      {/* Clean, non-overlapping top HUD bar */}
      <header className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-6 pt-3 pb-2 max-w-5xl w-full mx-auto">
        <button
          type="button"
          onClick={() => {
            playPop();
            onGoHome();
          }}
          aria-label="Go Home"
          className="btn-squish flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white text-[#2B2240] shadow-[0_4px_0_#D8D0E5] border-2 border-[#EAE4F2]"
        >
          <Home className="w-6 h-6 sm:w-7 sm:h-7" />
        </button>

        {/* 5-Star Visual Progress (Zero stressful timer!) */}
        <div
          className="flex items-center gap-1.5 sm:gap-2.5 bg-white/90 px-3 sm:px-5 py-2 rounded-full border-2 border-white shadow-sm"
          aria-label={`Round ${Math.min(roundIndex + 1, totalRounds)} of ${totalRounds}`}
        >
          {Array.from({ length: totalRounds }, (_, i) => {
            const done = i < roundIndex || adventureComplete;
            const current = i === roundIndex && !adventureComplete;
            return (
              <span
                key={i}
                className={`text-xl sm:text-2xl transition-transform duration-300 ${
                  done
                    ? 'scale-110 animate-star-pop'
                    : current
                    ? 'scale-105 opacity-95'
                    : 'scale-90 opacity-30 grayscale'
                }`}
              >
                {done ? '⭐' : current ? '🌟' : '⭐'}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          className="btn-squish flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white text-[#2B2240] shadow-[0_4px_0_#D8D0E5] border-2 border-[#EAE4F2]"
        >
          {soundEnabled ? <Volume2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#2EC4B6]" /> : <VolumeX className="w-6 h-6 sm:w-7 sm:h-7 text-rose-500" />}
        </button>
      </header>

      {/* Mr. B Companion + Giant Voice Prompt Banner */}
      {!adventureComplete && (
        <div className="shrink-0 px-3 sm:px-6 pb-2 max-w-4xl w-full mx-auto">
          <div className="flex items-center gap-2.5 sm:gap-4 bg-white rounded-3xl px-3 sm:px-5 py-2 sm:py-2.5 border-2 border-white shadow-[0_5px_0_rgba(43,34,64,0.08)]">
            <MrBear
              mood={bearMood}
              size={60}
              onClick={onRepeatPrompt}
              className="shrink-0 sm:w-[70px] sm:h-[70px]"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A7FA0] leading-none mb-0.5">
                {title}
              </div>
              <p className="font-display text-lg sm:text-2xl font-bold text-[#2B2240] leading-tight">
                {promptText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playPop();
                onRepeatPrompt();
              }}
              aria-label="Hear question again"
              className="btn-squish shrink-0 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFCA3A] text-[#5C3A00] shadow-[0_4px_0_#D99B00] border-2 border-[#FFE38A]"
            >
              <Volume2 className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
          </div>
        </div>
      )}

      {/* Main Zero-Scroll Play Arena */}
      <main className="flex-1 min-h-0 w-full max-w-5xl mx-auto px-3 sm:px-6 pb-4 flex flex-col items-center justify-center overflow-hidden">
        {!adventureComplete ? (
          children
        ) : (
          <div className="animate-pop-in w-full max-w-md bg-white rounded-[32px] p-5 sm:p-7 text-center shadow-[0_12px_0_rgba(43,34,64,0.1)] border-4 border-[#FFE38A]">
            <div className="flex justify-center -mt-2 mb-1">
              <MrBear
                mood="cheering"
                size={112}
                onClick={() => speak('Hooray! You are amazing!')}
              />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2240] mb-1">
              Hooray! 🎉
            </h2>
            <p className="text-base sm:text-lg font-bold text-[#6E6385] mb-4">
              You earned <span className="text-amber-500 font-black">5 Golden Stars</span>!
            </p>

            <div className="flex justify-center gap-2 mb-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="text-3xl sm:text-4xl animate-star-pop"
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  ⭐
                </span>
              ))}
            </div>

            {unlockedSticker && (
              <button
                type="button"
                onClick={() => {
                  playPop();
                  speak(`New sticker! ${unlockedSticker.name}! ${unlockedSticker.soundPhrase}`);
                }}
                className="btn-squish w-full mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF7D6] to-[#FFE7F3] border-2 border-[#FFCA3A] flex items-center justify-center gap-3"
              >
                <span className="text-5xl animate-float-slow">{unlockedSticker.emoji}</span>
                <div className="text-left">
                  <div className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-amber-700">
                    <Sparkles className="w-3.5 h-3.5" /> New Sticker Unlocked!
                  </div>
                  <div className="font-display text-xl font-bold text-[#2B2240]">
                    {unlockedSticker.name}
                  </div>
                </div>
              </button>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  playPop();
                  onPlayAgain();
                }}
                className="btn-squish flex items-center justify-center gap-2 py-4 px-4 rounded-2xl bg-[#2EC4B6] text-white font-display text-xl font-bold shadow-[0_5px_0_#19988B]"
              >
                <RotateCcw className="w-6 h-6" /> Play Again
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  onOpenStickers();
                }}
                className="btn-squish flex items-center justify-center gap-2 py-4 px-4 rounded-2xl bg-[#FF9F1C] text-white font-display text-xl font-bold shadow-[0_5px_0_#D67B00]"
              >
                <span>🎨</span> Stickers
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                playPop();
                onGoHome();
              }}
              className="btn-squish mt-3 w-full py-3.5 rounded-2xl bg-[#F3EFFA] text-[#4C3E6B] font-display text-lg font-bold shadow-[0_4px_0_#DDD4EE]"
            >
              🏠 Back to Play Worlds
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
