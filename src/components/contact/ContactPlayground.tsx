import { RotateCcw } from '../ui/icons';
import { useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { Language } from '../../types/content';
import type { createContactPhysics } from '../../lib/contact-physics';
import '../../styles/contact-playground.css';
import { CONTACT_PIECES } from '../../data/contact-pieces';
import { createLogoStabilizer } from '../../lib/logo-stabilizer';
import { ASSETS } from '../../config/assets';
import { mobileImage } from '../../lib/mobile-images';
import { usePhoneViewport } from '../../hooks/usePhoneViewport';
import { createContactLayout, type ContactLayout } from '../../lib/contact-layout';
import { decodedImage } from '../../lib/image-readiness';

type Simulation = ReturnType<typeof createContactPhysics>;

export function ContactPlayground({ lang }: { lang: Language }) {
  const phone = usePhoneViewport();
  const [displayLayout, setDisplayLayout] = useState<ContactLayout | null>(() => phone ? createContactLayout(Math.random, { mobile: true }) : null);
  const layoutSnapshot = useRef(displayLayout);
  const pieces = displayLayout?.pieces ?? CONTACT_PIECES;
  const stage = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const logoMark = useRef<HTMLImageElement>(null);
  const simulation = useRef<Simulation | null>(null);
  const pointer = useRef<number | null>(null);
  const wake = useRef<() => void>(() => {});
  const replay = useRef<() => void>(() => {});
  const repaint = useRef<() => void>(() => {});
  const reduced = useReducedMotion();
  useLayoutEffect(() => { layoutSnapshot.current = displayLayout; repaint.current(); }, [displayLayout]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let disposed = false;
    let visible = false;
    let loading = false;
    let factory: typeof createContactPhysics | undefined;
    const savedLayout = layoutSnapshot.current;
    let layout: Simulation['layout'] | undefined = savedLayout?.mobile === phone ? savedLayout : undefined;
    const stabilizer = createLogoStabilizer();
    let frame = 0;
    let previousTime = 0;
    let measuredWidth = 0;
    let measuredHeight = 0;
    const mobileViewport = window.matchMedia('(max-width: 767px)');
    const paint = (delta = 0) => {
      const world = simulation.current;
      if (!world) return;
      const sizes = world.layout.pieces;
      world.bodies.forEach((body, index) => {
        const node = nodes.current[world.layout.sourceIndices[index]];
        if (!node) return;
        const visibility = world.isActive(body) ? 'visible' : 'hidden';
        if (node.style.visibility !== visibility) node.style.visibility = visibility;
        node.style.willChange = !reduced && visible && world.isActive(body) && (!body.isSleeping || pointer.current !== null) ? 'transform' : 'auto';
        if (world.mobile && delta && !world.isActive(body)) return;
        if (world.mobile && delta && body.isSleeping && sizes[index].label !== 'logo') return;
        const w = sizes[index].width * world.scale;
        const h = sizes[index].height * world.scale;
        if (!delta) {
          node.style.width = `${w}px`; node.style.height = `${h}px`;
          node.style.fontSize = `${22 * world.scale}px`;
          if (!node.classList.contains('contact-piece--circle')) node.style.borderRadius = `${(sizes[index].kind === 'file' ? 14 : 22) * world.scale}px`;
        }
        const pose = world.renderPose(body);
        const offset = world.renderOffsets[index];
        const cos = Math.cos(pose.angle); const sin = Math.sin(pose.angle);
        node.style.transform = `translate3d(${pose.x + offset.x * cos - offset.y * sin - w / 2}px, ${pose.y + offset.x * sin + offset.y * cos - h / 2}px, 0) rotate(${pose.angle}rad)`;
        if (sizes[index].label === 'logo' && logoMark.current) {
          const angle = delta ? stabilizer.step(pose.angle, delta, Math.max(body.speed / world.scale, Math.abs(body.angularVelocity) * 90), world.isHeld(body)) : stabilizer.reset(pose.angle);
          logoMark.current.style.transform = `rotate(${angle}rad)`;
        }
      });
    };
    repaint.current = () => paint();
    const tick = (time: number) => {
      frame = 0;
      if (!visible || disposed || document.hidden || !simulation.current || (phone && document.documentElement.dataset.mobileOverlay === 'true')) return;
      const delta = previousTime ? Math.min(simulation.current.mobile ? 50 : 40, time - previousTime) : 1000 / 60;
      simulation.current.step(delta);
      previousTime = time;
      paint(delta);
      if (!simulation.current.sleeping || !stabilizer.sleeping) frame = requestAnimationFrame(tick);
    };
    const run = () => { if (!frame && visible && !document.hidden && !reduced && (!phone || document.documentElement.dataset.mobileOverlay !== 'true')) { previousTime = 0; frame = requestAnimationFrame(tick); } };
    wake.current = run;
    const build = (settled: boolean, preserveLayout = false) => {
      if (!factory || disposed) return;
      const firstBuild = !simulation.current;
      simulation.current?.dispose();
      measuredWidth = element.clientWidth;
      measuredHeight = element.clientHeight;
      simulation.current = factory(measuredWidth, measuredHeight, { layout: settled || preserveLayout || firstBuild ? layout : undefined, mobile: mobileViewport.matches });
      layout = simulation.current.layout;
      setDisplayLayout(layout);
      pointer.current = null;
      element.dataset.dragging = 'false';
      if (settled || reduced) simulation.current.settle();
      paint();
      element.dataset.state = 'ready';
      run();
    };
    replay.current = () => build(false);
    const ensureLoaded = async () => {
      if (factory) { if (visible) { if (simulation.current) run(); else build(false); } return; }
      if (loading) return;
      loading = true;
      try {
        const module = await import('../../lib/contact-physics');
        if (disposed) return;
        const assets = CONTACT_PIECES.flatMap(piece => piece.src ? [piece.src] : piece.kind === 'logo' ? [phone ? mobileImage(ASSETS.CONTACT.LOGO_CHIP)! : ASSETS.CONTACT.LOGO_CHIP] : []);
        // Small SVG pieces plus the logo: finish decoding before the first simulated drop.
        await Promise.all(assets.map(src => decodedImage(src, 'low')));
        if (disposed) return;
        factory = module.createContactPhysics;
        if (visible) build(false);
      } catch { if (!disposed) element.dataset.state = 'fallback'; }
    };
    const setVisible = (next: boolean) => {
      visible = next;
      if (visible) void ensureLoaded();
      else { cancelAnimationFrame(frame); frame = 0; simulation.current?.release(false); nodes.current.forEach(node => { if (node) node.style.willChange = 'auto'; }); }
    };
    // Touch scrolling and browser toolbar changes must also wake a paused stage.
    const checkMobileVisibility = () => {
      if (!mobileViewport.matches) return;
      const bounds = element.getBoundingClientRect();
      setVisible(bounds.bottom > 32 && bounds.top < window.innerHeight - 32);
    };
    let visibilityFrame = 0;
    const onMobileScroll = () => {
      if (!mobileViewport.matches || visibilityFrame) return;
      visibilityFrame = requestAnimationFrame(() => { visibilityFrame = 0; checkMobileVisibility(); });
    };
    const intersection = new IntersectionObserver(entries => {
      if (mobileViewport.matches) checkMobileVisibility();
      else setVisible(entries[0].isIntersecting);
    }, { threshold: .2 });
    intersection.observe(element);
    // Parse the physics module before entry on desktop as well; only build/start when visible.
    const warmup = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { void ensureLoaded(); warmup.disconnect(); }
    }, { rootMargin: phone ? '800px 0px' : '1000px 0px' });
    warmup.observe(element);
    const resize = new ResizeObserver(() => {
      if (simulation.current && (Math.abs(element.clientWidth - measuredWidth) > 1 || Math.abs(element.clientHeight - measuredHeight) > 1)) {
        // Avoid forcing moving phone pieces to sleep in the middle of a drop.
        build(!mobileViewport.matches || !!simulation.current?.sleeping, true);
      }
      checkMobileVisibility();
    });
    resize.observe(element);
    const onVisibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; simulation.current?.release(false); }
      else { checkMobileVisibility(); run(); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', onMobileScroll, { passive: true });
    window.addEventListener('pageshow', onVisibility);
    window.addEventListener('mobile:overlay-change', onVisibility);
    return () => {
      disposed = true; cancelAnimationFrame(frame); intersection.disconnect(); warmup?.disconnect(); resize.disconnect();
      cancelAnimationFrame(visibilityFrame);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onMobileScroll);
      window.removeEventListener('pageshow', onVisibility);
      window.removeEventListener('mobile:overlay-change', onVisibility);
      simulation.current?.dispose(); simulation.current = null;
      wake.current = () => {}; replay.current = () => {};
      repaint.current = () => {};
    };
  }, [reduced, phone]);

  const position = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary || reduced) return;
    const p = position(event);
    if (simulation.current?.grab(p.x, p.y)) {
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = 'true';
      wake.current();
    }
  };
  const end = (event: PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== event.pointerId) return;
    simulation.current?.release(event.type === 'pointerup'); pointer.current = null;
    event.currentTarget.dataset.dragging = 'false';
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    wake.current();
  };

  const instruction = lang === 'RU'
    ? <>Перетаскивайте <em>фигуры</em></>
    : <>{'Drag the\u00a0'}<em>pieces</em></>;

  return <div className="contact-playground">
    <div className="contact-playground-top">
      <p className="contact-tile-label">{reduced ? (lang === 'RU' ? 'Игровая зона' : 'Playground') : instruction}</p>
      {!reduced && <button type="button" className="site-button site-button--icon" onClick={() => replay.current()} aria-label={lang === 'RU' ? 'Повторить падение элементов' : 'Drop the pieces again'}><RotateCcw size={14} /></button>}
    </div>
    <div ref={stage} className="contact-physics-stage" data-physics-stage data-state="pending" aria-hidden="true"
      onPointerDown={down} onPointerMove={event => { if (pointer.current === event.pointerId) { const p = position(event); simulation.current?.move(p.x, p.y); } }}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      {pieces.map((piece, index) => <div key={piece.label} ref={node => { nodes.current[displayLayout?.sourceIndices[index] ?? index] = node; }} data-physics-piece className={`contact-piece contact-piece--${piece.tone} ${piece.circle ? 'contact-piece--circle' : ''} ${piece.kind ? 'contact-piece--' + piece.kind : ''}`}>
        {piece.kind === 'logo' ? <picture className="contents"><source media="(max-width: 767px)" srcSet={mobileImage(ASSETS.CONTACT.LOGO_CHIP)} /><img ref={logoMark} src={ASSETS.CONTACT.LOGO_CHIP} alt="" draggable={false} decoding="async" loading={phone ? 'lazy' : 'eager'} className="contact-piece--logo-mark" /></picture>
          : piece.kind === 'artwork' ? <img src={piece.src} alt="" draggable={false} className="contact-piece-artwork" />
          : piece.kind === 'file' ? <span className="contact-piece-file"><i aria-hidden="true">● ● ●</i><span>{piece.label}</span></span>
          : <span>{piece.label}</span>}
      </div>)}
    </div>
  </div>;
}
