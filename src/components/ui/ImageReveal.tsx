import { motion, useInView, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { UI_EASE, UI_MOTION } from '../../lib/motion';

export function ImageReveal({ src, alt, className }: { src?: string; alt: string; className: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const visible = useInView(frame, { once: true, amount: .2 });
  const reduced = useReducedMotion();
  // Observe the unmasked frame, since a fully clipped image cannot intersect.
  return <div ref={frame} className={className}>
    <motion.div className="absolute inset-0" initial={{ clipPath: reduced ? 'inset(0%)' : 'inset(0 0 100% 0)' }}
      animate={{ clipPath: visible || reduced ? 'inset(0%)' : 'inset(0 0 100% 0)' }} transition={{ duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE }}>
      <motion.img src={src} alt={alt} loading="eager" decoding="async" referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover" initial={{ scale: reduced ? 1 : 1.06 }}
        animate={{ scale: visible || reduced ? 1 : 1.06 }} transition={{ duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE }} />
    </motion.div>
  </div>;
}
