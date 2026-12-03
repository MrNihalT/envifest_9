import { useCallback, useEffect, useRef, useState } from "react";

function bootOnsets(buffer: AudioBuffer) {
  const data = buffer.getChannelData(0);
  const size = Math.floor(buffer.sampleRate * .025);
  const energy: number[] = [];
  for (let start = 0; start < data.length; start += size) {
    let sum = 0;
    for (let i = start; i < Math.min(start + size, data.length); i += 4) sum += data[i] ** 2;
    energy.push(Math.sqrt(sum / Math.max(1, size / 4)));
  }
  const peaks: { time: number; level: number }[] = [];
  for (let i = 3; i < energy.length - 3; i++) {
    const level = energy[i];
    if (level < .035 || level < energy[i - 1] || level < energy[i + 1] || level < energy[i - 3] * 1.45) continue;
    const time = i * size / buffer.sampleRate;
    if (time < .15 || time > buffer.duration - .5) continue;
    if (peaks.length && time - peaks[peaks.length - 1].time < .32) {
      if (level > peaks[peaks.length - 1].level) peaks[peaks.length - 1] = { time, level };
    } else peaks.push({ time, level });
  }
  const selected = peaks.filter(peak => peak.level > .055).map(peak => Math.max(0, peak.time - .015));
  return selected.length > 3 ? selected : [.25, 1.05, 1.8, 2.6];
}

/** Recorded boot strikes follow distance traveled through the 3D approach. */
export function useStorySound() {
  const [enabled, setEnabled] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [sampleReady, setSampleReady] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const buffers = useRef<{ boots?: AudioBuffer }>({});
  const strikes = useRef<number[]>([]);
  const step = useRef(0);
  const loading = useRef(false);
  const loadVersion = useRef(0);
  const loadController = useRef<AbortController | null>(null);
  const distance = useRef(0);
  const lastStrike = useRef(0);
  const lastTravel = useRef(0);

  const loadAudio = useCallback(() => {
    if (typeof window.AudioContext !== "function") return;
    if (!context.current || context.current.state === "closed") {
      context.current = new AudioContext();
      context.current.onstatechange = () => setUnlocked(context.current?.state === "running");
    }
    const audio = context.current;
    setUnlocked(audio.state === "running");
    if (loading.current) return;
    loading.current = true;
    const version = loadVersion.current;
    const controller = new AbortController();
    loadController.current = controller;
    void fetch("/concrete-boots.mp3", { signal: controller.signal }).then(response => {
        if (!response.ok) throw new Error("Boot audio unavailable");
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).then(buffer => {
        if (version !== loadVersion.current) return;
        buffers.current.boots = buffer;
        strikes.current = bootOnsets(buffer);
        setSampleReady(true);
      }).catch(() => {});
  }, []);

  const readyAudio = useCallback(() => {
    loadAudio();
    if (context.current?.state === "suspended") void context.current.resume().then(() => {
      setUnlocked(context.current?.state === "running");
    }).catch(() => {});
  }, [loadAudio]);

  // Decode the recorded strikes before the first scroll. The first user gesture
  // only needs to unlock playback in browsers that suspend new AudioContexts.
  useEffect(() => { loadAudio(); }, [loadAudio]);

  const walk = useCallback((travel: number) => {
    if (!enabled || travel <= 0 || document.hidden) return;
    const now = performance.now();
    // Drop old distance after a pause and never queue steps from a fast scroll.
    if (now - lastTravel.current > 400) distance.current = 0;
    lastTravel.current = now;
    distance.current = Math.min(3.2, distance.current + Math.min(travel, 3.2));
    if (distance.current < 3.2 || now - lastStrike.current < 390) return;
    const audio = context.current;
    const sample = buffers.current.boots;
    // Keep one pending stride until audio has decoded and the browser permits playback.
    if (!audio || audio.state !== "running" || !sample) return;
    distance.current = 0;
    lastStrike.current = now;
    const playBoot = () => {
      const offsets = strikes.current;
      const offset = offsets[step.current++ % offsets.length] ?? 0;
      const source = audio.createBufferSource();
      const body = audio.createBiquadFilter();
      const gain = audio.createGain();
      source.buffer = sample;
      source.playbackRate.value = step.current % 2 ? .98 : 1.02;
      body.type = "lowpass";
      body.frequency.value = 4800;
      gain.gain.setValueAtTime(.0001, audio.currentTime);
      gain.gain.linearRampToValueAtTime(.83, audio.currentTime + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .235);
      source.connect(body).connect(gain).connect(audio.destination);
      source.start(0, offset, Math.min(.25, sample.duration - offset));
    };
    playBoot();
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const startFromGesture = (event: Event) => {
      // The sound control handles its own click; unlocking on pointerdown here
      // could make that same click immediately turn playback off again.
      if (event.target instanceof Element && event.target.closest(".sound-toggle")) return;
      readyAudio();
    };
    window.addEventListener("wheel", readyAudio, { passive: true });
    window.addEventListener("touchstart", startFromGesture, { passive: true });
    window.addEventListener("pointerdown", startFromGesture, { passive: true });
    window.addEventListener("keydown", readyAudio);
    return () => {
      window.removeEventListener("wheel", readyAudio);
      window.removeEventListener("touchstart", startFromGesture);
      window.removeEventListener("pointerdown", startFromGesture);
      window.removeEventListener("keydown", readyAudio);
    };
  }, [enabled, readyAudio]);

  useEffect(() => () => {
    loadVersion.current += 1;
    loadController.current?.abort();
    loadController.current = null;
    loading.current = false;
    buffers.current = {};
    const audio = context.current;
    context.current = null;
    if (audio && audio.state !== "closed") void audio.close().catch(() => {});
  }, []);

  const active = enabled && unlocked && sampleReady;
  const toggle = () => {
    if (!enabled) { readyAudio(); setEnabled(true); }
    else if (!active) readyAudio();
    else setEnabled(false);
  };
  return { enabled, active, toggle, walk };
}
