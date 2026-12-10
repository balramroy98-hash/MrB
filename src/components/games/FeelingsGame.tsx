import React, { useEffect, useMemo, useState } from 'react';
import { FEELING_SCENARIOS, shuffle } from '../../data/curriculum';
import { playGentleTryAgain, playSuccess, speak } from '../../lib/audio';
import { GameRoundCallbacks } from './CountingGame';

export const FeelingsGame: React.FC<GameRoundCallbacks> = ({
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const scenario = useMemo(() => {
    const base = FEELING_SCENARIOS[roundIndex % FEELING_SCENARIOS.length];
    return { ...base, options: shuffle(base.options) };
  }, [roundIndex]);

  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [wiggling, setWiggling] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    setWrongIds([]);
    setWiggling(null);
    setSolved(false);
    onMoodChange('talking');
    onPromptChange(scenario.prompt, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario]);

  const handleChoose = (opt: (typeof scenario.options)[number]) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      onMoodChange('cheering');
      playSuccess();
      speak(opt.praise || 'That is so kind and wonderful!');
      setTimeout(() => onRoundComplete(wrongIds.length === 0), 1700);
    } else {
      playGentleTryAgain();
      onMoodChange('thinking');
      setWiggling(opt.id);
      if (!wrongIds.includes(opt.id)) {
        setWrongIds((prev) => [...prev, opt.id]);
      }
      speak(opt.gentleHint || 'Hmm, let us try the kind choice!');
      setTimeout(() => setWiggling(null), 450);
    }
  };

  const showHint = wrongIds.length >= 1 && scenario.options.length === 2 ? true : wrongIds.length >= 2;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-4 py-1">
      {/* Expressive Visual Story Scene */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div className="bg-white/95 rounded-[34px] border-4 border-white shadow-[0_10px_0_rgba(236,72,153,0.14)] px-8 py-6 sm:px-12 sm:py-8 flex flex-col items-center text-center">
          <div className="text-6xl sm:text-8xl tracking-wide leading-none animate-float-slow">
            {scenario.storyEmoji}
          </div>
          <span className="mt-3 px-4 py-1 rounded-full bg-pink-100 text-pink-700 font-display font-bold text-sm sm:text-base">
            {scenario.kind === 'emotion' ? '💛 Spot the Feeling' : '🤝 Kind Friend Story'}
          </span>
        </div>
      </div>

      {/* Giant Friendly Choice Cards */}
      <div
        className={`shrink-0 w-full max-w-2xl grid gap-3 sm:gap-5 ${
          scenario.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        {scenario.options.map((opt) => {
          const isTriedWrong = wrongIds.includes(opt.id);
          const isCorrectSolved = solved && opt.isCorrect;
          const isHinted = showHint && !solved && opt.isCorrect;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChoose(opt)}
              style={{ backgroundColor: isCorrectSolved ? '#22C55E' : isTriedWrong ? '#F5F3F7' : opt.bg }}
              className={`btn-squish relative flex flex-col items-center justify-center py-5 sm:py-6 px-3 rounded-[28px] border-4 transition-all ${
                wiggling === opt.id ? 'animate-wiggle' : ''
              } ${
                isCorrectSolved
                  ? 'border-[#86EFAC] shadow-[0_7px_0_#15803D] scale-105 text-white'
                  : isHinted
                  ? 'border-[#FBBF24] shadow-[0_7px_0_#D97706] animate-hint-glow text-[#2B2240]'
                  : isTriedWrong
                  ? 'border-[#E5E0EE] opacity-45 text-[#8A7FA0]'
                  : 'border-white shadow-[0_7px_0_rgba(236,72,153,0.18)] text-[#2B2240]'
              }`}
            >
              <span className="text-5xl sm:text-6xl leading-none mb-2">{opt.emoji}</span>
              <span className="font-display text-base sm:text-xl font-bold leading-tight text-center">
                {opt.label}
              </span>
              {isCorrectSolved && <span className="animate-star-pop absolute -top-3 -right-3 text-4xl">💛</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
