// Synthesized WebAudio sound: no audio files, nothing fetched. The context
// is created lazily on the first user gesture, as browsers require, and
// every cue is a few oscillators with a short envelope. A found difference
// chimes higher the longer your streak runs, so a chain literally rises.

export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, { at = 0, dur = 0.18, type = 'sine', gain = 0.22, slide = 0 } = {}) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock: ensure,
    click() { tone(660, { dur: 0.07, type: 'triangle', gain: 0.12 }); },
    found(streak = 1) {
      const base = 523.25 * Math.pow(2, Math.min(streak - 1, 7) / 12);
      tone(base, { dur: 0.16, type: 'triangle', gain: 0.24 });
      tone(base * 1.5, { at: 0.07, dur: 0.2, type: 'triangle', gain: 0.22 });
      tone(base * 2, { at: 0.14, dur: 0.28, gain: 0.16 });
    },
    wrong() {
      tone(196, { dur: 0.22, type: 'sawtooth', gain: 0.1, slide: -70 });
      tone(147, { at: 0.05, dur: 0.26, type: 'sawtooth', gain: 0.08, slide: -50 });
    },
    hint() {
      for (let i = 0; i < 4; i += 1) tone(880 + i * 220, { at: i * 0.06, dur: 0.14, gain: 0.1 });
    },
    complete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.34, type: 'triangle', gain: 0.22 }));
      tone(1318.5, { at: 0.46, dur: 0.5, gain: 0.16 });
    },
    timeout() {
      [392, 330, 262].forEach((f, i) => tone(f, { at: i * 0.16, dur: 0.3, type: 'triangle', gain: 0.18 }));
    },
  };
}
