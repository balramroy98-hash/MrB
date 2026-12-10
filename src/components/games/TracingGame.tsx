import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, Sparkles } from 'lucide-react';
import { playCountNote, playPop, playSuccess, speak } from '../../lib/audio';
import { randomPraise } from '../../data/curriculum';
import { GameRoundCallbacks } from './CountingGame';

interface TraceTemplate {
  id: string;
  label: string;
  voice: string;
  points: [number, number][]; // normalized 0..1 coordinates
}

function circlePoints(steps = 16): [number, number][] {
  return Array.from({ length: steps }, (_, i) => {
    const a = -Math.PI / 2 + (i / steps) * Math.PI * 2;
    return [0.5 + Math.cos(a) * 0.32, 0.5 + Math.sin(a) * 0.32];
  });
}

function interpolatePath(vertices: [number, number][], samplesPerSeg = 5): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    const [x1, y1] = vertices[i];
    const [x2, y2] = vertices[i + 1];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
    }
  }
  out.push(vertices[vertices.length - 1]);
  return out;
}

const TRACE_TEMPLATES: TraceTemplate[] = [
  {
    id: 'circle',
    label: 'Circle ○',
    voice: 'Trace around the big Circle with your finger!',
    points: circlePoints(16),
  },
  {
    id: 'one',
    label: 'Number 1',
    voice: 'Trace straight down to make Number One!',
    points: interpolatePath(
      [
        [0.42, 0.25],
        [0.52, 0.17],
        [0.52, 0.83],
      ],
      6
    ),
  },
  {
    id: 'triangle',
    label: 'Triangle △',
    voice: 'Trace the three sides of the Triangle!',
    points: interpolatePath(
      [
        [0.5, 0.16],
        [0.82, 0.78],
        [0.18, 0.78],
        [0.5, 0.16],
      ],
      5
    ),
  },
  {
    id: 'letter-c',
    label: 'Letter C',
    voice: 'Trace the curved Letter C!',
    points: Array.from({ length: 13 }, (_, i) => {
      const a = -Math.PI * 0.22 - (i / 12) * Math.PI * 1.56;
      return [0.53 + Math.cos(a) * 0.3, 0.5 + Math.sin(a) * 0.33] as [number, number];
    }),
  },
  {
    id: 'letter-l',
    label: 'Letter L',
    voice: 'Trace down and across for Letter L!',
    points: interpolatePath(
      [
        [0.32, 0.18],
        [0.32, 0.8],
        [0.74, 0.8],
      ],
      6
    ),
  },
  {
    id: 'square',
    label: 'Square □',
    voice: 'Trace all four sides of the Square!',
    points: interpolatePath(
      [
        [0.24, 0.24],
        [0.76, 0.24],
        [0.76, 0.76],
        [0.24, 0.76],
        [0.24, 0.24],
      ],
      4
    ),
  },
  {
    id: 'letter-v',
    label: 'Letter V',
    voice: 'Slide down and up for Letter V!',
    points: interpolatePath(
      [
        [0.24, 0.22],
        [0.5, 0.8],
        [0.76, 0.22],
      ],
      6
    ),
  },
];

const RAINBOW = ['#FF595E', '#FF924C', '#FFCA3A', '#8AC926', '#2EC4B6', '#3B82F6', '#A855F7', '#EC4899'];

export const TracingGame: React.FC<GameRoundCallbacks> = ({
  roundIndex,
  onPromptChange,
  onMoodChange,
  onRoundComplete,
}) => {
  const template = useMemo(
    () => TRACE_TEMPLATES[roundIndex % TRACE_TEMPLATES.length],
    [roundIndex]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<{ x: number; y: number; color: string }[][]>([]);
  const activeStrokeRef = useRef<{ x: number; y: number; color: string }[] | null>(null);
  const colorIdxRef = useRef(0);

  const [hitSet, setHitSet] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setHitSet(new Set());
    setSolved(false);
    onMoodChange('talking');
    onPromptChange(template.voice, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template]);

  // Draw guide dots + glowing rainbow user strokes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle soft guide line connecting checkpoints
    ctx.save();
    ctx.beginPath();
    template.points.forEach(([nx, ny], idx) => {
      const px = nx * w;
      const py = ny * h;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.22)';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([2, 28]);
    ctx.stroke();
    ctx.restore();

    // Draw user's rainbow ink strokes
    for (const stroke of strokesRef.current) {
      if (stroke.length < 2) continue;
      for (let i = 1; i < stroke.length; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(stroke[i - 1].x, stroke[i - 1].y);
        ctx.lineTo(stroke[i].x, stroke[i].y);
        ctx.strokeStyle = stroke[i].color;
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = stroke[i].color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw checkpoint stars/dots
    const nextUnlit = template.points.findIndex((_, i) => !hitSet.has(i));
    template.points.forEach(([nx, ny], idx) => {
      const px = nx * w;
      const py = ny * h;
      const lit = hitSet.has(idx);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, lit ? 9 : idx === nextUnlit ? 13 : 7, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#FACC15' : idx === nextUnlit ? '#8B5CF6' : '#DDD6FE';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();
    });
  }, [template, hitSet, solved]);

  const checkHit = (x: number, y: number, w: number, h: number) => {
    const threshold = Math.min(w, h) * 0.125; // generous toddler finger tolerance
    let newlyLit = 0;
    setHitSet((prev) => {
      const next = new Set(prev);
      template.points.forEach(([nx, ny], idx) => {
        if (!next.has(idx)) {
          const dist = Math.hypot(nx * w - x, ny * h - y);
          if (dist <= threshold) {
            next.add(idx);
            newlyLit++;
          }
        }
      });
      if (newlyLit > 0) {
        playCountNote((next.size % 8) + 1);
        const ratio = next.size / template.points.length;
        if (ratio >= 0.78 && !solved) {
          finishRound();
        }
        return next;
      }
      return prev;
    });
  };

  const finishRound = () => {
    setSolved((already) => {
      if (already) return true;
      onMoodChange('cheering');
      playSuccess();
      speak(`Beautiful tracing! You drew ${template.label.replace(/[^a-zA-Z0-9 ]/g, '')}! ${randomPraise()}`);
      setTimeout(() => onRoundComplete(true), 1400);
      return true;
    });
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      w: canvas.width,
      h: canvas.height,
    };
  };

  const redrawLive = (pt: { x: number; y: number; color: string }, prev?: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas || !prev) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = pt.color;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = pt.color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (solved) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y, w, h } = getCanvasPoint(e);
    const color = RAINBOW[colorIdxRef.current % RAINBOW.length];
    const stroke = [{ x, y, color }];
    activeStrokeRef.current = stroke;
    strokesRef.current.push(stroke);
    checkHit(x, y, w, h);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (solved || !activeStrokeRef.current) return;
    const { x, y, w, h } = getCanvasPoint(e);
    const prev = activeStrokeRef.current[activeStrokeRef.current.length - 1];
    if (Math.hypot(x - prev.x, y - prev.y) < 4) return;
    colorIdxRef.current += 1;
    const color = RAINBOW[Math.floor(colorIdxRef.current / 5) % RAINBOW.length];
    const pt = { x, y, color };
    activeStrokeRef.current.push(pt);
    redrawLive(pt, prev);
    checkHit(x, y, w, h);
  };

  const handlePointerUp = () => {
    activeStrokeRef.current = null;
  };

  const handleClear = () => {
    playPop();
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setHitSet(new Set());
  };

  const pct = Math.min(100, Math.round((hitSet.size / template.points.length) * 100));

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-2 py-1">
      {/* Interactive Canvas Studio — true 1:1 square so circles never stretch into ovals */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div className="relative aspect-square h-full max-h-[360px] sm:max-h-[420px] max-w-full bg-white rounded-[32px] border-4 border-[#DDD6FE] shadow-[0_10px_0_rgba(139,92,246,0.16)] overflow-hidden flex items-center justify-center">
          <div className="absolute top-3 left-4 px-3 py-1 rounded-full bg-purple-100 text-purple-800 font-display font-bold text-sm pointer-events-none">
            {template.label}
          </div>
          <div className="absolute top-3 right-4 px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-display font-bold text-sm pointer-events-none">
            ✨ {pct}%
          </div>

          <canvas
            ref={canvasRef}
            width={420}
            height={420}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ touchAction: 'none' }}
            className="w-full h-full cursor-crosshair"
          />
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="shrink-0 flex items-center gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="btn-squish flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#5B4D7A] font-display text-lg font-bold border-2 border-[#E9E2F5] shadow-[0_4px_0_#DDD4EE]"
        >
          <Eraser className="w-5 h-5" /> Clear
        </button>
        <button
          type="button"
          onClick={() => {
            if (!solved) finishRound();
          }}
          className="btn-squish flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#8B5CF6] text-white font-display text-lg font-bold shadow-[0_4px_0_#6B38D6]"
        >
          <Sparkles className="w-5 h-5" /> Done!
        </button>
      </div>
    </div>
  );
};
