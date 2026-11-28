import { motion, useReducedMotion, useSpring, type MotionStyle } from 'motion/react';
import type { PointerEvent } from 'react';
import type { FadeInProps } from '../../types/animation';
import type { Branding, Language } from '../../types/content';
import { HeadingText } from '../ui/HeadingText';
import { SocialIcon } from '../ui/SocialIcon';
import { ArrowUpRight } from '../ui/icons';
import { ContactEmail } from './ContactEmail';
import { ContactPlayground } from './ContactPlayground';
import { UI_EASE } from '../../lib/motion';
import '../../styles/contact-bento.css';

type Social = { name: string; link: string };

const SOCIAL_ORDER = ['behance', 'dribbble', 'instagram', 'telegram', 'x', 'threads', 'tiktok', 'youtube'];

function socialKey(name: string) {
  const key = name.toLowerCase();
  return key === 'twitter' ? 'x' : key;
}

function tileEntrance(reduced: boolean, delay = 0) {
  return {
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 19, scale: reduced ? 1 : .98 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: .18 },
    transition: { duration: reduced ? 0 : .68, ease: UI_EASE, delay: reduced ? 0 : delay },
  };
}

const gradientSpring = { stiffness: 180, damping: 26, mass: .76, restDelta: .003 };

function SocialTile({ social, icons, delay }: { social: Social; icons: Branding['socialIcons']; delay: number }) {
  const key = socialKey(social.name);
  const reducedMotion = useReducedMotion();
  const gradientX = useSpring(0, gradientSpring);
  const gradientY = useSpring(0, gradientSpring);

  const trackGradient = ({ pointerType, currentTarget, clientX, clientY }: PointerEvent<HTMLAnchorElement>) => {
    if (pointerType !== 'mouse' || reducedMotion) return;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    if (!width || !height) return;
    gradientX.set(Math.max(-1, Math.min(1, 2 * (clientX - left) / width - 1)));
    gradientY.set(Math.max(-1, Math.min(1, 2 * (clientY - top) / height - 1)));
  };

  const resetGradient = () => { gradientX.set(0); gradientY.set(0); };

  return <motion.a {...tileEntrance(!!reducedMotion, delay)} href={social.link} target="_blank" rel="noopener noreferrer"
    className="contact-tile contact-social-tile" data-social={key}
    style={{ '--contact-gradient-x': gradientX, '--contact-gradient-y': gradientY } as MotionStyle}
    onPointerEnter={trackGradient} onPointerMove={trackGradient}
    onPointerLeave={resetGradient} onPointerCancel={resetGradient}>
    <span className="contact-social-mark" aria-hidden="true">
      <SocialIcon name={social.name} size={26} customIcons={icons} />
    </span>
    <span className="contact-social-name">{key === 'x' ? 'Twitter' : social.name}</span>
    <ArrowUpRight className="contact-social-arrow" size={17} aria-hidden="true" />
  </motion.a>;
}

export function ContactBento({ contact, language, phone, fadeIn, icons }: {
  contact: { title: string; cta: string; email: string; socials: Social[] };
  language: Language;
  phone: boolean;
  fadeIn: FadeInProps;
  icons: Branding['socialIcons'];
}) {
  const lines = contact.cta.split('\n');
  const reduced = useReducedMotion();
  const headingLines = lines.length > 2 ? [lines.slice(0, -1).join(' '), lines[lines.length - 1]] : lines;
  const orderedSocials = SOCIAL_ORDER.map(key => contact.socials.find(social => socialKey(social.name) === key));
  const fullLayout = contact.socials.length === SOCIAL_ORDER.length && orderedSocials.every(social => social !== undefined);
  const socials = fullLayout ? orderedSocials.filter(social => social !== undefined) : contact.socials;

  return <div className="contact-bento-block">
    <motion.h2 {...fadeIn} className="contact-section-label section-label">{contact.title}</motion.h2>
    <div className="contact-bento" data-full-layout={fullLayout}>
      <motion.div {...tileEntrance(!!reduced)} className="contact-tile contact-intro-tile">
        <p className="contact-tile-label">{language === 'RU'
          ? <>{'По\u00a0'}<em>проектам</em></>
          : <>Project <em>inquiries</em></>}</p>
        <div className="contact-intro-copy">
          <h3 className="contact-display"><HeadingText text={contact.cta} lines={headingLines} /></h3>
          <ContactEmail email={contact.email} language={language} phone={phone} />
        </div>
      </motion.div>
      {socials.map((social, index) => <SocialTile key={social.name} social={social} icons={icons} delay={phone ? (index % 3) * .045 : Math.min(.27, .06 + index * .034)} />)}
      <motion.div {...tileEntrance(!!reduced, phone ? 0 : .19)} className="contact-tile contact-playground-tile">
        <ContactPlayground lang={language} />
      </motion.div>
    </div>
  </div>;
}
