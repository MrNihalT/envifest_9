import { useEffect, useRef, useState } from "react";

/** Optional footsteps follow actual page movement. There is no ambient loop. */
export function useStorySound() {
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const noise = useRef<AudioBuffer | null>(null);
  const step = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    let lastY = window.scrollY;
    let distance = 0;
    let lastFootstep = 0;

    const footstep = () => {
      const audio = context.current;
      const sample = noise.current;
      if (!audio || !sample || document.hidden) return;
      const now = performance.now();
      const movement = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      if (movement < 2) return;
      distance += movement;
      if (distance < 95 || now - lastFootstep < 190) return;
      distance = 0;
      lastFootstep = now;

      const source = audio.createBufferSource();
      const lowpass = audio.createBiquadFilter();
      const gain = audio.createGain();
      source.buffer = sample;
      source.playbackRate.value = step.current++ % 2 ? .86 : 1.08;
      lowpass.type = "lowpass";
      lowpass.frequency.value = 210;
      gain.gain.setValueAtTime(.0001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.13, audio.currentTime + .01);
      gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .14);
      source.connect(lowpass).connect(gain).connect(audio.destination);
      source.start();
      source.stop(audio.currentTime + .15);
    };

    window.addEventListener("scroll", footstep, { passive: true });
    return () => window.removeEventListener("scroll", footstep);
  }, [enabled]);

  useEffect(() => () => { void context.current?.close(); }, []);

  function toggle() {
    if (enabled) { setEnabled(false); return; }
    const audio = context.current ?? new AudioContext();
    context.current = audio;
    if (!noise.current) {
      const sample = audio.createBuffer(1, Math.ceil(audio.sampleRate * .16), audio.sampleRate);
      const channel = sample.getChannelData(0);
      for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * (1 - i / channel.length);
      noise.current = sample;
    }
    void audio.resume().then(() => setEnabled(true)).catch(() => setEnabled(false));
  }

  return { enabled, toggle };
}
