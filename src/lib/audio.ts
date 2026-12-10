// Synthesized Web Audio soundscape + warm Web Speech API voiceover engine for toddlers.
// Zero external MP3 dependencies — works 100% offline with instant latency.

let audioCtx: AudioContext | null = null;
let sfxEnabled = true;
let ttsEnabled = true;
let ttsRate = 0.92;
let preferredVoiceName = 'neural:en-IN-NeerjaExpressiveNeural';
let cachedVoices: SpeechSynthesisVoice[] = [];
let activeTtsAudio: HTMLAudioElement | null = null;
let activeTtsAbort: AbortController | null = null;
const clientTtsUrlCache = new Map<string, string>();
let sharedPlayer: HTMLAudioElement | null = null;
let neuralEndpointUnavailable = false;

function getSharedPlayer(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedPlayer) {
    sharedPlayer = new Audio();
    sharedPlayer.preload = 'auto';
  }
  return sharedPlayer;
}

// Unlock audio playback on first user gesture so Neural TTS never hits browser autoplay block
if (typeof window !== 'undefined') {
  const unlock = () => {
    const p = getSharedPlayer();
    if (p && p.paused && !p.src) {
      // tiny silent wav unlock
      p.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      p.play().then(() => {
        p.pause();
        p.removeAttribute('src');
      }).catch(() => {});
    }
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}

const INDIAN_FEMALE_PATTERNS = [
  /neerja/i,
  /kavya/i,
  /heera/i,
  /veena/i,
  /isha/i,
  /sangeeta/i,
  /aditi/i,
  /kajal/i,
  /priya/i,
  /swara/i,
  /ananya/i,
  /meera/i,
  /en-in-x-(ena|enc|ene)/i,
];

const KNOWN_MALE_PATTERNS = [
  /prabhat/i,
  /ravi/i,
  /rishi/i,
  /arjun/i,
  /madhur/i,
  /david/i,
  /mark/i,
  /george/i,
  /daniel/i,
  /james/i,
  /en-in-x-end/i,
  /\bmale\b/i,
];

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

export function isIndianVoice(v: SpeechSynthesisVoice): boolean {
  return /^en[-_]IN$/i.test(v.lang) || /india/i.test(v.name) || INDIAN_FEMALE_PATTERNS.some((r) => r.test(v.name));
}

export function isKnownMaleVoice(v: SpeechSynthesisVoice): boolean {
  return KNOWN_MALE_PATTERNS.some((r) => r.test(v.name));
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  const list = refreshVoices();
  const englishOrIndian = list.filter((v) => /^en/i.test(v.lang) || isIndianVoice(v));
  return englishOrIndian.sort((a, b) => {
    const score = (v: SpeechSynthesisVoice) => {
      if (INDIAN_FEMALE_PATTERNS.some((r) => r.test(v.name))) return 0;
      if (isIndianVoice(v) && !isKnownMaleVoice(v)) return 1;
      if (isIndianVoice(v)) return 2;
      if (!isKnownMaleVoice(v)) return 3;
      return 4;
    };
    return score(a) - score(b);
  });
}

export function selectIndianFemaleVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  if (preferredVoiceName && preferredVoiceName !== 'auto-en-IN') {
    const exact = voices.find((v) => v.name === preferredVoiceName);
    if (exact) return exact;
  }

  // 1. Named Indian English female voices (Neerja, Kavya, Heera, Veena, Isha, Sangeeta, etc.)
  for (const pat of INDIAN_FEMALE_PATTERNS) {
    const match = voices.find((v) => pat.test(v.name) && /^en/i.test(v.lang));
    if (match) return match;
  }
  // 2. Any named Indian female voice (even if locale tag is non-standard)
  for (const pat of INDIAN_FEMALE_PATTERNS) {
    const match = voices.find((v) => pat.test(v.name));
    if (match) return match;
  }
  // 3. Any en-IN voice that is not a known male voice
  const enInFemale = voices.find((v) => /^en[-_]IN$/i.test(v.lang) && !isKnownMaleVoice(v));
  if (enInFemale) return enInFemale;

  // 4. Any voice mentioning India that is not male
  const indiaFemale = voices.find((v) => /india/i.test(v.name) && !isKnownMaleVoice(v));
  if (indiaFemale) return indiaFemale;

  // 5. Any en-IN voice
  const anyEnIn = voices.find((v) => /^en[-_]IN$/i.test(v.lang));
  if (anyEnIn) return anyEnIn;

  // 6. Fallback: gentle female English voice
  const femaleFallback = voices.find(
    (v) => /^en/i.test(v.lang) && /(aria|jenny|zira|samantha|female|woman|google uk english female)/i.test(v.name)
  );
  return femaleFallback || voices.find((v) => /^en/i.test(v.lang)) || null;
}

export function configureAudio(opts: {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  voiceRate: number;
  voiceName?: string;
}) {
  sfxEnabled = opts.soundEnabled;
  ttsEnabled = opts.voiceEnabled;
  ttsRate = opts.voiceRate;
  if (opts.voiceName !== undefined) {
    preferredVoiceName = opts.voiceName;
  }
  if (!ttsEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function getCtx(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  freq: number,
  duration = 0.18,
  type: OscillatorType = 'sine',
  volume = 0.16,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

// Crisp marimba / xylophone harmonic note
export function playXylophoneNote(freq: number, delay = 0) {
  playTone(freq, 0.34, 'sine', 0.22, delay);
  playTone(freq * 2, 0.14, 'triangle', 0.07, delay);
}

export const XYLOPHONE_NOTES = [
  { name: 'C', label: 'Do', freq: 523.25, color: '#FF595E', dark: '#D63B40' },
  { name: 'D', label: 'Re', freq: 587.33, color: '#FF924C', dark: '#DA6D27' },
  { name: 'E', label: 'Mi', freq: 659.25, color: '#FFCA3A', dark: '#D6A114' },
  { name: 'F', label: 'Fa', freq: 698.46, color: '#8AC926', dark: '#679E12' },
  { name: 'G', label: 'Sol', freq: 783.99, color: '#2EC4B6', dark: '#19988B' },
  { name: 'A', label: 'La', freq: 880.0, color: '#1982C4', dark: '#105E91' },
  { name: 'B', label: 'Ti', freq: 987.77, color: '#6A4C93', dark: '#4C3170' },
  { name: 'C2', label: 'Do!', freq: 1046.5, color: '#FF66B3', dark: '#D93B8A' },
];

export function playPop() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.075);
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playCountNote(countIndex: number) {
  const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51];
  const freq = scale[(Math.max(1, countIndex) - 1) % scale.length];
  playXylophoneNote(freq);
}

export function playSuccess() {
  // Cheerful C-E-G-C rising chime
  playXylophoneNote(523.25, 0);
  playXylophoneNote(659.25, 0.09);
  playXylophoneNote(783.99, 0.18);
  playXylophoneNote(1046.5, 0.27);
}

export function playGentleTryAgain() {
  // Soft playful wooden boing — never harsh or scary
  playTone(330, 0.14, 'triangle', 0.12, 0);
  playTone(290, 0.18, 'triangle', 0.1, 0.11);
}

export function playCelebration() {
  const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  const times = [0, 0.1, 0.2, 0.3, 0.46, 0.58];
  melody.forEach((f, i) => playXylophoneNote(f, times[i]));
}

export function playFlip() {
  playTone(460, 0.08, 'sine', 0.1, 0);
  playTone(620, 0.08, 'sine', 0.1, 0.05);
}

export function playStickerPop() {
  playXylophoneNote(659.25, 0);
  playXylophoneNote(880.0, 0.08);
  playXylophoneNote(1174.66, 0.16);
}

export function stopSpeaking() {
  if (activeTtsAbort) {
    activeTtsAbort.abort();
    activeTtsAbort = null;
  }
  if (activeTtsAudio) {
    try {
      activeTtsAudio.pause();
      activeTtsAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeTtsAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function speakWithBrowserSpeech(text: string, opts?: { pitch?: number; rate?: number }) {
  if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = selectIndianFemaleVoice();
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang || 'en-IN';
    } else {
      utter.lang = 'en-IN';
    }
    utter.pitch = opts?.pitch ?? 1.08;
    utter.rate = opts?.rate ?? ttsRate;
    utter.volume = 1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful no-op on restricted browsers
  }
}

export function speak(text: string, opts?: { pitch?: number; rate?: number; interrupt?: boolean }) {
  if (!ttsEnabled || typeof window === 'undefined') return;
  const cleanText = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!cleanText) return;

  if (opts?.interrupt !== false) {
    stopSpeaking();
  }

  // Use authentic Neural Indian Female voice (Microsoft Neerja en-IN) via /api/tts by default!
  if (!neuralEndpointUnavailable && (!preferredVoiceName || preferredVoiceName.startsWith('neural:'))) {
    const neuralVoice = preferredVoiceName.startsWith('neural:')
      ? preferredVoiceName.slice('neural:'.length)
      : 'en-IN-NeerjaExpressiveNeural';
    const rate = opts?.rate ?? ttsRate;
    const cacheKey = `${neuralVoice}|${rate.toFixed(2)}|${cleanText}`;

    const playUrl = (blobUrl: string) => {
      if (!ttsEnabled) return;
      const audio = getSharedPlayer() || new Audio();
      audio.pause();
      audio.src = blobUrl;
      audio.currentTime = 0;
      activeTtsAudio = audio;
      audio.play().catch((err) => {
        if (err?.name !== 'AbortError' && err?.name !== 'NotAllowedError') {
          speakWithBrowserSpeech(cleanText, opts);
        }
      });
    };

    const cachedUrl = clientTtsUrlCache.get(cacheKey);
    if (cachedUrl) {
      playUrl(cachedUrl);
      return;
    }

    const controller = new AbortController();
    activeTtsAbort = controller;
    const url = `/api/tts?text=${encodeURIComponent(cleanText)}&voice=${encodeURIComponent(neuralVoice)}&rate=${encodeURIComponent(rate.toFixed(2))}`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) {
          neuralEndpointUnavailable = true;
          throw new Error('Static host without /api/tts');
        }
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted || !ttsEnabled) return;
        const objectUrl = URL.createObjectURL(blob);
        clientTtsUrlCache.set(cacheKey, objectUrl);
        playUrl(objectUrl);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        speakWithBrowserSpeech(cleanText, opts);
      });
    return;
  }

  speakWithBrowserSpeech(cleanText, opts);
}
