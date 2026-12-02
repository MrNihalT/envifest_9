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
  const selected = peaks.filter(peak => peak.level > .055).map(peak => Math.max(0, peak.time - .045));
  return selected.length > 3 ? selected : [.25, 1.05, 1.8, 2.6];
}

/** Recorded boot strikes follow distance traveled through the 3D approach. */
export function useStorySound() {
  const [enabled, setEnabled] = useState(true);
  const context = useRef<AudioContext | null>(null);
  const buffers = useRef<{ boots?: AudioBuffer; gate?: AudioBuffer }>({});
  const strikes = useRef<number[]>([]);
  const step = useRef(0);
  const loading = useRef(false);

  const readyAudio = useCallback(() => {
    if (!context.current || context.current.state === "closed") context.current = new AudioContext();
    const audio = context.current;
    if (audio.state === "suspended") void audio.resume().catch(() => {});
    if (loading.current) return;
    loading.current = true;
    for (const [key, url] of [["boots", "/concrete-boots.mp3"], ["gate", "/metal-gate.mp3"]] as const) {
      void fetch(url).then(response => {
        if (!response.ok) throw new Error(`Audio unavailable: ${url}`);
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).then(buffer => {
        buffers.current[key] = buffer;
        if (key === "boots") strikes.current = bootOnsets(buffer);
      }).catch(() => {});
    }
  }, []);

  const playGate = useCallback(() => {
    if (!enabled) return;
    readyAudio();
    const audio = context.current;
    const sample = buffers.current.gate;
    if (!audio || audio.state !== "running" || !sample) return;
    const source = audio.createBufferSource();
    const low = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = sample;
    low.type = "lowpass";
    low.frequency.value = 2400;
    const duration = Math.min(2.7, sample.duration);
    gain.gain.setValueAtTime(.0001, audio.currentTime);
    gain.gain.linearRampToValueAtTime(.72, audio.currentTime + .08);
    gain.gain.setValueAtTime(.72, audio.currentTime + Math.max(.09, duration - .4));
    gain.gain.linearRampToValueAtTime(.0001, audio.currentTime + duration);
    source.connect(low).connect(gain).connect(audio.destination);
    source.start(0, 0, duration);
  }, [enabled, readyAudio]);

  useEffect(() => {
    if (!enabled) return;
    let lastY = window.scrollY;
    let distance = 0;
    let lastStrike = 0;
    const playBoot = (speed: number) => {
      const audio = context.current;
      const sample = buffers.current.boots;
      if (!audio || audio.state !== "running" || !sample) return;
      const offsets = strikes.current;
      const offset = offsets[step.current++ % offsets.length] ?? 0;
      const source = audio.createBufferSource();
      const body = audio.createBiquadFilter();
      const gain = audio.createGain();
      source.buffer = sample;
      source.playbackRate.value = step.current % 2 ? .96 : 1.04;
      body.type = "lowpass";
      body.frequency.value = 3600;
      gain.gain.setValueAtTime(.0001, audio.currentTime);
      gain.gain.linearRampToValueAtTime(Math.min(.9, .52 + speed * .11), audio.currentTime + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .34);
      source.connect(body).connect(gain).connect(audio.destination);
      source.start(0, offset, Math.min(.37, sample.duration - offset));
    };
    const onScroll = () => {
      const nextY = window.scrollY;
      const movement = Math.abs(nextY - lastY);
      lastY = nextY;
      if (movement < 2 || document.hidden) return;
      const journey = document.querySelector<HTMLElement>(".asylum-journey");
      const hall = document.getElementById("hall");
      if (!journey || !hall || nextY < journey.offsetTop + 100 || nextY > hall.offsetTop + innerHeight * .3) {
        distance = 0;
        return;
      }
      distance += movement;
      const now = performance.now();
      if (distance < 105 || now - lastStrike < 185) return;
      const speed = distance / Math.max(185, now - lastStrike);
      distance %= 105;
      lastStrike = now;
      playBoot(speed);
    };
    window.addEventListener("wheel", readyAudio, { passive: true });
    window.addEventListener("touchstart", readyAudio, { passive: true });
    window.addEventListener("pointerdown", readyAudio, { passive: true });
    window.addEventListener("keydown", readyAudio);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", readyAudio);
      window.removeEventListener("touchstart", readyAudio);
      window.removeEventListener("pointerdown", readyAudio);
      window.removeEventListener("keydown", readyAudio);
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled, readyAudio]);

  useEffect(() => () => {
    const audio = context.current;
    context.current = null;
    if (audio && audio.state !== "closed") void audio.close().catch(() => {});
  }, []);

  const toggle = () => {
    if (!enabled) { readyAudio(); setEnabled(true); }
    else setEnabled(false);
  };
  return { enabled, toggle, playGate };
}
