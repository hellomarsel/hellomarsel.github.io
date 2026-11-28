import { HeadingText } from '../ui/HeadingText';
import { motion } from 'motion/react';

// ==================== TabletExperience ====================
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TabletExperience = ({ items }: { items: any[] }) => {
  return (
    <div id="mobile-experience-blocks" className="lg:hidden -mx-6 md:-mx-12 flex flex-col relative">
      {items.map((item, i) => {
        const styles = [
          { bg: 'bg-[#2F794F]', text: 'text-[#FEFAE0]', secondary: 'text-[#FEFAE0]/70' },
          { bg: 'bg-[#FFD100]', text: 'text-[#202020]', secondary: 'text-[#202020]/70' },
          { bg: 'bg-[#3116FB]', text: 'text-[#FFFFFF]', secondary: 'text-[#FFFFFF]/70' },
          { bg: 'bg-[#E3363A]', text: 'text-[#FFFFFF]', secondary: 'text-[#FFFFFF]/70' }
        ][i % 4];

        return (
          <div
            key={i}
            className={`sticky top-0 h-[100dvh] flex flex-col justify-center overflow-hidden transition-colors duration-700 ${styles.bg}`}
          >
            <div className={`absolute inset-0 transition-colors duration-700 -z-10 ${styles.bg}`} />
            
            <div className="px-6 md:px-12 pt-[max(100px,15vh)] pb-[max(60px,8vh)] space-y-6 relative z-10">
              <motion.span 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className={`block text-[10px] uppercase tracking-[0.2em] font-bold transition-colors duration-500 ${styles.secondary}`}
              >
                {item.year}
              </motion.span>

              <motion.h4 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className={`text-lg font-bold uppercase tracking-tightest transition-colors duration-500 ${styles.text}`}
              >
                {item.company}
              </motion.h4>

              <motion.h3 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className={`text-2xl font-bold tracking-tightest uppercase transition-colors duration-500 ${styles.text}`}
              >
                <HeadingText text={item.title} />
              </motion.h3>

              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className={`text-base font-light leading-relaxed max-w-xl transition-colors duration-500 ${styles.secondary}`}
              >
                {item.description}
              </motion.p>

              {item.image && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full aspect-square overflow-hidden rounded-none border border-white/10"
                >
                  <img
                    src={item.image}
                    alt=""
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
