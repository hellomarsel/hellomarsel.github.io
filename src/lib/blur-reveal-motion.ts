import type { Variants } from 'motion/react';
import { UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from './motion';

export function blurRevealMotion({ delay = 0, speedReveal = 1.5, speedSegment = 0.5, reduceMotion = false } = {}): { container: Variants; segment: Variants } {
  const stagger = reduceMotion ? 0 : 0.03 / Math.max(speedReveal, 0.1);
  return {
    container: {
      hidden: {},
      visible: { transition: { delayChildren: reduceMotion ? 0 : delay, staggerChildren: stagger } },
      exit: { transition: { staggerChildren: stagger * 0.65, staggerDirection: -1 } },
    },
    segment: {
      hidden: { opacity: 0, filter: reduceMotion ? 'blur(0px)' : 'blur(12px)', y: reduceMotion ? 0 : 10 },
      visible: {
        opacity: 1, filter: 'blur(0px)', y: 0,
        transition: { duration: reduceMotion ? 0 : UI_MOTION.hover / Math.max(speedSegment, 0.1), ease: UI_EASE },
      },
      exit: {
        opacity: 0, filter: reduceMotion ? 'blur(0px)' : 'blur(8px)', y: reduceMotion ? 0 : -5,
        transition: { duration: reduceMotion ? 0 : UI_MOTION.hover, ease: UI_EASE_IN_OUT },
      },
    },
  };
}
