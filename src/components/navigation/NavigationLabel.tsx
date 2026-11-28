import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { UI_EASE_IN_OUT, UI_MOTION } from '../../lib/motion';

export function NavigationLabel({ text, alternateText, language, delay = 0 }: {
  text: string;
  alternateText: string;
  language: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <span className="navigation-label" aria-hidden="true">
      {/* Reserve both translations so switching never jolts the capsule width. */}
      <span className="navigation-label-measure">{text}</span>
      <span className="navigation-label-measure">{alternateText}</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={language}
          className="navigation-label-text"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14, filter: reduceMotion ? 'none' : 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: reduceMotion ? 'none' : 'blur(0px)' }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -14, filter: reduceMotion ? 'none' : 'blur(3px)', transition: { duration: reduceMotion ? 0 : UI_MOTION.navigationLanguage, ease: UI_EASE_IN_OUT } }}
          transition={{ duration: reduceMotion ? 0 : .5, delay: reduceMotion ? 0 : delay, ease: UI_EASE_IN_OUT }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
