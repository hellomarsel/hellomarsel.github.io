import { collection, doc, onSnapshot, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_DRIBBBLE_PROJECTS, DEFAULT_PROJECTS } from '../data/projects';
import { db } from '../lib/firebase';
import { PROJECT_COLLECTIONS, planPortfolioSave, portfolioSignature, sortPortfolio } from '../lib/portfolio';
import type { PortfolioProject, ProjectCollection } from '../lib/portfolio';
import type { Project } from '../types/content';
import { normalizeProjectAssets } from '../utils/asset-paths';

type CollectionState = { items: PortfolioProject[]; ready: boolean; error: boolean };
const fallback = (items: Project[], sourceCollection: ProjectCollection): CollectionState => ({
  items: items.map((p, i) => ({ ...p, id: p.id || `fallback-${i}`, sourceCollection })), ready: false, error: false,
});

export function usePortfolio() {
  const [sources, setSources] = useState<Record<ProjectCollection, CollectionState>>(() => ({
    projects: fallback(DEFAULT_PROJECTS, 'projects'),
    dribbble_projects: fallback(DEFAULT_DRIBBBLE_PROJECTS, 'dribbble_projects'),
  }));

  useEffect(() => {
    const unsubscribes = PROJECT_COLLECTIONS.map(sourceCollection => onSnapshot(
      collection(db, sourceCollection), { includeMetadataChanges: true },
      snapshot => setSources(previous => ({ ...previous, [sourceCollection]: {
        items: snapshot.docs.map(item => ({
          ...normalizeProjectAssets(item.data() as Project), id: item.id, sourceCollection,
        })),
        ready: !snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites, error: false,
      } })),
      () => setSources(previous => ({ ...previous, [sourceCollection]: { ...previous[sourceCollection], ready: false, error: true } })),
    ));
    return () => unsubscribes.forEach(unsubscribe => unsubscribe());
  }, []);

  const projects = useMemo(() => sortPortfolio(PROJECT_COLLECTIONS.flatMap(source => sources[source].items)), [sources]);
  const canEdit = PROJECT_COLLECTIONS.every(source => sources[source].ready);
  const hasError = PROJECT_COLLECTIONS.some(source => sources[source].error);

  const saveProjects = async (draft: PortfolioProject[], baseline: PortfolioProject[]) => {
    if (!canEdit || !navigator.onLine) throw new Error('Сохранение пока недоступно. Проверьте подключение и доступ к редактору.');
    if (portfolioSignature(projects) !== portfolioSignature(baseline)) {
      throw new Error('Список проектов уже изменился. Откройте редактор заново, чтобы загрузить последние изменения.');
    }
    const { writes, deletes } = planPortfolioSave(draft, baseline);
    const batch = writeBatch(db);
    deletes.forEach(p => batch.delete(doc(db, p.sourceCollection, p.id)));
    writes.forEach(({ project, data }) => batch.set(doc(db, project.sourceCollection, project.id), { ...data, updatedAt: serverTimestamp() }));
    await batch.commit();
  };

  return { projects, canEdit, hasError, saveProjects };
}
