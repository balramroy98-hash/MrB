import React, { useEffect, useState } from 'react';
import { Home, Music } from 'lucide-react';
import { playPop, playSuccess, playXylophoneNote, speak, stopSpeaking, XYLOPHONE_NOTES } from '../lib/audio';
import { MrBear, BearMood } from './MrBear';

interface SongDef {
  id: string;
  name: string;
  emoji: string;
  notes: number[]; // indices into XYLOPHONE_NOTES (0..7)
}

const SONGS: SongDef[] = [
  { id: 'free', name: 'Free Play', emoji: '🎵', notes: [] },
  {
    id: 'twinkle',
    name: 'Twinkle Star',
    emoji: '⭐',
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
  },
  {
    id: 'mary',
    name: 'Little Lamb',
    emoji: '🐑',
    notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4],
  },
  {
    id: 'rainbow',
    name: 'Rainbow Scale',
    emoji: '🌈',
    notes: [0, 1, 2, 3, 4, 5, 6, 7],
  },
];

interface MusicPlaygroundProps {
  onGoHome: () => void;
}

export const MusicPlayground: React.FC<MusicPlaygroundProps> = ({ onGoHome }) => {
  const [selectedSong, setSelectedSong] = useState<SongDef>(SONGS[0]);
  const [stepIdx, setStepIdx] = useState(0);
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const [bearMood, setBearMood] = useState<BearMood>('happy');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    speak('Tap the rainbow keys to make happy music!');
    return () => stopSpeaking();
  }, []);

  const targetNoteIdx = selectedSong.notes.length > 0 ? selectedSong.notes[stepIdx] : null;

  const handlePressKey = (idx: number) => {
    const note = XYLOPHONE_NOTES[idx];
    playXylophoneNote(note.freq);
    setActiveKey(idx);
    setBearMood('cheering');
    setTimeout(() => {
      setActiveKey((cur) => (cur === idx ? null : cur));
      setBearMood('happy');
    }, 240);

    if (targetNoteIdx !== null && idx === targetNoteIdx) {
      if (stepIdx + 1 >= selectedSong.notes.length) {
        setTimeout(() => {
          playSuccess();
          speak(`Bravo! You played ${selectedSong.name}!`);
          setStepIdx(0);
        }, 350);
      } else {
        setStepIdx((s) => s + 1);
      }
    }
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-gradient-to-b from-[#FFF7E0] to-[#FFE8F0] overflow-hidden select-none">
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

        <div className="flex items-center gap-2 bg-white/90 px-4 py-2 rounded-full border-2 border-white shadow-sm">
          <Music className="w-5 h-5 text-pink-500" />
          <span className="font-display text-lg sm:text-xl font-bold text-[#2B2240]">
            MrB Music Box
          </span>
        </div>

        <MrBear
          mood={bearMood}
          size={52}
          onClick={() => speak('Play me a happy song!')}
        />
      </header>

      {/* Play-Along Song Picker */}
      <div className="shrink-0 px-3 sm:px-6 pb-2 max-w-4xl w-full mx-auto flex items-center justify-center gap-2 flex-wrap">
        {SONGS.map((song) => (
          <button
            key={song.id}
            type="button"
            onClick={() => {
              playPop();
              setSelectedSong(song);
              setStepIdx(0);
              speak(
                song.id === 'free'
                  ? 'Free play! Tap any rainbow bar!'
                  : `Let us play ${song.name}! Tap the glowing star bar!`
              );
            }}
            className={`btn-squish px-3.5 py-2 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center gap-1.5 border-2 ${
              selectedSong.id === song.id
                ? 'bg-[#EC4899] text-white border-[#F9A8D4] shadow-[0_4px_0_#BE185D]'
                : 'bg-white text-[#4C3E6B] border-white shadow-[0_3px_0_#E6D6E8]'
            }`}
          >
            <span>{song.emoji}</span>
            <span>{song.name}</span>
          </button>
        ))}
      </div>

      {/* Rainbow Xylophone Bars — responsive vertical on narrow phones, horizontal classic xylophone on wider screens */}
      <main className="flex-1 min-h-0 w-full max-w-5xl mx-auto px-3 sm:px-6 pb-5 pt-2 flex items-center justify-center">
        <div className="w-full h-full max-h-[520px] grid grid-cols-2 sm:grid-cols-8 gap-2.5 sm:gap-3 items-end">
          {XYLOPHONE_NOTES.map((note, idx) => {
            const isGuidedNext = targetNoteIdx === idx;
            const isPressed = activeKey === idx;
            const heightPct = 100 - idx * 5; // classic graduated xylophone look on desktop

            return (
              <button
                key={note.name}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handlePressKey(idx);
                }}
                style={{
                  backgroundColor: note.color,
                  boxShadow: isPressed ? 'none' : `0 8px 0 ${note.dark}`,
                  height: '100%',
                  maxHeight: `${heightPct}%`,
                  transform: isPressed ? 'translateY(5px) scale(0.96)' : undefined,
                }}
                className={`btn-squish relative w-full min-h-[68px] rounded-[24px] border-4 flex sm:flex-col items-center justify-between sm:justify-between px-5 sm:px-2 py-3 sm:py-5 text-white transition-all ${
                  isGuidedNext ? 'border-[#FEF08A] animate-hint-glow z-10' : 'border-white/90'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white/45 shrink-0" />
                <div className="flex flex-col items-center">
                  {isGuidedNext && <span className="text-2xl sm:text-3xl animate-bounce">⭐</span>}
                  <span className="font-display text-2xl sm:text-3xl font-bold drop-shadow-sm">
                    {note.label}
                  </span>
                </div>
                <span className="w-4 h-4 rounded-full bg-white/45 shrink-0" />
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
