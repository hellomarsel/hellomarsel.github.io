import { motion, useReducedMotion } from 'motion/react';
import { blurRevealMotion } from '../../lib/blur-reveal-motion';

export function BlurReveal({ children, className, delay = 0, speedReveal = 1.5, speedSegment = 0.5, onAnimationComplete }: {
  children: string;
  className?: string;
  delay?: number;
  speedReveal?: number;
  speedSegment?: number;
  onAnimationComplete?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const variants = blurRevealMotion({ delay, speedReveal, speedSegment, reduceMotion: !!reduceMotion });

  return (
    <motion.span className={className} initial="hidden" animate="visible" variants={variants.container} onAnimationComplete={(state) => { if (state === 'visible') onAnimationComplete?.(); }}>
      <span className="sr-only">{children}</span>
      {Array.from(children).map((character, index) => (
        <motion.span key={index} aria-hidden="true" className="inline-block whitespace-pre" variants={variants.segment}>
          {character}
        </motion.span>
      ))}
    </motion.span>
  );
}
