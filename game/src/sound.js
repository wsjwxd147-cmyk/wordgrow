// All sound is synthesized with WebAudio — no audio files, no network. Each effect
// is a short run of sine notes. Everything is guarded: with no user gesture yet
// (or no audio device) the calls simply do nothing.
let context = null;

function audio() {
  try {
    if (context === null) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function note(when, frequency, seconds, type = 'sine', volume = 0.12) {
  const ctx = audio();
  if (ctx === null) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(volume, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, when + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + seconds + 0.05);
  } catch {
    // A note that cannot play is skipped, never fatal.
  }
}

/** Two rising notes: a letter grew or morphed. */
export function playGood() {
  const ctx = audio();
  if (ctx === null) return;
  const now = ctx.currentTime;
  note(now, 523.25, 0.14);
  note(now + 0.11, 783.99, 0.22);
}

/** One low note: a wrong guess cost a seed. */
export function playBad() {
  const ctx = audio();
  if (ctx === null) return;
  note(ctx.currentTime, 164.81, 0.25, 'triangle', 0.14);
}

/** A little arpeggio: the flower bloomed. */
export function playWin() {
  const ctx = audio();
  if (ctx === null) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => note(now + i * 0.12, frequency, 0.3));
}

/** A soft tick: a button was pressed. */
export function playClick() {
  const ctx = audio();
  if (ctx === null) return;
  note(ctx.currentTime, 880, 0.06, 'sine', 0.06);
}
