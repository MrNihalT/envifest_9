import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type LightboxItem = { src?: string; alt: string; caption: string; year: string; category: string; placeholder?: boolean; /** Link to the full-resolution file, opened in a new tab. */ original?: string };
type Variant = { label?: string; className?: string };

/** Archive lightbox: native modal dialog (focus trap, Escape), arrows, focus return and scroll lock. */
export function Lightbox({ items, index, onChange, onClose, label, className }: { items: LightboxItem[]; index: number | null; onChange: (index: number) => void; onClose: () => void } & Variant) {
  return createPortal(<AnimatePresence>
    {index !== null && items[index] && <LightboxDialog key="lightbox" items={items} index={index} onChange={onChange} onClose={onClose} label={label} className={className} />}
  </AnimatePresence>, document.body);
}

function LightboxDialog({ items, index, onChange, onClose, label = "Archive photograph viewer", className = "" }: { items: LightboxItem[]; index: number; onChange: (index: number) => void; onClose: () => void } & Variant) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion() === true;
  const item = items[index];
  const step = (by: number) => onChange((index + by + items.length) % items.length);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const previous = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => { document.body.style.overflow = previous; if (resume) lenis.start(); };
  }, [lenis]);

  return <dialog ref={dialog} className={`asy-lightbox ${className}`} aria-label={label}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onKeyDown={event => {
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    }}>
    <motion.div className="asy-lightbox-backdrop" data-lenis-prevent
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.figure key={index} className="asy-lightbox-frame"
        initial={reduced ? false : { opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}>
        {item.src && !item.placeholder
          ? <img src={item.src} alt={item.alt} />
          : <div className="asy-photo-placeholder asy-lightbox-placeholder" role="img" aria-label={item.alt}><span>Photo pending</span></div>}
        <figcaption>
          <span className="asy-code">{item.year} · {item.category}</span>
          <strong>{item.caption}</strong>
          {item.original && <a className="asy-lightbox-original" href={item.original} target="_blank" rel="noopener noreferrer">Open original file<span className="asy-sr"> (opens in a new tab)</span></a>}
          {items.length > 1 && <span className="asy-lightbox-count">{index + 1} / {items.length}</span>}
        </figcaption>
      </motion.figure>
      <button type="button" className="asy-icon-btn asy-lightbox-close" onClick={onClose} aria-label="Close viewer"><X aria-hidden="true" /></button>
      {items.length > 1 && <>
        <button type="button" className="asy-icon-btn asy-lightbox-prev" onClick={() => step(-1)} aria-label="Previous photograph"><ChevronLeft aria-hidden="true" /></button>
        <button type="button" className="asy-icon-btn asy-lightbox-next" onClick={() => step(1)} aria-label="Next photograph"><ChevronRight aria-hidden="true" /></button>
      </>}
    </motion.div>
  </dialog>;
}
