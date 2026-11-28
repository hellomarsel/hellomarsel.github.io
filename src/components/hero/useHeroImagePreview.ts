import { useEffect, useState } from 'react';

/** Refresh only the replaced background during local design tests, without restarting the intro. */
export function useHeroImagePreview() {
  const [versions, setVersions] = useState<Record<string, number>>({});
  useEffect(() => {
    const hot = import.meta.hot;
    if (!hot) return;
    const update = ({ path, version }: { path: string; version: number }) => {
      setVersions(previous => ({ ...previous, [path]: version }));
    };
    hot.on('hero-background:update', update);
    return () => hot.off('hero-background:update', update);
  }, []);
  return (source: string | undefined) => source && versions[source]
    ? `${source}?preview=${versions[source]}` : source;
}
