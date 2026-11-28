import { motion, useIsPresent, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';

import { Branding } from '../../types/content';
import { LogoBlurReveal } from '../brand/LogoBlurReveal';
import { LOADER_EASE, UI_MOTION } from '../../lib/motion';

// Preloader Component
export const Preloader = ({ onComplete, isReady, timedOut, branding }: { onComplete: () => void; isReady: boolean; timedOut: boolean; branding?: Branding }) => {
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [logoRevealed, setLogoRevealed] = useState(false);
  const onLogoRevealComplete = useCallback(() => setLogoRevealed(true), []);
  const reduceMotion = useReducedMotion();
  const present = useIsPresent();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, reduceMotion ? 0 : UI_MOTION.loaderMin * 1000);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    if (timedOut || (minTimeElapsed && isReady && logoRevealed)) {
      onComplete();
    }
  }, [minTimeElapsed, isReady, logoRevealed, timedOut, onComplete]);

  return (
    <motion.div
      data-leaving={!present}
      data-preloader
      data-ready={isReady} data-timeout={timedOut}
      role="status"
      aria-label="Loading / Загрузка"
      initial={{ opacity: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { y: '-100%' }}
      transition={{ duration: reduceMotion ? .1 : UI_MOTION.loaderExit, ease: LOADER_EASE }}
      className="preloader-surface fixed inset-0 z-[1000] bg-black flex items-center justify-center p-6"
    >
      <LogoBlurReveal key={branding?.preloaderLogo} src={branding?.preloaderLogo} onRevealComplete={onLogoRevealComplete} />
    </motion.div>
  );
};
