import { ChevronDown } from '../ui/icons';
import { motion, useReducedMotion } from 'motion/react';
import { memo, useId, useState } from 'react';

import { AccordionReveal } from '../ui/AccordionReveal';
import { FadeInProps } from '../../types/animation';
import { UI_EASE, UI_MOTION } from '../../lib/motion';
import { fixDanglingPrepositions } from '../../utils/typography';

export const FAQItem = memo(({ item, index, fadeIn, onPriceListClick }: { item: { question: string; answer: string }; index: number; fadeIn: FadeInProps; onPriceListClick?: (scrollToExtras?: boolean) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const reduced = useReducedMotion();
  const id = useId();

  return (
    <motion.div 
      {...fadeIn}
      transition={{ ...fadeIn.transition, delay: reduced ? 0 : index * UI_MOTION.stagger }}
      className="relative overflow-hidden border-b border-white/10 last:border-b-0"
    >
      <button id={id + '-question'} aria-controls={id + '-answer'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(previous => !previous)}
        className="w-full py-5 md:py-6 flex justify-between items-center group text-left gap-8"
      >
        <span className="faq-question group-hover:text-white transition-colors duration-300">
          {fixDanglingPrepositions(item.question)}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: reduced ? 0 : UI_MOTION.accordion, ease: UI_EASE }}
          className="text-muted group-hover:text-white transition-colors flex-shrink-0"
        >
          <ChevronDown size={22} strokeWidth={1} />
        </motion.div>
      </button>
      <AccordionReveal open={isOpen} id={id + '-answer'} labelledBy={id + '-question'}>
        <p className="section-description pb-8 max-w-4xl">{renderAnswerWithLinks(item.answer, onPriceListClick)}</p>
      </AccordionReveal>
    </motion.div>
  );
});

FAQItem.displayName = 'FAQItem';

const renderAnswerWithLinks = (text: string, onPriceListClick?: (scrollToExtras?: boolean) => void) => {
  if (!onPriceListClick) return fixDanglingPrepositions(text);
  
  const ruTarget = "подробнее в прайсе";
  const enTarget = "more details in the price list";
  
  let target = "";
  if (text.includes(ruTarget)) {
    target = ruTarget;
  } else if (text.includes(enTarget)) {
    target = enTarget;
  }
  
  if (!target) return fixDanglingPrepositions(text);
  
  const shouldScrollToExtras = text.toLowerCase().includes("исходник") || text.toLowerCase().includes("source");
  const parts = text.split(target);
  return (
    <>
      {fixDanglingPrepositions(parts[0])}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPriceListClick(shouldScrollToExtras);
        }}
        className="underline text-white/90 hover:text-white transition-colors cursor-pointer font-medium underline-offset-4 decoration-white/35 hover:decoration-white"
      >
        {fixDanglingPrepositions(target)}
      </button>
      {fixDanglingPrepositions(parts[1])}
    </>
  );
};
