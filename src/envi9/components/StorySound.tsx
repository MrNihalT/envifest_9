import { useEffect, useRef, useState } from "react";

const lines = [
  "Welcome to ENVI Nine. Every great idea starts with a wild card.",
  "Watch the hand. The trick is never where you expect it.",
  "Choose a card. Build, battle, create, or explore.",
  "Relax. It is only a joke. The real surprise is what you make here.",
  "The stage is yours. Make something unforgettable.",
];

/** Original recorded score and synthesized cues; audio starts only after a visitor enables it. */
export function useStorySound() {
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const backing = useRef<HTMLAudioElement | null>(null);
  const cues = useRef<ReturnType<typeof setTimeout>[]>([]);
  const step = useRef(0);

  useEffect(() => () => {
    backing.current?.pause();
    backing.current = null;
  }, []);

  function tone(frequency: number, length: number, type: OscillatorType = "sine", volume = .035) {
    const audio = context.current;
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    gain.gain.setValueAtTime(.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + length);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + length + .02);
  }

  function cue(kind: "step" | "card" | "pop" | "magic") {
    if (!context.current) return;
    if (kind === "step") tone(72, .07, "triangle", .027);
    if (kind === "card") { tone(440, .08, "triangle"); cues.current.push(setTimeout(() => tone(660, .1, "triangle"), 75)); }
    if (kind === "pop") { tone(180, .06, "square", .045); cues.current.push(setTimeout(() => tone(520, .19, "triangle"), 75)); }
    if (kind === "magic") [392, 494, 587, 784].forEach((f, i) => cues.current.push(setTimeout(() => tone(f, .18, "sine"), i * 80)));
  }

  function speak(chapter: number) {
    if (!enabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(lines[chapter]);
    voice.rate = .92;
    voice.pitch = .78;
    voice.volume = .7;
    window.speechSynthesis.speak(voice);
  }

  useEffect(() => {
    if (!enabled) return;
    const audio = new AudioContext();
    context.current = audio;
    if ('speechSynthesis' in window) {
      const welcome = new SpeechSynthesisUtterance(lines[0]);
      welcome.rate = .92; welcome.pitch = .78; welcome.volume = .7;
      window.speechSynthesis.speak(welcome);
    }
    let lastStep = 0;
    const footsteps = () => {
      const now = performance.now();
      if (!document.hidden && now - lastStep > 310) { tone(70 + (step.current++ % 2) * 18, .055, "triangle", .018); lastStep = now; }
    };
    window.addEventListener("scroll", footsteps, { passive: true });
    const visibility = () => { if (document.hidden) backing.current?.pause(); else void backing.current?.play().catch(() => {}); };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cues.current.forEach(clearTimeout);
      cues.current = [];
      backing.current?.pause();
      backing.current = null;
      window.removeEventListener("scroll", footsteps);
      document.removeEventListener("visibilitychange", visibility);
      window.speechSynthesis?.cancel();
      void audio.close();
      context.current = null;
    };
  }, [enabled]);

  function toggle() {
    if (backing.current) {
      backing.current.pause();
      backing.current = null;
      setEnabled(false);
      return;
    }
    const audio = new Audio("/wild-card-waltz.mp3");
    audio.loop = true;
    audio.volume = .5;
    backing.current = audio;
    void audio.play().then(() => {
      if (backing.current === audio) setEnabled(true);
      else audio.pause();
    }).catch(() => {
      if (backing.current === audio) backing.current = null;
      setEnabled(false);
    });
  }

  return { enabled, toggle, cue, speak };
}
