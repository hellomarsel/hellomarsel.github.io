import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../types/content';
import { decodedImage } from '../../lib/image-readiness';
import { UI_EASE_IN_OUT } from '../../lib/motion';
import '../../styles/avatar-coin.css';

export function AvatarCoin({ portrait, surprise, language }: { portrait?: string; surprise: string; language: Language }) {
  const reduced = useReducedMotion();
  const [turns, setTurns] = useState(0);
  const [readyPortrait, setReadyPortrait] = useState<string>();
  const portraitImage = useRef<HTMLImageElement>(null);
  const flipping = useRef(false);
  const mounted = useRef(true);
  const flipped = turns % 2 === 1;
  useEffect(() => {
    let active = true;
    const image = portraitImage.current;
    if (!portrait || !image) return;
    const reveal = async () => {
      try { await image.decode(); } catch { return; }
      if (active && image.naturalWidth) setReadyPortrait(portrait);
    };
    if (image.complete) void reveal();
    image.addEventListener('load', reveal);
    return () => { active = false; image.removeEventListener('load', reveal); };
  }, [portrait]);
  useEffect(() => {
    mounted.current = true;
    void decodedImage(surprise);
    return () => { mounted.current = false; };
  }, [surprise]);

  const flip = async () => {
    if (flipping.current) return;
    flipping.current = true;
    // Never turn to an undecoded image, including on a slow first visit.
    const ready = await decodedImage(surprise);
    if (!ready || !mounted.current) { flipping.current = false; return; }
    setTurns(previous => previous + 1);
  };

  return <button type="button" className="avatar-coin-button aspect-square w-full relative rounded-full max-w-[340px] xl:max-w-[400px] mx-auto lg:mx-auto"
    data-avatar-coin data-flipped={flipped} aria-pressed={flipped}
    aria-label={language === 'RU' ? (flipped ? 'Вернуть портрет' : 'Показать пасхалку') : (flipped ? 'Restore portrait' : 'Reveal a surprise')}
    onClick={event => { if (event.detail > 0) event.currentTarget.blur(); void flip(); }}>
    <motion.span className="avatar-coin" initial={false}
      animate={{ rotateY: turns * 180, rotateZ: reduced || !turns ? 0 : [0, -7, 0], rotateX: reduced || !turns ? 0 : [0, 10, 0],
        x: reduced || !turns ? 0 : [0, 10, 0], y: reduced || !turns ? 0 : [0, -16, 0] }}
      transition={{ duration: reduced ? 0 : .85, ease: UI_EASE_IN_OUT }}
      onAnimationComplete={() => { flipping.current = false; }}>
      <span className="avatar-coin-face avatar-coin-front" aria-hidden={flipped}>
        <motion.img ref={portraitImage} src={portrait} alt="Michael Marsel" width={720} height={720}
          loading="eager" fetchPriority="high" decoding="async" draggable={false}
          initial={false} animate={{ opacity: readyPortrait === portrait ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : .25, ease: UI_EASE_IN_OUT }} />
      </span>
      <span className="avatar-coin-face avatar-coin-back" aria-hidden={!flipped}>
        <img src={surprise} alt="" width={736} height={736} decoding="async" draggable={false} />
      </span>
    </motion.span>
  </button>;
}
