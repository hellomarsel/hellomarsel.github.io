import { cubicBezier, type MotionProps, type Variants } from 'motion/react';
const tokens = typeof document === 'undefined' ? null : getComputedStyle(document.documentElement);
const time = (name: string, fallback: number) => {
  const value = tokens?.getPropertyValue('--motion-' + name).trim();
  const number = parseFloat(value || '');
  return Number.isFinite(number) ? number / (value?.endsWith('ms') ? 1000 : 1) : fallback;
};
const curve = (name: string, fallback: readonly [number, number, number, number]) => {
  const values = tokens?.getPropertyValue(name).match(/-?[\d.]+/g)?.map(Number);
  return values?.length === 4 && values.every(Number.isFinite) ? values as [number, number, number, number] : fallback;
};
export const UI_EASE = curve('--ease-out', [.22, 1, .36, 1]);
export const UI_EASE_IN_OUT = curve('--ease-in-out', [.65, 0, .35, 1]);
export const LOADER_EASE = curve('--ease-loader', [.4, 0, .2, 1]);
export const ANCHOR_EASE = cubicBezier(...UI_EASE_IN_OUT);
export const UI_MOTION = {
  hover: time('hover', .3), cursor: time('cursor', .2), reveal: time('reveal', .8),
  dialog: time('dialog', .6), close: time('close', .4), accordion: time('accordion', .52),
  language: time('language', .35), stagger: time('stagger', .09),
  anchorMin: time('anchor-min', .8), anchorMax: time('anchor-max', 1.4),
  loaderMin: time('loader-min', 2.5), loaderLimit: time('loader-limit', 8), loaderExit: time('loader-exit', 1.2),
  overview: time('overview', 1.8), counter: time('counter', 1.8), counterGap: time('counter-gap', .16),
  navigation: time('navigation', .65), navigationLanguage: time('navigation-language', .5),
};
export const UI_SPRING = { type: 'spring', stiffness: 190, damping: 30, mass: .8 } as const;
export const anchorDuration = (distance: number) => Math.min(UI_MOTION.anchorMax, UI_MOTION.anchorMin + Math.abs(distance) / 12000);
export const layoutTransition = (reduced: boolean) => ({ duration: reduced ? 0 : UI_MOTION.accordion, ease: UI_EASE_IN_OUT });
export function revealVariants(reduced: boolean, text = false): Variants {
  return { hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 18, ...(text ? { filter: reduced ? 'blur(0px)' : 'blur(6px)' } : {}) },
    visible: { opacity: 1, y: 0, ...(text ? { filter: 'blur(0px)' } : {}), transition: { duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE } } };
}
export function panelMotion(reduced: boolean): MotionProps {
  return { initial: { opacity: 0, scale: reduced ? 1 : .97, y: reduced ? 0 : 16 }, animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: reduced ? 1 : .985, y: reduced ? 0 : 10, transition: { duration: reduced ? 0 : UI_MOTION.close, ease: UI_EASE_IN_OUT } },
    transition: { duration: reduced ? 0 : UI_MOTION.dialog, ease: UI_EASE } };
}
/** Reverse of the preloader curtain: a complete rounded surface rises from below. */
export function sheetMotion(reduced: boolean): MotionProps {
  return {
    initial: { y: reduced ? 0 : '100%', opacity: reduced ? 0 : 1 },
    animate: { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 },
    exit: { x: 0, y: reduced ? 0 : '100%', scaleX: 1, scaleY: 1, opacity: reduced ? 0 : 1,
      transition: { duration: reduced ? .1 : .45, ease: LOADER_EASE } },
    transition: { duration: reduced ? .1 : .75, ease: LOADER_EASE },
  };
}
export function languageMotion(reduced: boolean): MotionProps {
  return { initial: { opacity: 0, y: reduced ? 0 : 5 }, animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduced ? 0 : -4, transition: { duration: reduced ? 0 : UI_MOTION.language, ease: UI_EASE_IN_OUT } },
    transition: { duration: reduced ? 0 : UI_MOTION.language, ease: UI_EASE } };
}
