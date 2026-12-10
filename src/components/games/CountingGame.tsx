import React, { useEffect, useMemo, useState } from 'react';
import { AgeTier } from '../../types';
import { playCountNote, playGentleTryAgain, playSuccess, speak } from '../../lib/audio';
import { randomPraise, shuffle } from '../../data/curriculum';

const COUNT_ITEMS = [
  { emoji: '🍎', singular: 'apple', plural: 'apples' },
  { emoji: '🦆', singular: 'duck', plural: 'ducks' },
  { emoji: '🦋', singular: 'butterfly', plural: 'butterflies' },
  { emoji: '🐸', singular: 'frog', plural: 'frogs' },
  { emoji: '⭐', singular: 'star', plural: 'stars' },
  { emoji: '🍓', singular: 'berry', plural: 'berries' },
  { emoji: '🦖', singular: 'dinosaur', plural: 'dinosaurs' },
  { emoji: '🐝', singular: 'bee', plural: 'bees' },
];

const NUMBER_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export interface GameRoundCallbacks {
  ageTier: AgeTier;
  roundIndex: number;
  onPromptChange: (text: string, speakNow?: boolean) => void;
  onMoodChange: (mood: 'idle' | 'happy' | 'cheering' | 'thinking' | 'talking') => void;
  onRoundComplete: (firstTry: boolean) => void;
}

interface CountRound {
  target: number;
  item: (typeof COUNT_ITEMS)[number];
  choices: number[];
}

function makeRound(ageTier: AgeTier, seed: number): CountRound {
  const max = ageTier === '2-3' ? 5 : ageTier === '3-4' ? 7 : 10;
  const min = ageTier === '2-3' ? 1 : 2;
  const target = min + ((seed * 3 + Math.floor(Math.random() * max)) % (max - min + 1));
  const item = COUNT_ITEMS[(seed + Math.floor(Math.random() * COUNT_ITEMS.length)) % COUNT_ITEMS.length];

  const distractors = new Set<number>([target]);
  while (distractors.size < 3) {
    const candidate = Math.max(1, Math.min(max, target + (Math.floor(Math.random() * 5) - 2)));
    distractors.add(candidate);
    if (distractors.size < 3) {
      distractors.add(1 + Math.floor(Math.random() * max));
    }
  }
  return { target, item, choices: shuffle([...distractors]) };
}

export const CountingGame: React.FC<GameRoundCallbacks> = ({
  ageTier,
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const round = useMemo(() => makeRound(ageTier, roundIndex + 1), [ageTier, roundIndex]);
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const [wiggling, setWiggling] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const label = round.target === 1 ? round.item.singular : round.item.plural;
  const promptText = `Tap to count the ${round.item.plural}! How many?`;

  useEffect(() => {
    setTappedIndices([]);
    setWrongChoices([]);
    setWiggling(null);
    setSolved(false);
    onMoodChange('talking');
    onPromptChange(promptText, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const handleTapCreature = (idx: number) => {
    if (solved) return;
    if (tappedIndices.includes(idx)) {
      const order = tappedIndices.indexOf(idx) + 1;
      playCountNote(order);
      speak(NUMBER_WORDS[order] || String(order));
      return;
    }
    const next = [...tappedIndices, idx];
    setTappedIndices(next);
    const num = next.length;
    playCountNote(num);
    if (num === round.target) {
      speak(`${NUMBER_WORDS[num]}! Tap the number ${num}!`);
    } else {
      speak(NUMBER_WORDS[num] || String(num));
    }
  };

  const handleChooseNumber = (choice: number) => {
    if (solved) return;
    if (choice === round.target) {
      setSolved(true);
      onMoodChange('cheering');
      playSuccess();
      speak(`${NUMBER_WORDS[round.target]} ${label}! ${randomPraise()}`);
      setTimeout(() => onRoundComplete(wrongChoices.length === 0), 1350);
    } else {
      playGentleTryAgain();
      onMoodChange('thinking');
      setWiggling(choice);
      if (!wrongChoices.includes(choice)) {
        setWrongChoices((prev) => [...prev, choice]);
      }
      speak(`That is ${NUMBER_WORDS[choice]}. Let us count together and try again!`);
      setTimeout(() => setWiggling(null), 450);
    }
  };

  const showHint = wrongChoices.length >= 2 && !solved;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-3 py-1">
      {/* Meadow Play Pad */}
      <div className="w-full flex-1 min-h-0 bg-gradient-to-b from-[#DCFCE7] to-[#BBF7D0] rounded-[28px] border-4 border-white shadow-[0_8px_0_rgba(22,163,74,0.16)] p-3 sm:p-5 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 max-w-2xl">
          {Array.from({ length: round.target }, (_, idx) => {
            const countOrder = tappedIndices.indexOf(idx) + 1;
            const isCounted = countOrder > 0;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleTapCreature(idx)}
                aria-label={`${round.item.singular} ${idx + 1}`}
                className={`btn-squish relative flex items-center justify-center w-16 h-16 sm:w-22 sm:h-22 rounded-3xl transition-all ${
                  isCounted
                    ? 'bg-white shadow-[0_6px_0_#86EFAC] scale-105 ring-4 ring-[#FFCA3A]'
                    : 'bg-white/85 shadow-[0_5px_0_rgba(22,163,74,0.2)] hover:scale-105'
                }`}
              >
                <span className="text-4xl sm:text-5xl leading-none">{round.item.emoji}</span>
                {isCounted && (
                  <span className="animate-star-pop absolute -top-2.5 -right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FF9F1C] text-white font-display font-bold text-sm sm:text-base flex items-center justify-center shadow-md border-2 border-white">
                    {countOrder}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Gentle live counter pill */}
        <div className="mt-3 px-4 py-1 rounded-full bg-white/90 text-[#15803D] font-display font-bold text-sm sm:text-base shadow-sm">
          {tappedIndices.length === 0
            ? '👆 Tap each one to count!'
            : tappedIndices.length < round.target
            ? `Counted: ${tappedIndices.length} ... keep tapping!`
            : `All ${round.target} counted! Now tap ${round.target} below 👇`}
        </div>
      </div>

      {/* Jumbo Number Answer Tiles */}
      <div className="shrink-0 w-full max-w-xl grid grid-cols-3 gap-3 sm:gap-5">
        {round.choices.map((num) => {
          const isTriedWrong = wrongChoices.includes(num);
          const isCorrectSolved = solved && num === round.target;
          const isHinted = showHint && num === round.target;
          return (
            <button
              key={num}
              type="button"
              onClick={() => handleChooseNumber(num)}
              className={`btn-squish h-20 sm:h-24 rounded-[26px] font-display text-4xl sm:text-5xl font-bold border-4 transition-all ${
                wiggling === num ? 'animate-wiggle' : ''
              } ${
                isCorrectSolved
                  ? 'bg-[#22C55E] text-white border-[#86EFAC] shadow-[0_7px_0_#15803D] scale-105'
                  : isHinted
                  ? 'bg-[#FFFBEB] text-[#B45309] border-[#FBBF24] shadow-[0_7px_0_#D97706] animate-hint-glow'
                  : isTriedWrong
                  ? 'bg-white/50 text-[#9B92AD] border-[#E5E0EE] opacity-55 shadow-none'
                  : 'bg-white text-[#2B2240] border-white shadow-[0_7px_0_#D9CEEB] hover:bg-[#FFFDF7]'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
};
