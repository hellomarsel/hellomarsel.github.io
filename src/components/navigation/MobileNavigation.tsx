import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';
import { UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from '../../lib/motion';
import { pageScrollY } from '../../lib/mobile-scroll-lock';
import { ArrowUpRight, Menu, X } from '../ui/icons';
import { NavigationLabel } from './NavigationLabel';
import type { Language } from '../../types/content';

export function MobileNavigation({ ready, logoUrl, lang, contactLabel, alternateContactLabel, isOpen, onToggle, onNavigate }: {
  ready: boolean;
  logoUrl: string;
  lang: Language;
  contactLabel: string;
  alternateContactLabel: string;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  const [destination, setDestination] = useState<'top' | 'bottom'>('top');
  const [placement, setPlacement] = useState<'top' | 'bottom'>('top');
  const dock = useRef<'top' | 'bottom'>('top');
  const controls = useAnimationControls();
  const reduced = useReducedMotion();
  const introduced = useRef(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (isOpen || window.innerWidth >= 768) return;
      const hero = document.getElementById('home');
      if (!hero) return;
      const y = pageScrollY();
      const heroBottom = hero.getBoundingClientRect().bottom + y;
      // A small dead band prevents repeated transitions at the hero boundary.
      setDestination(current => y > heroBottom + 12 ? 'bottom' : y < heroBottom - 12 ? 'top' : current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    const observer = new ResizeObserver(schedule);
    const hero = document.getElementById('home');
    if (hero) observer.observe(hero);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('mobile:overlay-change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('mobile:overlay-change', schedule);
    };
  }, [isOpen, lang]);
  useEffect(() => {
    let cancelled = false;
    const transition = { duration: reduced ? 0 : UI_MOTION.accordion, ease: UI_EASE_IN_OUT };
    const move = async () => {
      if (!ready) { controls.set({ opacity: 0, y: -18 }); return; }
      if (!introduced.current) {
        introduced.current = true;
        await controls.start({ opacity: 1, y: 0, transition: { duration: reduced ? 0 : UI_MOTION.reveal, delay: reduced ? 0 : UI_MOTION.loaderExit, ease: UI_EASE } });
        return;
      }
      const direction = dock.current === 'top' ? -1 : 1;
      if (isOpen) {
        await controls.start({ opacity: 0, y: direction * 16, transition });
        return;
      }
      if (dock.current !== destination) {
        await controls.start({ opacity: 0, y: direction * 28, transition: { ...transition, duration: reduced ? 0 : UI_MOTION.close } });
        if (cancelled) return;
        dock.current = destination;
        setPlacement(destination);
        // Change the anchor while invisible, retaining the same pill and blur layer.
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        if (cancelled) return;
        controls.set({ opacity: 0, y: destination === 'top' ? -24 : 24 });
      }
      if (!cancelled) await controls.start({ opacity: 1, y: 0, transition });
    };
    void move();
    return () => { cancelled = true; controls.stop(); };
  }, [destination, isOpen, reduced, controls, ready]);
  return <header className="mobile-navigation-shell md:hidden" data-placement={placement}
    data-menu-open={isOpen} aria-hidden={isOpen || !ready} inert={isOpen || !ready}
    >
    <motion.nav initial={{ opacity: 0, y: -18 }} animate={controls} className="mobile-navigation" aria-label={lang === 'RU' ? 'Основная навигация' : 'Main navigation'}>
      <a className="desktop-navigation-logo" href="#home" onClick={event => onNavigate(event, 'home')} aria-label={lang === 'RU' ? 'На главную' : 'Back to top'}>
        <img src={logoUrl} alt="" />
      </a>
      <a className="desktop-navigation-contact" href="#contact" onClick={event => onNavigate(event, 'contact')} aria-label={contactLabel}>
        <NavigationLabel text={contactLabel} alternateText={alternateContactLabel} language={lang} />
        <ArrowUpRight size={16} />
      </a>
      <span className="desktop-navigation-divider" aria-hidden="true" />
      <button type="button" className="mobile-navigation-toggle" onClick={onToggle} aria-expanded={isOpen} aria-controls="mobile-menu" aria-label={lang === 'RU' ? (isOpen ? 'Закрыть меню' : 'Открыть меню') : (isOpen ? 'Close menu' : 'Open menu')}>
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
    </motion.nav>
  </header>;
}
