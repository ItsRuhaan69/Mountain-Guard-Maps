let audioCtx: AudioContext | null = null;
let buzzerIntervalId: number | null = null;
let isAudioUnlocked = false;

function ensureAudioContext(): AudioContext | null {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Unlocks Web Audio on the first user click/keypress so buzzer audio works smoothly.
 */
export function unlockAudio(): boolean {
  const ctx = ensureAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    void ctx.resume().then(() => {
      isAudioUnlocked = true;
    });
  } else {
    isAudioUnlocked = true;
  }
  return true;
}

export function getAudioUnlocked(): boolean {
  return isAudioUnlocked || (audioCtx !== null && audioCtx.state === 'running');
}

/**
 * Synthesizes a realistic 5V Arduino piezo active buzzer pulse (~2350 Hz).
 */
export function playPiezoBeep(durationSec = 0.14, volume = 0.08): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx.resume();
  }

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Square wave filtered slightly sounds very close to a real 5V piezo active buzzer
    osc.type = 'square';
    osc.frequency.setValueAtTime(2350, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.setValueAtTime(volume, Math.max(now + 0.015, now + durationSec - 0.02));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // Ignore Web Audio errors when blocked before user gesture
  }
}

/**
 * Plays a 3-pulse Arduino active buzzer test sequence when user clicks "Test Buzzer".
 */
export function playTestBuzzerSequence(): void {
  unlockAudio();
  playPiezoBeep(0.13, 0.09);
  window.setTimeout(() => playPiezoBeep(0.13, 0.09), 220);
  window.setTimeout(() => playPiezoBeep(0.13, 0.09), 440);
}

/**
 * Starts or stops the continuous rhythmic active-buzzer alarm while a sensor detects an obstacle.
 */
export function setBuzzerLoopActive(active: boolean): void {
  if (active) {
    if (buzzerIntervalId !== null) return;
    playPiezoBeep(0.14, 0.075);
    buzzerIntervalId = window.setInterval(() => {
      playPiezoBeep(0.14, 0.075);
    }, 360);
  } else {
    if (buzzerIntervalId !== null) {
      window.clearInterval(buzzerIntervalId);
      buzzerIntervalId = null;
    }
  }
}

/**
 * Gentle two-note advisory chime for overspeed or status transitions.
 */
export function playAlertBeep(kind: 'sensor' | 'overspeed'): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  if (kind === 'sensor') {
    playPiezoBeep(0.14, 0.075);
    return;
  }

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.setValueAtTime(520, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.22);
  } catch {
    // Ignore audio errors
  }
}
