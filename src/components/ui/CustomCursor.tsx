import { motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import '../../styles/cursor.css';
import { UI_EASE, UI_MOTION } from '../../lib/motion';

type CursorMode = 'default' | 'pointer';
export const CustomCursor = () => {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const reduced = useReducedMotion();
  useEffect(() => {
    const media = matchMedia('(min-width: 768px) and (pointer: fine)');
    let inside = false;
    let releaseFrame = 0;
    const inspect = () => {
      if (!inside || !media.matches) { setVisible(false); return; }
      const target = document.elementFromPoint(mouseX.get(), mouseY.get());
      if (!target) { setVisible(false); return; }
      setVisible(!target.closest('[data-roadmap-active="true"], [data-native-cursor]') && !document.documentElement.hasAttribute('data-scrollbar-dragging'));
      setMode(target.closest('button, a, [role="button"], input, textarea, select, [data-review-active="true"]') ? 'pointer' : 'default');
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !media.matches) return;
      // Native scrollbar drags can stop DOM pointer events: hide before entering the gutter.
      inside = event.clientX >= 0 && event.clientX < document.documentElement.clientWidth && event.clientY >= 0 && event.clientY < document.documentElement.clientHeight;
      mouseX.set(event.clientX); mouseY.set(event.clientY);
      inspect();
    };
    const leave = () => { inside = false; setVisible(false); };
    const out = (event: PointerEvent) => { if (!event.relatedTarget) leave(); };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (event.clientX >= document.documentElement.clientWidth) leave();
      inspect();
    };
    // Pointer capture is released after the capture-phase event handler.
    const up = () => { cancelAnimationFrame(releaseFrame); releaseFrame = requestAnimationFrame(inspect); };
    const activate = () => {
      document.documentElement.dataset.customCursor = String(media.matches);
      if (!media.matches) leave();
    };
    activate(); media.addEventListener('change', activate);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    document.addEventListener('pointerout', out);
    document.addEventListener('mouseleave', leave);
    window.addEventListener('blur', leave);
    window.addEventListener('scroll', inspect, true);
    return () => {
      cancelAnimationFrame(releaseFrame);
      delete document.documentElement.dataset.customCursor;
      media.removeEventListener('change', activate);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('mouseleave', leave);
      window.removeEventListener('blur', leave);
      window.removeEventListener('scroll', inspect, true);
    };
  }, [mouseX, mouseY]);
  return <motion.div data-custom-pointer data-mode={mode} aria-hidden="true" className="custom-pointer"
    style={{ x: mouseX, y: mouseY, translateX: '-50%', translateY: '-50%', width: 16, height: 16, backgroundColor: '#fff' }}
    initial={{ opacity: 0, scale: .3 }}
    animate={{ opacity: visible ? 1 : 0, scale: visible ? mode === 'pointer' ? .5 : 1 : .3 }}
    transition={reduced ? { duration: 0 } : { duration: UI_MOTION.cursor, ease: UI_EASE }} />;
};
