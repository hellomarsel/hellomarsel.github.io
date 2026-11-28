import { Upload, LoaderCircle } from '../ui/icons';
import { useEffect, useRef, useState } from 'react';

type UploadMode =
  | { onUpload: (url: string) => void; onUploadMany?: never; maxFiles?: never }
  | { onUpload?: never; onUploadMany: (urls: string[]) => void; maxFiles: number };

type UploadProps = UploadMode & {
  label: string; disabled?: boolean; onProcessingChange?: (busy: boolean) => void;
  maxEncodedLength?: number; maxDimension?: number;
};

async function encodeImage(file: File, maxDimension: number, budget: number): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Выберите изображение PNG, JPG, WebP или AVIF.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Каждое изображение должно весить до 20 МБ.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Браузер не смог обработать изображение.');
    const longest = Math.max(image.naturalWidth, image.naturalHeight);
    let ratio = Math.min(1, maxDimension / longest);
    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [.9, .76, .62, .48]) {
        const result = canvas.toDataURL('image/webp', quality);
        if (result.length <= budget) return result;
      }
      if (longest * ratio <= 320) break;
      ratio = Math.max(320 / longest, ratio * .72);
    }
    throw new Error('Изображение не помещается в лимит проекта. Используйте ссылку или файл меньшего размера.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function FileUploader({ onUpload, onUploadMany, maxFiles = 1, label, disabled = false, onProcessingChange, maxEncodedLength = 900_000, maxDimension = 1200 }: UploadProps) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const active = useRef(true);
  const processing = useRef(false);
  const multiple = !!onUploadMany;
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; if (processing.current) onProcessingChange?.(false); };
  }, [onProcessingChange]);

  const process = async (selection: FileList | null) => {
    const files = Array.from(selection ?? []);
    if (!files.length || processing.current || disabled) return;
    if (input.current) input.current.value = '';
    if (files.length > maxFiles) { setError('Доступно мест в галерее: ' + maxFiles + '. Выберите меньше файлов.'); return; }

    processing.current = true;
    setBusy(true);
    setError('');
    onProcessingChange?.(true);
    try {
      const encoded: string[] = [];
      let remaining = maxEncodedLength;
      for (const [index, file] of files.entries()) {
        if (!active.current) return;
        const budget = multiple ? Math.min(300_000, Math.floor(remaining / (files.length - index))) : maxEncodedLength;
        try {
          const result = await encodeImage(file, maxDimension, budget);
          encoded.push(result);
          remaining -= result.length;
        } catch (failure) {
          const message = failure instanceof DOMException ? 'Не удалось прочитать изображение.' : failure instanceof Error ? failure.message : 'Не удалось обработать файл.';
          throw new Error(file.name + ': ' + message);
        }
      }
      if (!active.current) return;
      if (onUploadMany) onUploadMany(encoded);
      else onUpload?.(encoded[0]);
    } catch (failure) {
      if (active.current) setError(failure instanceof Error ? failure.message : 'Не удалось обработать изображение.');
    } finally {
      processing.current = false;
      if (active.current) { setBusy(false); onProcessingChange?.(false); }
    }
  };

  return <div className="admin-upload-wrap">
    <label className={`admin-upload ${over ? 'is-over' : ''} ${busy ? 'is-busy' : ''}`}
      onDragOver={event => { event.preventDefault(); if (!disabled) setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={event => { event.preventDefault(); setOver(false); void process(event.dataTransfer.files); }}>
      <input ref={input} type="file" accept="image/*" multiple={multiple} aria-label={label} disabled={disabled || busy} onChange={event => void process(event.target.files)} />
      {busy ? <LoaderCircle size={20} className="admin-spin" /> : <Upload size={20} />}
      <span><strong>{busy ? 'Обрабатываем изображения…' : label}</strong><small>{multiple ? 'Выберите или перетащите несколько файлов' : 'Выберите или перетащите файл'} · до 20 МБ на файл</small></span>
    </label>
    {error && <p className="admin-error-text" role="alert">{error}</p>}
  </div>;
}
