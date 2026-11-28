import { useLayoutEffect, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { UI_EASE } from '../../lib/motion';

// Keep the answer in normal flow: its grid row grows without scaling borders
// or pulling the following section into a separate projection animation.
export function AccordionReveal({ open, id, labelledBy, className = '', children }: {
  open: boolean; id?: string; labelledBy?: string; className?: string; children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const [hasOpened, setHasOpened] = useState(open);
  const y = useMotionValue(10);
  const opacity = useMotionValue(0);
  useLayoutEffect(() => {
    if (open) setHasOpened(true);
    // Closed sections do not need two animations (or a full hidden subtree) on mount.
    if (!open && opacity.get() === 0) { y.set(reduced ? 0 : 10); return; }
    // Reopen from below only after fully hidden. Interrupted transitions keep their current position.
    if (open && opacity.get() < .01) y.set(reduced ? 0 : 10);
    const transition = { duration: reduced ? 0 : open ? .36 : .2, ease: UI_EASE };
    const animations = [animate(y, reduced || open ? 0 : -10, transition), animate(opacity, open ? 1 : 0, transition)];
    return () => animations.forEach(animation => animation.stop());
  }, [open, reduced, y, opacity]);
  return <div id={id} className={'accordion-reveal ' + className} data-open={open} aria-hidden={!open} inert={!open} role="region" aria-labelledby={labelledBy}>
    <div className="accordion-reveal-clip"><motion.div className="accordion-reveal-ink" style={{ y, opacity }}>{open || hasOpened ? children : null}</motion.div></div>
  </div>;
}
