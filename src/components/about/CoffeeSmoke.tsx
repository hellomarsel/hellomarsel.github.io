import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { UI_EASE_IN_OUT } from '../../lib/motion';

const wisps = [
  { path: 'M44 117C27 101 62 88 44 69C25 49 60 32 43 9', x: [0, -4, 5, 9], width: 7, delay: 0, duration: 3.8 },
  { path: 'M57 118C75 98 39 87 59 66C78 46 44 30 62 5', x: [0, 6, -3, -8], width: 9, delay: .7, duration: 4.4 },
  { path: 'M49 116C67 102 33 83 50 65C66 47 34 26 49 4', x: [-18, -22, -16, -19], width: 5, delay: 1.35, duration: 4.1 },
];

/** The shared heat value controls emission and the final fade; nothing runs once the number is cold. */
export function CoffeeSmoke({ heat }: { heat: MotionValue<number> }) {
  const gradient = 'coffee-vapor-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hot = useRef(heat.get() > .001);
  const [emitting, setEmitting] = useState(hot.current);
  const reveal = useMotionValue(0);
  const opacity = useTransform(() => Math.max(0, heat.get()) * .68 * reveal.get());
  useMotionValueEvent(heat, 'change', value => {
    const next = value > .001;
    if (next !== hot.current) { hot.current = next; setEmitting(next); }
  });
  useEffect(() => {
    // Ease into emission independently of the fast number acceleration; cooling still controls the fade-out.
    const animation = animate(reveal, emitting ? 1 : 0, { duration: emitting ? 1.2 : .5, ease: UI_EASE_IN_OUT });
    return () => animation.stop();
  }, [emitting, reveal]);

  return <motion.svg className="coffee-counter-smoke" data-coffee-smoke data-emitting={emitting}
    viewBox="0 0 100 120" fill="none" aria-hidden="true" style={{ opacity }}>
    <defs>
      <linearGradient id={gradient} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#dce5ed" stopOpacity="0" />
        <stop offset=".2" stopColor="#dce5ed" stopOpacity=".72" />
        <stop offset=".58" stopColor="#e8edf2" stopOpacity=".48" />
        <stop offset="1" stopColor="#e8edf2" stopOpacity="0" />
      </linearGradient>
    </defs>
    {emitting && wisps.map((wisp, index) => <motion.path key={index} d={wisp.path} stroke={`url(#${gradient})`}
      strokeWidth={wisp.width} strokeLinecap="round" initial={{ opacity: 0, x: wisp.x[0], y: 12, scaleX: .72 }}
      animate={{ opacity: [0, .46, .28, 0], x: wisp.x, y: [12, 0, -18, -40], scaleX: [.72, .9, 1.12, 1.28] }}
      transition={{ duration: wisp.duration, delay: wisp.delay, times: [0, .28, .64, 1], repeat: Infinity, ease: UI_EASE_IN_OUT }} />)}
  </motion.svg>;
}
