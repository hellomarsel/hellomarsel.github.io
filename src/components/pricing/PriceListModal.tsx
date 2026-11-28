import Lenis from '@studio-freight/lenis';
import { AccordionReveal } from '../ui/AccordionReveal';
import { usePhoneViewport } from '../../hooks/usePhoneViewport';
import { HeadingText } from '../ui/HeadingText';
import { ArrowUpRight, Check, ChevronDown, X } from '../ui/icons';
import { AnimatePresence, motion } from 'motion/react';
import { memo, startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ASSETS, priceData } from '../../data/site-content';
import type { Language } from '../../types/content';
import { useModalBackdrop } from '../../hooks/useModalBackdrop';
import { UI_EASE, UI_MOTION, languageMotion, sheetMotion, ANCHOR_EASE, anchorDuration } from '../../lib/motion';
import { fixDanglingPrepositions, formatDisplayCopy } from '../../utils/typography';
import '../../styles/price-page.css';

function PriceDialog({ dialogRef, children, open, hidden }: { dialogRef: RefObject<HTMLDivElement | null>; children: ReactNode; open: boolean; hidden: boolean }) {
  return <div ref={dialogRef} className="price-dialog" inert={!open} aria-hidden={!open} data-hidden={hidden}
    role="dialog" aria-modal="true" aria-labelledby="price-list-title">{children}</div>;
}

function PriceSheet({ children, reduced, open, onHidden }: { children: ReactNode; reduced: boolean; open: boolean; onHidden: (hidden: boolean) => void }) {
  const [settled, setSettled] = useState(reduced);
  const sheet = sheetMotion(reduced);
  return <motion.div className="price-page-window" data-settled={settled && open} initial={sheet.initial}
    animate={open ? sheet.animate : sheet.exit} transition={sheet.transition}
    onAnimationComplete={() => { setSettled(open); onHidden(!open); }}>
    {children}
  </motion.div>;
}

export const PriceListModal = memo(({ isOpen, onClose, lang, setLang, contactHref, scrollToExtras }: {
  isOpen: boolean; onClose: () => void; lang: Language; setLang: (language: Language) => void;
  contactHref: string; scrollToExtras?: boolean;
}) => {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [prepared, setPrepared] = useState(isOpen);
  const [sheetHidden, setSheetHidden] = useState(!isOpen);
  useLayoutEffect(() => { if (isOpen) { setPrepared(true); setSheetHidden(false); } }, [isOpen]);
  useEffect(() => {
    if (prepared) return;
    const section = document.getElementById('pricing');
    if (!section) return;
    let idle: number | undefined;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const prepare = () => startTransition(() => setPrepared(true));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(prepare, { timeout: 1000 });
      else fallback = setTimeout(prepare, 80);
    }, { rootMargin: '1000px 0px' });
    observer.observe(section);
    return () => { observer.disconnect(); if (idle !== undefined) window.cancelIdleCallback(idle); clearTimeout(fallback); };
  }, [prepared]);
  const { reduced, style: backdropStyle } = useModalBackdrop(isOpen, 20);
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const smoothScroll = useRef<Lenis | null>(null);
  const phone = usePhoneViewport();
  const copyRef = useRef<HTMLDivElement>(null);
  const copyShellRef = useRef<HTMLDivElement>(null);
  const d = useMemo(() => formatDisplayCopy(priceData[lang]), [lang]);
  const ru = lang === 'RU';
  const emailTarget = contactHref.startsWith('https://') ? '_blank' : undefined;
  const categoryNames = ru ? ['Брендинг', 'Сайты и интерфейсы', 'Контент'] : ['Branding', 'Web & UI', 'Content'];
  const jump = (id: string) => {
    const target = dialogRef.current?.querySelector<HTMLElement>(`#${id}`);
    const scroll = scrollRef.current;
    if (!target || !scroll) return;
    const toolbarHeight = scroll.querySelector('.price-toolbar')?.getBoundingClientRect().height ?? 88;
    const top = scroll.scrollTop + target.getBoundingClientRect().top - scroll.getBoundingClientRect().top - toolbarHeight - 24;
    if (smoothScroll.current) smoothScroll.current.scrollTo(top, { duration: anchorDuration(top - scroll.scrollTop), easing: ANCHOR_EASE });
    else scroll.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
  };
  const changeLanguage = (language: Language) => {
    if (language === lang) return;
    // Keep the long scroll surface in place while the previous translation exits.
    if (copyShellRef.current && copyRef.current) copyShellRef.current.style.minHeight = `${copyRef.current.offsetHeight}px`;
    setLang(language);
  };

  useEffect(() => {
    const wrapper = scrollRef.current, content = scrollContentRef.current;
    if (!isOpen || reduced || phone || !wrapper || !content) return;
    const scroll = new Lenis({ wrapper, content, duration: 1.2, smoothWheel: true, syncTouch: false });
    smoothScroll.current = scroll;
    let frame = 0;
    const tick = (time: number) => { scroll.raf(time); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    const interrupt = () => scroll.scrollTo(wrapper.scrollTop, { immediate: true });
    wrapper.addEventListener('pointerdown', interrupt);
    return () => { cancelAnimationFrame(frame); wrapper.removeEventListener('pointerdown', interrupt); smoothScroll.current = null; scroll.destroy(); };
  }, [isOpen, phone, reduced]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLButtonElement>('[data-price-close]')?.focus({ preventScroll: true }));
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      if (event.key !== 'Tab') return;
      const controls = [...dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]') || []].filter(el => el.getClientRects().length && !el.closest('[inert]'));
      const first = controls[0]; const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', key); previous?.focus({ preventScroll: true }); };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !scrollToExtras) return;
    const timer = setTimeout(() => {
      jump('price-list-extras');
    }, UI_MOTION.dialog * 1000);
    return () => clearTimeout(timer);
  }, [isOpen, scrollToExtras]);

  return (prepared || isOpen) && <PriceDialog dialogRef={dialogRef} open={isOpen} hidden={!isOpen && sheetHidden}>
    <motion.div className="price-page-backdrop" style={backdropStyle} onClick={onClose}
      initial={{ opacity: 0 }} animate={{ opacity: isOpen ? 1 : 0 }} transition={{ duration: reduced ? 0 : .35, ease: UI_EASE }} />
    <PriceSheet reduced={!!reduced} open={isOpen} onHidden={setSheetHidden}>
      <div ref={scrollRef} className="price-page-scroll custom-scrollbar" data-lenis-prevent>
        <div ref={scrollContentRef} className="price-scroll-content"><header className="price-toolbar">
            <div className="price-tools">
              <div className="price-language-switch" role="group" aria-label={ru ? 'Язык прайса' : 'Price list language'}>
                {(['EN', 'RU'] as const).map(language => <button type="button" key={language} aria-pressed={lang === language} onClick={() => changeLanguage(language)}>
                  {lang === language && <motion.span className="price-language-pill" layoutId="price-language" transition={{ duration: reduced ? 0 : UI_MOTION.language, ease: UI_EASE }} />}
                  <span>{language}</span>
                </button>)}
              </div>
              <button type="button" data-price-close onClick={onClose} aria-label={ru ? 'Закрыть прайс' : 'Close price list'} className="site-button site-button--icon price-close"><X size={18} /></button>
            </div>
        </header>
        <div ref={copyShellRef} className="price-copy-shell">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={lang} ref={copyRef} className="price-copy"
              {...languageMotion(!!reduced)}
              onAnimationComplete={definition => {
                if (typeof definition === 'object' && !Array.isArray(definition) && definition.opacity === 1 && copyShellRef.current) copyShellRef.current.style.minHeight = '';
              }}>
              <header className="price-hero">
                <p className="section-label">{ru ? 'Услуги и стоимость' : 'Services & rates'}</p>
                <h2 id="price-list-title" className="price-title">{ru ? <>Прайс-<em>лист</em></> : <HeadingText text={d.title} wrap />}</h2>
                <p className="price-intro">{d.subtitle}</p>
                <nav className="price-directory" aria-label={ru ? 'Разделы прайса' : 'Price list sections'}>
                  {d.sections.map((section, index) => <button type="button" key={section.num} onClick={() => jump(`price-section-${section.num}`)}>
                    {fixDanglingPrepositions(categoryNames[index] || section.title)}
                  </button>)}
                  <button type="button" onClick={() => jump('price-list-extras')}>{ru ? 'Дополнительно' : 'Extras'}</button>
                  <button type="button" onClick={() => jump('price-list-terms')}>{ru ? 'Условия работы' : 'Terms'}</button>
                  <button type="button" onClick={() => jump('price-list-contact')}>{ru ? 'Связаться' : 'Contact'}</button>
                </nav>
              </header>

              <div className="price-sections">{d.sections.map(section => <motion.section key={section.num} id={`price-section-${section.num}`} className="price-category" aria-labelledby={`price-heading-${section.num}`}>
                <header className="price-category-heading">
                  <span className="price-category-number" aria-hidden="true">{section.num}</span>
                  <div><h3 id={`price-heading-${section.num}`}><HeadingText text={section.title} wrap /></h3>
                    <p>{section.description}</p></div>
                </header>
                <div className="price-services">{section.items.map(item => {
                  const expanded = expandedItem === item.id;
                  return <article className="price-service" data-expanded={expanded} key={item.id}>
                    <h4 className="price-service-heading"><button type="button" className="price-service-toggle" aria-expanded={expanded} aria-controls={`price-details-${item.id}`} onClick={() => setExpandedItem(previous => previous === item.id ? null : item.id)}>
                      <span className="price-service-name">{item.title}</span>
                      <span className="price-service-time">{item.time}</span>
                      <span className="price-service-cost">{item.price}</span>
                      <span className="price-service-indicator"><ChevronDown size={15} /></span>
                    </button></h4>
                    <AccordionReveal open={expanded} id={`price-details-${item.id}`} className="price-service-details">
                      <div className="price-service-details-inner"><p className="price-service-description">{item.details}</p><p className="section-label">{ru ? 'Что входит' : 'What’s included'}</p><ul>{item.features.map(feature => <li key={feature}><Check size={16} /><span>{feature}</span></li>)}</ul>
                        <a href={contactHref} target={emailTarget} rel={emailTarget ? 'noopener noreferrer' : undefined} onClick={onClose} className="site-button price-service-cta">{item.cta || d.contactBtn}<ArrowUpRight size={16} /></a>
                      </div>
                    </AccordionReveal>
                  </article>;
                })}</div>
                {section.note && <p className="price-category-note">{section.note}</p>}
              </motion.section>)}</div>

              <motion.section id="price-list-extras" className="price-extras" aria-labelledby="price-extras-title">
                <div className="price-subheading"><h3 id="price-extras-title"><HeadingText text={d.extra.title} wrap /></h3></div>
                <div className="price-extras-list">{d.extra.items.map(item => <article className="price-extra" key={item.name}><div><h4>{item.name}</h4>{item.desc && <p>{item.desc}</p>}</div><p className="price-extra-cost">{item.price}</p></article>)}</div>
              </motion.section>

              <motion.section id="price-list-terms" className="price-terms" aria-labelledby="price-terms-title">
                <div className="price-subheading"><h3 id="price-terms-title"><HeadingText text={d.terms.title} wrap /></h3></div>
                <div className="price-terms-list">{d.terms.blocks.map(block => <article className="price-term" key={block.title}><h4>{block.title}</h4><ul>{block.items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div>
              </motion.section>

              <motion.section id="price-list-contact" className="price-outro">
                <picture className="price-outro-art" aria-hidden="true">
                  <source media="(max-width: 767px)" srcSet={ASSETS.PRICING.NEXT_STEP_MOBILE} />
                  <img src={ASSETS.PRICING.NEXT_STEP_DESKTOP} alt="" width={2252} height={348} loading="lazy" decoding="async" />
                </picture>
                <div><h3><HeadingText text={ru ? 'Обсудим ваш проект?' : 'Let’s make it happen.'} wrap /></h3><p>{fixDanglingPrepositions(ru ? 'Расскажите о задаче, а я предложу формат работы.' : 'Tell me about your idea. We’ll find the right way to bring it to life.')}</p></div>
                <div className="price-outro-actions"><a href={contactHref} target={emailTarget} rel={emailTarget ? 'noopener noreferrer' : undefined} onClick={onClose} className="site-button site-button--filled">{d.contactBtn}<ArrowUpRight size={16} /></a>
                  <a className="site-button" href="https://t.me/marselspace" target="_blank" rel="noopener noreferrer"><img src={ASSETS.SOCIAL_ICONS.Telegram} alt="" />Telegram<ArrowUpRight size={16} /></a></div>
              </motion.section>
              <motion.footer className="price-footer"><span>Michael Marsel`</span><span>© 2026</span></motion.footer>
            </motion.div>
          </AnimatePresence>
        </div>
        </div>
      </div>
    </PriceSheet>
  </PriceDialog>;
});
PriceListModal.displayName = 'PriceListModal';
