import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useState } from 'react';
import { UI_EASE, UI_EASE_IN_OUT } from '../../lib/motion';
import { CoffeeSmoke } from './CoffeeSmoke';

const sequence = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
  10, 18, 29, 41, 54, 68, 79, 88, 99,
  100, 128, 176, 247, 359, 486, 638, 792, 914, 999, '∞'];

/** A one-time acceleration through one, two and three digits, then a quiet infinity. */
export function CoffeeCounter({ started }: { started: boolean }) {
  const reduced = useReducedMotion();
  const count = useMotionValue(0);
  const heat = useMotionValue(0);
  const [digits, setDigits] = useState(1);
  const [finished, setFinished] = useState(false);
  useMotionValueEvent(count, 'change', row => {
    const value = sequence[Math.min(sequence.length - 1, Math.round(row))];
    setDigits(typeof value === 'number' ? value < 10 ? 1 : value < 100 ? 2 : 3 : 3);
    heat.set(Math.max(0, Math.min(1, (row - 14) / 8)));
  });
  // Move a complete number per row so three fast reels never fragment into unrelated glyphs.
  const y = useTransform(count, row => `${-(sequence.length - 1 - row) * 1.25}em`);
  const color = useTransform(heat, [0, 1], ['#ffffff', '#ff5147']);
  // Apply the glow after clipping the reel, so its soft edges never become a red rectangle.
  const glow = useTransform(heat, value => `drop-shadow(0 0 ${value * 10}px rgba(255, 50, 35, ${value * .75}))`);

  useEffect(() => {
    if (reduced) { heat.set(0); return; }
    if (!started) return;
    let alive = true;
    const animations: { stop: () => void }[] = [];
    const run = async () => {
      // Infinity is the final row of this same reel: no fade, pop or scale swap at 999.
      const spin = animate(count, [0, sequence.length - 2, sequence.length - 1], {
        duration: 1.9, times: [0, .78, 1], ease: [[.42, 0, .8, .5], UI_EASE],
      });
      animations.push(spin); await spin;
      if (!alive) return;
      setFinished(true);
      animations.push(animate(heat, 0, { duration: 4, delay: 1, ease: UI_EASE_IN_OUT }));
    };
    void run();
    return () => { alive = false; animations.forEach(animation => animation.stop()); };
  }, [started, reduced, count, heat]);

  return <motion.span className="coffee-counter" data-coffee-phase={reduced || finished ? 'infinity' : digits} aria-hidden="true" style={{ color, filter: glow }}>
    {reduced ? <span className="coffee-counter-infinity">∞</span> : <span className="coffee-counter-numbers">
      <motion.span className="stat-counter-reel" style={{ y }}>
        {[...sequence].reverse().map(value => <span key={value}>{value}</span>)}
      </motion.span>
    </span>}
    {!reduced && <CoffeeSmoke heat={heat} />}
  </motion.span>;
}
