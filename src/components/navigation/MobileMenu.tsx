import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Globe, X } from '../ui/icons';
import { NavigationLabel } from './NavigationLabel';
import { SocialIcon } from '../ui/SocialIcon';
import { UI_EASE, UI_EASE_IN_OUT, UI_MOTION } from '../../lib/motion';
import type { Content, Language } from '../../types/content';

export function MobileMenu({ open, logoUrl, content, alternateContent, lang, onClose, onNavigate, onLanguageChange }: {
  open: boolean; logoUrl: string; content: Content; alternateContent: Content; lang: Language; onClose: () => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
  onLanguageChange: () => void;
}) {
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Open after App's layout effect has fixed the page for the scroll lock.
    // The dialog then enters the top layer with that lock already applied.
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); previous?.focus({ preventScroll: true }); };
  }, [open, onClose]);

  return createPortal(<dialog ref={dialog} id="mobile-menu" className="mobile-menu-layer" aria-label={lang === 'RU' ? 'Меню' : 'Navigation'}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <AnimatePresence onExitComplete={() => { if (!open) dialog.current?.close(); }}>
    {open && <motion.div key="mobile-menu-backdrop" className="mobile-menu-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: reduced ? 0 : UI_MOTION.close, ease: UI_EASE_IN_OUT } }} transition={{ duration: reduced ? 0 : UI_MOTION.accordion, ease: UI_EASE }} />}
    {open && <motion.div key="mobile-menu-content" className="mobile-menu-drawer"
      initial={{ y: reduced ? 0 : 36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduced ? 0 : 24, opacity: 0 }}
      transition={{ duration: reduced ? 0 : UI_MOTION.accordion, ease: UI_EASE_IN_OUT }}>
      <div className="mobile-menu-toolbar">
        <a className="mobile-menu-brand" href="#home" onClick={event => onNavigate(event, 'home')} aria-label={lang === 'RU' ? 'На главную' : 'Back to top'}><img src={logoUrl} alt="" /></a>
        <button ref={close} type="button" onClick={onClose} className="mobile-menu-close" aria-label={lang === 'RU' ? 'Закрыть меню' : 'Close menu'}><X size={26} /></button>
      </div>
      <div className="mobile-menu-content">
        <nav className="mobile-menu-links">{(['about', 'work', 'pricing', 'testimonials', 'faq', 'contact'] as const).map((id, index) =>
          <motion.a initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : UI_MOTION.accordion, delay: reduced ? 0 : index * UI_MOTION.stagger, ease: UI_EASE }} key={id} aria-label={content.nav[id]} href={'#' + id} onClick={event => onNavigate(event, id)}><NavigationLabel text={content.nav[id]} alternateText={alternateContent.nav[id]} language={lang} /></motion.a>)}</nav>
        <a href={`mailto:${content.contact.email}`} onClick={onClose} className="mobile-menu-request"><span>{content.contact.requestProject}</span><i aria-hidden="true"><ArrowUpRight size={16} /></i></a>
        <div className="mobile-menu-footer">
          <div className="mobile-menu-socials">{content.contact.socials.map(social => <a key={social.name} className="mobile-menu-social" href={social.link} target="_blank" rel="noopener noreferrer" aria-label={social.name}><SocialIcon name={social.name} size={20} customIcons={content.branding?.socialIcons} /></a>)}</div>
          <div className="mobile-menu-meta"><button type="button" onClick={onLanguageChange} className="mobile-menu-language"><Globe size={16} /><NavigationLabel text={lang} alternateText={lang === 'RU' ? 'EN' : 'RU'} language={lang} /></button><span>{content.footer.rights}</span></div>
        </div>
      </div>
    </motion.div>}
    </AnimatePresence>
  </dialog>, document.body);
}
