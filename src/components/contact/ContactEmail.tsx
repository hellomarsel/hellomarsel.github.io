import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../types/content';
import { emailLinkProps } from '../../lib/email';
import { ArrowUpRight, Check, Copy } from '../ui/icons';
import { UI_EASE } from '../../lib/motion';

export function ContactEmail({ email, language, phone }: { email: string; language: Language; phone: boolean }) {
  const [copied, setCopied] = useState<'copied' | 'selected' | null>(null);
  const address = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ru = language === 'RU';
  const reduced = useReducedMotion();
  const labels = ru ? { idle: 'Скопировать адрес', copied: 'Скопировано', selected: 'Адрес выделен' }
    : { idle: 'Copy address', copied: 'Copied', selected: 'Address selected' };
  const status = copied ?? 'idle';
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(email);
      setCopied('copied');
    } catch {
      // Plain HTTP phone previews may lack the Clipboard API; keep the address selectable.
      if (address.current) {
        const range = document.createRange(); range.selectNodeContents(address.current);
        const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
      }
      setCopied('selected');
    }
    timer.current = setTimeout(() => setCopied(null), 1100);
  };

  if (phone) return <div className="contact-email-group contact-email-mobile">
    <a ref={address} {...emailLinkProps(email, false)} className="site-button site-button--large site-button--filled">
      {email}<ArrowUpRight size={16} />
    </a>
    <button type="button" className="site-button site-button--icon contact-email-mobile-copy" onClick={() => { void copy(); }} aria-label={labels[status]}>
      {copied === 'copied' ? <Check size={17} /> : <Copy size={17} />}
    </button>
    <span className="sr-only" role="status">{copied ? labels[status] : ''}</span>
  </div>;

  return <div className="contact-email-group">
    <a ref={address} {...emailLinkProps(email, !phone)} className="site-button site-button--large site-button--filled"
      title={phone ? (ru ? 'Открыть почтовое приложение' : 'Open email app') : (ru ? 'Написать в Gmail' : 'Write in Gmail')}>
      {email}<ArrowUpRight size={16} />
    </a>
    <div className="contact-email-options">
      <button type="button" onClick={() => { void copy(); }} aria-label={labels[status]}>
        <span className="contact-email-copy-content">
          <Copy size={13} />
          <span className="contact-email-copy-label" aria-hidden="true">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={language + status} className="contact-email-copy-text"
                initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -6 }}
                transition={{ duration: reduced ? 0 : .22, ease: UI_EASE }}>
                {labels[status]}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
      </button>
      <span className="contact-email-hint contact-email-copy-content">{ru ? 'или нажмите на адрес, чтобы написать' : 'or click the address to email me'}</span>
      <span className="sr-only" role="status">{copied ? labels[status] : ''}</span>
    </div>
  </div>;
}
