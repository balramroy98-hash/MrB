import React, { useMemo, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { playGentleTryAgain, playPop } from '../lib/audio';

interface ParentGateProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const ParentGate: React.FC<ParentGateProps> = ({ onSuccess, onClose }) => {
  const challenge = useMemo(() => {
    const a = 5 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 6);
    const ans = a + b;
    const opts = [ans, ans - 2, ans + 3, ans + 1].sort(() => Math.random() - 0.5);
    return { a, b, ans, opts };
  }, []);

  const [wrong, setWrong] = useState(false);

  const handlePick = (val: number) => {
    if (val === challenge.ans) {
      playPop();
      onSuccess();
    } else {
      playGentleTryAgain();
      setWrong(true);
      setTimeout(() => setWrong(false), 450);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2B2240]/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`animate-pop-in w-full max-w-sm bg-white rounded-[32px] p-6 border-4 border-[#EAE4F2] shadow-2xl ${
          wrong ? 'animate-wiggle' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[#6E6385]">
            <Lock className="w-4 h-4" /> Grown-Ups Only
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[#F3EFFA] flex items-center justify-center text-[#4C3E6B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 className="font-display text-2xl font-bold text-[#2B2240] mb-1">
          Quick Parent Check
        </h3>
        <p className="text-sm font-semibold text-[#6E6385] mb-4">
          Solve this to open Parent Insights & Settings:
        </p>

        <div className="bg-[#FFF9EE] rounded-2xl py-4 text-center font-display text-3xl font-bold text-[#2B2240] border-2 border-[#FFE38A] mb-4">
          {challenge.a} + {challenge.b} = ?
        </div>

        <div className="grid grid-cols-2 gap-3">
          {challenge.opts.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(opt)}
              className="btn-squish py-3.5 rounded-2xl bg-[#F4F0FA] hover:bg-[#EAE3F7] text-[#2B2240] font-display text-2xl font-bold shadow-[0_4px_0_#DCD2EE]"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
