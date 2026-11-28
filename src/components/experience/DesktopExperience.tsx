import { HeadingText } from '../ui/HeadingText';
import { motion, useReducedMotion } from 'motion/react';

import { UI_EASE, UI_MOTION } from '../../lib/motion';

// ==================== DesktopExperience ====================
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DesktopExperience = ({ items, hoveredRoadmapIndex, setHoveredRoadmapIndex, setHoveredRoadmapImage }: { items: any[], hoveredRoadmapIndex: number | null, setHoveredRoadmapIndex: (i: number | null) => void, setHoveredRoadmapImage: (i: string | null) => void }) => {
  const reduced = useReducedMotion();
  return (
    <div 
      className="hidden lg:flex flex-col border-y border-white/10 divide-y divide-white/10 -mx-6 md:-mx-12"
      data-roadmap-active={hoveredRoadmapIndex !== null && window.innerWidth >= 1024 ? "true" : "false"}
      onMouseLeave={() => {
        setHoveredRoadmapIndex(null);
        setHoveredRoadmapImage(null);
      }}
    >
      {items.map((item, i) => {
        const styles = [
          { bg: 'bg-[#2F794F]', text: 'text-[#FEFAE0]', secondary: 'text-[#FEFAE0]/70' },
          { bg: 'bg-[#FFD100]', text: 'text-[#202020]', secondary: 'text-[#202020]/70' },
          { bg: 'bg-[#3116FB]', text: 'text-[#FFFFFF]', secondary: 'text-[#FFFFFF]/70' },
          { bg: 'bg-white', text: 'text-black', secondary: 'text-black/70' }
        ][i % 4];
        const isHovered = hoveredRoadmapIndex === i;

        return (
          <motion.div
            key={i}
            initial={{ opacity: reduced ? 1 : 0, x: reduced ? 0 : -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: reduced ? 0 : i * UI_MOTION.stagger, duration: reduced ? 0 : UI_MOTION.reveal, ease: UI_EASE }}
            onPointerEnter={() => {
              setHoveredRoadmapIndex(i);
              setHoveredRoadmapImage(item.image || null);
            }}
            data-roadmap-item
            data-roadmap-index={i}
            data-roadmap-image={item.image}
            className={`group relative min-h-[85vh] lg:min-h-0 lg:h-auto flex flex-col justify-center overflow-hidden transition-all duration-700 ${
              isHovered ? styles.bg : 'bg-transparent'
            }`}
          >
            <div className={`absolute inset-0 transition-colors duration-700 z-0 ${isHovered ? styles.bg : 'bg-transparent'}`} />
            <div className="py-14 px-12 grid grid-cols-12 gap-8 relative z-10 pointer-events-none transition-all duration-700">
              <div className="col-span-3">
                <span className={`text-[10px] uppercase tracking-[0.2em] font-bold block mb-2 transition-colors duration-500 ${
                  isHovered ? styles.secondary : 'text-white/40'
                }`}>
                  {item.year}
                </span>
                <h4 className={`text-lg font-bold uppercase tracking-tightest transition-colors duration-500 ${
                  isHovered ? styles.text : 'text-white'
                }`}>
                  {item.company}
                </h4>
              </div>
              <div className="col-span-9">
                <h3 className={`text-2xl md:text-3xl font-bold tracking-tightest mb-4 uppercase transition-colors duration-500 ${
                  isHovered ? styles.text : 'text-white'
                }`}>
                  <HeadingText text={item.title} />
                </h3>
                <p className={`text-base md:text-lg font-light leading-relaxed max-w-2xl transition-colors duration-500 ${
                  isHovered ? styles.secondary : 'text-muted'
                }`}>
                  {item.description}
                </p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
