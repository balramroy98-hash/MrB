import React, { useEffect, useMemo, useState } from 'react';
import { LETTERS_DATA, LetterDef, randomPraise, shuffle } from '../../data/curriculum';
import { playGentleTryAgain, playPop, playSuccess, speak } from '../../lib/audio';
import { GameRoundCallbacks } from './CountingGame';

function makeLetterRound(ageTier: string, roundIndex: number) {
  const pool = ageTier === '2-3' ? LETTERS_DATA.slice(0, 10) : LETTERS_DATA;
  const picked = shuffle(pool).slice(0, 3);
  const target = picked[0];
  const mode: 'letter-to-pic' | 'pic-to-letter' = roundIndex % 2 === 0 ? 'letter-to-pic' : 'pic-to-letter';
  return { target, choices: shuffle(picked), mode };
}

export const LettersGame: React.FC<GameRoundCallbacks> = ({
  ageTier,
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const round = useMemo(() => makeLetterRound(ageTier, roundIndex), [ageTier, roundIndex]);
  const [wrongLetters, setWrongLetters] = useState<string[]>([]);
  const [wiggling, setWiggling] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const promptText =
    round.mode === 'letter-to-pic'
      ? `${round.target.letter} says "${round.target.phonics}"! Tap what starts with ${round.target.letter}!`
      : `${round.target.word} starts with "${round.target.phonics}"! Tap the letter ${round.target.letter}!`;

  useEffect(() => {
    setWrongLetters([]);
    setWiggling(null);
    setSolved(false);
    onMoodChange('talking');
    onPromptChange(promptText, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const handleSelect = (choice: LetterDef) => {
    if (solved) return;
    if (choice.letter === round.target.letter) {
      setSolved(true);
      onMoodChange('cheering');
      playSuccess();
      speak(`${choice.letter} is for ${choice.word}! ${choice.phonics}, ${choice.word}! ${randomPraise()}`);
      setTimeout(() => onRoundComplete(wrongLetters.length === 0), 1500);
    } else {
      playGentleTryAgain();
      onMoodChange('thinking');
      setWiggling(choice.letter);
      if (!wrongLetters.includes(choice.letter)) {
        setWrongLetters((prev) => [...prev, choice.letter]);
      }
      speak(`That is ${choice.letter} for ${choice.word}. Listen: ${round.target.phonics}!`);
      setTimeout(() => setWiggling(null), 450);
    }
  };

  const showHint = wrongLetters.length >= 2 && !solved;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-4 py-1">
      {/* Big Interactive Phonics Cue Card (Tap to Hear Sound!) */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(
              round.mode === 'letter-to-pic'
                ? `${round.target.letter} says ${round.target.phonics}!`
                : `${round.target.word}! ${round.target.phonics}!`
            );
          }}
          className="btn-squish flex flex-col items-center justify-center w-44 h-44 sm:w-52 sm:h-52 rounded-[36px] bg-white border-4 border-white shadow-[0_10px_0_rgba(16,185,129,0.2)]"
        >
          {round.mode === 'letter-to-pic' ? (
            <>
              <span
                className="font-display text-7xl sm:text-8xl font-bold leading-none"
                style={{ color: round.target.color }}
              >
                {round.target.letter}
                <span className="text-5xl sm:text-6xl opacity-75">{round.target.letter.toLowerCase()}</span>
              </span>
              <span className="mt-2 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-sm">
                🔊 Tap to hear!
              </span>
            </>
          ) : (
            <>
              <span className="text-7xl sm:text-8xl leading-none">{round.target.emoji}</span>
              <span className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#2B2240]">
                {round.target.word}
              </span>
            </>
          )}
        </button>
      </div>

      {/* 3 Jumbo Safari Cards */}
      <div className="shrink-0 w-full max-w-xl grid grid-cols-3 gap-3 sm:gap-5">
        {round.choices.map((choice) => {
          const isTriedWrong = wrongLetters.includes(choice.letter);
          const isCorrectSolved = solved && choice.letter === round.target.letter;
          const isHinted = showHint && choice.letter === round.target.letter;

          return (
            <button
              key={choice.letter}
              type="button"
              onClick={() => handleSelect(choice)}
              className={`btn-squish relative flex flex-col items-center justify-center py-4 sm:py-5 px-2 rounded-[26px] border-4 transition-all ${
                wiggling === choice.letter ? 'animate-wiggle' : ''
              } ${
                isCorrectSolved
                  ? 'bg-[#22C55E] text-white border-[#86EFAC] shadow-[0_7px_0_#15803D] scale-105'
                  : isHinted
                  ? 'bg-[#FFFBEB] border-[#FBBF24] shadow-[0_7px_0_#D97706] animate-hint-glow'
                  : isTriedWrong
                  ? 'bg-white/50 border-[#E5E0EE] opacity-45'
                  : 'bg-white border-white shadow-[0_7px_0_#BBF7D0]'
              }`}
            >
              {round.mode === 'letter-to-pic' ? (
                <>
                  <span className="text-5xl sm:text-6xl leading-none mb-1">{choice.emoji}</span>
                  <span className={`font-display text-base sm:text-lg font-bold ${isCorrectSolved ? 'text-white' : 'text-[#2B2240]'}`}>
                    {choice.word}
                  </span>
                </>
              ) : (
                <span
                  className="font-display text-6xl sm:text-7xl font-bold leading-none py-1"
                  style={{ color: isCorrectSolved ? '#FFFFFF' : choice.color }}
                >
                  {choice.letter}
                </span>
              )}
              {isCorrectSolved && <span className="animate-star-pop absolute -top-3 -right-3 text-3xl">⭐</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
