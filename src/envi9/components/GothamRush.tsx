import { useEffect, useReducer, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play, RotateCcw, Zap } from "lucide-react";

type State = { mode: "idle" | "playing" | "paused" | "over"; remaining: number; lastTick: number; score: number; combo: number; hits: number; target: number; decoy: number; feedback: string };
type Action = { type: "start" | "resume" | "tick"; now: number } | { type: "pause" } | { type: "spawn"; target: number; decoy: number } | { type: "hit"; slot: number };
const initial: State = { mode: "idle", remaining: 25000, lastTick: 0, score: 0, combo: 0, hits: 0, target: -1, decoy: -1, feedback: "Gotham is quiet. Start some chaos." };
function reducer(state: State, action: Action): State {
  if (action.type === "start") return { ...initial, mode: "playing", lastTick: action.now, feedback: "Catch the Joker. Leave Harley alone!" };
  if (action.type === "pause") return state.mode === "playing" ? { ...state, mode: "paused", target: -1, decoy: -1 } : state;
  if (action.type === "resume") return state.mode === "paused" ? { ...state, mode: "playing", lastTick: action.now } : state;
  if (state.mode !== "playing") return state;
  if (action.type === "tick") {
    const remaining = Math.max(0, state.remaining - (action.now - state.lastTick));
    return { ...state, remaining, lastTick: action.now, ...(remaining === 0 ? { mode: "over" as const, target: -1, decoy: -1, feedback: "Time! Gotham can breathe again." } : {}) };
  }
  if (action.type === "spawn") return { ...state, target: action.target, decoy: action.decoy, combo: state.target >= 0 ? 0 : state.combo };
  if (action.slot === state.target) {
    const combo = Math.min(5, state.combo + 1);
    return { ...state, target: -1, score: state.score + 100 * combo, combo, hits: state.hits + 1, feedback: `${combo > 1 ? "COMBO! " : "GOTCHA! "}+${100 * combo}` };
  }
  return { ...state, score: Math.max(0, state.score - 50), combo: 0, feedback: action.slot === state.decoy ? "Harley fooled you! −50" : "Empty alley! −50", decoy: action.slot === state.decoy ? -1 : state.decoy };
}
export function GothamRush() {
  const [state, dispatch] = useReducer(reducer, initial);
  const [slow, setSlow] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [clipPlaying, setClipPlaying] = useState(false);
  useEffect(() => {
    if (state.mode !== "playing") return;
    const spawn = () => {
      const target = Math.floor(Math.random() * 9);
      const decoy = (target + 1 + Math.floor(Math.random() * 8)) % 9;
      dispatch({ type: "spawn", target, decoy });
    };
    spawn();
    const targets = setInterval(spawn, slow || reduce ? 1600 : 1000);
    const clock = setInterval(() => dispatch({ type: "tick", now: performance.now() }), 100);
    const hide = () => { if (document.hidden) dispatch({ type: "pause" }); };
    document.addEventListener("visibilitychange", hide);
    return () => { clearInterval(targets); clearInterval(clock); document.removeEventListener("visibilitychange", hide); };
  }, [state.mode, slow, reduce]);
  const hit = (slot: number) => dispatch({ type: "hit", slot });
  const start = () => { setClipPlaying(false); dispatch({ type: "start", now: performance.now() }); board.current?.focus(); };
  const running = state.mode === "playing";
  return <section className="vibe-game rush-game" aria-labelledby="rush-title">
    <div className="vibe-game-heading"><div><p className="kicker">GOTHAM AFTER DARK / ARCADE</p><h3 id="rush-title">Gotham Rush.</h3></div><Zap className="rush-bolt" size={30}/></div>
    <p className="vibe-rules">Catch the <strong>Joker</strong>, dodge <strong>Harley</strong>. Chain hits for up to 5× points. Missed targets break the combo; wrong taps cost 50. You have 25 seconds. Tap or use keys 1–9 inside the board.</p>
    <div className="rush-controls">
      <button className="vibe-reset" type="button" onClick={start}><RotateCcw size={16}/>{state.mode === "idle" ? "Start rush" : "Restart"}</button>
      {(running || state.mode === "paused") && <button className="vibe-reset" type="button" onClick={() => { dispatch(running ? { type: "pause" } : { type: "resume", now: performance.now() }); board.current?.focus(); }}>{running ? <Pause size={16}/> : <Play size={16}/>} {running ? "Pause" : "Resume"}</button>}
      <label><input type="checkbox" checked={slow} disabled={running} onChange={event => setSlow(event.target.checked)}/>Chill speed</label>
    </div>
    <div className="rush-score"><span>SCORE<strong>{state.score}</strong></span><span>COMBO<strong>×{state.combo}</strong></span><span>TIME<strong>{Math.ceil(state.remaining / 1000)}s</strong></span></div>
    <div className="rush-clock" aria-hidden="true"><span style={{ transform: `scaleX(${state.remaining / 25000})` }}/></div>
    <div className="rush-board" ref={board} tabIndex={0} role="group" aria-label="Gotham Rush board, keys 1 to 9" onKeyDown={event => { if (/^[1-9]$/.test(event.key) && !event.repeat) { event.preventDefault(); hit(Number(event.key) - 1); } }}>
      {Array.from({ length: 9 }, (_, slot) => {
        const joker = state.target === slot;
        const harley = state.decoy === slot;
        return <button key={slot} type="button" className={`rush-cell${joker && running ? " rush-joker" : harley && running ? " rush-harley" : ""}`} aria-label={`Alley ${slot + 1}: ${!running ? "inactive" : joker ? "Joker" : harley ? "Harley, avoid" : "empty"}`} aria-disabled={!running} onClick={() => hit(slot)}>
          <small aria-hidden="true">{slot + 1}</small>
          {running && (joker || harley) ? <motion.span key={joker ? "joker" : "harley"} initial={reduce ? false : { y: 20, scale: .8, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ duration: .12 }}><img src={joker ? "/joker-dc.jpg" : "/harley-dc.jpg"} alt=""/><b>{joker ? "CATCH ME" : "NOT ME!"}</b></motion.span> : <span className="rush-empty" aria-hidden="true">{state.mode === "paused" ? "Ⅱ" : "?"}</span>}
        </button>;
      })}
    </div>
    <div className="rush-feedback" role="status" aria-live="polite">{state.mode === "paused" ? "Paused. Your time is safe." : state.feedback}</div>
    {state.mode === "over" && <div className="rush-result"><h4>{state.score >= 2000 ? "GOTHAM LEGEND." : state.score >= 800 ? "CHAOS CONQUERED." : "THE JOKER WANTS A REMATCH."}</h4><p>{state.hits} clean hits · {state.score} points</p><div className="rush-applause"><img src={clipPlaying && !reduce ? "/joker-applause.gif" : "/joker-dc.jpg"} width="390" height="268" alt="The Joker’s sarcastic applause"/><button className="vibe-reset" type="button" onClick={() => setClipPlaying(value => !value)} disabled={!!reduce}>{reduce ? "Still image · reduced motion" : clipPlaying ? "Stop applause" : "Play Joker’s applause"}</button></div><button type="button" className="button primary" onClick={start}>One more round</button></div>}
  </section>;
}
