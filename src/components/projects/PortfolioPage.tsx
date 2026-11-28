import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Language } from '../../types/content';
import { isSafeImageUrl, isSafeUrl, PORTFOLIO_CATALOG_ENABLED, portfolioShareUrl, projectKey, projectMedia, type PortfolioProject } from '../../lib/portfolio';
import { UI_EASE } from '../../lib/motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Search, X } from '../ui/icons';
import { PortfolioEntrance, type EntranceCover } from './PortfolioEntrance';
import '../../styles/portfolio-page.css';

function projectCopy(project: PortfolioProject, language: Language) {
  return project.translations?.[language] || project;
}

function followCase(event: MouseEvent<HTMLAnchorElement>, select: () => void) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  select();
}

async function copyLink(url: string) {
  try { await navigator.clipboard.writeText(url); return true; } catch { /* Plain HTTP preview fallback. */ }
  const input = document.createElement('textarea');
  input.value = url;
  input.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
  document.body.append(input);
  const focused = document.activeElement as HTMLElement | null;
  input.select();
  try { return document.execCommand('copy'); } catch { return false; }
  finally { input.remove(); focused?.focus({ preventScroll: true }); }
}

function Artwork({ src, alt, eager = false }: { src?: string; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  return !failed && src ? <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
    draggable={false} onError={() => setFailed(true)} /> : <span className="archive-artwork-fallback" role="img" aria-label={alt}>{alt}</span>;
}

type PortfolioProps = {
  open: boolean; projects: PortfolioProject[]; selectedKey: string | null;
  onSelect: (project: PortfolioProject) => void; onClose: () => void; onBackToCatalog: () => void;
  lang: Language; setLang: (language: Language) => void; loading: boolean;
  entrance: EntranceCover[]; onEntranceComplete: () => void;
};

export function PortfolioPage(props: PortfolioProps) {
  const reduced = useReducedMotion();
  return createPortal(<AnimatePresence>{props.open && <motion.div className="archive-dialog" role="dialog"
    aria-modal="true" aria-label={props.lang === 'RU' ? 'Портфолио' : 'Portfolio'} data-lenis-prevent
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none' }}
    transition={{ duration: reduced ? 0 : .32, ease: UI_EASE }}>
    <PortfolioContent {...props} />
    {PORTFOLIO_CATALOG_ENABLED && !reduced && <PortfolioEntrance covers={props.entrance} onComplete={props.onEntranceComplete} />}
  </motion.div>}</AnimatePresence>, document.body);
}

function PortfolioContent({ projects, selectedKey, onSelect, onClose, onBackToCatalog, lang, setLang, loading }: PortfolioProps) {
  const ru = lang === 'RU';
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDivElement>(null);
  const catalogBack = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLAnchorElement | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [copiedUrl, setCopiedUrl] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selected = selectedKey ? projects.find(project => projectKey(project) === selectedKey) : undefined;
  const catalogUrl = portfolioShareUrl(location.origin);
  const shareUrl = selected ? portfolioShareUrl(location.origin, selected) : catalogUrl;
  const categories = useMemo(() => [...new Set(projects.map(project => projectCopy(project, lang).category).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, ru ? 'ru' : 'en')), [projects, lang, ru]);
  const filter = categories.includes(category) ? category : '';
  const results = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return projects.filter(project => {
      const localized = projectCopy(project, lang);
      return (!filter || filter === localized.category) &&
        [localized.title, localized.category, project.title, project.description].filter(Boolean).join(' ').toLocaleLowerCase().includes(needle);
    });
  }, [projects, query, filter, lang]);

  useEffect(() => () => clearTimeout(copyTimer.current), []);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => { requestAnimationFrame(() => opener?.focus({ preventScroll: true })); };
  }, []);
  useEffect(() => {
    const target = selectedKey ? catalogBack.current : card.current || dialog.current;
    target?.focus({ preventScroll: true });
    setManualUrl('');
  }, [selectedKey]);

  const backToCatalog = PORTFOLIO_CATALOG_ENABLED && !!selectedKey;
  const back = backToCatalog ? onBackToCatalog : onClose;
  const share = async () => {
    if (await copyLink(shareUrl)) {
      clearTimeout(copyTimer.current);
      setCopiedUrl(shareUrl);
      copyTimer.current = setTimeout(() => setCopiedUrl(''), 1600);
    } else setManualUrl(shareUrl);
  };

  return <div ref={dialog} className="archive-shell" tabIndex={-1} onKeyDown={event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (manualUrl) setManualUrl('');
      else back();
    }
    if (event.key !== 'Tab') return;
    const controls = [...(dialog.current?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input,select') || [])]
      .filter(el => el.getClientRects().length && !el.closest('[inert]'));
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last?.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }}>
    <div className="archive-top">
      <button type="button" ref={catalogBack} className="site-button archive-back" onClick={back}>
        <ArrowLeft size={16} />{backToCatalog ? (ru ? 'Все проекты' : 'All projects') : (ru ? 'На главную' : 'Back to site')}
      </button>
      <div className="archive-tools">
        <button type="button" className="site-button site-button--icon" onClick={() => void share()}
          aria-label={selectedKey ? (ru ? 'Скопировать ссылку на проект' : 'Copy project link') : (ru ? 'Скопировать ссылку на каталог' : 'Copy catalog link')}>
          {copiedUrl === shareUrl ? <Check size={16} /> : <Copy size={16} />}
        </button>
        <button type="button" className="site-button archive-language" onClick={() => { setCategory(''); setLang(ru ? 'EN' : 'RU'); }}
          aria-label={ru ? 'Switch to English' : 'Переключить на русский'}>{ru ? 'EN' : 'RU'}</button>
      </div>
    </div>

    {PORTFOLIO_CATALOG_ENABLED && <div className="archive-catalog-scroll" inert={!!selectedKey} aria-hidden={!!selectedKey}>
      <div className="archive-catalog">
        <header className="archive-catalog-heading">
          <h1>{ru ? <>Все <em>проекты.</em></> : <>All <em>projects.</em></>}</h1>
          <div className="archive-filters">
            <label className="archive-field"><Search size={17} /><input type="search" value={query} maxLength={100}
              aria-label={ru ? 'Поиск проектов' : 'Search projects'} placeholder={ru ? 'Найти проект' : 'Search projects'} onChange={event => setQuery(event.target.value)} /></label>
            <select className="archive-field archive-category-filter" aria-label={ru ? 'Категория проекта' : 'Project category'} value={filter} onChange={event => setCategory(event.target.value)}>
              <option value="">{ru ? 'Все категории' : 'All categories'}</option>
              {categories.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </header>
        <ul className="archive-grid">
          {results.map((project, index) => {
            const copy = projectCopy(project, lang);
            const cover = isSafeImageUrl(project.image) ? project.image : projectMedia(project)[0];
            return <motion.li key={projectKey(project)} initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : .5, delay: reduced ? 0 : Math.min(index, 3) * .065, ease: UI_EASE }}>
              <a className="archive-card" href={portfolioShareUrl(location.origin, project)} onClick={event => followCase(event, () => {
                card.current = event.currentTarget;
                onSelect(project);
              })}>
                <span className="archive-card-art"><Artwork key={cover} src={cover} alt="" eager={index < 2} /></span>
                <div className="archive-card-caption">
                  <div><span className="archive-card-category">{copy.category}</span><h2>{copy.title}</h2></div>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </div>
              </a>
            </motion.li>;
          })}
        </ul>
        {!results.length && <p className="archive-empty" role="status">{loading ? (ru ? 'Загружаем проекты…' : 'Loading projects…')
          : (ru ? 'Проекты не найдены.' : 'No projects found.')}</p>}
      </div>
    </div>}

    <AnimatePresence initial={false}>{selectedKey && <motion.div key="case" className="archive-case-scroll" role="region"
      aria-label={ru ? 'Кейс' : 'Case study'} initial={{ opacity: 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, pointerEvents: 'none' }} transition={{ duration: reduced ? 0 : .3, ease: UI_EASE }}>
      {selected ? <CaseStudy key={projectKey(selected)} project={selected} projects={projects} lang={lang} onSelect={onSelect} />
        : <p className="archive-empty" role="status">{loading ? (ru ? 'Загружаем проект…' : 'Loading project…') : (ru ? 'Проект не найден.' : 'Project not found.')}</p>}
    </motion.div>}</AnimatePresence>

    {manualUrl && <div className="archive-manual-link">
      <label>{ru ? 'Скопируйте ссылку' : 'Copy this link'}<input readOnly value={manualUrl} onFocus={event => event.target.select()} autoFocus /></label>
      <button type="button" className="site-button site-button--icon" onClick={() => setManualUrl('')} aria-label={ru ? 'Закрыть' : 'Close'}><X size={16} /></button>
    </div>}
    <span className="sr-only" role="status">{copiedUrl === shareUrl ? (ru ? 'Ссылка скопирована' : 'Link copied') : ''}</span>
  </div>;
}

function CaseStudy({ project, projects, lang, onSelect }: { project: PortfolioProject; projects: PortfolioProject[]; lang: Language; onSelect: (project: PortfolioProject) => void }) {
  const ru = lang === 'RU';
  const copy = projectCopy(project, lang);
  const images = projectMedia(project);
  const next = projects.length > 1 ? projects[(projects.indexOf(project) + 1) % projects.length] : undefined;
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    root.current?.closest('.archive-case-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return <article className="archive-case" ref={root}>
    <header className="archive-case-intro">
      <div><p className="archive-card-category">{copy.category}</p><h2>{copy.title}</h2></div>
      <div>{project.description && <p className="archive-case-description">{project.description}</p>}
        {isSafeUrl(project.link) && <a className="site-button" href={project.link} target="_blank" rel="noopener noreferrer">{ru ? 'Открыть оригинал' : 'View original'}<ArrowUpRight size={15} /></a>}</div>
    </header>
    <div className="archive-gallery">{images.map((image, index) => <figure key={image}>
      <Artwork src={image} alt={images.length > 1 ? copy.title + ' — ' + (index + 1) : copy.title} eager={index === 0} />
    </figure>)}</div>
    {next && <a className="archive-next" href={portfolioShareUrl(location.origin, next)} onClick={event => followCase(event, () => onSelect(next))}>
      <span><span className="archive-card-category">{ru ? 'Следующий проект' : 'Next project'}</span><strong>{projectCopy(next, lang).title}</strong></span><ArrowRight size={24} />
    </a>}
  </article>;
}
