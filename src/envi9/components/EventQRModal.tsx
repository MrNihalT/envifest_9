import { useLayoutEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import type { Envi9Event } from "../data/types";

interface EventQRModalProps {
  event: Envi9Event | null;
  onClose: () => void;
}

/** Event detail preview and, when approved data exists, static payment instructions. */
export function EventQRModal({ event, onClose }: EventQRModalProps) {
  return createPortal(
    <AnimatePresence>
      {event && <PaymentDialog key={event.id} event={event} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function PaymentDialog({ event, onClose }: { event: Envi9Event; onClose: () => void }) {
  const lenis = useLenis();
  const reducedMotion = useReducedMotion() === true;
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const canPay = !event.preview && Boolean(event.payment?.qrSrc && event.payment.upiId && event.payment.payeeName && event.fee.trim());

  // Native modality keeps the page inert until AnimatePresence finishes the exit.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (resume) lenis.start();
    };
  }, [lenis]);

  const copyUpiId = async (upiId: string) => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <dialog ref={dialogRef} className="payment-dialog" aria-labelledby={titleId}
      aria-describedby={descriptionId} onCancel={e => { e.preventDefault(); onClose(); }}>
        <motion.div
          key={event.id}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050205]/90 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          onMouseDown={(mouseEvent) => {
            if (mouseEvent.target === mouseEvent.currentTarget) onClose();
          }}
        >
          <motion.section
            className="event-dialog-panel flex max-h-[min(90dvh,800px)] w-full max-w-2xl flex-col overflow-hidden border border-[#C00083] bg-[#25001D] text-[#FFFDFE] shadow-[0_0_28px_rgba(192,0,131,0.28)]"
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 16, scale: reducedMotion ? 1 : 0.98 }}
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 30 }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-[#C00083]/50 p-5">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#E100A4]">ENVI 9 / {event.kind}</p>
                <h2 id={titleId} className="text-2xl font-black uppercase leading-tight text-white [text-shadow:0_0_10px_rgba(255,255,255,0.28)]">
                  {event.title}
                </h2>
              </div>
              <button type="button" onClick={onClose} aria-label="Close event details" className="rounded border border-white/35 px-3 py-1 text-xl leading-none text-white transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E100A4]">
                ×
              </button>
            </header>

            <div data-lenis-prevent className="min-h-0 overflow-y-auto overscroll-contain p-5">
              <div className="event-dialog-art"><img src={event.poster} width="1200" height="1599" alt=""/></div>
              <p id={descriptionId} className="mb-5 text-sm leading-relaxed text-white/80">
                {event.preview ? `Preview format: ${event.description} The schedule and rules below are illustrative.` : `Review the fee and event rules before paying. Payment happens in your UPI app; this site cannot verify a transaction.`}
              </p>
              <div className="event-dialog-facts"><p><span>Day</span> {event.day ?? "TBA"} · {event.time}</p><p><span>Venue</span> {event.venue}</p><p><span>Fee</span> {event.fee}</p></div>

              {canPay && event.payment ? (
                <div className="mb-6 grid gap-5 sm:grid-cols-[180px_1fr] sm:items-center">
                  <img src={event.payment.qrSrc} alt={`UPI payment QR code for ${event.title}`} className="mx-auto aspect-square w-44 bg-white object-contain p-2" />
                  <div className="min-w-0 space-y-3">
                    <p className="text-sm text-white/75">Payee: <strong className="text-white">{event.payment.payeeName}</strong></p>
                    <p className="break-all text-sm text-white/75">UPI ID: <strong className="text-white">{event.payment.upiId}</strong></p>
                    <button type="button" onClick={() => void copyUpiId(event.payment!.upiId)} className="rounded border border-[#E100A4] bg-[#C00083] px-4 py-2 text-sm font-bold text-white transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                      Copy UPI ID
                    </button>
                    <motion.p role="status" aria-live="polite" key={copyStatus} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} className="min-h-5 text-sm text-white/85">
                      {copyStatus === "copied" ? "UPI ID copied" : copyStatus === "error" ? "Copy unavailable; select the UPI ID above." : ""}
                    </motion.p>
                  </div>
                </div>
              ) : (
                <p className="mb-6 border border-white/25 p-3 text-sm text-white/75">Registration and payment details will appear after the official programme is published.</p>
              )}

              <h3 className="mb-2 text-base font-bold uppercase tracking-wide">Rules</h3>
              {event.rules.length > 0 ? (
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/80">
                  {event.rules.map((rule, index) => <li key={`${event.id}-rule-${index}`}>{rule}</li>)}
                </ul>
              ) : (
                <p className="text-sm text-white/70">Rules will be published when confirmed.</p>
              )}
            </div>
          </motion.section>
        </motion.div>
    </dialog>
  );
}
