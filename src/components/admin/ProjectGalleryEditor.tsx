import { useState } from 'react';
import type { PortfolioProject } from '../../lib/portfolio';
import { isSafeImageUrl, MAX_PROJECT_IMAGES, MAX_PROJECT_MEDIA_LENGTH } from '../../lib/portfolio';
import { FileUploader } from './FileUploader';
import { ArrowDown, ArrowUp, Plus, Trash2 } from '../ui/icons';

export function ProjectGalleryEditor({ project, disabled, onChange, onProcessingChange }: {
  project: PortfolioProject; disabled: boolean; onChange: (gallery: string[]) => void; onProcessingChange: (busy: boolean) => void;
}) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const images = project.gallery || [];
  const remaining = MAX_PROJECT_MEDIA_LENGTH - project.image.length - images.reduce((total, image) => total + image.length, 0);
  const add = (incoming: string[]) => {
    const values = incoming.map(image => image.trim());
    if (!values.every(isSafeImageUrl)) { setError('Укажите HTTPS-ссылку или путь /assets/… на изображение.'); return; }
    const fresh = [...new Set(values)].filter(image => !images.includes(image));
    if (!fresh.length) { setError('Эти изображения уже добавлены.'); return; }
    if (images.length + fresh.length > MAX_PROJECT_IMAGES || fresh.reduce((sum, image) => sum + image.length, 0) > remaining) {
      setError('Достигнут лимит галереи. Удалите изображение или укажите ссылку.'); return;
    }
    onChange([...images, ...fresh]); setUrl(''); setError('');
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images]; next.splice(to, 0, next.splice(from, 1)[0]); onChange(next);
  };
  return <section className="admin-gallery-editor" aria-labelledby="admin-gallery-heading">
    <div><h4 id="admin-gallery-heading">Галерея кейса <span>{images.length} / {MAX_PROJECT_IMAGES}</span></h4><p>Первое изображение будет превью на странице «Все работы». Если галерея пуста, там появится обложка с главной.</p></div>
    {!!images.length && <ol className="admin-gallery-list">{images.map((image, index) => <li key={`${index}-${image.slice(-40)}`}>
      <img src={image} alt={`Изображение ${index + 1}`} loading="lazy" /><span>{index + 1}</span>
      <button type="button" className="site-button site-button--icon" disabled={disabled || index === 0} onClick={() => move(index, index - 1)} aria-label={`Поднять изображение ${index + 1}`}><ArrowUp size={15} /></button>
      <button type="button" className="site-button site-button--icon" disabled={disabled || index === images.length - 1} onClick={() => move(index, index + 1)} aria-label={`Опустить изображение ${index + 1}`}><ArrowDown size={15} /></button>
      <button type="button" className="site-button site-button--icon" disabled={disabled} onClick={() => onChange(images.filter((_, i) => i !== index))} aria-label={`Удалить изображение ${index + 1}`}><Trash2 size={15} /></button>
    </li>)}</ol>}
    <FileUploader label="Загрузить изображения" disabled={disabled || images.length >= MAX_PROJECT_IMAGES || remaining < 1000}
      maxFiles={MAX_PROJECT_IMAGES - images.length} maxEncodedLength={Math.max(0, remaining)} maxDimension={2400} onProcessingChange={onProcessingChange} onUploadMany={add} />
    <div className="admin-gallery-link"><input aria-label="Ссылка на изображение галереи" placeholder="https://… или /assets/…" value={url} maxLength={2000} disabled={disabled} onChange={event => setUrl(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); add([url]); } }} /><button type="button" className="site-button" disabled={disabled || !url.trim() || images.length >= MAX_PROJECT_IMAGES} onClick={() => add([url])}><Plus size={15} />Добавить ссылку</button></div>
    <p>До 12 изображений. Для больших подборок используйте ссылки на файлы: встроенные изображения вместе с обложкой ограничены размером документа Firebase.</p>
    {error && <p role="alert" className="admin-error-text">{error}</p>}
  </section>;
}
