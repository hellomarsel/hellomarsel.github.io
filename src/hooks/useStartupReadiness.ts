import { useCallback, useEffect, useState } from 'react';
import { UI_MOTION } from '../lib/motion';

export function useStartupReadiness(imagesReady: boolean) {
  const [fontsReady, setFontsReady] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const onHeroReady = useCallback(() => setHeroReady(true), []);

  useEffect(() => {
    let active = true;
    // Slow/offline resources must not trap visitors behind the loading screen.
    const timeout = window.setTimeout(() => setTimedOut(true), UI_MOTION.loaderLimit * 1000);
    Promise.all([
      ...[300, 400, 500, 700].map(weight => document.fonts.load(`${weight} 16px "Inter"`, 'Marsel Марсель')),
      document.fonts.load('italic 700 16px "Inter"', 'Marsel Марсель'),
    ]).then(() => document.fonts.ready).then(() => { if (active) setFontsReady(true); }).catch(() => {});
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, []);

  return { isReady: fontsReady && heroReady && imagesReady, timedOut, onHeroReady };
}
