import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { ASSETS } from '../../config/assets';
import { UI_EASE, UI_MOTION, UI_SPRING } from '../../lib/motion';
import type { Language } from '../../types/content';
import '../../styles/pricing-folder.css';
const FOLDER_CONFIG = {

  colors: {

    backGradient: {
      from: "#5E92D0",         // Цвет верхней части задней стенки и ушка (светло-голубой)
      to: "#5E92D0"            // Цвет нижней части задней стенки (сделайте его другим, если хотите градиент сзади!)
    },

    flapGradient: {
      from: "#B1CFFF",         // Верхний блик (светлый небесный)
      via: "#5E92D0",          // Средний тон (ярко-голубой)
      to: "#316097"            // Нижний полутон (более мягкий синий)
    }
  },

  flap: {
    initialRotateX: 0, // Наклон крышки в покое (в градусах). Чем ближе к 0, тем сильнее закрыта.
    initialY: 0,         // Смещение крышки по вертикали в покое px.
    hoverRotateX: -28,   // Наклон крышки при наведении (открытие папки).
    hoverY: 0,          // Смещение крышки книзу при наведении.
  },

  innerSheet: {
    initialRotateX: 0,   // Наклон в покое (в градусах).
    initialY: 0,        // Позиция Y в покое px, чтобы он выглядывал сверху как белая линия/лист.
    hoverRotateX: -14,   // Наклон листа назад при открытии (в градусах) для 3D глубины.
    hoverY: -10,          // Смещение по вертикали при наведении.
  },

  tilt: {

    rotateXRange: [14, 0, -18], 

    rotateYRange: [-10, 0, 10],
  },

  cards: {
    initialRotateX: 0,   // Наклон листов в покое (в градусах). 
    hoverRotateX: -14,   // Общий наклон веера параллельно большому листу.

    hoverYMobile: (i: number) => -42 - i * 12,

    hoverYDesktop: (i: number) => -50 - i * 25,
  }
};

export const FolderPriceTrigger = ({ onClick, lang, modalOpen = false }: { onClick: () => void; lang: Language; modalOpen?: boolean }) => {
  const backGradientId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [elementSize, setElementSize] = useState({ width: 0, height: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [isInView, setIsInView] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [latched, setLatched] = useState(false);
  const [interactionArmed, setInteractionArmed] = useState(true);
  const frozen = useRef(false);
  const suppressRestoredFocus = useRef(false);
  const wasModalOpen = useRef(modalOpen);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const openingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();
  const phone = windowWidth < 768;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const open = () => {
    if (modalOpen || openingTimer.current !== null) return;
    setInteractionArmed(false); suppressRestoredFocus.current = true; frozen.current = true; setLatched(true);
    if (!phone || reduced) { onClick(); return; }
    openingTimer.current = setTimeout(() => {
      openingTimer.current = null;
      onClick();
    }, 320);
  };
  useEffect(() => () => { if (openingTimer.current !== null) clearTimeout(openingTimer.current); }, []);
  useEffect(() => {
    const closed = wasModalOpen.current && !modalOpen;
    wasModalOpen.current = modalOpen;
    if (!closed) return;
    const frame = requestAnimationFrame(() => {
      frozen.current = false;
      setLatched(false); setIsHovered(false); setIsFocused(false);
      x.set(0); y.set(0);
    });
    return () => cancelAnimationFrame(frame);
  }, [modalOpen, x, y]);

  useEffect(() => {
    if (window.matchMedia('(max-width: 767px) and (pointer: coarse)').matches) return;
    let frame = 0;
    const track = (event: PointerEvent) => { if (event.pointerType === 'mouse') lastPointer.current = { x: event.clientX, y: event.clientY }; };
    const checkHover = () => {
      if (modalOpen || frozen.current || !lastPointer.current) return;
      const point = lastPointer.current;
      const hit = document.elementFromPoint(point.x, point.y);
      const inside = !!hit && !!containerRef.current?.contains(hit);
      setIsHovered(inside);
      if (!inside) { setIsFocused(false); x.set(0); y.set(0); }
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(checkHover); };
    const leave = () => { lastPointer.current = null; if (!modalOpen) { setIsHovered(false); setIsFocused(false); x.set(0); y.set(0); } };
    window.addEventListener('pointermove', track);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('blur', leave);
    document.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', track);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('blur', leave);
      document.removeEventListener('mouseleave', leave);
    };
  }, [modalOpen, x, y]);

  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !modalOpen && !document.querySelector('[role="dialog"]:not([inert])')) suppressRestoredFocus.current = false;
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [modalOpen]);

  const springConfig = UI_SPRING;
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  const rotateX = useTransform(
    ySpring,
    [-elementSize.height / 2, 0, elementSize.height / 2],
    FOLDER_CONFIG.tilt.rotateXRange
  );
  const rotateY = useTransform(
    xSpring,
    [-elementSize.width / 2, 0, elementSize.width / 2],
    FOLDER_CONFIG.tilt.rotateYRange
  );
  // Align the lower edge with the front despite their different 3D depths.
  const sheetX = useTransform(rotateY, angle => 10 * Math.tan(angle * Math.PI / 180));
  const sheetScaleX = useTransform(rotateY, angle => .99 - Math.abs(angle) * .0006);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setElementSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      setWindowWidth(window.innerWidth);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (windowWidth < 768) return;
    x.set(0);
    y.set(0);
  }, [isMobile, windowWidth, elementSize.width, elementSize.height, x, y]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (modalOpen || isMobile) return;
    frozen.current = false;
    setInteractionArmed(true);
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const centerX = elementSize.width / 2;
    const centerY = elementSize.height / 2;
    setIsHovered(true);
    setIsFocused(false);
    // A soft saturation retains a little movement near the edges instead of clamping abruptly.
    x.set(Math.tanh((mouseX - centerX) / Math.max(1, centerX) * .85) / Math.tanh(.85) * centerX);
    y.set(Math.tanh((mouseY - centerY) / Math.max(1, centerY) * .85) / Math.tanh(.85) * centerY);
  };

  const handleMouseLeave = () => {
    if (modalOpen || windowWidth < 768) return;
    frozen.current = false;
    setLatched(false);
    setIsFocused(false);
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const folderActive = latched || (!phone && interactionArmed && ((isMobile && isInView) || isFocused || isHovered));


  return (
    <motion.div initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE }} className="pricing-folder-wrapper relative py-12 flex items-center justify-center overflow-visible select-none">
      
      <motion.div 
        ref={containerRef}
        className="pricing-folder-target relative cursor-pointer w-[340px] h-[240px] md:w-[680px] md:h-[500px] mx-auto group flex items-center justify-center overflow-visible"
        role="button"
        tabIndex={0}
        aria-label={lang === 'RU' ? 'Открыть прайс-лист' : 'Open price list'}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } }}
        onFocus={event => { if (!modalOpen && !suppressRestoredFocus.current && event.currentTarget.matches(':focus-visible')) { setInteractionArmed(true); setIsFocused(true); } }}
        onPointerDown={() => setIsFocused(false)}
        onBlur={() => { if (!frozen.current) setIsFocused(false); }}
        onClick={open}
        data-price-card
        onViewportEnter={() => { setIsInView(true); if (!modalOpen) setInteractionArmed(true); }}
        onViewportLeave={() => setIsInView(false)}
        viewport={{ once: false, amount: 0.4 }}
        onMouseEnter={() => { if (!phone && !modalOpen) { frozen.current = false; setLatched(false); setInteractionArmed(true); setIsFocused(false); setIsHovered(true); } }}
        animate={folderActive ? "hover" : "initial"}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          perspective: 1000,
        }}
      >
        
        <div 
          className="pricing-folder-body relative w-[280px] h-[180px] md:w-[480px] md:h-[340px] pointer-events-none"
          style={{
            transformStyle: "preserve-3d"
          }}
        >
          <motion.div
            className="absolute inset-0 w-full h-full"
            style={{
              rotateX: phone ? 0 : rotateX,
              rotateY: phone ? 0 : rotateY,
              transformStyle: "preserve-3d"
            }}
          >
          
          <div 
            className="folder-ground-shadow absolute -bottom-10 left-1/2 -translate-x-1/2 w-[90%] h-6 bg-[#0f2042]/15 blur-2xl rounded-full transition-all duration-700 group-hover:bg-[#0f2042]/22 group-hover:blur-3xl px-12"
            style={{ transform: "translateZ(-40px)" }} 
          />

          <div 
            className="absolute inset-0 z-0" 
            style={{ 
              transform: `translateZ(-10px) scaleX(${phone ? 1 : 1.01})`,
            }}
          >
            
            <svg className="absolute left-0 -top-[12px] md:-top-[22px] w-full h-[calc(100%+12px)] md:h-[calc(100%+22px)]" viewBox="0 0 480 362" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <defs><linearGradient id={backGradientId} x1="0" y1="0" x2="0" y2="362" gradientUnits="userSpaceOnUse"><stop stopColor="#91B9ED" /><stop offset=".18" stopColor={FOLDER_CONFIG.colors.backGradient.from} /><stop offset="1" stopColor="#467CB9" /></linearGradient></defs>
              <path d="M24 0H150C161 0 168 3 175 11L186 24C192 31 198 34 208 34H452C468 34 480 46 480 62V334C480 350 468 362 452 362H28C12 362 0 350 0 334V24C0 10 10 0 24 0Z" fill={`url(#${backGradientId})`} />
              <path d="M1 25C1 11 10 1 24 1H150C161 1 168 4 174 12L185 25C191 32 198 35 208 35H451" stroke="#DDEBFF" strokeOpacity=".4" strokeWidth="1.25" />
            </svg>
          </div>

          {/* Flatten the fan into one plane. Fixed paint order prevents the papers from
              intersecting each other while their staggered positions are changing. */}
          <motion.div className="absolute inset-0 origin-bottom" data-folder-fan
            variants={{ initial: { rotateX: FOLDER_CONFIG.cards.initialRotateX }, hover: { rotateX: FOLDER_CONFIG.cards.hoverRotateX } }}
            transition={reduced ? { duration: 0 } : UI_SPRING}
            style={{ z: 0, transformStyle: 'flat' }}>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              data-folder-paper={i}
              variants={{
                initial: { 
                  y: windowWidth < 768 ? 40 : 65,
                  x: i === 0 ? -12 : i === 1 ? 0 : 12,
                  rotate: 0, 
                  opacity: 0, 
                  scale: 0.85,
                  
                },
                hover: {
                  y: windowWidth < 768 
                    ? FOLDER_CONFIG.cards.hoverYMobile(i) 
                    : FOLDER_CONFIG.cards.hoverYDesktop(i), 
                  x: windowWidth < 768 
                    ? (-44 + i * 44)
                    : windowWidth < 1280 
                      ? (-65 + i * 65) 
                      : (-85 + i * 85), 
                  rotate: -4 + i * 4,
                  opacity: 1,
                  scale: windowWidth < 768 
                    ? 0.90 
                    : windowWidth < 1280 
                      ? 0.98 
                      : 1, 
                  
                }
              }}
              transition={reduced ? { duration: 0 } : { ...UI_SPRING, delay: folderActive ? i * UI_MOTION.stagger : 0 }}
              className="absolute top-6 md:top-10 left-1/2 -translate-x-1/2 w-[108px] h-[72px] md:w-[180px] md:h-[130px] xl:w-60 xl:h-44 bg-[#F2F2F7] border border-white shadow-2xl rounded-xl p-3 md:p-6 flex flex-col justify-between overflow-hidden transform-gpu pointer-events-none"
              style={{ 
                boxShadow: '0 10px 30px rgba(0,0,0,0.1), inset 0 0 15px rgba(255,255,255,1)',
                zIndex: 3 - i
              }}
            >
              <div className="space-y-2 pt-1">
                <div className="w-10 h-1 bg-black/10 rounded-full" />
                <div className="w-16 h-1 bg-black/5 rounded-full" />
              </div>
              
              <div className="flex items-center justify-end pr-2">
                <div className="text-2xl md:text-5xl font-bold text-black/5 select-none italic">
                  {i === 0 ? '$' : i === 1 ? '₽' : '€'}
                </div>
              </div>

              <div className="space-y-1.5 pb-1">
                <div className="w-full h-px bg-black/5" />
                <div className="w-1/2 h-px bg-black/5" />
              </div>
            </motion.div>
          ))}
          </motion.div>

          <motion.div
            variants={{
              initial: {
                rotateX: FOLDER_CONFIG.innerSheet.initialRotateX,
                y: FOLDER_CONFIG.innerSheet.initialY,
                scale: 1,
                opacity: 1
              },
              hover: {
                rotateX: FOLDER_CONFIG.innerSheet.hoverRotateX,
                y: phone ? -28 : FOLDER_CONFIG.innerSheet.hoverY,
                scale: 1,
                opacity: 1
              }
            }}
            transition={reduced ? { duration: 0 } : UI_SPRING}
            className="absolute inset-x-0 bottom-0 h-[86%] bg-white rounded-[16px] md:rounded-[26px] border border-white/40 shadow-xl z-10 origin-bottom transform-gpu flex flex-col justify-between pointer-events-none"
            style={{ 
              z: 10,
              x: phone ? 0 : sheetX,
              scaleX: phone ? 1 : sheetScaleX,
              boxShadow: "0 -4px 15px rgba(0,0,0,0.06), inset 0 0 10px rgba(255,255,255,1)"
            }}
          >
            
            <div className="p-3 md:p-5 space-y-2 md:space-y-3">
              <div className="flex gap-2 items-center">
                <div className="w-8 h-1 md:w-12 md:h-1.5 bg-[#206CBF]/30 rounded-full" />
                <div className="w-12 h-0.5 md:w-20 md:h-1 bg-zinc-200/50 rounded-full" />
              </div>
              <div className="space-y-1 md:space-y-1.5">
                <div className="w-full h-0.5 md:h-1 bg-zinc-100/70 rounded-full" />
                <div className="w-[95%] h-0.5 md:h-1 bg-zinc-100/70 rounded-full" />
                <div className="w-[85%] h-0.5 md:h-1 bg-zinc-100/70 rounded-full" />
              </div>
            </div>
            
            <div className="p-3 md:p-5 flex justify-end">
              <div className="w-8 h-1 md:w-12 md:h-1.5 bg-[#206CBF]/10 rounded-full" />
            </div>
          </motion.div>

          <motion.div 
            variants={{
              initial: { 
                rotateX: FOLDER_CONFIG.flap.initialRotateX, 
                y: FOLDER_CONFIG.flap.initialY, 
                scale: 1
              },
              hover: { 
                rotateX: windowWidth < 768 ? FOLDER_CONFIG.flap.hoverRotateX : FOLDER_CONFIG.flap.hoverRotateX, 
                y: windowWidth < 768 ? FOLDER_CONFIG.flap.hoverY : FOLDER_CONFIG.flap.hoverY, 
                scale: 1
              }
            }}
            transition={{ type: 'spring', stiffness: 180, damping: 25 }}
            className="absolute bottom-0 h-[81%] inset-x-0 z-20 origin-bottom transform-gpu pointer-events-none"
            style={{ z: 20, scaleX: phone ? 1 : 0.98, perspective: 1200 }}
          >
            
            <div 
              className="absolute inset-0 rounded-[18px] md:rounded-[28px] shadow-[-5px_-10px_30px_rgba(15,32,66,0.11)] overflow-hidden flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${FOLDER_CONFIG.colors.flapGradient.from} 0%, ${FOLDER_CONFIG.colors.flapGradient.via} 50%, ${FOLDER_CONFIG.colors.flapGradient.to} 100%)`
              }}
            >
               
               <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5" />

               <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay pointer-events-none folder-original-texture" />

               <div className="relative z-10 flex items-center justify-center w-[58%]">
                 <img src={ASSETS.PRELOADER_LOGOTYPE} alt="Marsel`" className="w-full h-auto object-contain" draggable={false} decoding="async" />
               </div>
            </div>
          </motion.div>
        </motion.div>
        </div>

        <motion.div 
          variants={{
            initial: { opacity: 0, y: 6 },
            hover: { opacity: 1, y: 0 }
          }}
          transition={{ duration: reduced ? 0 : UI_MOTION.accordion, ease: UI_EASE }}
          initial={false}
          animate={!modalOpen && !latched && (phone || (folderActive && (isHovered || isFocused))) ? 'hover' : 'initial'}
          className="folder-open-hint absolute -bottom-6 md:bottom-0 left-1/2 -translate-x-1/2 flex pointer-events-none whitespace-nowrap"
        >
          <span className="folder-hint-line" aria-hidden="true" /><span>{lang === 'RU' ? 'Нажмите, чтобы открыть' : 'Click to open'}</span><span className="folder-hint-line" aria-hidden="true" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
