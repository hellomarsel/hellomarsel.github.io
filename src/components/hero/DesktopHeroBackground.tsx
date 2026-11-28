import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { decodedImage } from '../../lib/image-readiness';
import { UI_EASE, UI_MOTION } from '../../lib/motion';

const playbackQuery = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(playbackQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

export function DesktopHeroBackground({ video, poster, onReady, deferVideo = false, paused = false }: { video?: string; poster?: string; onReady?: () => void; deferVideo?: boolean; paused?: boolean }) {
  const player = useRef<HTMLVideoElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const canPlay = useSyncExternalStore(subscribe, () => window.matchMedia(playbackQuery).matches, () => false);
  useEffect(() => {
    if (!video || !canPlay) onReady?.();
  }, [video, canPlay, onReady]);
  useEffect(() => {
    let active = true;
    if (poster && canPlay) void decodedImage(poster).then(ready => { if (active && ready) onReady?.(); });
    return () => { active = false; };
  }, [poster, canPlay, onReady]);
  useEffect(() => {
    const video = player.current, element = host.current;
    if (!video || !element) return;
    let visible = element.getBoundingClientRect().bottom > 0;
    const update = () => {
      if (paused || deferVideo || !visible || document.hidden) video.pause();
      else void video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(element); document.addEventListener('visibilitychange', update); update();
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); video.pause(); };
  }, [paused, deferVideo, video, canPlay]);

  return (
    <div ref={host} className="hidden md:block w-full h-full bg-cover bg-center" style={{ backgroundImage: poster ? `url("${poster}")` : undefined }} aria-hidden="true">
      {video && canPlay && (
        <motion.video ref={player} autoPlay={!paused && !deferVideo} muted loop playsInline poster={poster} preload={deferVideo ? 'metadata' : 'auto'} className="w-full h-full object-cover"
          initial={{ opacity: 0 }} animate={{ opacity: videoReady ? 1 : 0 }} transition={{ duration: UI_MOTION.reveal, ease: UI_EASE }}
          onCanPlay={() => { setVideoReady(true); onReady?.(); }} onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }}>
          <source src={video} type="video/mp4" onError={onReady} />
        </motion.video>
      )}
    </div>
  );
}
