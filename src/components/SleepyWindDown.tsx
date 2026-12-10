import React, { useEffect } from 'react';
import { Lock } from 'lucide-react';
import { MrBear } from './MrBear';
import { speak } from '../lib/audio';

interface SleepyWindDownProps {
  childName: string;
  onRequestParentUnlock: () => void;
}

export const SleepyWindDown: React.FC<SleepyWindDownProps> = ({ childName, onRequestParentUnlock }) => {
  useEffect(() => {
    speak(`Great playing today, ${childName}! Mr. B is getting sleepy now. Time for a little rest!`);
  }, [childName]);

  return (
    <div className="h-[100dvh] w-full bg-gradient-to-b from-[#1E1B4B] via-[#312E81] to-[#4338CA] text-white flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="text-4xl mb-2 opacity-85">🌙 ✨ ⭐</div>
      <MrBear mood="sleepy" size={140} />
      <h1 className="font-display text-3xl sm:text-4xl font-bold mt-4 mb-2">
        Mr. B is Sleepy!
      </h1>
      <p className="text-lg sm:text-xl text-indigo-100 max-w-md mb-8 font-semibold">
        What a wonderful day of playing, {childName}! Time to rest our eyes and play more tomorrow.
      </p>
      <button
        type="button"
        onClick={onRequestParentUnlock}
        className="btn-squish inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-indigo-100 font-bold text-sm border border-white/20"
      >
        <Lock className="w-4 h-4" /> Grown-Ups: Adjust Time Limit
      </button>
    </div>
  );
};
