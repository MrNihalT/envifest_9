import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ParallaxLayerProps {
  children: ReactNode;
  /** 0 is static; positive and negative values move in opposite directions. */
  speed?: number;
  className?: string;
}

export function ParallaxLayer({ children, speed = 0.2, className }: ParallaxLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion() === true;

  useGSAP(
    () => {
      const layer = layerRef.current;
      if (!layer || reducedMotion || speed === 0) return;

      gsap.to(layer, {
        yPercent: speed * 20,
        ease: "none",
        scrollTrigger: {
          trigger: layer.parentElement ?? layer,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    },
    { scope: layerRef, dependencies: [speed, reducedMotion], revertOnUpdate: true },
  );

  return (
    <div ref={layerRef} data-speed={speed} className={className}>
      {children}
    </div>
  );
}
