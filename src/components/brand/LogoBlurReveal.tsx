import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { blurRevealMotion } from '../../lib/blur-reveal-motion';
import { BlurReveal } from '../ui/BlurReveal';

type LogoShape = { d: string; fill: string; fillRule: 'evenodd' | 'nonzero' };
type LogoArtwork = { width: number; height: number; paths: LogoShape[] };

export function LogoBlurReveal({ src, onRevealComplete }: { src?: string; onRevealComplete: () => void }) {
  const reduceMotion = useReducedMotion();
  const [artwork, setArtwork] = useState<LogoArtwork | null>();
  const [imageFailed, setImageFailed] = useState(false);
  const timing = { delay: 0.2, speedReveal: 0.65, speedSegment: 0.4 };
  const variants = blurRevealMotion({ ...timing, reduceMotion: !!reduceMotion });

  useEffect(() => {
    if (!src) return;
    let active = true;
    const controller = new AbortController();

    // Read geometry from the original asset; never inject SVG markup into the DOM.
    fetch(src, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Logo unavailable'); return response.text(); })
      .then(markup => {
        const svg = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
        const viewBox = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
        if (svg.localName !== 'svg' || !viewBox || viewBox.length !== 4 || viewBox.some(value => !Number.isFinite(value)) || viewBox[0] !== 0 || viewBox[1] !== 0 || viewBox[2] <= 0 || viewBox[3] <= 0) throw new Error('Unsupported logo');
        const children = Array.from(svg.children);
        if (!children.length || children.some(child => child.localName !== 'path' || child.hasAttribute('transform'))) throw new Error('Unsupported logo geometry');
        const paths = children.map(path => ({
          d: path.getAttribute('d') || '',
          fill: path.getAttribute('fill') || 'currentColor',
          fillRule: path.getAttribute('fill-rule') === 'evenodd' ? 'evenodd' as const : 'nonzero' as const,
        }));
        if (active) setArtwork({ width: viewBox[2], height: viewBox[3], paths });
      })
      .catch(() => { if (active) setArtwork(null); });

    return () => { active = false; controller.abort(); };
  }, [src]);

  if (!src || imageFailed) {
    return <BlurReveal className="text-4xl md:text-5xl font-bold tracking-tightest whitespace-nowrap" {...timing} onAnimationComplete={onRevealComplete}>Hello, Marsel</BlurReveal>;
  }

  if (artwork === undefined) return <div className="h-12 md:h-16 aspect-[4679/1100]" aria-hidden="true" />;

  if (artwork === null) {
    return <motion.img src={src} alt="Hello, Marsel" className="h-12 md:h-16 max-w-full object-contain" initial="hidden" animate="visible" variants={variants.segment} onError={() => setImageFailed(true)} onAnimationComplete={(state) => { if (state === 'visible') onRevealComplete(); }} />;
  }

  // Normalize the viewBox so blur and travel are measured in screen-sized units,
  // independent of the large coordinates used by the original logo artwork.
  const scale = 64 / artwork.height;
  return (
    <motion.svg
      viewBox={`0 0 ${artwork.width * scale} 64`}
      className="h-12 md:h-16 w-auto overflow-visible"
      role="img"
      aria-label="Hello, Marsel"
      data-logo-reveal
      initial="hidden"
      animate="visible"
     
      variants={variants.container}
      onAnimationComplete={(state) => { if (state === 'visible') onRevealComplete(); }}
    >
      {artwork.paths.map((path, index) => (
        <motion.g key={index} variants={variants.segment}>
          <path d={path.d} fill={path.fill} fillRule={path.fillRule} transform={`scale(${scale})`} />
        </motion.g>
      ))}
    </motion.svg>
  );
}
