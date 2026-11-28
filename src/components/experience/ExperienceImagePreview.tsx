import { animate, motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { RoadmapItem } from '../../types/content';
import { warmImages } from '../../lib/image-readiness';
import { UI_EASE } from '../../lib/motion';
import '../../styles/experience-preview.css';

const SIZE = 720;
const snap = (value: number) => Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;

export function ExperienceImagePreview({ image, items, active, x, y }: {
  image: string | null; items: RoadmapItem[]; active: boolean; x: MotionValue<number>; y: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const decoded = useRef(new Map<string, HTMLImageElement>());
  const [ready, setReady] = useState(false);
  const pixelX = useTransform(x, snap);
  const pixelY = useTransform(y, snap);

  useEffect(() => {
    const section = document.getElementById('experience');
    if (!section || !matchMedia('(min-width: 1024px)').matches) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      void warmImages(items.flatMap(item => item.image ? [item.image] : []), controller.signal);
      observer.disconnect();
    }, { rootMargin: '800px' });
    observer.observe(section);
    return () => { controller.abort(); observer.disconnect(); };
  }, [items]);

  useEffect(() => {
    const surface = canvas.current;
    if (!image || !surface || !matchMedia('(min-width: 1024px)').matches) return;
    const context = surface.getContext('2d', { alpha: false });
    if (!context) return;
    let cancelled = false;
    let transition: { stop: () => void } | undefined;
    const draw = async () => {
      let artwork = decoded.current.get(image);
      if (!artwork) {
        artwork = new Image();
        artwork.referrerPolicy = 'no-referrer';
        artwork.src = image;
        try { await artwork.decode(); } catch { return; }
        decoded.current.set(image, artwork);
      }
      if (cancelled) return;
      const scale = Math.max(SIZE / artwork.naturalWidth, SIZE / artwork.naturalHeight);
      const width = artwork.naturalWidth * scale;
      const height = artwork.naturalHeight * scale;
      const next = artwork;
      const render = (opacity: number) => {
        context.globalAlpha = opacity;
        context.drawImage(next, (SIZE - width) / 2, (SIZE - height) / 2, width, height);
        context.globalAlpha = 1;
      };
      if (!surface.dataset.previewSource || reduced) render(1);
      else {
        // Snapshot the visible frame before a new transition. The browser composites
        // one opaque square, including when another hover interrupts the fade.
        const previous = document.createElement('canvas');
        previous.width = previous.height = SIZE;
        previous.getContext('2d')?.drawImage(surface, 0, 0);
        transition = animate(0, 1, { duration: .34, ease: UI_EASE, onUpdate: opacity => {
          context.drawImage(previous, 0, 0);
          render(opacity);
        } });
      }
      surface.dataset.previewSource = image;
      setReady(true);
    };
    void draw();
    return () => { cancelled = true; transition?.stop(); };
  }, [image, reduced]);

  return <motion.canvas ref={canvas} width={SIZE} height={SIZE}
    className="experience-preview-surface hidden lg:block" aria-hidden="true" data-experience-preview
    style={{ x: pixelX, y: pixelY }} initial={{ opacity: 0 }} animate={{ opacity: ready && active && image ? 1 : 0 }}
    transition={{ duration: reduced ? 0 : .22, ease: UI_EASE }} />;
}
