import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { fixDanglingPrepositions } from '../../utils/typography';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { UI_EASE, UI_MOTION } from '../../lib/motion';

function renderAccents(line: string, accentLastWord: boolean, italicWords: readonly string[]) {
  const ranges: { start: number; end: number }[] = [];
  if (accentLastWord && line) {
    const start = ([...line.matchAll(/[ \u00a0]/g)].at(-1)?.index ?? -1) + 1;
    const word = line.slice(start);
    // In Russian compounds, accent the final part: Прайс-<em>лист</em>.
    const compound = word.match(/^(.+[-‑])([\p{Script=Cyrillic}]+[.,!?…:;]*)$/u);
    ranges.push({ start: start + (compound?.[1].length ?? 0), end: line.length });
  }
  for (const word of italicWords) {
    if (!word) continue;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}_-])${escaped}(?![\\p{L}\\p{N}_-])`, 'giu');
    for (const match of line.matchAll(pattern)) ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: typeof ranges = [];
  for (const range of ranges) {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) previous.end = Math.max(previous.end, range.end);
    else merged.push({ ...range });
  }
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const { start, end } of merged) {
    parts.push(line.slice(cursor, start), <em key={start}>{line.slice(start, end)}</em>);
    cursor = end;
  }
  parts.push(line.slice(cursor));
  return parts;
}

/** Explicit editorial lines keep heading composition stable at every width. */
export function HeadingText({ text, lines = text.split('\n'), wrap = false, italicWords = [], reveal = false, active, delay = 0 }: { text: string; lines?: string[]; wrap?: boolean; italicWords?: readonly string[]; reveal?: boolean; active?: boolean; delay?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const visible = useInView(root, { once: true, amount: .2 });
  const displayLines = lines.map(fixDanglingPrepositions);
  const composition = displayLines.join('\n');
  const accentComposition = italicWords.join('\u0000');
  useLayoutEffect(() => {
    const element = root.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    if (wrap) {
      element.style.fontSize = '1em';
      return;
    }
    let disposed = false;
    const fit = () => {
      if (disposed) return;
      element.style.fontSize = '1em';
      const widest = Math.max(...Array.from(element.children, child => child.scrollWidth));
      const available = element.clientWidth;
      if (widest > available && available > 0) element.style.fontSize = `${available / widest}em`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(parent);
    void document.fonts.ready.then(fit);
    return () => { disposed = true; observer.disconnect(); };
  }, [composition, wrap, accentComposition]);
  return <span ref={root} className="heading-composition">{displayLines.map((line, index) =>
    <span className={`heading-line${wrap ? ' heading-line--wrap' : ''}${reveal ? ' heading-line--mask' : ''}`} key={index}>
      {reveal ? <motion.span className="heading-line-ink" initial={{ y: reduced ? 0 : '110%', opacity: reduced ? 1 : 0 }}
        animate={(active ?? visible) ? { y: 0, opacity: 1 } : { y: reduced ? 0 : '110%', opacity: 0 }}
        transition={{ duration: reduced ? 0 : UI_MOTION.reveal, delay: reduced ? 0 : delay + index * UI_MOTION.stagger, ease: UI_EASE }}>
        {renderAccents(line, index === displayLines.length - 1, italicWords)}
      </motion.span> : renderAccents(line, index === displayLines.length - 1, italicWords)}
    </span>
  )}</span>;
}
