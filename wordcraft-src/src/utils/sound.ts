let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  volume = 0.06,
  delayMs = 0
) {
  const ctx = getContext();
  if (!ctx) return;
  const start = ctx.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

export function playTap(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 48, 'triangle', 0.03);
}

export function playCorrect(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 110, 'sine', 0.055, 0);
  playTone(659.25, 150, 'sine', 0.055, 65);
}

export function playWrong(enabled: boolean) {
  if (!enabled) return;
  playTone(260, 120, 'triangle', 0.05, 0);
  playTone(220, 160, 'triangle', 0.045, 75);
}

export function playComplete(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 120, 'sine', 0.055, 0);
  playTone(659.25, 120, 'sine', 0.055, 80);
  playTone(783.99, 220, 'sine', 0.06, 160);
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakWord(text: string) {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech errors in restricted environments
  }
}
