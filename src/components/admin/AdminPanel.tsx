import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, doc } from 'firebase/firestore';
import { AlertCircle, ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, ImagePlus, LogOut, Plus, Save, Search, Trash2, Undo2, X } from '../ui/icons';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { auth, db } from '../../lib/firebase';
import { isSafeImageUrl, isSafeUrl, MAX_PROJECT_MEDIA_LENGTH, planPortfolioSave, projectFields, projectKey } from '../../lib/portfolio';
import type { PortfolioProject } from '../../lib/portfolio';
import { FileUploader } from './FileUploader';
import { ProjectGalleryEditor } from './ProjectGalleryEditor';
import '../../styles/admin.css';

interface AdminPanelProps {
  onClose: () => void; projects: PortfolioProject[]; user: User | null; isAdmin: boolean;
  canEdit: boolean; hasError: boolean;
  onUpdateProjects: (draft: PortfolioProject[], baseline: PortfolioProject[]) => Promise<void>;
}
const signature = (items: PortfolioProject[]) => JSON.stringify(items.map((p, i) => [projectKey(p), projectFields(p, i)]));
const incomplete = (p: PortfolioProject) => !p.title.trim() || !p.category.trim() || !isSafeImageUrl(p.image.trim()) || (!!p.link.trim() && !isSafeUrl(p.link.trim()));
const newId = () => doc(collection(db, 'projects')).id;

function CoverPreview({ image }: { image: string }) {
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const mismatch = dimensions && Math.abs(dimensions.width / dimensions.height - 1.5) > .015;
  return <div className="admin-cover">
    <div className="admin-cover-frame">{image && !failed ? <img src={image} alt="Предпросмотр обложки" onLoad={event => setDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} onError={() => setFailed(true)} /> : <div className="admin-cover-empty"><ImagePlus size={32} /><span>{failed ? 'Обложка недоступна' : 'Здесь будет обложка проекта'}</span></div>}</div>
    <div className="admin-cover-info"><span>{dimensions ? `${dimensions.width} × ${dimensions.height} px` : 'Рекомендуемый размер: 1200 × 800 px'}</span><span>Рамка 3:2 · без обрезки</span></div>
    {mismatch && <p className="admin-ratio-note"><AlertCircle size={16} />У обложки другие пропорции, поэтому по краям будут поля. Чтобы заполнить карточку, загрузите изображение 1200 × 800 px.</p>}
  </div>;
}

export function AdminPanel({ onClose, projects, user, isAdmin, canEdit, hasError, onUpdateProjects }: AdminPanelProps) {
  const [session, setSession] = useState<{ baseline: PortfolioProject[]; draft: PortfolioProject[] } | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [closePrompt, setClosePrompt] = useState(false);
  const [removed, setRemoved] = useState<{ project: PortfolioProject; index: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const editorScroll = useRef<HTMLDivElement>(null);
  useEffect(() => { if (editorScroll.current) editorScroll.current.scrollTop = 0; }, [selectedKey]);
  const dirty = !!session && signature(session.draft) !== signature(session.baseline);
  useEffect(() => { if (canEdit && isAdmin && !session) setSession({ baseline: projects, draft: projects }); }, [canEdit, isAdmin, projects, session]);
  const requestClose = useCallback(() => { if (isSaving) return; if (dirty) setClosePrompt(true); else onClose(); }, [dirty, isSaving, onClose]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => previous?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const setDraft = (draft: PortfolioProject[]) => { setSaved(false); setError(''); setSession(current => current && ({ ...current, draft })); };
  const report = (failure: unknown) => setError(failure instanceof Error ? failure.message : 'Не удалось выполнить действие. Попробуйте ещё раз.');
  const login = async () => { try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (failure) { report(failure); } };
  const save = async () => {
    if (!isAdmin || !session || isSaving || isUploading || !canEdit || !dirty) return;
    const invalid = session.draft.find(incomplete);
    if (invalid) { setSelectedKey(projectKey(invalid)); setError('Заполните название, категорию и обложку. Если указана внешняя ссылка, проверьте её адрес.'); return; }
    setIsSaving(true); setError('');
    try {
      planPortfolioSave(session.draft, session.baseline);
      await onUpdateProjects(session.draft, session.baseline);
      const committed = session.draft.map((p, i) => ({ ...p, ...projectFields(p, i) }));
      setSession({ baseline: committed, draft: committed }); setRemoved(null); setSaved(true);
    } catch (failure) { report(failure); } finally { setIsSaving(false); }
  };
  const draft = session?.draft || [];
  const selected = draft.find(p => projectKey(p) === selectedKey) || draft[0];
  const selectedIndex = selected ? draft.indexOf(selected) : -1;
  const update = (key: string, changes: Partial<PortfolioProject>) => {
    setSaved(false); setError('');
    setSession(current => current && ({ ...current, draft: current.draft.map(p => projectKey(p) === key ? { ...p, ...changes } : p) }));
  };
  const add = (original?: PortfolioProject) => {
    const project: PortfolioProject = { ...(original || {}), id: newId(), sourceCollection: 'projects', title: original ? `${original.title} — копия` : '', category: original?.category || '', image: original?.image || '', link: original?.link || '', order: draft.length };
    setDraft([...draft, project]); setSelectedKey(projectKey(project)); setQuery('');
  };
  const move = (to: number) => {
    if (!selected || to < 0 || to >= draft.length || to === selectedIndex) return;
    const next = [...draft]; next.splice(selectedIndex, 1); next.splice(to, 0, selected); setDraft(next);
  };
  const remove = () => {
    if (!selected) return;
    setRemoved({ project: selected, index: selectedIndex });
    const next = draft.filter(p => p !== selected); setDraft(next);
    setSelectedKey(next[Math.min(selectedIndex, next.length - 1)] ? projectKey(next[Math.min(selectedIndex, next.length - 1)]) : null);
  };
  const restore = () => { if (!removed) return; const next = [...draft]; next.splice(Math.min(removed.index, next.length), 0, removed.project); setDraft(next); setSelectedKey(projectKey(removed.project)); setRemoved(null); };
  const visible = draft.filter(p => `${p.title} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  const handleKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') { event.stopPropagation(); if (closePrompt) setClosePrompt(false); else requestClose(); }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); void save(); }
    if (event.key === 'Tab') {
      const scope = closePrompt ? panel.current?.querySelector('[data-close-prompt]') : panel.current;
      const controls = Array.from(scope?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], textarea:not(:disabled)') || []).filter(el => el.getClientRects().length);
      const first = controls[0]; const last = controls.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  };
  return <motion.div ref={panel} tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Редактор портфолио" className="admin-panel" data-lenis-prevent onKeyDown={handleKey}>
    <header className="admin-header"><div><span className="admin-eyebrow">MARSEL / STUDIO</span><h2>Портфолио</h2></div><div className="admin-header-actions">
      {user && <button className="site-button site-button--icon" aria-label="Выйти из аккаунта" disabled={dirty || isSaving} onClick={() => { setSession(null); void signOut(auth).catch(report); }}><LogOut size={17} /></button>}
      <button className="site-button site-button--icon" aria-label="Закрыть редактор" disabled={isSaving} onClick={requestClose}><X size={18} /></button>
    </div></header>
    {error && <div role="alert" className="admin-alert"><AlertCircle size={18} />{error}</div>}
    {!isAdmin && <div className="admin-auth"><span className="admin-eyebrow">PRIVATE WORKSPACE</span><h3>Вход в редактор портфолио</h3><p>{user ? 'У этого аккаунта нет доступа к редактору.' : 'Войдите в аккаунт администратора, чтобы управлять портфолио.'}</p>{!user && <button className="site-button site-button--filled" onClick={login}>Войти через Google<ArrowUpRight size={16} /></button>}</div>}
    {isAdmin && !session && <p role="status" className="admin-auth">{hasError ? 'Не удалось загрузить проекты. Проверьте подключение и откройте редактор снова.' : 'Загружаем проекты…'}</p>}
    {isAdmin && session && <>
      <div className="admin-workspace"><aside className="admin-sidebar">
        <div className="admin-list-heading"><span>{draft.length} работ</span><button className="site-button site-button--filled" disabled={isSaving} onClick={() => add()}><Plus size={16} />Добавить</button></div>
        <label className="admin-search"><Search size={16} /><input aria-label="Поиск проектов" placeholder="Найти проект…" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <div className="admin-project-list">{visible.map(project => {
          const key = projectKey(project); const index = draft.indexOf(project);
          return <button key={key} className={`admin-project-row ${selected === project ? 'is-selected' : ''}`} onClick={() => setSelectedKey(key)} aria-pressed={selected === project} disabled={isSaving}>
            <span className="admin-project-number">{String(index + 1).padStart(2,'0')}</span><span className="admin-thumb">{project.image ? <img src={project.image} alt="" /> : <ImagePlus size={20} />}</span><span className="admin-project-name"><strong>{project.title || 'Новый проект'}</strong><small>{project.category || 'Без категории'}</small></span>{incomplete(project) && <span className="admin-incomplete" title="Заполните обязательные поля" />}
          </button>;
        })}{!visible.length && <p className="admin-list-empty">{draft.length ? 'Ничего не найдено' : 'Добавьте первый проект'}</p>}</div>
      </aside><div ref={editorScroll} className="admin-editor-scroll">
        {selected ? <fieldset key={projectKey(selected)} disabled={isSaving} className="admin-editor">
          <div className="admin-editor-heading"><div><span className="admin-eyebrow">ПРОЕКТ {String(selectedIndex + 1).padStart(2,'0')}</span><h3>{selected.title || 'Новый проект'}</h3></div><button className="site-button site-button--icon" aria-label="Дублировать проект" title="Дублировать проект" onClick={() => add(selected)}><Copy size={16} /></button></div>
          <div className="admin-fields"><label>Название<input value={selected.title} onChange={event => update(projectKey(selected), { title: event.target.value })} placeholder="Например, TIMELESS — Visual Identity" maxLength={200} /></label><label>Категория<input value={selected.category} onChange={event => update(projectKey(selected), { category: event.target.value })} placeholder="Branding / Web Design / Art Direction" maxLength={100} list="portfolio-categories" /></label>
          <datalist id="portfolio-categories">{[...new Set(draft.map(p => p.category).filter(Boolean))].map(category => <option key={category} value={category} />)}</datalist>
          <label className="admin-field-wide">Ссылка на оригинал (необязательно)<div className="admin-link-field"><input value={selected.link} onChange={event => update(projectKey(selected), { link: event.target.value })} placeholder="Ссылка на проект в Behance, Dribbble, Pinterest…" maxLength={2000} />{isSafeUrl(selected.link) && <a href={selected.link} target="_blank" rel="noopener noreferrer" className="site-button site-button--icon" aria-label="Открыть ссылку на проект"><ArrowUpRight size={16} /></a>}</div></label></div>
          <label className="admin-description">Описание кейса<textarea value={selected.description || ''} maxLength={4000} rows={5} placeholder="Опишите задачу, вашу роль и результат. Текст появится рядом с колесом и в галерее проекта." onChange={event => update(projectKey(selected), { description: event.target.value })} /></label>
          <label className="admin-featured"><input type="checkbox" checked={selected.featured !== false} onChange={event => update(projectKey(selected), { featured: event.target.checked })} /><span>Показывать на главной<small>На странице «Все работы» проект появится в любом случае.</small></span></label>
          <CoverPreview key={selected.image} image={selected.image} />
          <FileUploader label={selected.image ? 'Заменить обложку' : 'Загрузить обложку'} disabled={isSaving || isUploading}
            maxEncodedLength={Math.max(0, MAX_PROJECT_MEDIA_LENGTH - (selected.gallery || []).reduce((sum, image) => sum + image.length, 0))}
            onProcessingChange={setIsUploading} onUpload={image => update(projectKey(selected), { image })} />
          <details className="admin-image-url"><summary>Использовать ссылку на обложку</summary><input aria-label="Ссылка на обложку" value={selected.image.startsWith('data:') ? '' : selected.image} disabled={isUploading} onChange={event => update(projectKey(selected), { image: event.target.value })} placeholder={selected.image.startsWith('data:') ? 'Сейчас используется загруженный файл' : 'https://… или /assets/…'} /></details>
          <ProjectGalleryEditor key={projectKey(selected)} project={selected} disabled={isSaving || isUploading} onChange={gallery => update(projectKey(selected), { gallery })} onProcessingChange={setIsUploading} />
          <div className="admin-editor-bottom"><label className="admin-position">Место в галерее<select aria-label="Место в галерее" value={selectedIndex} onChange={event => move(Number(event.target.value))}>{draft.map((p, index) => <option key={projectKey(p)} value={index}>{index + 1}</option>)}</select><button className="site-button site-button--icon" disabled={selectedIndex === 0 || isSaving} aria-label="Поднять проект" onClick={() => move(selectedIndex - 1)}><ArrowUp size={16} /></button><button className="site-button site-button--icon" disabled={selectedIndex === draft.length - 1 || isSaving} aria-label="Опустить проект" onClick={() => move(selectedIndex + 1)}><ArrowDown size={16} /></button></label><button className="site-button admin-delete" onClick={remove}><Trash2 size={15} />Удалить проект</button></div>
        </fieldset> : <div className="admin-empty"><ImagePlus size={38} /><h3>Пока нет проектов</h3><p>Добавьте проект, загрузите обложку и укажите ссылку.</p><button className="site-button site-button--filled" onClick={() => add()}><Plus size={16} />Добавить проект</button></div>}
      </div></div>
      <footer className="admin-footer"><div className="admin-save-status" role="status">{removed ? <><span>Проект удалён из черновика</span><button className="site-button" onClick={restore} disabled={isSaving}><Undo2 size={14} />Отменить</button></> : <><span className={`admin-status-dot ${dirty ? 'is-dirty' : ''}`} />{dirty ? 'Есть несохранённые изменения' : saved ? 'Изменения сохранены' : 'Все изменения сохранены'}</>}</div><button className="site-button site-button--filled" onClick={save} disabled={!dirty || isSaving || isUploading || !canEdit}>{saved && !dirty ? <Check size={16} /> : <Save size={16} />}{isSaving ? 'Сохраняем…' : 'Сохранить изменения'}</button></footer>
    </>}
    {closePrompt && <div className="admin-confirm-backdrop"><div className="admin-confirm" data-close-prompt role="alertdialog" aria-modal="true" aria-labelledby="admin-close-title"><h3 id="admin-close-title">Закрыть без сохранения?</h3><p>Несохранённые изменения будут потеряны.</p><div><button autoFocus className="site-button site-button--filled" onClick={() => setClosePrompt(false)}>Продолжить редактирование</button><button className="site-button" onClick={onClose}>Закрыть без сохранения</button></div></div></div>}
  </motion.div>;
}
