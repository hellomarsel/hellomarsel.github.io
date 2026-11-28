import { ArrowLeft, ArrowRight, ArrowUpRight } from '../ui/icons';
import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, MutableRefObject } from 'react';
import type { Language } from '../../types/content';
import { warmImages } from '../../lib/image-readiness';
import { UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from '../../lib/motion';
import { projectKey, portfolioShareUrl } from '../../lib/portfolio';
import type { PortfolioProject } from '../../lib/portfolio';
import '../../styles/projects.css';
import { HeadingText } from '../ui/HeadingText';
import { SectionHeading } from '../ui/SectionHeading';
import { rebaseCarousel, visibleCarouselSlots, wrapCarouselIndex as wrap } from '../../lib/carousel-motion';
import { usePhoneViewport } from '../../hooks/usePhoneViewport';
import { fixDanglingPrepositions } from '../../utils/typography';

const ProjectCover = memo(function ProjectCover({ project, index, count, lang, active, failed, phone, register, choose, fail }: {
  project: PortfolioProject; index: number; count: number; lang: Language; active: boolean; failed: boolean;
  phone: boolean;
  register: (index: number, node: HTMLButtonElement | null) => void;
  choose: (index: number) => void; fail: (key: string) => void;
}) {
  const attach = useCallback((node: HTMLButtonElement | null) => register(index, node), [index, register]);
  return <button type="button" data-project-index={index} ref={attach} tabIndex={-1} aria-pressed={active}
    aria-label={`${index + 1} / ${count}: ${project.translations?.[lang]?.title || project.title}`}
    onClick={event => { if (event.detail === 0) choose(index); }} className="portfolio-cover">
    {failed ? <span className="portfolio-cover-fallback">{fixDanglingPrepositions(project.title)}</span> : <img src={project.image}
      alt={project.translations?.[lang]?.title || project.title} draggable={false} decoding="async" loading={phone ? 'lazy' : 'eager'} fetchPriority={index < 3 ? 'high' : 'low'}
      onError={() => fail(projectKey(project))} />}
  </button>;
});

const CaptionMeasure = memo(function CaptionMeasure({ projects }: { projects: PortfolioProject[] }) {
  const measureRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = measureRef.current;
    const caption = measure?.parentElement;
    if (!measure || !caption) return;
    let active = true;
    const fit = () => {
      if (!active) return;
      if (!matchMedia('(min-width: 768px)').matches) { caption.style.removeProperty('--portfolio-title-fit-size'); return; }
      const titles = [...measure.querySelectorAll<HTMLElement>('.portfolio-title')];
      if (!titles.length) return;
      const style = getComputedStyle(caption);
      const available = caption.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const baseSize = parseFloat(getComputedStyle(titles[0]).fontSize);
      const widest = Math.max(...titles.map(title => title.scrollWidth));
      // Fit the whole collection in both languages once, keeping a shared size
      // and a fixed baseline when the selected project changes.
      const size = Math.floor(Math.min(baseSize, baseSize * available / Math.max(1, widest)) * 100) / 100;
      caption.style.setProperty('--portfolio-title-fit-size', `${size}px`);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(caption);
    fit();
    void document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); };
  }, [projects]);
  return <div ref={measureRef} className="portfolio-caption-measure" aria-hidden="true">
    {projects.flatMap(project => (['EN', 'RU'] as const).map(language => {
      const copy = project.translations?.[language] || project;
      return <div key={projectKey(project) + language} className="portfolio-caption-content">
        <p className="portfolio-category">{fixDanglingPrepositions(copy.category)}</p><h3 className="portfolio-title">{fixDanglingPrepositions(copy.title)}</h3>
      </div>;
    }))}
  </div>;
});

function AllWorksLink({ lang, onOpen }: { lang: Language; onOpen: (project?: PortfolioProject) => void }) {
  return <a href="/portfolio" className="site-button portfolio-link" onClick={event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); onOpen();
  }}>{lang === 'RU' ? 'Смотреть все работы' : 'View all work'}<ArrowUpRight size={16} /></a>;
}

export function ProjectsSection({ projects, lang, title, ready, onOpenAll, onOpenProject }: { projects: PortfolioProject[]; lang: Language; title: string; ready: boolean; onOpenAll?: () => void; onOpenProject: (project: PortfolioProject) => void }) {
  // Reset geometry only when the actual set/order changes, not when switching language.
  const identity = projects.map(projectKey).join('|');
  const overviewSeen = useRef(false);
  return <section id="work" className="portfolio-section site-section">
    <SectionHeading label={title} title={<HeadingText text={lang === 'RU' ? 'Избранные проекты' : 'Selected projects'} />}>
      {lang === 'RU' ? 'Фирменные стили, сайты и графика. Листайте галерею, чтобы посмотреть проекты.' : 'Brand identities, websites, and visual stories. Explore the gallery and take a closer look at each project.'}
    </SectionHeading>
    {projects.length ? <ProjectCarousel key={identity} projects={projects} lang={lang} overviewSeen={overviewSeen} ready={ready} onOpen={onOpenProject} onOpenAll={onOpenAll} /> : <>
      <p className="text-white/40 text-center py-24">{lang === 'RU' ? 'Скоро здесь появятся новые проекты.' : 'New projects are coming soon.'}</p>
      {onOpenAll && <div className="portfolio-actions"><AllWorksLink lang={lang} onOpen={onOpenAll} /></div>}
    </>}
  </section>;
}

function ProjectCarousel({ projects, lang, overviewSeen, ready, onOpen, onOpenAll }: { projects: PortfolioProject[]; lang: Language; overviewSeen: MutableRefObject<boolean>; ready: boolean; onOpen: (project: PortfolioProject) => void; onOpenAll?: () => void }) {
  const phone = usePhoneViewport();
  const count = projects.length;
  const loop = count >= 5;
  const reducedMotion = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const visibleCards = useRef(new Set<number>());
  const position = useRef(0);
  const target = useRef(0);
  const width = useRef(320);
  const raf = useRef<number | null>(null);
  const dragFrame = useRef<number | null>(null);
  const drag = useRef<{ id: number; x: number; start: number; last: number; time: number; velocity: number; moved: boolean; card: number | null } | null>(null);
  const [selected, setSelected] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [overviewPlaying, setOverviewPlaying] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const clamp = useCallback((value: number) => loop ? value : Math.max(0, Math.min(count - 1, value)), [count, loop]);
  const registerCard = useCallback((index: number, node: HTMLButtonElement | null) => { cards.current[index] = node; }, []);
  const failImage = useCallback((key: string) => setFailedImages(previous => previous.has(key) ? previous : new Set(previous).add(key)), []);

  const paint = useCallback(() => {
    // Farther cards cannot reach a phone's viewport; avoid compositing those extra layers.
    const slots = visibleCarouselSlots(position.current, count, loop).filter(slot => !phone || Math.abs(slot.offset) <= 2);
    const nextVisible = new Set(slots.map(slot => slot.index));
    for (const index of visibleCards.current) {
      if (!nextVisible.has(index)) cards.current[index]?.removeAttribute('data-visible');
      if (!nextVisible.has(index) && cards.current[index]) cards.current[index]!.style.willChange = 'auto';
    }
    slots.forEach(({ index, offset }) => {
      const card = cards.current[index];
      if (!card) return;
      card.style.willChange = overview.current || raf.current !== null || drag.current ? 'transform' : 'auto';
      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, 0.65);
      const tilt = reducedMotion ? 0 : Math.min(42 * ramp, 78) * Math.sign(offset);
      card.style.transform = `translateX(calc(-50% + ${offset * width.current * 1.06}px)) translateZ(${-width.current * 0.55 * ramp}px) rotateY(${-tilt}deg)`;
      card.style.setProperty('--cover-shade', String(Math.min(.62, distance * .14)));
      card.style.zIndex = String(100 - Math.round(distance * 10));
      if (!visibleCards.current.has(index)) card.dataset.visible = 'true';
    });
    visibleCards.current = nextVisible;
  }, [count, loop, reducedMotion, phone]);

  const overview = useRef<{ stop: () => void } | null>(null);
  // Once the overview starts, input is ignored until it returns to project one.
  useEffect(() => {
    const element = frame.current;
    if (!element || !ready) return;
    let inside = false, disposed = false, preparing = false;
    const controller = new AbortController();
    let preparation: Promise<boolean[]> | undefined;
    const prepare = () => preparation ??= warmImages(projects.map(project => project.image), controller.signal);
    const warmup = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { void prepare(); warmup.disconnect(); }
    }, { rootMargin: '1000px 0px' });
    warmup.observe(element);
    const observer = new IntersectionObserver(async ([entry]) => {
      inside = entry.isIntersecting;
      if (!inside) return;
      if (preparing || overviewSeen.current || reducedMotion || count < 2) return;
      preparing = true;
      await prepare();
      preparing = false;
      if (disposed || !inside || overviewSeen.current || document.hidden) return;
      overviewSeen.current = true;
      element.dataset.overview = 'true';
      setOverviewPlaying(true);
      overview.current = animate(0, loop ? [0, count] : [0, count - 1, 0], {
        duration: UI_MOTION.overview + Math.min(.6, count * .025), ease: UI_EASE_IN_OUT,
        onUpdate: value => { position.current = value; paint(); },
        onComplete: () => { position.current = target.current = 0; overview.current = null; paint(); element.removeAttribute('data-overview'); setOverviewPlaying(false); },
      });
    }, { threshold: .45 });
    observer.observe(element);
    return () => { disposed = true; controller.abort(); warmup.disconnect(); observer.disconnect(); if (overview.current) { overview.current.stop(); overview.current = null; position.current = target.current = 0; paint(); element.removeAttribute('data-overview'); setOverviewPlaying(false); } };
  }, [count, loop, overviewSeen, paint, projects, reducedMotion, ready]);

  const settle = useCallback((destination: number) => {
    target.current = clamp(destination);
    setSelected(wrap(Math.round(target.current), count));
    if (raf.current !== null) return;
    let previousTime = performance.now();
    const step = (now: number) => {
      const remaining = target.current - position.current;
      if (reducedMotion || Math.abs(remaining) < 0.0005) {
        position.current = target.current;
        // Keep the continuous index small after a full turn without changing the view.
        if (loop) { position.current = wrap(position.current, count); target.current = position.current; }
        raf.current = null;
        paint();
        return;
      }
      position.current += remaining * (1 - Math.exp(-Math.max(0, now - previousTime) / 88));
      previousTime = now;
      if (loop && Math.abs(position.current) >= count) {
        const rebased = rebaseCarousel(position.current, target.current, count);
        position.current = rebased.position;
        target.current = rebased.target;
      }
      paint();
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [clamp, count, loop, paint, reducedMotion]);

  const nudge = useCallback((direction: number) => { if (overview.current) return; overviewSeen.current = true; settle(Math.round(target.current) + direction); }, [overviewSeen, settle]);
  const goTo = useCallback((index: number) => { if (overview.current) return; overviewSeen.current = true; settle(loop ? index + Math.round((target.current - index) / count) * count : index); }, [overviewSeen, count, loop, settle]);

  useLayoutEffect(() => {
    const measure = () => { width.current = cards.current[0]?.offsetWidth || 320; paint(); };
    measure();
    const observer = new ResizeObserver(measure);
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, [paint]);

  useEffect(() => () => { if (raf.current !== null) cancelAnimationFrame(raf.current); if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current); }, []);

  useEffect(() => {
    const element = frame.current;
    if (!element || count < 2) return;

    let accumulated = 0;
    let lastStep = -Infinity;
    let lastEvent = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || drag.current || overview.current) return;
      const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1);
      if (!delta) return;
      if (!loop && ((delta < 0 && target.current <= 0) || (delta > 0 && target.current >= count - 1))) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastEvent > 160 || Math.sign(delta) !== Math.sign(accumulated)) accumulated = 0;
      lastEvent = now;
      accumulated += delta;
      if (Math.abs(accumulated) >= 35 && now - lastStep > 220) {
        nudge(Math.sign(accumulated));
        accumulated = 0;
        lastStep = now;
      }
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [count, loop, nudge]);

  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary || count < 2 || overview.current) return;
    overviewSeen.current = true;
    if (dragFrame.current !== null) { cancelAnimationFrame(dragFrame.current); dragFrame.current = null; }
    if (raf.current !== null) { cancelAnimationFrame(raf.current); raf.current = null; }
    event.currentTarget.setPointerCapture(event.pointerId);
    const hit = (event.target as HTMLElement).closest<HTMLElement>('[data-project-index]');
    drag.current = { id: event.pointerId, x: event.clientX, start: position.current, last: position.current, time: event.timeStamp, velocity: 0, moved: false, card: hit ? Number(hit.dataset.projectIndex) : null };
    target.current = position.current;
  };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    if (!gesture.moved && Math.abs(event.clientX - gesture.x) < 5) return;
    if (!gesture.moved) { gesture.moved = true; setDragging(true); }
    const now = event.timeStamp;
    position.current = clamp(gesture.start - (event.clientX - gesture.x) / (width.current * 1.06));
    gesture.velocity = (position.current - gesture.last) / Math.max(1, now - gesture.time) * 1000;
    gesture.last = position.current;
    gesture.time = now;
    // Touch samples can arrive faster than the display refresh. Paint just once per frame.
    if (dragFrame.current === null) dragFrame.current = requestAnimationFrame(() => {
      dragFrame.current = null;
      setSelected(wrap(Math.round(position.current), count));
      paint();
    });
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    drag.current = null;
    if (dragFrame.current !== null) { cancelAnimationFrame(dragFrame.current); dragFrame.current = null; paint(); }
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!gesture.moved && !cancelled && gesture.card !== null) { goTo(gesture.card); return; }
    const velocity = cancelled || event.timeStamp - gesture.time > 100 ? 0 : gesture.velocity;
    settle(Math.round(position.current + Math.max(-1.5, Math.min(1.5, velocity * 0.15))));
  };

  const active = projects[selected];
  const details = active.translations?.[lang] || active;
  const ru = lang === 'RU';

  return <div className="portfolio-carousel" role="region" aria-roledescription="carousel" aria-label={ru ? 'Галерея проектов' : 'Project gallery'}>
    <div ref={frame} data-projects-frame data-dragging={dragging} data-lenis-prevent-wheel={count > 1 && !overviewPlaying ? '' : undefined}
      className="portfolio-frame" tabIndex={0} aria-label={ru ? 'Листайте стрелками влево и вправо' : 'Use left and right arrow keys to browse'}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={event => endDrag(event)} onPointerCancel={event => endDrag(event, true)} onLostPointerCapture={event => endDrag(event, true)}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); nudge(event.key === 'ArrowLeft' ? -1 : 1); }
        if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); goTo(event.key === 'Home' ? 0 : count - 1); }
      }}>
      <div className="portfolio-track">
        {projects.map((project, index) => <ProjectCover key={projectKey(project)} project={project} index={index}
          count={count} lang={lang} active={selected === index} failed={failedImages.has(projectKey(project))}
          phone={phone}
          register={registerCard} choose={goTo} fail={failImage} />)}
      </div>
    </div>
    <motion.div initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : UI_MOTION.reveal, ease: UI_EASE }} className="portfolio-caption">
      <CaptionMeasure projects={projects} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div className="portfolio-caption-content" aria-live="polite" aria-atomic="true" key={projectKey(active)} initial={{ opacity: 0, y: reducedMotion ? 0 : 7, filter: reducedMotion ? 'none' : 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: reducedMotion ? 'none' : 'blur(0px)' }} exit={{ opacity: 0, y: reducedMotion ? 0 : -5, filter: reducedMotion ? 'none' : 'blur(4px)' }}
          transition={{ duration: reducedMotion ? 0 : UI_MOTION.language, ease: UI_EASE }}>
          <p className="portfolio-category">{fixDanglingPrepositions(details.category)}</p>
          <h3 className="portfolio-title">{fixDanglingPrepositions(details.title)}</h3>
        </motion.div>
      </AnimatePresence>
    </motion.div>
    <motion.div className="portfolio-actions" initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : UI_MOTION.reveal, ease: UI_EASE }}>
      <a href={portfolioShareUrl(location.origin, active)} className="site-button portfolio-link" onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); onOpen(active);
      }}>{ru ? 'Смотреть проект' : 'View project'}<ArrowUpRight size={16} /></a>
      {onOpenAll && <AllWorksLink lang={lang} onOpen={onOpenAll} />}
    </motion.div>
    {count > 1 && <>
      <motion.div initial={{ opacity: reducedMotion ? 1 : 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : UI_MOTION.reveal, ease: UI_EASE }} className="portfolio-controls">
        <button className="site-button site-button--icon" aria-label={ru ? 'Предыдущий проект' : 'Previous project'} disabled={overviewPlaying || !loop && selected === 0} onClick={() => nudge(-1)}><ArrowLeft size={18} /></button>
        <span className="portfolio-counter"><span>{String(selected + 1).padStart(2, '0')}</span><span className="text-white/20">/</span>{String(count).padStart(2, '0')}</span>
        <button className="site-button site-button--icon" aria-label={ru ? 'Следующий проект' : 'Next project'} disabled={overviewPlaying || !loop && selected === count - 1} onClick={() => nudge(1)}><ArrowRight size={18} /></button>
      </motion.div>
    </>}
  </div>;
}
