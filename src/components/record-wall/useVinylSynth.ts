import { useCallback, useEffect, useRef } from 'react';

const SCALES = [
  [0, 2, 4, 7, 9, 12],
  [0, 3, 5, 7, 10, 12],
  [0, 2, 5, 7, 11, 12],
  [0, 4, 7, 9, 11, 14],
];

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export function useVinylSynth() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const crackleSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const padOscsRef = useRef<OscillatorNode[]>([]);

  const stopInternal = useCallback((immediate = false) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + (immediate ? 0.02 : 0.25));
    } catch {
      // Ignore scheduling edge cases
    }

    const cleanupDelay = immediate ? 30 : 280;
    const oldCrack = crackleSourceRef.current;
    const oldPads = [...padOscsRef.current];
    crackleSourceRef.current = null;
    padOscsRef.current = [];

    window.setTimeout(() => {
      try {
        oldCrack?.stop();
        oldCrack?.disconnect();
      } catch {
        // Ignore already stopped
      }
      oldPads.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped
        }
      });
    }, cleanupDelay);
  }, []);

  const start = useCallback(
    (shelfIndex: number) => {
      stopInternal(true);

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const master = ctx.createGain();
      const now = ctx.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.18, now + 1.2);
      master.connect(ctx.destination);
      masterRef.current = master;

      // 1. Soft vinyl crackle (sparse clicks in filtered noise)
      const bufLen = Math.floor(ctx.sampleRate * 2.5);
      const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        const hiss = (Math.random() * 2 - 1) * 0.015;
        const click = Math.random() < 0.0011 ? (Math.random() * 2 - 1) * 0.35 : 0;
        data[i] = hiss + click;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = buffer;
      noiseSrc.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1400, now);

      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.22, now);

      noiseSrc.connect(hp);
      hp.connect(crackleGain);
      crackleGain.connect(master);
      noiseSrc.start(now);
      crackleSourceRef.current = noiseSrc;

      // Deterministic root, scale, and tempo derived from shelfIndex
      const scale = SCALES[shelfIndex % SCALES.length];
      const rootMidi = 48 + ((shelfIndex * 5) % 12);
      const bpm = 68 + ((shelfIndex * 7) % 34);
      const stepMs = Math.round((60 / bpm / 2) * 1000);

      // 2. Quiet three-note triangle pad
      const padIntervals = [0, scale[2], scale[4]];
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(520, now);

      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.14, now);
      padFilter.connect(padGain);
      padGain.connect(master);

      const createdPads: OscillatorNode[] = padIntervals.map((iv, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(midiToFreq(rootMidi + iv), now);
        osc.detune.setValueAtTime((idx - 1) * 4, now);
        osc.connect(padFilter);
        osc.start(now);
        return osc;
      });
      padOscsRef.current = createdPads;

      // 3. Gentle plucked sine arpeggio on a six-note scale
      const order = [0, 1, 2, 3, 4, 5].map(
        (n) => (n + (shelfIndex % 5)) % scale.length
      );
      let step = 0;

      const pluck = () => {
        if (!ctxRef.current || masterRef.current !== master) return;
        const t = ctx.currentTime;
        const degree = scale[order[step % order.length]];
        const octaveShift = (step + shelfIndex) % 7 === 0 ? 24 : 12;
        step += 1;

        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(rootMidi + degree + octaveShift), t);

        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.24, t + 0.018);
        env.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.85, (stepMs * 1.8) / 1000));

        osc.connect(env);
        env.connect(master);
        osc.start(t);
        osc.stop(t + 0.92);
      };

      pluck();
      timerRef.current = window.setInterval(pluck, stepMs);
    },
    [stopInternal]
  );

  const stop = useCallback(() => {
    stopInternal(false);
  }, [stopInternal]);

  useEffect(() => {
    return () => {
      stopInternal(true);
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopInternal]);

  return { start, stop };
}
