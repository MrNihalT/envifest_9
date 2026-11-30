import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RotateCcw, Zap } from "lucide-react";

type Round = "idle" | "waiting" | "ready" | "early" | "result";
/** One target stays in place so mouse, touch and keyboard players use the same timing. */
export function QuickDrawGame() {
  const [round, setRound] = useState<Round>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const started = useRef(0);
  const active = useRef<Round>("idle");
  const reduce = useReducedMotion();
  function update(next: Round) { active.current = next; setRound(next); }
  useEffect(() => {
    function onHidden() {
      if (document.hidden && (active.current === "waiting" || active.current === "ready")) {
        clearTimeout(timer.current); update("idle");
      }
    }
    document.addEventListener("visibilitychange", onHidden);
    return () => { clearTimeout(timer.current); document.removeEventListener("visibilitychange", onHidden); };
  }, []);
  function reset() { clearTimeout(timer.current); update("idle"); }
  function play() {
    if (active.current === "waiting") { clearTimeout(timer.current); update("early"); return; }
    if (active.current === "ready") {
      const result = Math.max(1, Math.round(performance.now() - started.current));
      setElapsed(result); setBest(previous => previous === null ? result : Math.min(previous, result)); update("result"); return;
    }
    update("waiting");
    timer.current = setTimeout(() => { started.current = performance.now(); update("ready"); }, 1500 + Math.random() * 2200);
  }
  const title = round === "waiting" ? "HOLD YOUR NERVE." : round === "ready" ? "NOW!" : round === "early" ? "TOO SOON!" : round === "result" ? `${elapsed} ms` : "MAKE YOUR MOVE.";
  const hint = round === "waiting" ? "Wait for NOW. The Joker is bluffing." : round === "ready" ? "Tap or press Enter!" : round === "early" ? "The Joker tricked you. Tap to retry." : round === "result" ? "Nice draw. Tap for another round." : "Tap to start. Wait. Then react.";
  return <section className="vibe-game" aria-labelledby="quick-title">
    <div className="vibe-game-heading"><div><p className="kicker">A DUEL OF NERVES</p><h3 id="quick-title">Quick draw.</h3></div><button className="vibe-reset" type="button" onClick={reset}><RotateCcw size={17}/>Reset</button></div>
    <p className="vibe-rules">Start a round, then wait for the word <strong>NOW</strong>. Tap the same panel as quickly as you can. Tapping early loses the round. Keyboard: Enter or Space.</p>
    <div className="vibe-score"><span>SESSION BEST <strong>{best === null ? "—" : `${best} ms`}</strong></span></div>
    <motion.button type="button" className={`quick-target quick-${round}`} onClick={play} onKeyDown={event => { if (event.repeat) event.preventDefault(); }} whileTap={reduce ? undefined : { scale: .985 }} aria-label={`${title} ${hint}`}>
      <img src={round === "ready" || round === "result" ? "/harley-dc.jpg" : "/joker-dc.jpg"} width="384" height="582" alt=""/>
      <span className="quick-copy"><Zap size={32}/><strong>{title}</strong><span>{hint}</span></span>
    </motion.button>
    <p className="vibe-feedback" role="status" aria-live="polite">{round === "result" ? `Reaction time: ${elapsed} milliseconds. Session best: ${best} milliseconds.` : title}</p>
    <p className="quick-note">Just for fun. Device and browser timing can affect the result.</p>
  </section>;
}
