import { motion, useReducedMotion } from 'motion/react';
import type { MouseEvent } from 'react';
import type { Hero, Language } from '../../types/content';
import { mobileImage } from '../../lib/mobile-images';
import { UI_EASE, UI_MOTION } from '../../lib/motion';
import { ArrowUpRight, Mail } from '../ui/icons';
import { DesktopHeroBackground } from './DesktopHeroBackground';
import { useHeroImagePreview } from './useHeroImagePreview';

interface HeroSectionProps {
  content: Hero;
  language: Language;
  phone: boolean;
  ready: boolean;
  dataReady: boolean;
  paused: boolean;
  onBackgroundReady: () => void;
  onPortfolio: () => void;
  onContact: (event: MouseEvent<HTMLAnchorElement>) => void;
}

/** An editorial composition; all movement is limited to the intro, not scroll. */
export function HeroSection({ content, language, phone, ready, dataReady, paused, onBackgroundReady, onPortfolio, onContact }: HeroSectionProps) {
  const reduced = useReducedMotion();
  const previewImage = useHeroImagePreview();
  const names = content.title.split('\n');
  const [role, ...description] = content.subtitle.split('\n');
  const roles = role.split(/\s*\/\s*/);
  const intro = (step: number, distance = 20) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : distance },
    animate: { opacity: ready || reduced ? 1 : 0, y: ready || reduced ? 0 : distance },
    transition: { duration: reduced ? 0 : UI_MOTION.reveal, delay: reduced ? 0 : UI_MOTION.loaderExit * .3 + step * UI_MOTION.stagger, ease: UI_EASE },
  });

  return <section id="home" className="hero-editorial">
    <div className="hero-background-media absolute inset-0 pointer-events-none z-0" aria-hidden="true">
      <DesktopHeroBackground video={content.backgroundVideoDesktop} poster={previewImage(content.backgroundImageDesktop)}
        onReady={onBackgroundReady} deferVideo={!dataReady} paused={paused} />
      <div className="block md:hidden w-full h-full">
        {phone && (content.backgroundVideoMobile ? (
          <video autoPlay muted loop playsInline className="w-full h-full object-cover">
            <source src={content.backgroundVideoMobile} type="video/mp4" />
          </video>
        ) : content.backgroundImageMobile ? (
          <img src={previewImage(mobileImage(content.backgroundImageMobile))} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        ) : null)}
      </div>
      <div className="hero-editorial-shade absolute inset-0" />
    </div>

    <div className="hero-editorial-layout">
      <div className="hero-identity">
        <h1 className="hero-name" aria-label={names.join(' ')}>
          {names.map((name, index) => (
            <span key={index} className={`hero-name-line${index === names.length - 1 ? ' hero-name-line--accent' : ''}`} aria-hidden="true">
              <motion.span className="hero-name-ink" {...intro(index + 1, 48)}>
                {index === names.length - 1 ? <em>{name}</em> : name}
              </motion.span>
            </span>
          ))}
        </h1>
      </div>

      <div className="hero-details">
        <motion.div className="hero-role" {...intro(3)}>
          {roles.map((part, index) => <span key={index}>{part}</span>)}
        </motion.div>
        <motion.p className="hero-description" {...intro(4)}>{description.join(' ')}</motion.p>
        <motion.div className="hero-actions" {...intro(5)}>
          {(content.buttonOrder || ['viewProjects', 'contact']).map(key => key === 'viewProjects' ? (
            <button key={key} type="button" onClick={onPortfolio} className="site-button site-button--large site-button--glass hero-work-button">
              <span>{content.viewProjects}</span><ArrowUpRight size={18} />
            </button>
          ) : key === 'contact' ? (
            <a key={key} href="#contact" onClick={onContact} aria-label={content.contact}
              className="site-button site-button--large site-button--glass">
              <span>{language === 'RU' ? content.contact : 'Let’s talk'}</span><Mail size={19} />
            </a>
          ) : null)}
        </motion.div>
      </div>
    </div>

  </section>;
}
