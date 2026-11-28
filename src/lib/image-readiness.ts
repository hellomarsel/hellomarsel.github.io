// Cache in-flight work so React renders never restart the same image decode.
const images = new Map<string, Promise<boolean>>();
const decoded = new Set<string>();
export function decodedImage(url: string, priority: 'high' | 'low' = 'high') {
  let work = images.get(url);
  if (!work) {
    work = new Promise<boolean>(resolve => {
      const image = new Image();
      image.fetchPriority = priority;
      image.onload = () => { void image.decode().then(() => resolve(true), () => resolve(false)); };
      image.onerror = () => resolve(false);
      image.src = url;
    });
    // A transient network/decode failure must not poison every later hover or preload.
    const pending = work;
    void pending.then(ready => {
      if (ready) decoded.add(url);
      else if (images.get(url) === pending) images.delete(url);
    });
    images.set(url, pending);
  }
  return work;
}

// Prepare offscreen galleries in idle slices, one decode at a time rather than a burst on entry.
// Critical startup images and direct hover requests still use decodedImage() immediately.
export async function warmImages(urls: string[], signal: AbortSignal): Promise<boolean[]> {
  const results: boolean[] = [];
  for (const url of new Set(urls)) {
    if (signal.aborted) break;
    if (decoded.has(url)) { results.push(true); continue; }
    await new Promise<void>(resolve => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve(), { timeout: 800 });
      else setTimeout(resolve, 32);
    });
    if (signal.aborted) break;
    results.push(await decodedImage(url, 'low'));
  }
  return results;
}
