import { motion, useReducedMotion } from 'motion/react';
import { cloneElement, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { HeadingText } from './HeadingText';
import { revealVariants, UI_MOTION } from '../../lib/motion';
import { usePhoneViewport } from '../../hooks/usePhoneViewport';
import { fixDanglingPrepositions } from '../../utils/typography';

export function SectionHeading({ label, title, children }: { label: string; title: ReactNode; children: ReactNode }) {
  const reduced = useReducedMotion();
  const phone = usePhoneViewport();
  const reveal = revealVariants(!!reduced, !phone);
  return <motion.header className="section-heading" initial="hidden" whileInView="visible" viewport={{ once: true, amount: .15 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: reduced ? 0 : UI_MOTION.stagger } } }}>
    <motion.h2 className="section-label" variants={reveal}>{fixDanglingPrepositions(label)}</motion.h2>
    <h3 className="section-title">{typeof title === 'string' ? <HeadingText text={title} reveal /> : isValidElement(title) && title.type === HeadingText ? cloneElement(title as ReactElement<ComponentProps<typeof HeadingText>>, { reveal: true }) : title}</h3>
    <motion.p className="section-description" variants={reveal}>{typeof children === 'string' ? fixDanglingPrepositions(children) : children}</motion.p>
  </motion.header>;
}
