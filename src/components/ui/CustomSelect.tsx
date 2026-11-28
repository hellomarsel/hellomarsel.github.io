import { ChevronDown } from './icons';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

// Custom Select Component
export const CustomSelect = ({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        if (dropdownRef.current) {
          dropdownRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        }
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white/5 backdrop-blur-md border border-white/10 p-6 md:p-8 rounded-none flex items-center justify-between group hover:bg-white/10 hover:border-white/20 transition-all duration-500 text-left"
        style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
      >
        <div className="flex flex-col items-start gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">{label}</span>
          <span className="text-lg md:text-2xl font-bold tracking-tightest uppercase leading-none">{value || 'Select option'}</span>
        </div>
        <div className={`p-2 rounded-full border border-white/10 transition-transform duration-500 ${isOpen ? 'rotate-180 bg-white text-black' : ''}`}>
          <ChevronDown size={16} strokeWidth={3} />
        </div>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            data-lenis-prevent
            className="absolute top-full left-0 w-full mt-2 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-none z-20 shadow-2xl max-h-80 md:max-h-[380px] overflow-y-auto custom-scrollbar"
            style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
          >
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
                className="w-full px-6 py-4 text-left text-lg hover:bg-white hover:text-black transition-colors border-b border-white/5 last:border-0"
              >
                {opt}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
