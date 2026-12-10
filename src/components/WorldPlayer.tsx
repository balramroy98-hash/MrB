import React, { useCallback, useEffect, useState } from 'react';
import { AgeTier, WorldId } from '../types';
import { WORLDS } from '../data/curriculum';
import { playCelebration, speak, stopSpeaking } from '../lib/audio';
import { BearMood } from './MrBear';
import { GameShell } from './GameShell';
import { CountingGame } from './games/CountingGame';
import { ColorsGame } from './games/ColorsGame';
import { ShapesGame } from './games/ShapesGame';
import { LettersGame } from './games/LettersGame';
import { TracingGame } from './games/TracingGame';
import { PatternsGame } from './games/PatternsGame';
import { FeelingsGame } from './games/FeelingsGame';
import { MemoryGame } from './games/MemoryGame';

const TOTAL_ROUNDS = 5;

interface WorldPlayerProps {
  worldId: WorldId;
  ageTier: AgeTier;
  soundEnabled: boolean;
  calmMode: boolean;
  onToggleSound: () => void;
  onGoHome: () => void;
  onOpenStickers: () => void;
  onAdventureComplete: (worldId: WorldId, firstTryHits: number, totalRounds: number) => string | null;
}

export const WorldPlayer: React.FC<WorldPlayerProps> = ({
  worldId,
  ageTier,
  soundEnabled,
  calmMode,
  onToggleSound,
  onGoHome,
  onOpenStickers,
  onAdventureComplete,
}) => {
  const meta = WORLDS.find((w) => w.id === worldId)!;
  const [sessionSeed, setSessionSeed] = useState(0);
  const [roundIndex, setRoundIndex] = useState(0);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [promptText, setPromptText] = useState(meta.voiceIntro);
  const [bearMood, setBearMood] = useState<BearMood>('talking');
  const [celebratingRound, setCelebratingRound] = useState(false);
  const [adventureComplete, setAdventureComplete] = useState(false);
  const [unlockedStickerId, setUnlockedStickerId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => {
      stopSpeaking();
    };
  }, [worldId]);

  const handlePromptChange = useCallback((text: string, speakNow = true) => {
    setPromptText(text);
    if (speakNow) {
      speak(text);
    }
  }, []);

  const handleRoundComplete = useCallback(
    (firstTry: boolean) => {
      const nextHits = firstTryHits + (firstTry ? 1 : 0);
      setFirstTryHits(nextHits);
      setCelebratingRound(true);

      setTimeout(() => {
        setCelebratingRound(false);
        if (roundIndex + 1 >= TOTAL_ROUNDS) {
          const newSticker = onAdventureComplete(worldId, nextHits, TOTAL_ROUNDS);
          setUnlockedStickerId(newSticker);
          setAdventureComplete(true);
          setBearMood('cheering');
          playCelebration();
          speak(
            newSticker
              ? 'Woohoo! You finished the adventure and unlocked a brand new sticker!'
              : 'Woohoo! You finished the adventure and earned five golden stars!'
          );
        } else {
          setRoundIndex((r) => r + 1);
          setBearMood('idle');
        }
      }, 650);
    },
    [firstTryHits, roundIndex, onAdventureComplete, worldId]
  );

  const handlePlayAgain = () => {
    setSessionSeed((s) => s + 1);
    setRoundIndex(0);
    setFirstTryHits(0);
    setAdventureComplete(false);
    setUnlockedStickerId(null);
    setBearMood('talking');
  };

  const gameKey = `${worldId}-${sessionSeed}-${roundIndex}`;
  const commonProps = {
    ageTier,
    roundIndex: roundIndex + sessionSeed * 7,
    onPromptChange: handlePromptChange,
    onMoodChange: setBearMood,
    onRoundComplete: handleRoundComplete,
  };

  return (
    <GameShell
      title={meta.title}
      accentBg={meta.accentBg}
      roundIndex={roundIndex}
      totalRounds={TOTAL_ROUNDS}
      promptText={promptText}
      bearMood={bearMood}
      soundEnabled={soundEnabled}
      calmMode={calmMode}
      celebratingRound={celebratingRound}
      adventureComplete={adventureComplete}
      unlockedStickerId={unlockedStickerId}
      onRepeatPrompt={() => {
        setBearMood('talking');
        speak(promptText);
      }}
      onToggleSound={onToggleSound}
      onGoHome={onGoHome}
      onPlayAgain={handlePlayAgain}
      onOpenStickers={onOpenStickers}
    >
      {worldId === 'counting' && <CountingGame key={gameKey} {...commonProps} />}
      {worldId === 'colors' && <ColorsGame key={gameKey} {...commonProps} />}
      {worldId === 'shapes' && <ShapesGame key={gameKey} {...commonProps} />}
      {worldId === 'letters' && <LettersGame key={gameKey} {...commonProps} />}
      {worldId === 'tracing' && <TracingGame key={gameKey} {...commonProps} />}
      {worldId === 'patterns' && <PatternsGame key={gameKey} {...commonProps} />}
      {worldId === 'feelings' && <FeelingsGame key={gameKey} {...commonProps} />}
      {worldId === 'memory' && <MemoryGame key={gameKey} {...commonProps} />}
    </GameShell>
  );
};
