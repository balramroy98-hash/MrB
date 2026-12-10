import React, { useEffect, useMemo, useRef, useState } from 'react';
import { randomPraise, shuffle } from '../../data/curriculum';
import { playGentleTryAgain, playPop, playSuccess, speak } from '../../lib/audio';
import { GameRoundCallbacks } from './CountingGame';

type ShapeId = 'circle' | 'star' | 'triangle' | 'square' | 'heart' | 'diamond' | 'moon';

interface ShapeDef {
  id: ShapeId;
  name: string;
  fill: string;
  stroke: string;
}

const SHAPES: ShapeDef[] = [
  { id: 'circle', name: 'Circle', fill: '#FF595E', stroke: '#C81D25' },
  { id: 'star', name: 'Star', fill: '#FFCA3A', stroke: '#D49400' },
  { id: 'triangle', name: 'Triangle', fill: '#22C55E', stroke: '#15803D' },
  { id: 'square', name: 'Square', fill: '#3B82F6', stroke: '#1D4ED8' },
  { id: 'heart', name: 'Heart', fill: '#EC4899', stroke: '#BE185D' },
  { id: 'diamond', name: 'Diamond', fill: '#A855F7', stroke: '#7E22CE' },
  { id: 'moon', name: 'Moon', fill: '#14B8A6', stroke: '#0F766E' },
];

export const ShapeSvg: React.FC<{ id: ShapeId; fill: string; stroke: string; dashed?: boolean; size?: number }> = ({
  id,
  fill,
  stroke,
  dashed = false,
  size = 86,
}) => {
  const props = {
    fill,
    stroke,
    strokeWidth: dashed ? 5 : 5,
    strokeDasharray: dashed ? '8 6' : undefined,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="overflow-visible drop-shadow-sm">
      {id === 'circle' && <circle cx="50" cy="50" r="39" {...props} />}
      {id === 'square' && <rect x="14" y="14" width="72" height="72" rx="12" {...props} />}
      {id === 'triangle' && <polygon points="50,11 89,84 11,84" {...props} />}
      {id === 'diamond' && <polygon points="50,8 88,50 50,92 12,50" {...props} />}
      {id === 'star' && (
        <polygon
          points="50,8 62,36 92,38 69,57 76,88 50,71 24,88 31,57 8,38 38,36"
          {...props}
        />
      )}
      {id === 'heart' && (
        <path
          d="M50 86 C20 66 10 46 14 29 C18 14 36 12 50 26 C64 12 82 14 86 29 C90 46 80 66 50 86 Z"
          {...props}
        />
      )}
      {id === 'moon' && (
        <path
          d="M66 14 C40 16 20 34 22 57 C24 79 44 92 70 86 C52 80 44 65 46 47 C48 31 55 20 66 14 Z"
          {...props}
        />
      )}
      {/* Cute tiny smile on non-dashed shapes */}
      {!dashed && (
        <g opacity="0.85">
          <circle cx="41" cy="48" r="3.2" fill="#2B2240" />
          <circle cx="59" cy="48" r="3.2" fill="#2B2240" />
          <path d="M44 56 Q50 62 56 56" fill="none" stroke="#2B2240" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

export const ShapesGame: React.FC<GameRoundCallbacks> = ({
  ageTier,
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const round = useMemo(() => {
    const pool = ageTier === '2-3' ? SHAPES.slice(0, 4) : SHAPES;
    const picked = shuffle(pool).slice(0, 3);
    return { target: picked[0], choices: shuffle(picked) };
  }, [ageTier, roundIndex]);

  const [wrongIds, setWrongIds] = useState<ShapeId[]>([]);
  const [wiggling, setWiggling] = useState<ShapeId | null>(null);
  const [solved, setSolved] = useState(false);

  // Pointer drag state (works seamlessly on mobile touch AND desktop mouse, while quick tap ALSO works!)
  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState<{
    id: ShapeId;
    startX: number;
    startY: number;
    dx: number;
    dy: number;
    moved: boolean;
  } | null>(null);

  const promptText = `Drag or tap the ${round.target.name.toUpperCase()} into the magic spot!`;

  useEffect(() => {
    setWrongIds([]);
    setWiggling(null);
    setSolved(false);
    setDragging(null);
    onMoodChange('talking');
    onPromptChange(promptText, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const attemptChoice = (shape: ShapeDef) => {
    if (solved) return;
    if (shape.id === round.target.id) {
      setSolved(true);
      onMoodChange('cheering');
      playSuccess();
      speak(`It fits! That is a ${shape.name}! ${randomPraise()}`);
      setTimeout(() => onRoundComplete(wrongIds.length === 0), 1350);
    } else {
      playGentleTryAgain();
      onMoodChange('thinking');
      setWiggling(shape.id);
      if (!wrongIds.includes(shape.id)) {
        setWrongIds((prev) => [...prev, shape.id]);
      }
      speak(`That is a ${shape.name}! Can you find the ${round.target.name}?`);
      setTimeout(() => setWiggling(null), 450);
    }
  };

  const handlePointerDown = (e: React.PointerEvent, shape: ShapeDef) => {
    if (solved) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    playPop();
    setDragging({
      id: shape.id,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragging.startX;
    const dy = e.clientY - dragging.startY;
    const moved = dragging.moved || Math.hypot(dx, dy) > 10;
    setDragging({ ...dragging, dx, dy, moved });
  };

  const handlePointerUp = (e: React.PointerEvent, shape: ShapeDef) => {
    if (!dragging || dragging.id !== shape.id) return;
    const wasTap = !dragging.moved;
    let droppedInZone = false;

    if (!wasTap && dropZoneRef.current) {
      const rect = dropZoneRef.current.getBoundingClientRect();
      const pad = 42; // generous toddler drop hitbox!
      droppedInZone =
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad;
    }

    setDragging(null);

    if (wasTap || droppedInZone) {
      attemptChoice(shape);
    }
  };

  const showHint = wrongIds.length >= 2 && !solved;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-4 py-1">
      {/* Glowing Shape Silhouette Target Zone */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div
          ref={dropZoneRef}
          className={`w-48 h-48 sm:w-56 sm:h-56 rounded-[36px] border-4 border-dashed flex flex-col items-center justify-center transition-all duration-300 ${
            solved
              ? 'bg-[#DCFCE7] border-[#22C55E] scale-105 shadow-[0_10px_25px_rgba(34,197,94,0.28)]'
              : dragging
              ? 'bg-[#FEF9C3] border-[#F59E0B] scale-105 shadow-lg'
              : 'bg-white/85 border-[#93C5FD] shadow-inner'
          }`}
        >
          {solved ? (
            <div className="animate-pop-in flex flex-col items-center">
              <ShapeSvg id={round.target.id} fill={round.target.fill} stroke={round.target.stroke} size={116} />
              <span className="mt-1 font-display text-xl font-bold text-[#15803D]">
                {round.target.name}! ✨
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <ShapeSvg id={round.target.id} fill="#E0F2FE" stroke="#60A5FA" dashed size={112} />
              <span className="mt-1 font-display text-base font-bold text-[#3B82F6]">
                Drop or Tap Here!
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Draggable / Tappable Jumbo Shape Tiles */}
      <div className="shrink-0 w-full max-w-xl grid grid-cols-3 gap-3 sm:gap-5">
        {round.choices.map((shape) => {
          const isTriedWrong = wrongIds.includes(shape.id);
          const isDraggingThis = dragging?.id === shape.id;
          const isHinted = showHint && shape.id === round.target.id;
          const isHiddenBecauseSolved = solved && shape.id === round.target.id;

          return (
            <div
              key={shape.id}
              onPointerDown={(e) => handlePointerDown(e, shape)}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => handlePointerUp(e, shape)}
              onPointerCancel={() => setDragging(null)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') attemptChoice(shape);
              }}
              aria-label={shape.name}
              style={{
                transform: isDraggingThis ? `translate3d(${dragging.dx}px, ${dragging.dy}px, 0) scale(1.12)` : undefined,
                zIndex: isDraggingThis ? 40 : 1,
                touchAction: 'none',
              }}
              className={`cursor-grab active:cursor-grabbing flex flex-col items-center justify-center py-3 sm:py-4 rounded-[26px] border-4 select-none transition-shadow ${
                wiggling === shape.id ? 'animate-wiggle' : ''
              } ${isHiddenBecauseSolved ? 'opacity-0 pointer-events-none' : ''} ${
                isHinted
                  ? 'bg-[#FFFBEB] border-[#FBBF24] shadow-[0_7px_0_#D97706] animate-hint-glow'
                  : isTriedWrong
                  ? 'bg-white/50 border-[#E5E0EE] opacity-45'
                  : 'bg-white border-white shadow-[0_7px_0_#C7DBFA]'
              }`}
            >
              <ShapeSvg id={shape.id} fill={shape.fill} stroke={shape.stroke} size={74} />
              <span className="mt-1 font-display text-base sm:text-lg font-bold text-[#2B2240]">
                {shape.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
