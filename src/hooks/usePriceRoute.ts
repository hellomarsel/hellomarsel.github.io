import { useCallback, useEffect, useState } from 'react';

export const isPricePath = (path: string) => /^\/price\/?$/.test(path);
export const priceShareUrl = (origin: string) => new URL('/price', origin).href;

export function usePriceRoute() {
  const [isOpen, setIsOpen] = useState(() => isPricePath(window.location.pathname));
  useEffect(() => {
    const sync = () => setIsOpen(isPricePath(window.location.pathname));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const open = useCallback(() => {
    if (!isPricePath(window.location.pathname)) {
      window.history.pushState({ priceModal: true }, '', '/price');
    }
    setIsOpen(true);
  }, []);
  const close = useCallback(() => {
    setIsOpen(false);
    if (!isPricePath(window.location.pathname)) return;
    if (window.history.state?.priceModal) {
      window.history.back();
    } else {
      // Direct arrival must close into this site, not take the visitor elsewhere.
      window.history.replaceState(null, '', '/#pricing');
      requestAnimationFrame(() => document.getElementById('pricing')?.scrollIntoView({ block: 'start' }));
    }
  }, []);
  return { isPriceListOpen: isOpen, openPriceList: open, closePriceList: close };
}
