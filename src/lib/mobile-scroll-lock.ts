type Snapshot = { x: number; y: number; body: string; html: string };
const owners = new Set<symbol>();
let snapshot: Snapshot | null = null;

export const pageScrollY = () => snapshot?.y ?? window.scrollY;

// A fixed body stops touch momentum on Safari as well as ordinary wheel scrolling.
// Menu/modal locks can overlap without restoring the page underneath each other.
export function lockMobileScroll() {
  const owner = Symbol('mobile-scroll');
  if (!snapshot) {
    snapshot = { x: window.scrollX, y: Math.max(0, window.scrollY), body: document.body.style.cssText, html: document.documentElement.style.cssText };
    Object.assign(document.body.style, { position: 'fixed', top: `${-snapshot.y}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' });
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.documentElement.dataset.mobileScrollLocked = 'true';
  }
  owners.add(owner);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    owners.delete(owner);
    if (owners.size || !snapshot) return;
    const saved = snapshot;
    snapshot = null;
    const viewportHeight = document.documentElement.style.getPropertyValue('--mobile-screen-height');
    document.body.style.cssText = saved.body;
    document.documentElement.style.cssText = saved.html;
    // Browser chrome/orientation may have changed while this lock was active.
    if (viewportHeight) document.documentElement.style.setProperty('--mobile-screen-height', viewportHeight);
    else document.documentElement.style.removeProperty('--mobile-screen-height');
    delete document.documentElement.dataset.mobileScrollLocked;
    window.scrollTo({ left: saved.x, top: saved.y, behavior: 'instant' });
  };
}
