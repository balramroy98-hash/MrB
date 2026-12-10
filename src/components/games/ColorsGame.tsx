import React, { useEffect, useMemo, useState } from 'react';
import { COLORS_DATA, ColorDef, randomPraise, shuffle } from '../../data/curriculum';
import { playGentleTryAgain, playSuccess, speak } from '../../lib/audio';
import { GameRoundCallbacks } from './CountingGame';

interface ColorOption {
  color: ColorDef;
  item: { emoji: string; label: string };
}

function makeColorRound(ageTier: string, roundIndex: number) {
  const pool = ageTier === '2-3' ? COLORS_DATA.slice(0, 4) : COLORS_DATA;
  const choiceCount = ageTier === '2-3' ? 3 : 4;
  const picked = shuffle(pool).slice(0, choiceCount);
  const targetColor = picked[0];
  const options: ColorOption[] = shuffle(picked).map((c, idx) => ({
    color: c,
    item: c.items[(roundIndex + idx) % c.items.length],
  }));
  const targetOpt = options.find((o) => o.color.id === targetColor.id)!;
  return { targetColor, targetOpt, options };
}

export const ColorsGame: React.FC<GameRoundCallbacks> = ({
  ageTier,
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const round = useMemo(() => makeColorRound(ageTier, roundIndex), [ageTier, roundIndex]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [wiggling, setWiggling] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const promptText = `Tap the ${round.targetColor.name.toUpperCase()} ${round.targetOpt.item.label}!`;

  useEffect(() => {
    setWrongIds([]);
    setWiggling(null);
    setSolved(false);
    onMoodChange('talking');
    onPromptChange(promptText, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const handleSelect = (opt: ColorOption) => {
    if (solved) return;
    if (opt.color.id === round.targetColor.id) {
      setSolved(true);
      onMoodChange('cheering');
      playSuccess();
      speak(`Yes! ${opt.color.name} ${opt.item.label}! ${randomPraise()}`);
      setTimeout(() => onRoundComplete(wrongIds.length === 0), 1350);
    } else {
      playGentleTryAgain();
      onMoodChange('thinking');
      setWiggling(opt.color.id);
      if (!wrongIds.includes(opt.color.id)) {
        setWrongIds((prev) => [...prev, opt.color.id]);
      }
      speak(`That one is ${opt.color.name}! Look for ${round.targetColor.name}!`);
      setTimeout(() => setWiggling(null), 450);
    }
  };

  const showHint = wrongIds.length >= 2 && !solved;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
      {/* Big Visual Color Swatch Target (Zero Reading Needed!) */}
      <div className="shrink-0 flex items-center gap-3 bg-white px-5 py-2.5 rounded-full border-4 border-white shadow-[0_6px_0_rgba(43,34,64,0.08)]">
        <span
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-4 border-white shadow-inner shrink-0"
          style={{ backgroundColor: round.targetColor.hex }}
        />
        <span
          className="font-display text-2xl sm:text-3xl font-bold"
          style={{ color: round.targetColor.border }}
        >
          {round.targetColor.name}
        </span>
      </div>

      {/* Jumbo Paint Splash Cards */}
      <div
        className={`w-full max-w-2xl grid gap-3 sm:gap-5 ${
          round.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        {round.options.map((opt) => {
          const isTriedWrong = wrongIds.includes(opt.color.id);
          const isCorrectSolved = solved && opt.color.id === round.targetColor.id;
          const isHinted = showHint && opt.color.id === round.targetColor.id;

          return (
            <button
              key={opt.color.id}
              type="button"
              onClick={() => handleSelect(opt)}
              style={{
                backgroundColor: isTriedWrong ? '#F5F3F7' : opt.color.hex,
                borderColor: isHinted ? '#FBBF24' : '#FFFFFF',
                boxShadow: isTriedWrong ? 'none' : `0 8px 0 ${opt.color.border}`,
              }}
              className={`btn-squish relative flex flex-col items-center justify-center rounded-[28px] border-4 py-5 sm:py-7 px-3 transition-all ${
                wiggling === opt.color.id ? 'animate-wiggle' : ''
              } ${isCorrectSolved ? 'scale-105 ring-4 ring-amber-300' : ''} ${
                isHinted ? 'animate-hint-glow' : ''
              } ${isTriedWrong ? 'opacity-45' : ''}`}
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/92 flex items-center justify-center shadow-md mb-2">
                <span className="text-5xl sm:text-6xl leading-none">{opt.item.emoji}</span>
              </div>
              <span
                className={`font-display text-lg sm:text-2xl font-bold px-3 py-0.5 rounded-full ${
                  isTriedWrong ? 'text-[#8A7FA0]' : 'bg-black/15 text-white'
                }`}
              >
                {opt.color.name}
              </span>
              {isCorrectSolved && (
                <span className="animate-star-pop absolute -top-3 -right-3 text-4xl">⭐</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
