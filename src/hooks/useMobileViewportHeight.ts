import { useLayoutEffect } from 'react';

// Browser toolbars resize the viewport during a swipe. Keep the first screen
// stable until the device width changes (rotation or a real window resize).
export function useMobileViewportHeight(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    let width = 0;
    const viewport = window.visualViewport;
    const update = () => {
      if (viewport && viewport.scale !== 1) return;
      const nextWidth = Math.round(window.innerWidth);
      if (nextWidth === width) return;
      width = nextWidth;
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;height:100svh;width:0;visibility:hidden;pointer-events:none';
      document.body.appendChild(probe);
      const height = Math.round(probe.getBoundingClientRect().height || window.innerHeight);
      probe.remove();
      document.documentElement.style.setProperty('--mobile-screen-height', height + 'px');
    };
    update();
    viewport?.addEventListener('resize', update);
    window.addEventListener('resize', update);
    return () => {
      viewport?.removeEventListener('resize', update);
      window.removeEventListener('resize', update);
      document.documentElement.style.removeProperty('--mobile-screen-height');
    };
  }, [active]);
}
