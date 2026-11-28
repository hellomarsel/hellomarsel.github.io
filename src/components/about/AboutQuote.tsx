import { motion, useReducedMotion } from 'motion/react';
import { UI_EASE, UI_MOTION } from '../../lib/motion';
import { fixDanglingPrepositions } from '../../utils/typography';

export function AboutQuote({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const copy = fixDanglingPrepositions(text);
  const lines = copy.match(/^(.+?[.,])\s+((?:Design\b|а\s+то,).+)$/u);
  return <motion.div initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE }} className="about-quote">
    <span className="about-quote-mark about-quote-opening" aria-hidden="true">“</span>
    <p className="about-quote-text">{lines ? <><span>{lines[1]}</span>{' '}<span>{lines[2]}</span></> : copy}</p>
    <span className="about-quote-mark about-quote-closing" aria-hidden="true">”</span>
  </motion.div>;
}
