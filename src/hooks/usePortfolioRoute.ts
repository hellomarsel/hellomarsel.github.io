import { useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_CATALOG_ENABLED, portfolioShareUrl } from '../lib/portfolio';
import type { PortfolioProject } from '../lib/portfolio';

export const isPortfolioPath = (path: string) => /^\/portfolio\/?$/.test(path);
const readRoute = () => {
  const key = new URLSearchParams(location.search).get('project');
  return { open: isPortfolioPath(location.pathname) && (PORTFOLIO_CATALOG_ENABLED || !!key), key };
};

function returnToWork() {
  history.replaceState(null, '', '/#work');
  requestAnimationFrame(() => document.getElementById('work')?.scrollIntoView({ block: 'start' }));
}

export function usePortfolioRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const sync = () => {
      const next = readRoute();
      if (isPortfolioPath(location.pathname) && !next.open) returnToWork();
      setRoute(next);
    };
    if (isPortfolioPath(location.pathname) && !readRoute().open) sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const openPortfolio = useCallback((project?: PortfolioProject) => {
    if (!PORTFOLIO_CATALOG_ENABLED && !project) return;
    const url = portfolioShareUrl(location.origin, project);
    if (isPortfolioPath(location.pathname)) {
      if (location.href === url) return;
      if (project && !readRoute().key) history.pushState({ ...history.state, portfolioCase: true }, '', url);
      else history.replaceState(history.state, '', url);
    } else history.pushState({ portfolioPage: true }, '', url);
    setRoute(readRoute());
  }, []);
  const backToCatalog = useCallback(() => {
    if (!isPortfolioPath(location.pathname) || !readRoute().key) return;
    if (history.state?.portfolioCase) history.back();
    else {
      history.replaceState(history.state, '', portfolioShareUrl(location.origin));
      setRoute(readRoute());
    }
  }, []);
  const closePortfolio = useCallback(() => {
    setRoute({ open: false, key: null });
    if (!isPortfolioPath(location.pathname)) return;
    if (history.state?.portfolioPage) history.back();
    else returnToWork();
  }, []);
  return { isPortfolioOpen: route.open, selectedProjectKey: route.key, openPortfolio, closePortfolio, backToCatalog };
}
