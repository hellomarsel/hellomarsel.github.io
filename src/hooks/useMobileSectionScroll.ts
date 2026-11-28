import { useCallback, useEffect, useRef } from 'react';
import { ANCHOR_EASE, anchorDuration } from '../lib/motion';

export function useMobileSectionScroll() {
  const frame = useRef(0);
  const cancel = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    delete document.documentElement.dataset.mobileNavigating;
  }, []);
  useEffect(() => {
    const interrupt = () => { if (window.innerWidth < 768) cancel(); };
    const key = (event: KeyboardEvent) => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) && !(event.target as HTMLElement).closest('input, textarea, select')) interrupt(); };
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true, capture: true });
    window.addEventListener('wheel', interrupt, { passive: true });
    return () => {
      cancel();
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', interrupt);
      window.removeEventListener('touchstart', interrupt, true);
      window.removeEventListener('wheel', interrupt);
    };
  }, [cancel]);

  return useCallback((element: HTMLElement, offset = -80) => {
    cancel();
    const html = document.documentElement;
    html.dataset.mobileNavigating = 'true';
    const start = window.scrollY;
    const target = element.id === 'home' ? 0 : Math.max(0, Math.min(
      start + element.getBoundingClientRect().top + offset,
      html.scrollHeight - window.innerHeight,
    ));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = anchorDuration(target - start) * 1000;
    const started = performance.now();
    const step = (now: number) => {
      const progress = reduced ? 1 : Math.min((now - started) / duration, 1);
      const ease = ANCHOR_EASE(progress);
      window.scrollTo(0, start + (target - start) * ease);
      if (progress < 1) frame.current = requestAnimationFrame(step);
      else { window.scrollTo(0, target); cancel(); }
    };
    frame.current = requestAnimationFrame(step);
  }, [cancel]);
}
