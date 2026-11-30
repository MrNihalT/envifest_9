import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { Bomb, Diamond, Gamepad2, Laugh, RotateCcw, Sparkles, Spade, X, Zap } from "lucide-react";

const symbols = [Laugh, Diamond, Bomb, Spade, Zap, Sparkles];
const names = ["Joker grin", "Harley diamond", "Chaos bomb", "Black spade", "Lightning", "Wild spark"];
const quips = ["Your move, genius.", "A little chaos helps the brain.", "Even a wild card has a match.", "Plot twist: you’re getting good at this."];
function shuffleDeck() {
  const cards = Array.from({ length: 12 }, (_, id) => ({ id, symbol: id % 6 }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function VibeLauncher({ onOpen }: { onOpen: () => void }) {
  return <button type="button" className="vibe-launcher" onClick={onOpen} aria-label="Open Joker Vibe Center playground">
    <img src="/Lego1.webp" width="602" height="758" alt=""/><span>WANNA PLAY?<strong>VIBE CENTER</strong></span>
  </button>;
}

export function VibeInvitation({ onOpen }: { onOpen: () => void }) {
  return <section className="vibe-invitation wrap" aria-labelledby="vibe-invitation-title">
    <div className="vibe-invitation-icon" aria-hidden="true"><Laugh size={64}/></div>
    <div><p className="kicker">A LITTLE DETOUR INTO CHAOS</p><h2 id="vibe-invitation-title">All work? <em>Why so serious?</em></h2><p>Meet the Joker. Match the symbols. Take a brain break.</p></div>
    <button className="button primary" type="button" onClick={onOpen}><Gamepad2 size={20}/>Enter Vibe Center</button>
  </section>;
}

export function VibeCenter({ open, onClose }: { open: boolean; onClose: () => void }) {
  return createPortal(<AnimatePresence>{open && <Playground onClose={onClose}/>}</AnimatePresence>, document.body);
}

function Playground({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const [cards, setCards] = useState(shuffleDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [quip, setQuip] = useState(0);
  const won = matched.length === 6;
  const pair = flipped.length === 2 ? cards.filter(card => flipped.includes(card.id)) : [];
  const isMatch = pair.length === 2 && pair[0].symbol === pair[1].symbol;

  useLayoutEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    const overflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => { document.body.style.overflow = overflow; if (resume) lenis.start(); };
  }, [lenis]);
  useEffect(() => {
    if (flipped.length !== 2) return;
    const timer = setTimeout(() => {
      if (isMatch) setMatched(previous => [...previous, cards.find(card => card.id === flipped[0])!.symbol]);
      setFlipped([]);
    }, isMatch ? 350 : 950);
    return () => clearTimeout(timer);
  }, [flipped, cards, isMatch]);

  function choose(id: number, symbol: number) {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(symbol)) return;
    setFlipped(previous => [...previous, id]);
    if (flipped.length === 1) setMoves(previous => previous + 1);
  }
  function restart() {
    setCards(shuffleDeck()); setFlipped([]); setMatched([]); setMoves(0);
  }

  return <dialog ref={dialog} className="vibe-dialog" aria-labelledby="vibe-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <motion.div className="vibe-room" data-lenis-prevent initial={{ opacity: 0, y: reduce ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : 16 }} transition={{ duration: reduce ? 0 : .22 }}>
      <header className="vibe-header"><span>ENVI NINE / AFTER HOURS</span><button type="button" onClick={onClose} autoFocus><X size={18}/>Back to festival</button></header>
      <div className="vibe-layout">
        <aside className="vibe-host">
          <p className="kicker">WELCOME TO THE PLAYGROUND</p><h2 id="vibe-title">VIBE<br/><em>CENTER.</em></h2>
          <p>Nothing to register. Nothing to pay.<br/>Just you, the Joker, and a little chaos.</p>
          <button type="button" className="vibe-joker" onClick={() => setQuip(value => (value + 1) % quips.length)} aria-label="Tap the Joker for a new quip">
            <img src="/joker-dc.jpg" width="384" height="582" alt=""/><span>POKE THE JOKER <Laugh size={18}/></span>
          </button>
          <motion.p key={quip} className="vibe-quip" role="status" initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : -8 }} animate={{ opacity: 1, x: 0 }}>“{quips[quip]}”</motion.p>
        </aside>
        <section className="vibe-game" aria-labelledby="game-title">
          <div className="vibe-game-heading"><div><p className="kicker">THE JOKER’S MEMORY TRICK</p><h3 id="game-title">Match the madness.</h3></div><button type="button" className="vibe-reset" onClick={restart}><RotateCcw size={17}/>New game</button></div>
          <p className="vibe-rules" id="game-rules">Reveal two tiles. Find all six matching pairs. No timer—play at your own pace. Use Tab and Enter, or tap.</p>
          <div className="vibe-score"><span>PAIRS <strong>{matched.length} / 6</strong></span><span>MOVES <strong>{moves}</strong></span></div>
          <div className="vibe-board" role="group" aria-label="Memory game tiles" aria-describedby="game-rules">
            {cards.map((card, index) => {
              const revealed = flipped.includes(card.id) || matched.includes(card.symbol);
              const solved = matched.includes(card.symbol);
              const Icon = symbols[card.symbol];
              return <motion.button key={card.id} type="button" className={`vibe-tile${revealed ? " revealed" : ""}${solved ? " matched" : ""}`} aria-label={`Tile ${index + 1}: ${revealed ? names[card.symbol] + (solved ? ", matched" : ", revealed") : "hidden"}`} aria-disabled={solved || flipped.length === 2 || revealed} aria-pressed={revealed} onClick={() => choose(card.id, card.symbol)} whileTap={reduce ? undefined : { scale: .94 }}>
                <motion.span key={revealed ? "face" : "back"} initial={reduce ? false : { opacity: 0, scale: .65, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: reduce ? 0 : .2 }}>{revealed ? <Icon size={36} aria-hidden="true"/> : <span aria-hidden="true" className="vibe-tile-back">HA<span>HA</span></span>}</motion.span>
              </motion.button>;
            })}
          </div>
          <div className="vibe-feedback" role="status" aria-live="polite">{won ? `You outplayed the Joker! All six pairs in ${moves} moves.` : flipped.length === 2 ? isMatch ? "A perfect pair. Nicely played." : "The Joker fooled you. Remember those symbols!" : `${matched.length} of 6 pairs found. Pick ${flipped.length ? "one more tile" : "two tiles"}.`}</div>
          {won && <motion.div className="vibe-win" initial={{ opacity: 0, scale: reduce ? 1 : .9 }} animate={{ opacity: 1, scale: 1 }}><Sparkles/><strong>YOU GOT THE LAST LAUGH.</strong><button type="button" onClick={restart}>Play again</button></motion.div>}
        </section>
      </div>
      <footer className="vibe-room-footer">A BRAIN BREAK FROM THE CHAOS · ENVI 9 · DEVAGIRI</footer>
    </motion.div>
  </dialog>;
}
