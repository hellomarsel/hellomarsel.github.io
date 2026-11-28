import { ArrowUpRight, Globe } from '../ui/icons';
import { AnimatePresence, motion, animate, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Content, Language } from '../../types/content';
import { UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from '../../lib/motion';
import { NavigationLabel } from './NavigationLabel';
import { decodedImage } from '../../lib/image-readiness';

const sections = ['about', 'work', 'experience', 'pricing', 'testimonials', 'faq', 'contact'] as const;

export function DesktopNavigation({ ready, labels, alternateLabels, lang, logoUrl, scrolled, onLanguageChange, onNavigate }: {
  ready: boolean;
  labels: Content['nav'];
  alternateLabels: Content['nav'];
  lang: Language;
  logoUrl: string;
  scrolled: boolean;
  onLanguageChange: () => void;
  onNavigate: (target: HTMLElement, onComplete: () => void) => () => void;
}) {
  const [activeSection, setActiveSection] = useState('home');
  const [languageNotice, setLanguageNotice] = useState<{ language: Language; id: number } | null>(null);
  useEffect(() => {
    void decodedImage('/assets/navigation/emoji/flag-ru.png');
    void decodedImage('/assets/navigation/emoji/flag-gb.png');
  }, []);
  useEffect(() => {
    if (!languageNotice) return;
    const timer = window.setTimeout(() => setLanguageNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [languageNotice]);
  const noticeSequence = useRef(0);
  const changeLanguage = () => {
    setLanguageNotice({ language: lang === 'RU' ? 'EN' : 'RU', id: ++noticeSequence.current });
    onLanguageChange();
  };
  const pendingSection = useRef<string | null>(null);
  const cancelScroll = useRef<(() => void) | null>(null);
  const reduceMotion = useReducedMotion();
  const highlightedSection = activeSection;
  const showHighlight = sections.some(id => id !== 'contact' && id === activeSection);
  const linksRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const highlightX = useMotionValue(0);
  const highlightScale = useMotionValue(1);
  const highlightShown = useRef(false);
  const highlightAnimations = useRef<{ stop: () => void }[]>([]);
  useLayoutEffect(() => {
    const links = linksRef.current, pill = highlightRef.current;
    if (!links || !pill || !showHighlight) { highlightShown.current = false; return; }
    const measure = () => {
      const link = links.querySelector<HTMLAnchorElement>('[href="#' + activeSection + '"]');
      if (!link) return;
      const prior = pill.getBoundingClientRect(), host = links.getBoundingClientRect();
      highlightAnimations.current.forEach(animation => animation.stop());
      // Width is assigned once; only the inverse scale and translation animate.
      pill.style.width = link.offsetWidth + 'px';
      if (!highlightShown.current || reduceMotion) { highlightX.set(link.offsetLeft); highlightScale.set(1); }
      else {
        highlightX.set(prior.left - host.left);
        highlightScale.set(prior.width / link.offsetWidth);
        const transition = { duration: UI_MOTION.navigation, ease: UI_EASE };
        highlightAnimations.current = [animate(highlightX, link.offsetLeft, transition), animate(highlightScale, 1, transition)];
      }
      highlightShown.current = true;
    };
    measure(); const observer = new ResizeObserver(measure); observer.observe(links);
    return () => { observer.disconnect(); highlightAnimations.current.forEach(animation => animation.stop()); };
  }, [activeSection, lang, reduceMotion, showHighlight, highlightX, highlightScale]);

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    cancelScroll.current?.();
    pendingSection.current = id;
    setActiveSection(id);
    cancelScroll.current = onNavigate(target, () => {
      pendingSection.current = null;
      cancelScroll.current = null;
    });
  };

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (window.innerWidth < 768 || pendingSection.current) return;
      const marker = Math.max(120, window.innerHeight * 0.3);
      let current = 'home';
      for (const id of sections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= marker) current = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) current = 'contact';
      setActiveSection(current);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const interrupt = () => {
      if (!pendingSection.current) return;
      pendingSection.current = null;
      cancelScroll.current?.();
      cancelScroll.current = null;
        schedule();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interrupt();
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', interrupt, { passive: true, capture: true });
    window.addEventListener('touchstart', interrupt, { passive: true, capture: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', interrupt);
    return () => {
      cancelAnimationFrame(frame);
      cancelScroll.current?.();
      cancelScroll.current = null;
      pendingSection.current = null;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', interrupt, true);
      window.removeEventListener('touchstart', interrupt, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', interrupt);
    };
  }, [lang]);

  return (
    <div className={`desktop-navigation-shell hidden md:flex ${scrolled ? 'is-scrolled' : ''}`}>
      <motion.nav initial={{ opacity: 0, y: -18 }} animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : -18 }} transition={{ duration: reduceMotion ? 0 : UI_MOTION.reveal, delay: reduceMotion || !ready ? 0 : UI_MOTION.loaderExit, ease: UI_EASE }} className={`desktop-navigation ${scrolled ? 'is-scrolled' : ''}`} aria-label={lang === 'RU' ? 'Основная навигация' : 'Main navigation'}>
        <a href="#home" onClick={(event) => navigate(event, 'home')} className="desktop-navigation-logo" aria-label={lang === 'RU' ? 'На главную' : 'Back to top'} aria-current={activeSection === 'home' ? 'location' : undefined}>
          <img src={logoUrl} alt="" />
        </a>
        <span className="desktop-navigation-divider" aria-hidden="true" />
        <div ref={linksRef} className="desktop-navigation-links">
          <motion.span ref={highlightRef} className="desktop-navigation-highlight" aria-hidden="true" style={{ x: highlightX, scaleX: highlightScale, transformOrigin: 'left center' }} initial={{ opacity: 0 }} animate={{ opacity: showHighlight ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : .45, ease: UI_EASE_IN_OUT }} />
          {sections.filter((id) => id !== 'contact').map((id, index) => (
            <a key={id} href={`#${id}`} aria-label={labels[id]} onClick={(event) => navigate(event, id)} className="desktop-navigation-link" aria-current={activeSection === id ? 'location' : undefined} data-highlighted={highlightedSection === id}>
              <NavigationLabel text={labels[id]} alternateText={alternateLabels[id]} language={lang} delay={index * 0.018} />
            </a>
          ))}
        </div>
        <span className="desktop-navigation-divider" aria-hidden="true" />
        <button onClick={changeLanguage} className="desktop-navigation-language" title={lang === 'RU' ? 'Переключить на английский' : 'Переключить на русский'} aria-label={lang === 'RU' ? 'Переключить на английский' : 'Переключить на русский'}>
          <Globe size={20} />
        </button>
        <a href="#contact" aria-label={labels.contact} onClick={(event) => navigate(event, 'contact')} className="desktop-navigation-contact" aria-current={activeSection === 'contact' ? 'location' : undefined}>
          <NavigationLabel text={labels.contact} alternateText={alternateLabels.contact} language={lang} delay={0.1} /><ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </motion.nav>
      <div className="navigation-notice-anchor" role="status" aria-live="polite" aria-atomic="true">
        <AnimatePresence>
          {languageNotice && <motion.div key={languageNotice.id} className="navigation-language-notice"
            style={{ x: '-50%' }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -7 }} transition={{ duration: reduceMotion ? 0 : UI_MOTION.navigationLanguage, ease: UI_EASE_IN_OUT }}>
            <span>{languageNotice.language === 'RU' ? 'Язык:' : 'Language changed to'}</span>
            <img className="navigation-language-flag" src={`/assets/navigation/emoji/flag-${languageNotice.language === 'RU' ? 'ru' : 'gb'}.png`} alt="" width="24" height="24" />
            <strong>{languageNotice.language === 'RU' ? 'Русский' : 'English'}</strong>
          </motion.div>}
        </AnimatePresence>
      </div>
    </div>
  );
}
