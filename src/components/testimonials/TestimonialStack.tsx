import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { memo, useState } from 'react';
import type { Language, Testimonial } from '../../types/content';
import { UI_EASE, UI_MOTION, UI_SPRING } from '../../lib/motion';
import { usePhoneViewport } from '../../hooks/usePhoneViewport';
import { fixDanglingPrepositions } from '../../utils/typography';

export const TestimonialStack = memo(({ testimonials, lang = 'EN' }: { testimonials: Testimonial[]; lang?: Language }) => {
  const [{ index, direction, revision }, setPage] = useState({ index: 0, direction: 1, revision: 0 });
  const reduced = useReducedMotion();
  const phone = usePhoneViewport();
  const paginate = (exitDirection: number) => {
    if (testimonials.length < 2) return;
    // Both swipe directions advance; only the outgoing card follows the gesture.
    setPage(current => ({ index: (current.index + 1) % testimonials.length, direction: exitDirection, revision: current.revision + 1 }));
  };
  const handleDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    const threshold = phone ? 50 : 100;
    if (info.offset.x > threshold) paginate(-1);
    else if (info.offset.x < -threshold) paginate(1);
  };

  if (!testimonials.length) return null;
  const active = testimonials[index % testimonials.length];
  return <motion.div initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE }} className="relative h-[400px] md:h-[450px] w-full flex items-center justify-center" data-review-card>
    {/* Rear cards only settle within the stack. Only the front card owns a swipe exit. */}
    {[1, 2].filter(offset => offset < testimonials.length).map(offset => <motion.div key={offset}
      aria-hidden="true" initial={false} animate={{ x: offset * (phone ? 3 : 10), y: offset * (phone ? 15 : 20), scale: 1 - offset * .05, rotate: offset * 2 }}
      transition={reduced ? { duration: 0 } : UI_SPRING} style={{ zIndex: 10 - offset }}
      className={cardClassName + ' pointer-events-none'}>
      <div className="testimonial-shade" style={{ opacity: offset * .18 }} />
      <ReviewContent testimonial={testimonials[(index + offset) % testimonials.length]} lang={lang} />
    </motion.div>)}
    <AnimatePresence initial={false} custom={direction}>
      <SwipeReview key={revision} testimonial={active} lang={lang} direction={direction} phone={phone} reduced={!!reduced} onDragEnd={handleDragEnd} />
    </AnimatePresence>
    <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex gap-2">
      {testimonials.map((_, i) => <button key={i} aria-label={`Review ${i + 1}`} aria-current={i === index ? 'true' : undefined} onClick={() => { if (i !== index) setPage(current => ({ index: i, direction: i > current.index ? 1 : -1, revision: current.revision + 1 })); }} className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${i === index ? 'bg-white' : 'bg-white/20'}`} />)}
    </div>
  </motion.div>;
});
TestimonialStack.displayName = 'TestimonialStack';

const cardClassName = 'testimonial-card absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-full md:w-[500px] border border-white/10 rounded-3xl p-6 sm:p-7 md:p-10 flex flex-col justify-between select-none shadow-2xl';

function SwipeReview({ testimonial, lang, direction, phone, reduced, onDragEnd }: {
  testimonial: Testimonial; lang: Language; direction: number; phone: boolean; reduced: boolean;
  onDragEnd: (_: unknown, info: { offset: { x: number } }) => void;
}) {
  const present = useIsPresent();
  return <motion.div custom={direction} initial="enter" animate="center" exit="exit"
    variants={{
      // Both gestures reveal the next card from its existing position in the stack.
      enter: { x: reduced ? 0 : phone ? 3 : 10, y: reduced ? 0 : phone ? 15 : 20, scale: reduced ? 1 : .95, opacity: 1, rotate: reduced ? 0 : 2, zIndex: 30 },
      center: { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0, zIndex: 30 },
      // Both exits use the same layer and timing. Only horizontal travel/tilt are mirrored.
      exit: (d: number) => ({ x: reduced ? 0 : d > 0 ? -500 : 500, y: 0, scale: 1, opacity: reduced ? 0 : [1, 1, 0], rotate: reduced ? 0 : d > 0 ? -4 : 4, zIndex: 40,
        transition: { duration: reduced ? 0 : UI_MOTION.close, times: [0, .85, 1], ease: UI_EASE } }),
    }}
    data-review-active={present} data-review-name={testimonial.name}
    drag={present ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={phone ? .9 : .7} dragMomentum={false}
    onDragEnd={(event, info) => { if (present) onDragEnd(event, info); }}
    whileDrag={{ scale: phone ? 1 : 1.02, rotate: 0 }} transition={reduced ? { duration: 0 } : UI_SPRING}
    style={{ pointerEvents: present ? 'auto' : 'none', touchAction: 'pan-y', willChange: reduced ? 'auto' : 'transform' }}
    className={cardClassName + ' shadow-white/5'}>
    <motion.div aria-hidden="true" className="testimonial-shade" initial={{ opacity: reduced ? 0 : .18 }} animate={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : UI_MOTION.hover, ease: UI_EASE }} />
    <ReviewContent testimonial={testimonial} lang={lang} />
  </motion.div>;
}

function ReviewContent({ testimonial, lang }: { testimonial: Testimonial; lang: Language }) {
  return <>
    <div className="text-[18px] md:text-xl font-light italic leading-relaxed text-white/95">{lang === 'RU' ? '«' : '"'}{fixDanglingPrepositions(testimonial.text || '')}{lang === 'RU' ? '»' : '"'}</div>
    <div className="flex items-center justify-between"><div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-lg">{testimonial.name[0]}</div>
      <div><div className="font-bold text-base">{testimonial.name}</div><div className="text-[10px] text-muted uppercase tracking-widest">{testimonial.role}</div></div>
    </div></div>
  </>;
}
