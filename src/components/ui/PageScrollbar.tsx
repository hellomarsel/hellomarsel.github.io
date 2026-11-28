import { useEffect, useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import '../../styles/page-scrollbar.css';

/** A glass thumb on a transparent track; dragging writes scroll position directly, without inertia. */
export function PageScrollbar({ enabled, onScrollTo }: { enabled: boolean; onScrollTo: (top: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const geometry = useRef({ max: 0, travel: 0, trackTop: 8 });
  const drag = useRef<{ pointer: number; offset: number } | null>(null);

  const finish = () => {
    drag.current = null;
    delete document.documentElement.dataset.scrollbarDragging;
  };

  useEffect(() => {
    const media = matchMedia('(min-width: 768px) and (pointer: fine)');
    let frame = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const sync = () => {
      frame = 0;
      const rail = track.current, handle = thumb.current, root = document.documentElement;
      if (!rail || !handle || !media.matches) return;
      const bounds = rail.getBoundingClientRect();
      const max = Math.max(0, root.scrollHeight - root.clientHeight);
      const height = Math.min(bounds.height, Math.max(44, bounds.height * root.clientHeight / root.scrollHeight));
      const travel = bounds.height - height;
      geometry.current = { max, travel, trackTop: bounds.top };
      handle.style.height = height + 'px';
      handle.style.transform = `translateY(${max ? Math.max(0, Math.min(max, window.scrollY)) / max * travel : 0}px)`;
      handle.setAttribute('aria-valuemax', String(Math.round(max)));
      handle.setAttribute('aria-valuenow', String(Math.round(window.scrollY)));
      rail.style.visibility = enabled && max > 0 ? 'visible' : 'hidden';
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const scrolling = () => {
      if (track.current) track.current.dataset.scrolling = 'true';
      clearTimeout(idle);
      idle = setTimeout(() => { if (track.current) delete track.current.dataset.scrolling; }, 750);
      schedule();
    };
    const activate = () => {
      document.documentElement.toggleAttribute('data-page-scrollbar', media.matches);
      if (!media.matches) finish();
      schedule();
    };
    activate();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', scrolling, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('blur', finish);
    media.addEventListener('change', activate);
    return () => {
      finish();
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      if (track.current) delete track.current.dataset.scrolling;
      observer.disconnect();
      delete document.documentElement.dataset.pageScrollbar;
      window.removeEventListener('scroll', scrolling);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('blur', finish);
      media.removeEventListener('change', activate);
    };
  }, [enabled]);

  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !enabled) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    drag.current = { pointer: event.pointerId, offset: event.clientY - event.currentTarget.getBoundingClientRect().top };
    document.documentElement.dataset.scrollbarDragging = 'true';
    event.currentTarget.setPointerCapture(event.pointerId);
    // Cancel any smooth wheel/anchor animation before the first drag movement.
    onScrollTo(window.scrollY);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || event.pointerId !== drag.current.pointer) return;
    const { max, travel, trackTop } = geometry.current;
    if (travel > 0) onScrollTo(Math.max(0, Math.min(1, (event.clientY - trackTop - drag.current.offset) / travel)) * max);
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const destinations: Record<string, number> = {
      ArrowDown: window.scrollY + 48, ArrowUp: window.scrollY - 48,
      PageDown: window.scrollY + innerHeight * .9, PageUp: window.scrollY - innerHeight * .9,
      Home: 0, End: geometry.current.max,
    };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    onScrollTo(Math.max(0, Math.min(geometry.current.max, destinations[event.key])));
  };

  return <div ref={track} className="page-scrollbar" hidden={!enabled} aria-hidden={!enabled}>
    <div ref={thumb} className="page-scrollbar-thumb" data-native-cursor role="scrollbar" tabIndex={enabled ? 0 : -1}
      aria-label="Scroll / Прокрутка" aria-controls="site-main" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={0} aria-valuenow={0}
      onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onKeyDown={key} />
  </div>;
}
