import React, { useEffect, useMemo, useState } from 'react';
import { randomPraise, shuffle } from '../../data/curriculum';
import { playFlip, playGentleTryAgain, playSuccess, speak } from '../../lib/audio';
import { GameRoundCallbacks } from './CountingGame';

const FRIENDS = [
  { id: 'puppy', emoji: '🐶', name: 'Puppy' },
  { id: 'kitty', emoji: '🐱', name: 'Kitty' },
  { id: 'bunny', emoji: '🐰', name: 'Bunny' },
  { id: 'bear', emoji: '🐻', name: 'Bear' },
  { id: 'lion', emoji: '🦁', name: 'Lion' },
  { id: 'frog', emoji: '🐸', name: 'Frog' },
  { id: 'panda', emoji: '🐼', name: 'Panda' },
  { id: 'duck', emoji: '🦆', name: 'Duck' },
  { id: 'butterfly', emoji: '🦋', name: 'Butterfly' },
];

interface MemCard {
  uid: string;
  friendId: string;
  emoji: string;
  name: string;
}

function makeDeck(ageTier: string): MemCard[] {
  const pairCount = ageTier === '2-3' ? 2 : 3;
  const chosen = shuffle(FRIENDS).slice(0, pairCount);
  const cards: MemCard[] = [];
  chosen.forEach((f) => {
    cards.push({ uid: `${f.id}-a`, friendId: f.id, emoji: f.emoji, name: f.name });
    cards.push({ uid: `${f.id}-b`, friendId: f.id, emoji: f.emoji, name: f.name });
  });
  return shuffle(cards);
}

export const MemoryGame: React.FC<GameRoundCallbacks> = ({
  ageTier,
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const deck = useMemo(() => makeDeck(ageTier), [ageTier, roundIndex]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    setFlipped([]);
    setMatched([]);
    setLocked(false);
    setMistakes(0);
    onMoodChange('talking');
    onPromptChange('Tap two cards to find the matching animal friends!', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck]);

  const handleFlip = (card: MemCard) => {
    if (locked || flipped.includes(card.uid) || matched.includes(card.friendId)) return;
    playFlip();
    speak(card.name, { interrupt: true });

    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const first = deck.find((c) => c.uid === nextFlipped[0])!;
      if (first.friendId === card.friendId) {
        const nextMatched = [...matched, card.friendId];
        setTimeout(() => {
          playSuccess();
          setMatched(nextMatched);
          setFlipped([]);
          setLocked(false);
          onMoodChange('happy');

          if (nextMatched.length === deck.length / 2) {
            onMoodChange('cheering');
            speak(`You matched them all! ${randomPraise()}`);
            setTimeout(() => onRoundComplete(mistakes === 0), 1200);
          } else {
            speak(`Yay! Two ${card.name}s!`);
          }
        }, 420);
      } else {
        setMistakes((m) => m + 1);
        setTimeout(() => {
          playGentleTryAgain();
          setFlipped([]);
          setLocked(false);
          onMoodChange('thinking');
        }, 900);
      }
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div
        className={`w-full gap-3 sm:gap-5 grid ${
          deck.length === 4 ? 'max-w-md grid-cols-2' : 'max-w-xl grid-cols-3'
        }`}
      >
        {deck.map((card) => {
          const isFaceUp = flipped.includes(card.uid) || matched.includes(card.friendId);
          const isMatched = matched.includes(card.friendId);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(card)}
              aria-label={isFaceUp ? card.name : 'Hidden card'}
              className={`btn-squish h-32 sm:h-40 rounded-[28px] border-4 flex flex-col items-center justify-center transition-all duration-300 ${
                isMatched
                  ? 'bg-[#DCFCE7] border-[#4ADE80] shadow-[0_6px_0_#16A34A] scale-102'
                  : isFaceUp
                  ? 'bg-white border-[#818CF8] shadow-[0_7px_0_#6366F1]'
                  : 'bg-gradient-to-b from-[#818CF8] to-[#6366F1] border-white shadow-[0_8px_0_#4338CA]'
              }`}
            >
              {isFaceUp ? (
                <div className="animate-pop-in flex flex-col items-center">
                  <span className="text-5xl sm:text-6xl leading-none">{card.emoji}</span>
                  <span className="mt-1 font-display text-sm sm:text-base font-bold text-[#2B2240]">
                    {card.name}
                  </span>
                </div>
              ) : (
                <span className="text-4xl sm:text-5xl text-white/90">🌟</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
