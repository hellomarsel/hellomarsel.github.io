import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from '../../lib/motion';
import { CoffeeCounter } from './CoffeeCounter';

export function RollingStat({ value, index, active }: { value: string; index: number; active: boolean }) {
  const reduced = useReducedMotion();
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!active || started || reduced) return;
    const timer = setTimeout(() => setStarted(true), index * (UI_MOTION.counter + UI_MOTION.counterGap) * 1000);
    return () => clearTimeout(timer);
  }, [active, index, reduced, started]);
  const showValue = !!reduced || started;
  return <span className="stat-counter" data-stat-counter data-stat-order={index} data-stat-started={showValue}>
    <span className="sr-only">{value}</span>
    {value === '∞' ? <CoffeeCounter started={showValue} /> : [...value].map((char, digitIndex) => {
      if (char === '+' || reduced) return <span key={digitIndex} aria-hidden="true">{char}</span>;
      if (!/\d/.test(char)) return <span key={digitIndex} className="stat-counter-symbol" aria-hidden="true">
        <span className="stat-counter-measure">{char}</span>
        <motion.span initial={false} animate={{ opacity: showValue ? 0 : 1 }} transition={{ duration: .18, ease: UI_EASE }}>0</motion.span>
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: showValue ? 1 : 0 }} transition={{ duration: .18, ease: UI_EASE }}>{char}</motion.span>
      </span>;
      const digit = Number(char), steps = 10 + digit;
      // The last row is zero: all columns start at 0 and finish at their own digit.
      return <span key={digitIndex} className="stat-counter-digit" aria-hidden="true">
        <motion.span className="stat-counter-reel" initial={{ y: -steps * 1.25 + 'em' }} animate={{ y: started ? 0 : -steps * 1.25 + 'em' }}
          transition={{ duration: UI_MOTION.counter, ease: UI_EASE_IN_OUT }}>
          {Array.from({ length: steps + 1 }, (_, i) => <span key={i}>{(digit - i + steps * 10) % 10}</span>)}
        </motion.span>
      </span>;
    })}
  </span>;
}
