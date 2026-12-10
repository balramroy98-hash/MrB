import React, { useEffect, useState } from 'react';
import { ArrowLeft, Flame, Star, Clock, Sparkles, Volume2, Moon, RotateCcw, Award } from 'lucide-react';
import { AgeTier, MrBState, ParentSettings } from '../types';
import { STICKERS, WORLDS } from '../data/curriculum';
import { getAvailableVoices, isIndianVoice, speak } from '../lib/audio';

interface ParentDashboardProps {
  state: MrBState;
  onUpdateSettings: (patch: Partial<ParentSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const AGE_TIERS: { id: AgeTier; label: string; desc: string }[] = [
  { id: '2-3', label: 'Ages 2–3', desc: 'Count 1–5, 4 core colors, 2x2 memory, simple AB patterns' },
  { id: '3-4', label: 'Ages 3–4', desc: 'Count 1–7, 7 colors, 7 shapes, full ABC phonics, 3x2 memory' },
  { id: '4-5', label: 'Ages 4–5', desc: 'Count 1–10, ABC patterns, deeper phonics & challenges' },
];

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  state,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailableVoices());

  useEffect(() => {
    const sync = () => setBrowserVoices(getAvailableVoices());
    sync();
    window.speechSynthesis?.addEventListener?.('voiceschanged', sync);
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', sync);
  }, []);

  const totalSessions = Object.values(state.worldProgress).reduce((acc, w) => acc + w.sessionsCompleted, 0);

  return (
    <div className="min-h-[100dvh] w-full bg-[#F8F6FC] text-[#2B2240] pb-12">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#EAE4F2] px-4 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-squish inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EFFA] text-[#2B2240] font-bold text-sm sm:text-base whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" /> Back to MrB
          </button>
          <h1 className="font-display text-lg sm:text-2xl font-bold text-[#2B2240] whitespace-nowrap">
            Parent Corner
          </h1>
          <div className="hidden sm:block w-24" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Top Metrics */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-[#EAE4F2] shadow-xs">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#7C7196] mb-1">
              <Star className="w-4 h-4 text-amber-500" /> Golden Stars
            </div>
            <div className="font-display text-3xl font-bold text-[#2B2240]">{state.totalStars}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-[#EAE4F2] shadow-xs">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#7C7196] mb-1">
              <Flame className="w-4 h-4 text-orange-500" /> Daily Streak
            </div>
            <div className="font-display text-3xl font-bold text-[#2B2240]">
              {state.dailyStreak} <span className="text-base font-bold text-[#7C7196]">day{state.dailyStreak === 1 ? '' : 's'}</span>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-[#EAE4F2] shadow-xs">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#7C7196] mb-1">
              <Award className="w-4 h-4 text-emerald-500" /> Stickers
            </div>
            <div className="font-display text-3xl font-bold text-[#2B2240]">
              {state.unlockedStickers.length}/{STICKERS.length}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-[#EAE4F2] shadow-xs">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#7C7196] mb-1">
              <Clock className="w-4 h-4 text-indigo-500" /> Play Today
            </div>
            <div className="font-display text-3xl font-bold text-[#2B2240]">
              {Math.floor(state.minutesToday)}<span className="text-base font-bold text-[#7C7196]">m</span>
            </div>
          </div>
        </section>

        {/* Child Profile & Age Tier */}
        <section className="bg-white rounded-3xl p-5 border border-[#EAE4F2] shadow-xs space-y-4">
          <h2 className="font-display text-xl font-bold text-[#2B2240] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" /> Child Profile & Difficulty
          </h2>

          <div>
            <label htmlFor="child-name-input" className="block text-sm font-bold text-[#5C5175] mb-1.5">
              Child&apos;s Name (Mr. B greets them by name!)
            </label>
            <input
              id="child-name-input"
              type="text"
              maxLength={24}
              value={state.settings.childName}
              onChange={(e) => onUpdateSettings({ childName: e.target.value })}
              className="w-full max-w-sm px-4 py-2.5 rounded-xl border-2 border-[#E2DAF0] focus:border-[#8B5CF6] focus:outline-none font-bold text-[#2B2240]"
              placeholder="e.g., Aarav, Maya, Leo..."
            />
          </div>

          <div>
            <div className="text-sm font-bold text-[#5C5175] mb-2">Developmental Age Tier</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {AGE_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ageTier: tier.id })}
                  className={`text-left p-3.5 rounded-2xl border-2 transition-all ${
                    state.settings.ageTier === tier.id
                      ? 'bg-[#F4EDFF] border-[#8B5CF6]'
                      : 'bg-[#FAF9FC] border-[#EAE4F2] hover:border-[#D3C7E8]'
                  }`}
                >
                  <div className="font-display font-bold text-base text-[#2B2240]">{tier.label}</div>
                  <div className="text-xs font-semibold text-[#6E6385] mt-0.5 leading-snug">{tier.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Sensory, Audio & Healthy Screen-Time Controls */}
        <section className="bg-white rounded-3xl p-5 border border-[#EAE4F2] shadow-xs space-y-4">
          <h2 className="font-display text-xl font-bold text-[#2B2240] flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-teal-500" /> Audio, Calm Mode & Screen Time
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EAE4F2] cursor-pointer">
              <div>
                <div className="font-bold text-sm">Spoken Voiceover (TTS)</div>
                <div className="text-xs text-[#6E6385]">Reads every prompt & phonics aloud</div>
              </div>
              <input
                type="checkbox"
                checked={state.settings.voiceEnabled}
                onChange={(e) => onUpdateSettings({ voiceEnabled: e.target.checked })}
                className="w-5 h-5 accent-[#8B5CF6]"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EAE4F2] cursor-pointer">
              <div>
                <div className="font-bold text-sm">Musical Sound Effects</div>
                <div className="text-xs text-[#6E6385]">Xylophone chimes & gentle pops</div>
              </div>
              <input
                type="checkbox"
                checked={state.settings.soundEnabled}
                onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                className="w-5 h-5 accent-[#8B5CF6]"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EAE4F2] cursor-pointer">
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-indigo-500" /> Calm / Bedtime Mode
                </div>
                <div className="text-xs text-[#6E6385]">Reduces confetti & busy motion</div>
              </div>
              <input
                type="checkbox"
                checked={state.settings.calmMode}
                onChange={(e) => onUpdateSettings({ calmMode: e.target.checked })}
                className="w-5 h-5 accent-[#8B5CF6]"
              />
            </label>

            <div className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EAE4F2]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm">Voice Speed</span>
                <span className="text-xs font-extrabold text-[#6E6385]">
                  {state.settings.voiceRate.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min="0.75"
                max="1.1"
                step="0.05"
                value={state.settings.voiceRate}
                onChange={(e) => onUpdateSettings({ voiceRate: parseFloat(e.target.value) })}
                className="w-full accent-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EAE4F2] space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label htmlFor="voice-select" className="font-bold text-sm text-[#2B2240]">
                🇮🇳 Voice Accent (Indian Female Default)
              </label>
              <button
                type="button"
                onClick={() =>
                  speak(
                    `Namaste ${state.settings.childName || 'Little Explorer'}! I am Mr. B! Let us play and learn together!`
                  )
                }
                className="btn-squish inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF9F1C] text-white font-bold text-xs shadow-[0_3px_0_#D67B00]"
              >
                <Volume2 className="w-3.5 h-3.5" /> Test Voice
              </button>
            </div>
            <select
              id="voice-select"
              value={state.settings.voiceName || 'neural:en-IN-NeerjaExpressiveNeural'}
              onChange={(e) => onUpdateSettings({ voiceName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border-2 border-[#E2DAF0] bg-white font-bold text-sm text-[#2B2240] focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="neural:en-IN-NeerjaExpressiveNeural">
                🇮🇳 Neerja Expressive — Warm Indian Female (96kbps Studio Neural)
              </option>
              <option value="neural:en-IN-NeerjaNeural">
                🇮🇳 Neerja Classic — Clear Indian Female (96kbps Studio Neural)
              </option>
              <option value="neural:hi-IN-SwaraNeural">
                🇮🇳 Swara — Soft Indian Accent Female (96kbps Studio Neural)
              </option>
              <option value="auto-en-IN">
                Browser Offline Fallback (Indian Female)
              </option>
              {browserVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {isIndianVoice(v) ? '🇮🇳 ' : ''}
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-sm font-bold text-[#5C5175] mb-2">Daily Healthy Screen-Time Wind-Down</div>
            <div className="flex flex-wrap gap-2">
              {[0, 10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdateSettings({ dailyLimitMinutes: mins })}
                  className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${
                    state.settings.dailyLimitMinutes === mins
                      ? 'bg-[#2EC4B6] text-white border-[#2EC4B6]'
                      : 'bg-white text-[#4C3E6B] border-[#E2DAF0]'
                  }`}
                >
                  {mins === 0 ? 'Unlimited' : `${mins} min/day`}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Developmental Mastery Across All 8 Worlds */}
        <section className="bg-white rounded-3xl p-5 border border-[#EAE4F2] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#2B2240]">
              8-Domain Learning Progress
            </h2>
            <span className="text-xs font-extrabold uppercase text-[#7C7196]">
              {totalSessions} total adventure{totalSessions === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {WORLDS.map((w) => {
              const p = state.worldProgress[w.id];
              const confidence =
                p.totalRounds > 0 ? Math.round((p.firstTryHits / p.totalRounds) * 100) : 0;
              return (
                <div key={w.id} className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-[#EAE4F2]">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{w.emoji}</span>
                      <div>
                        <div className="font-display font-bold text-sm text-[#2B2240]">{w.title}</div>
                        <div className="text-xs font-semibold text-[#7C7196]">{w.skillLabel}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-amber-600">⭐ {p.starsEarned}</div>
                      <div className="text-[11px] font-bold text-[#7C7196]">
                        {p.sessionsCompleted} played
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-[#EAE4F2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#2EC4B6] to-[#22C55E] rounded-full transition-all duration-500"
                      style={{ width: `${p.sessionsCompleted > 0 ? Math.max(15, confidence) : 0}%` }}
                    />
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-[#6E6385]">
                    {p.sessionsCompleted > 0
                      ? `First-try confidence: ${confidence}%`
                      : 'Not explored yet'}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reset Data */}
        <section className="flex items-center justify-between bg-rose-50/70 rounded-2xl p-4 border border-rose-200">
          <div>
            <div className="font-bold text-sm text-rose-900">Start Fresh</div>
            <div className="text-xs text-rose-700">Resets stars, streaks, and stickers on this device.</div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-rose-600 font-bold text-sm border border-rose-200"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl bg-white text-[#4C3E6B] font-bold text-xs border"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
