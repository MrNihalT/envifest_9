import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Gamepad2, RotateCcw, Sparkles, ArrowLeft } from "lucide-react";

import { GothamRush } from "./GothamRush";
import { QuickDrawGame } from "./QuickDrawGame";
const portraits = ["/joker-dc.jpg", "/harley-dc.jpg", "/joker-cinema.jpg", "/harley-cinema.jpg", "/Lego4.webp", "/Lego6.webp"];
const names = ["Comic Joker", "Comic Harley", "Dark Knight Joker", "Harley Unleashed", "Lego Trickster", "Lego Wild Card"];

function shuffleDeck() {
  const cards = Array.from({ length: 12 }, (_, id) => ({ id, symbol: id % 6 }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function VibeLauncher() {
  return <a href="/arcade/" className="vibe-launcher" aria-label="Open Joker Vibe Center playground">
    <img src="/Lego1.webp" width="602" height="758" alt=""/><span>WANNA PLAY?<strong>VIBE CENTER</strong></span>
  </a>;
}

export function VibeInvitation() {
  return <section className="vibe-invitation wrap" aria-labelledby="vibe-invitation-title">
    <div className="vibe-invitation-cutout" aria-hidden="true"><img src="/joker-transparent.png" width="600" height="900" alt="" loading="lazy"/></div>
    <div><p className="kicker">A LITTLE DETOUR INTO CHAOS</p><h2 id="vibe-invitation-title">All work? <em>Why so serious?</em></h2><p>Gotham Rush. Character matches. Quick-draw duels. Pick your kind of chaos.</p></div>
    <a className="button primary" href="/arcade/"><Gamepad2 size={20}/>Enter the arcade</a>
  </section>;
}

export function ArcadePage() {
  const reduce = useReducedMotion();
  const [cards, setCards] = useState(shuffleDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [game, setGame] = useState<"rush" | "memory" | "quick">("rush");
  const won = matched.length === 6;
  const pair = flipped.length === 2 ? cards.filter(card => flipped.includes(card.id)) : [];
  const isMatch = pair.length === 2 && pair[0].symbol === pair[1].symbol;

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

  return <div className="arcade-page">
    <a className="skip" href="#arcade-games">Skip to games</a>
    <header className="arcade-nav"><a href="/" className="arcade-brand" aria-label="ENVI Nine festival home">ENVI <em>9</em></a><span>THE VIBE CENTER</span><a className="arcade-back" href="/"><ArrowLeft size={18}/>Back to festival</a></header>
    <main>
      <section className="arcade-billboard" aria-labelledby="arcade-title">
        <img className="arcade-joker" src="/joker-transparent.png" width="600" height="900" alt=""/>
        <div><p className="kicker">GOTHAM’S PLAYGROUND. YOUR RULES.</p><h1 id="arcade-title">AFTER<br/><em>HOURS.</em></h1><p>Three games. One beautiful chaos.</p><small>Inspired by The Dark Knight, Suicide Squad &amp; Birds of Prey.</small></div>
        <img className="arcade-harley" src="/harley-transparent.png" width="480" height="1026" alt=""/>
      </section>
      <section className="arcade-games" id="arcade-games" aria-label="Arcade games">
          <div className="vibe-game-picker" role="group" aria-label="Choose a playground game">
            <button type="button" aria-pressed={game === "rush"} onClick={() => { setFlipped([]); setGame("rush"); }}><strong>Gotham Rush</strong><span>Catch. Dodge. Combo.</span></button>
            <button type="button" aria-pressed={game === "memory"} onClick={() => { setFlipped([]); setGame("memory"); }}><strong>Memory match</strong><span>Flip the cast.</span></button>
            <button type="button" aria-pressed={game === "quick"} onClick={() => { setFlipped([]); setGame("quick"); }}><strong>Quick draw</strong><span>Hold your nerve.</span></button>
          </div>
          {game === "rush" ? <GothamRush/> : game === "quick" ? <QuickDrawGame/> : <section className="vibe-game arcade-memory" aria-labelledby="game-title">
          <div className="vibe-game-heading"><div><p className="kicker">THE JOKER’S MEMORY TRICK</p><h3 id="game-title">Match the madness.</h3></div><button type="button" className="vibe-reset" onClick={restart}><RotateCcw size={17}/>New game</button></div>
          <p className="vibe-rules" id="game-rules">Flip two portraits. Find all six matching character pairs. No timer—play at your own pace. Use Tab and Enter, or tap.</p>
          <div className="vibe-score"><span>PAIRS <strong>{matched.length} / 6</strong></span><span>MOVES <strong>{moves}</strong></span></div>
          <div className="vibe-board" role="group" aria-label="Memory game tiles" aria-describedby="game-rules">
            {cards.map((card, index) => {
              const revealed = flipped.includes(card.id) || matched.includes(card.symbol);
              const solved = matched.includes(card.symbol);
              return <motion.button key={card.id} type="button" className={`vibe-tile${revealed ? " revealed" : ""}${solved ? " matched" : ""}`} aria-label={`Tile ${index + 1}: ${revealed ? names[card.symbol] + (solved ? ", matched" : ", revealed") : "hidden"}`} aria-disabled={solved || flipped.length === 2 || revealed} aria-pressed={revealed} onClick={() => choose(card.id, card.symbol)} whileTap={reduce ? undefined : { scale: .94 }}>
                <motion.span className="vibe-tile-flip" animate={{ rotateY: revealed ? 180 : 0 }} transition={{ duration: reduce ? 0 : .32 }}>
                  <span className="vibe-tile-side vibe-tile-back" aria-hidden="true"><img src="/logoMain.jpeg" alt=""/><b>ENVI / 9</b></span>
                  <span className={`vibe-tile-side vibe-tile-front portrait-${card.symbol}`} aria-hidden="true"><img src={portraits[card.symbol]} alt=""/><b>{names[card.symbol]}</b></span>
                </motion.span>
              </motion.button>;
            })}
          </div>
          <div className="vibe-feedback" role="status" aria-live="polite">{won ? `You outplayed the Joker! All six pairs in ${moves} moves.` : flipped.length === 2 ? isMatch ? "A perfect pair. Nicely played." : "The Joker fooled you. Remember those symbols!" : `${matched.length} of 6 pairs found. Pick ${flipped.length ? "one more tile" : "two tiles"}.`}</div>
          {won && <motion.div className="vibe-win" initial={{ opacity: 0, scale: reduce ? 1 : .9 }} animate={{ opacity: 1, scale: 1 }}><Sparkles/><strong>YOU GOT THE LAST LAUGH.</strong><button type="button" onClick={restart}>Play again</button></motion.div>}
        </section>}
      </section>
    </main>
    <footer className="arcade-footer"><span>ENVI NINE · DEVAGIRI · THE WILD CARD EDITION</span><a href="/#events">Explore festival events</a></footer>
  </div>;
}
