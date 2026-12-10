import React, { useEffect, useMemo, useState } from 'react';
import { randomPraise, shuffle } from '../../data/curriculum';
import { playGentleTryAgain, playPop, playSuccess, speak } from '../../lib/audio';
import { GameRoundCallbacks } from './CountingGame';

const TOKENS = [
  { id: 'apple', emoji: '🍎', name: 'Apple' },
  { id: 'banana', emoji: '🍌', name: 'Banana' },
  { id: 'star', emoji: '⭐', name: 'Star' },
  { id: 'heart', emoji: '💖', name: 'Heart' },
  { id: 'frog', emoji: '🐸', name: 'Frog' },
  { id: 'duck', emoji: '🦆', name: 'Duck' },
  { id: 'flower', emoji: '🌻', name: 'Flower' },
  { id: 'car', emoji: '🚗', name: 'Car' },
];

type Token = (typeof TOKENS)[number];

function makePatternRound(ageTier: string, roundIndex: number) {
  const picked = shuffle(TOKENS).slice(0, 3);
  const [A, B, C] = picked;
  let seq: Token[];
  let answer: Token;

  if (ageTier === '2-3') {
    // Simple ABAB -> A, B, A, ? (B)
    seq = [A, B, A];
    answer = B;
  } else if (ageTier === '3-4') {
    if (roundIndex % 2 === 0) {
      seq = [A, B, A, B];
      answer = A;
    } else {
      seq = [A, A, B, A, A];
      answer = B;
    }
  } else {
    if (roundIndex % 2 === 0) {
      seq = [A, B, C, A, B];
      answer = C;
    } else {
      seq = [A, B, B, A, B];
      answer = B;
    }
  }

  return { seq, answer, choices: shuffle(picked) };
}

export const PatternsGame: React.FC<GameRoundCallbacks> = ({
  ageTier,
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const round = useMemo(() => makePatternRound(ageTier, roundIndex), [ageTier, roundIndex]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [wiggling, setWiggling] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const spokenSeq = round.seq.map((t) => t.name).join(', ');
  const promptText = `Choo choo! ${spokenSeq}... what comes next?`;

  useEffect(() => {
    setWrongIds([]);
    setWiggling(null);
    setSolved(false);
    onMoodChange('talking');
    onPromptChange(promptText, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const handleChoose = (token: Token) => {
    if (solved) return;
    if (token.id === round.answer.id) {
      setSolved(true);
      onMoodChange('cheering');
      playSuccess();
      speak(`${token.name}! Choo choo! ${randomPraise()}`);
      setTimeout(() => onRoundComplete(wrongIds.length === 0), 1400);
    } else {
      playGentleTryAgain();
      onMoodChange('thinking');
      setWiggling(token.id);
      if (!wrongIds.includes(token.id)) {
        setWrongIds((prev) => [...prev, token.id]);
      }
      speak(`Let us say the pattern together: ${spokenSeq}... what goes next?`);
      setTimeout(() => setWiggling(null), 450);
    }
  };

  const showHint = wrongIds.length >= 2 && !solved;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-4 py-1">
      {/* Pattern Train Track */}
      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center">
        <div className="w-full bg-white/90 rounded-[30px] border-4 border-white shadow-[0_8px_0_rgba(13,148,136,0.14)] p-4 sm:p-6 flex flex-col items-center">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {/* Train Engine */}
            <div className="flex items-center justify-center w-14 h-14 sm:w-18 sm:h-18 rounded-2xl bg-[#0D9488] text-3xl sm:text-4xl shadow-[0_4px_0_#0F766E]">
              🚂
            </div>

            {/* Existing Pattern Cars */}
            {round.seq.map((t, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  playPop();
                  speak(t.name);
                }}
                className="btn-squish flex items-center justify-center w-14 h-14 sm:w-18 sm:h-18 rounded-2xl bg-[#CCFBF1] border-2 border-[#5EEAD4] shadow-[0_4px_0_#2DD4BF] text-3xl sm:text-4xl"
                aria-label={t.name}
              >
                {t.emoji}
              </button>
            ))}

            {/* Mystery Car */}
            <div
              className={`flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 border-dashed text-3xl sm:text-5xl transition-all ${
                solved
                  ? 'bg-[#DCFCE7] border-[#22C55E] scale-110 animate-pop-in'
                  : 'bg-[#FEF9C3] border-[#F59E0B] animate-pulse'
              }`}
            >
              {solved ? round.answer.emoji : '❓'}
            </div>
          </div>

          {/* Cute Railroad Track Line */}
          <div className="w-full max-w-lg h-2.5 mt-4 rounded-full bg-gradient-to-r from-teal-200 via-teal-400 to-teal-200 opacity-70" />
        </div>
      </div>

      {/* 3 Jumbo Choice Cars */}
      <div className="shrink-0 w-full max-w-xl grid grid-cols-3 gap-3 sm:gap-5">
        {round.choices.map((tok) => {
          const isTriedWrong = wrongIds.includes(tok.id);
          const isCorrectSolved = solved && tok.id === round.answer.id;
          const isHinted = showHint && tok.id === round.answer.id;

          return (
            <button
              key={tok.id}
              type="button"
              onClick={() => handleChoose(tok)}
              className={`btn-squish flex flex-col items-center justify-center py-4 sm:py-5 rounded-[26px] border-4 transition-all ${
                wiggling === tok.id ? 'animate-wiggle' : ''
              } ${
                isCorrectSolved
                  ? 'bg-[#22C55E] text-white border-[#86EFAC] shadow-[0_7px_0_#15803D] scale-105'
                  : isHinted
                  ? 'bg-[#FFFBEB] border-[#FBBF24] shadow-[0_7px_0_#D97706] animate-hint-glow'
                  : isTriedWrong
                  ? 'bg-white/50 border-[#E5E0EE] opacity-45'
                  : 'bg-white border-white shadow-[0_7px_0_#99F6E4]'
              }`}
            >
              <span className="text-5xl sm:text-6xl leading-none mb-1">{tok.emoji}</span>
              <span className={`font-display text-base sm:text-lg font-bold ${isCorrectSolved ? 'text-white' : 'text-[#2B2240]'}`}>
                {tok.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
