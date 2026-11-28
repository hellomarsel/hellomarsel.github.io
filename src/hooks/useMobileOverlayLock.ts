import { useLayoutEffect } from 'react';
import { lockMobileScroll } from '../lib/mobile-scroll-lock';

export function useMobileOverlayLock(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const unlock = lockMobileScroll();
    document.documentElement.dataset.mobileOverlay = 'true';
    window.dispatchEvent(new Event('mobile:overlay-change'));
    return () => {
      delete document.documentElement.dataset.mobileOverlay;
      unlock();
      window.dispatchEvent(new Event('mobile:overlay-change'));
    };
  }, [active]);
}
