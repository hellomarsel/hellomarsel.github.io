import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { RoadmapItem } from '../../types/content';
import { usePhoneViewport } from '../../hooks/usePhoneViewport';
import { mobileImage } from '../../lib/mobile-images';
import { HeadingText } from '../ui/HeadingText';
import { UI_EASE, UI_MOTION } from '../../lib/motion';
import '../../styles/mobile-experience.css';

const colors = ['#2f794f', '#ffd100', '#3116fb', '#ffffff'];

export function MobileExperience({ items, label }: { items: RoadmapItem[]; label: string }) {
  const phone = usePhoneViewport();
  const reduceMotion = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!phone || !element) return;
    const cards = [...element.querySelectorAll<HTMLElement>('[data-mobile-experience-card]')];
    let target = 0;
    let gesture: { y: number; top: number; delta: number; captured: boolean } | null = null;
    let wheelTimer: ReturnType<typeof setTimeout> | undefined;
    let wheelBusy = false;
    const alignPage = (delta: number) => {
      const top = element.getBoundingClientRect().top;
      if (Math.abs(top) <= 2) return false;
      const distance = delta > 0 && top > 0 ? Math.min(delta, top) : delta < 0 && top < 0 ? Math.max(delta, top) : delta;
      window.scrollBy({ top: distance, behavior: 'instant' });
      return true;
    };
    const goTo = (index: number) => {
      target = Math.max(0, Math.min(cards.length - 1, index));
      element.scrollTo({ top: cards[target].offsetTop, behavior: reduceMotion ? 'instant' : 'smooth' });
    };
    const canMove = (direction: number) => direction > 0 ? target < cards.length - 1 : target > 0;
    const start = (event: TouchEvent) => {
      if (event.touches.length !== 1) { gesture = null; return; }
      target = cards.reduce((best, card, index) => Math.abs(element.scrollTop - card.offsetTop) < Math.abs(element.scrollTop - cards[best].offsetTop) ? index : best, 0);
      gesture = { y: event.touches[0].clientY, top: element.scrollTop, delta: 0, captured: false };
    };
    const move = (event: TouchEvent) => {
      if (!gesture || event.touches.length !== 1) return;
      gesture.delta = gesture.y - event.touches[0].clientY;
      if (!gesture.captured && Math.abs(gesture.delta) < 5) return;
      if (!gesture.captured && event.cancelable && alignPage(gesture.delta)) {
        event.preventDefault();
        gesture.y = event.touches[0].clientY;
        gesture.delta = 0;
        return;
      }
      // At the first and last screen a swipe can continue into the surrounding page.
      if (!gesture.captured && !canMove(Math.sign(gesture.delta))) return;
      if (!event.cancelable) return;
      event.preventDefault();
      gesture.captured = true;
      element.dataset.swiping = 'true';
      element.scrollTop = gesture.top + gesture.delta * .65;
    };
    const end = (event: TouchEvent) => {
      const finished = gesture;
      gesture = null;
      delete element.dataset.swiping;
      if (!finished?.captured) return;
      const direction = event.type !== 'touchcancel' && Math.abs(finished.delta) >= 35 ? Math.sign(finished.delta) : 0;
      goTo(target + direction);
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX) || !event.deltaY) return;
      if (alignPage(event.deltaY)) { event.preventDefault(); return; }
      const direction = Math.sign(event.deltaY);
      if (!wheelBusy && !canMove(direction)) return;
      event.preventDefault();
      clearTimeout(wheelTimer);
      if (!wheelBusy) { wheelBusy = true; goTo(target + direction); }
      wheelTimer = setTimeout(() => { wheelBusy = false; }, 220);
    };
    element.addEventListener('touchstart', start, { passive: true });
    element.addEventListener('touchmove', move, { passive: false });
    element.addEventListener('touchend', end);
    element.addEventListener('touchcancel', end);
    element.addEventListener('wheel', wheel, { passive: false });
    return () => {
      clearTimeout(wheelTimer);
      delete element.dataset.swiping;
      element.removeEventListener('touchstart', start);
      element.removeEventListener('touchmove', move);
      element.removeEventListener('touchend', end);
      element.removeEventListener('touchcancel', end);
      element.removeEventListener('wheel', wheel);
    };
  }, [phone, items, reduceMotion]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const cards = [...element.querySelectorAll<HTMLElement>('[data-mobile-experience-card]')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        (entry.target as HTMLElement).dataset.active = String(entry.intersectionRatio >= .5);
      });
    }, { root: phone ? element : null, threshold: [0, .5, 1] });
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [items, phone]);

  return <div ref={root} id="mobile-experience-blocks" className="mobile-experience" tabIndex={phone ? 0 : undefined}
    role="region" aria-label="Experience" data-lenis-prevent={phone ? '' : undefined}>
    {items.map((item, index) => <motion.article initial={phone || reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }}
      transition={{ duration: phone || reduceMotion ? 0 : UI_MOTION.reveal, ease: UI_EASE }} key={item.year + '-' + index}
      className="mobile-experience-card" data-mobile-experience-card
      style={{ '--experience-color': colors[index % colors.length], '--experience-ink': index % 4 === 3 ? '#000000' : index % 4 === 1 ? '#202020' : '#ffffff' } as CSSProperties}>
      {phone && <p className="mobile-experience-label">{label}</p>}
      <div className="mobile-experience-meta"><span>{item.year}</span><span>{item.company}</span></div>
      <div className="mobile-experience-copy">
        <h3><HeadingText text={item.title} wrap /></h3>
        <p className="mobile-experience-description">{item.description}</p>
      </div>
      {phone && item.image && <img className="mobile-experience-art" src={mobileImage(item.image)} alt="" width={720} height={720}
        loading="lazy" decoding="async" draggable={false} />}
    </motion.article>)}
  </div>;
}
