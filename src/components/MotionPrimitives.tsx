import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const SPRING_SWAP = { type: 'spring' as const, duration: 0.3, bounce: 0 };
export const SPRING_INDICATOR = { type: 'spring' as const, duration: 0.4, bounce: 0 };
export const SPRING_PANEL = { type: 'spring' as const, duration: 0.45, bounce: 0 };

/**
 * Measures an inner wrapper with ResizeObserver and animates the outer height
 * smoothly so accordions never snap on height: auto.
 */
export function AnimatedHeight({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    const update = () => setMeasuredHeight(el.offsetHeight);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  return (
    <motion.div
      initial={false}
      animate={{
        height: open ? measuredHeight : 0,
        opacity: open ? 1 : 0,
      }}
      transition={
        prefersReduced
          ? { duration: 0.12, ease: 'easeOut' }
          : {
              height: { duration: open ? 0.24 : 0.16, ease: 'easeOut' },
              opacity: { duration: open ? 0.18 : 0.12, ease: 'easeOut' },
            }
      }
      style={{ overflow: 'hidden' }}
      aria-hidden={!open}
    >
      <div ref={innerRef}>{children}</div>
    </motion.div>
  );
}

/**
 * Contextual icon cross-fade per better-motion spec:
 * scale 0.25 -> 1, opacity 0 -> 1, blur 4px -> 0px, spring 0.3 bounce 0.
 * Branches on useReducedMotion() to replace filter & scale with opacity cross-fade.
 */
export function IconSwap({
  iconKey,
  children,
  className = 'inline-flex items-center justify-center',
}: {
  iconKey: string;
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <span className={`relative ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={iconKey}
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
          }
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, scale: 1, filter: 'blur(0px)' }
          }
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
          }
          transition={prefersReduced ? { duration: 0.15, ease: 'easeOut' } : SPRING_SWAP}
          className="inline-flex items-center justify-center"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
