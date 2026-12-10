import React, { useMemo } from 'react';

interface CelebrationBurstProps {
  active: boolean;
  calmMode: boolean;
}

const COLORS = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#A855F7', '#FF66B3', '#2EC4B6'];

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ active, calmMode }) => {
  const pieces = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${(i * 3.7 + (i % 5) * 4) % 96 + 2}%`,
      delay: `${(i % 7) * 0.08}s`,
      duration: `${1.25 + (i % 5) * 0.22}s`,
      color: COLORS[i % COLORS.length],
      size: 10 + (i % 4) * 5,
      isStar: i % 3 === 0,
    }));
  }, []);

  if (!active || calmMode) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            top: '-24px',
            left: p.left,
            width: p.size,
            height: p.size,
            animation: `confettiFall ${p.duration} cubic-bezier(0.22, 0.61, 0.36, 1) ${p.delay} forwards`,
          }}
        >
          {p.isStar ? (
            <span style={{ fontSize: p.size + 6 }}>⭐</span>
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                backgroundColor: p.color,
                borderRadius: p.id % 2 === 0 ? '9999px' : '4px',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};
