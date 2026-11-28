import { motion } from 'motion/react';
import { UI_EASE, UI_EASE_IN_OUT } from '../../lib/motion';

export type EntranceCover = { src: string; x: number; y: number; width: number };

export function capturePortfolioEntrance(): EntranceCover[] {
  return [...document.querySelectorAll<HTMLImageElement>('#work .portfolio-cover[data-visible="true"] img')]
    .flatMap(image => {
      const box = image.getBoundingClientRect();
      const visible = box.right > 0 && box.left < innerWidth && box.bottom > 0 && box.top < innerHeight;
      return visible && image.complete && image.naturalWidth > 0 ? [{
        src: image.currentSrc, x: box.left + box.width / 2 - innerWidth / 2,
        y: box.top + box.height / 2 - innerHeight / 2, width: box.width,
      }] : [];
    })
    .sort((left, right) => left.x - right.x)
    .slice(0, 7);
}

export function PortfolioEntrance({ covers, onComplete }: { covers: EntranceCover[]; onComplete: () => void }) {
  if (!covers.length) return null;
  const radius = Math.min(innerWidth * .35, innerHeight * .32, 230);
  const width = Math.min(innerWidth * .36, 320);
  return <motion.div className="archive-entrance" aria-hidden="true" initial={{ opacity: 1 }}
    animate={{ opacity: [1, 1, 0] }} transition={{ duration: .94, times: [0, .66, 1], ease: UI_EASE }}
    onAnimationComplete={onComplete}>
    <motion.div className="archive-entrance-backdrop" initial={{ opacity: .25 }} animate={{ opacity: [.25, 1, 1] }}
      transition={{ duration: .8, times: [0, .46, 1], ease: UI_EASE }} />
    {covers.map((cover, index) => {
      const angle = (index / covers.length) * 2 * Math.PI - Math.PI / 2;
      const orbit = (turn: number, distance: number) => ({
        x: Math.cos(angle + turn) * radius * distance,
        y: Math.sin(angle + turn) * radius * distance * .63,
      });
      const first = orbit(.2, 1), second = orbit(1.65, .77), exit = orbit(2.25, 3.1);
      return <motion.div className="archive-entrance-cover" style={{ width }} key={index}
        initial={{ x: cover.x, y: cover.y, scale: cover.width / width, rotate: 0 }}
        animate={{ x: [cover.x, first.x, second.x, exit.x], y: [cover.y, first.y, second.y, exit.y],
          scale: [cover.width / width, .66, .82, 2.65], rotate: [0, (index - (covers.length - 1) / 2) * 12, 54 + index * 11, 92 + index * 13] }}
        transition={{ duration: .89, times: [0, .38, .68, 1], ease: [UI_EASE, UI_EASE_IN_OUT, UI_EASE_IN_OUT] }}>
        <img src={cover.src} alt="" draggable={false} />
      </motion.div>;
    })}
  </motion.div>;
}
