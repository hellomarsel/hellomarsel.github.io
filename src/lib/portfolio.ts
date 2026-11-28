import type { Project } from '../types/content';

// Shared URL grammar with firestore.rules; validate before URL normalization.
const SAFE_URL_CHARACTERS = new RegExp("^[^\\\\\\x00-\\x1F\\x7F-\\x9F]*$");
const HTTPS_URL_PATTERN = new RegExp("^https://(?:(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)*[A-Za-z](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.?|(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])\\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])|\\[(?:(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}|(?:[A-Fa-f0-9]{1,4}:){1,7}:|(?:[A-Fa-f0-9]{1,4}:){1,6}:[A-Fa-f0-9]{1,4}|(?:[A-Fa-f0-9]{1,4}:){1,5}(?::[A-Fa-f0-9]{1,4}){1,2}|(?:[A-Fa-f0-9]{1,4}:){1,4}(?::[A-Fa-f0-9]{1,4}){1,3}|(?:[A-Fa-f0-9]{1,4}:){1,3}(?::[A-Fa-f0-9]{1,4}){1,4}|(?:[A-Fa-f0-9]{1,4}:){1,2}(?::[A-Fa-f0-9]{1,4}){1,5}|[A-Fa-f0-9]{1,4}:(?:(?::[A-Fa-f0-9]{1,4}){1,6})|:(?:(?::[A-Fa-f0-9]{1,4}){1,7}|:))\\])(?::(?:[0-9]{1,4}|[0-5][0-9]{4}|6[0-4][0-9]{3}|65[0-4][0-9]{2}|655[0-2][0-9]|6553[0-5]))?(?:[/?#][\\s\\S]*)?$");
const LOCAL_URL_PATTERN = new RegExp("^/(?:[^/][\\s\\S]*)?$");
const IMAGE_DATA_PATTERN = new RegExp("^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$");
// IDNA parsing cannot be reproduced in Rules; use plain ASCII DNS / IP hosts.
const IDN_HOST_PATTERN = new RegExp("^https://([^/?#]*\\.)?[xX][nN]--[^/?#]*([/?#][\\s\\S]*)?$");
const matchesEntirely = (pattern: RegExp, value: string) => pattern.exec(value)?.[0] === value;
const LOCAL_BASE = 'https://portfolio.invalid';

export function isSafeUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !matchesEntirely(SAFE_URL_CHARACTERS, value) || IDN_HOST_PATTERN.test(value)) return false;
  const local = matchesEntirely(LOCAL_URL_PATTERN, value);
  if (!local && !matchesEntirely(HTTPS_URL_PATTERN, value)) return false;
  try {
    const parsed = new URL(value, LOCAL_BASE);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password
      && (!local || parsed.origin === LOCAL_BASE);
  } catch {
    return false;
  }
}

export function isSafeImageUrl(value: unknown): value is string {
  return isSafeUrl(value) || (typeof value === 'string' && matchesEntirely(IMAGE_DATA_PATTERN, value)
    && value.slice(value.indexOf(',') + 1).length % 4 === 0);
}

export const PROJECT_COLLECTIONS = ['projects', 'dribbble_projects'] as const;
export type ProjectCollection = typeof PROJECT_COLLECTIONS[number];
export interface PortfolioProject extends Project {
  id: string;
  sourceCollection: ProjectCollection;
}

export const projectKey = (project: PortfolioProject) => `${project.sourceCollection}/${project.id}`;

// The catalog is paused while individual project links remain available.
export const PORTFOLIO_CATALOG_ENABLED = false;

export const MAX_PROJECT_IMAGES = 12;
export const MAX_PROJECT_MEDIA_LENGTH = 900_000;
export const projectMedia = (project: PortfolioProject) => [...new Set(
  (project.gallery?.length ? project.gallery : [project.image]).filter(isSafeImageUrl),
)];

// IDs, rather than editable titles, make shared links survive renaming/reordering.
export function portfolioShareUrl(origin: string, project?: PortfolioProject) {
  const url = new URL('/portfolio', origin);
  if (project) url.searchParams.set('project', projectKey(project));
  return url.href;
}

export function sortPortfolio(projects: PortfolioProject[]) {
  return [...projects].sort((a, b) =>
    (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
    || PROJECT_COLLECTIONS.indexOf(a.sourceCollection) - PROJECT_COLLECTIONS.indexOf(b.sourceCollection)
    || a.id.localeCompare(b.id));
}

// Explicit fields keep client-only provenance out of Firestore's strict schema.
export function projectFields(project: PortfolioProject, order = project.order ?? 0) {
  return {
    title: project.title.trim(), category: project.category.trim(), image: project.image.trim(), link: project.link.trim(), order,
    ...(project.description !== undefined ? { description: project.description.trim() } : {}),
    ...(project.gallery !== undefined ? { gallery: project.gallery.map(url => url.trim()) } : {}),
    ...(project.featured !== undefined ? { featured: project.featured } : {}),
  };
}

export function portfolioSignature(projects: PortfolioProject[]) {
  return JSON.stringify(projects.map(p => [projectKey(p), projectFields(p)]).sort(([a], [b]) => String(a).localeCompare(String(b))));
}

export function planPortfolioSave(draft: PortfolioProject[], baseline: PortfolioProject[]) {
  const seen = new Set<string>();
  const previous = new Map(baseline.map(p => [projectKey(p), p]));
  const writes = draft.flatMap((project, order) => {
    const key = projectKey(project);
    if (!PROJECT_COLLECTIONS.includes(project.sourceCollection) || !project.id || project.id.includes('/') || seen.has(key)) {
      throw new Error('Некорректный или повторяющийся ID проекта.');
    }
    seen.add(key);
    const data = projectFields(project, order);
    if (!data.title || data.title.length > 200 || !data.category || data.category.length > 100
      || !isSafeImageUrl(data.image) || data.image.length > 1_000_000
      || (data.link !== '' && !isSafeUrl(data.link)) || data.link.length > 2000
      || (data.description !== undefined && data.description.length > 4000)
      || (data.featured !== undefined && typeof data.featured !== 'boolean')
      || (data.gallery !== undefined && (!Array.isArray(data.gallery) || data.gallery.length > MAX_PROJECT_IMAGES
        || data.gallery.some(url => !isSafeImageUrl(url) || url.length > 1_000_000)
        || data.gallery.reduce((length, url) => length + url.length, data.image.length) > MAX_PROJECT_MEDIA_LENGTH))
      || !Number.isInteger(data.order) || data.order < 0 || data.order > 10000) {
      throw new Error(`Проверьте проект «${data.title || order + 1}»: нужны название, категория, обложка и корректная ссылка.`);
    }
    const original = previous.get(key);
    return original && JSON.stringify(projectFields(original)) === JSON.stringify(data) ? [] : [{ project, data }];
  });
  // Only delete records actually present when this editing session opened.
  const deletes = baseline.filter(p => !seen.has(projectKey(p)));
  if (writes.length + deletes.length > 500) throw new Error('Слишком много изменений для одного сохранения.');
  return { writes, deletes };
}
