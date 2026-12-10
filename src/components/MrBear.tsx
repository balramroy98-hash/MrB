import React from 'react';

export type BearMood = 'idle' | 'happy' | 'cheering' | 'thinking' | 'sleepy' | 'talking';

interface MrBearProps {
  mood?: BearMood;
  size?: number;
  onClick?: () => void;
  className?: string;
}

export const MrBear: React.FC<MrBearProps> = ({
  mood = 'idle',
  size = 96,
  onClick,
  className = '',
}) => {
  const isCheering = mood === 'cheering' || mood === 'happy';
  const isSleepy = mood === 'sleepy';
  const isTalking = mood === 'talking';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Mr. B the Honey Bear"
      className={`inline-flex items-center justify-center focus:outline-none select-none ${
        onClick ? 'cursor-pointer btn-squish' : 'cursor-default'
      } ${mood === 'cheering' ? 'animate-bear-bounce' : mood === 'idle' ? 'animate-float-slow' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-md overflow-visible">
        {/* Little Crown / Party Cap Accent */}
        <path
          d="M52 24 L60 11 L70 20 L80 11 L88 24 Z"
          fill="#FFCA3A"
          stroke="#D98A00"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="10" r="3" fill="#FF595E" />
        <circle cx="70" cy="14" r="3" fill="#2EC4B6" />
        <circle cx="80" cy="10" r="3" fill="#FF595E" />

        {/* Ears */}
        <circle cx="34" cy="40" r="18" fill="#C67D3B" stroke="#7A4519" strokeWidth="3.5" />
        <circle cx="34" cy="40" r="10" fill="#F8C89B" />
        <circle cx="106" cy="40" r="18" fill="#C67D3B" stroke="#7A4519" strokeWidth="3.5" />
        <circle cx="106" cy="40" r="10" fill="#F8C89B" />

        {/* Cheering paws raised */}
        {isCheering && (
          <>
            <ellipse cx="18" cy="86" rx="13" ry="11" transform="rotate(-28 18 86)" fill="#C67D3B" stroke="#7A4519" strokeWidth="3.5" />
            <ellipse cx="122" cy="86" rx="13" ry="11" transform="rotate(28 122 86)" fill="#C67D3B" stroke="#7A4519" strokeWidth="3.5" />
          </>
        )}

        {/* Body / Torso peeking */}
        <ellipse cx="70" cy="120" rx="38" ry="22" fill="#C67D3B" stroke="#7A4519" strokeWidth="3.5" />
        {/* Cheerful Teal Bandana / Neckerchief */}
        <path
          d="M42 104 Q70 118 98 104 L76 130 Q70 135 64 130 Z"
          fill="#2EC4B6"
          stroke="#127A70"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text x="70" y="122" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFF9EE" fontFamily="Fredoka, sans-serif">
          B
        </text>

        {/* Head */}
        <circle cx="70" cy="68" r="44" fill="#D98E45" stroke="#7A4519" strokeWidth="3.5" />

        {/* Soft Belly/Snout */}
        <ellipse cx="70" cy="81" rx="23" ry="17" fill="#FFE7C7" />

        {/* Rosy Cheeks */}
        <ellipse cx="42" cy="77" rx="8" ry="5" fill="#FF8FA3" opacity="0.7" />
        <ellipse cx="98" cy="77" rx="8" ry="5" fill="#FF8FA3" opacity="0.7" />

        {/* Eyes */}
        {isSleepy ? (
          <>
            <path d="M46 62 Q53 68 60 62" fill="none" stroke="#2B2240" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M80 62 Q87 68 94 62" fill="none" stroke="#2B2240" strokeWidth="3.5" strokeLinecap="round" />
            <text x="108" y="34" fontSize="14" fontWeight="800" fill="#6366F1">zZ</text>
          </>
        ) : isCheering ? (
          <>
            <path d="M46 63 Q53 55 60 63" fill="none" stroke="#2B2240" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M80 63 Q87 55 94 63" fill="none" stroke="#2B2240" strokeWidth="3.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="53" cy="61" r="6.2" fill="#2B2240" />
            <circle cx="55.2" cy="58.6" r="2.2" fill="#FFFFFF" />
            <circle cx="87" cy="61" r="6.2" fill="#2B2240" />
            <circle cx="89.2" cy="58.6" r="2.2" fill="#FFFFFF" />
          </>
        )}

        {/* Nose */}
        <ellipse cx="70" cy="74" rx="8" ry="5.5" fill="#4A2B13" />
        <ellipse cx="68" cy="72.5" rx="2.5" ry="1.4" fill="#FFFFFF" opacity="0.45" />

        {/* Mouth */}
        {isTalking ? (
          <ellipse cx="70" cy="86" rx="7" ry="6" fill="#FF595E" stroke="#4A2B13" strokeWidth="2.5" />
        ) : mood === 'thinking' ? (
          <path d="M63 85 Q70 83 77 86" fill="none" stroke="#4A2B13" strokeWidth="3" strokeLinecap="round" />
        ) : isSleepy ? (
          <circle cx="70" cy="86" r="3.5" fill="#4A2B13" />
        ) : (
          <path
            d={isCheering ? 'M58 82 Q70 95 82 82' : 'M60 83 Q70 92 80 83'}
            fill={isCheering ? '#FF595E' : 'none'}
            stroke="#4A2B13"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* Sparkles when cheering */}
        {mood === 'cheering' && (
          <>
            <text x="8" y="34" fontSize="16">✨</text>
            <text x="116" y="34" fontSize="16">⭐</text>
          </>
        )}
      </svg>
    </button>
  );
};
