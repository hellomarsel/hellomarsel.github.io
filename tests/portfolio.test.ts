import assert from 'node:assert/strict';
import test from 'node:test';
import { planPortfolioSave, portfolioSignature, projectKey, sortPortfolio, portfolioShareUrl, projectMedia } from '../src/lib/portfolio.ts';
import type { PortfolioProject } from '../src/lib/portfolio.ts';
const project = (sourceCollection: PortfolioProject['sourceCollection'], id: string, order = 0): PortfolioProject => ({ sourceCollection, id, order, title: `Project ${id}`, category: 'Branding', image: '/assets/cover.jpg', link: 'https://example.com/project' });

test('same ID in both collections remains two distinct projects', () => {
  const a = project('projects', 'same'); const b = project('dribbble_projects', 'same');
  assert.notEqual(projectKey(a), projectKey(b));
  assert.deepEqual(sortPortfolio([b, a]), [a, b]);
  const plan = planPortfolioSave([b], [a, b]);
  assert.deepEqual(plan.deletes, [a]);
  assert.equal(plan.writes.length, 0);
});
test('reordering persists a single shared order in original collections', () => {
  const a = project('projects', 'a', 0); const b = project('dribbble_projects', 'b', 1);
  const plan = planPortfolioSave([b, a], [a, b]);
  assert.deepEqual(plan.writes.map(w => [projectKey(w.project), w.data.order]), [['dribbble_projects/b', 0], ['projects/a', 1]]);
  assert.deepEqual(Object.keys(plan.writes[0].data).sort(), ['category','image','link','order','title']);
  assert.deepEqual(sortPortfolio(plan.writes.map(w => ({...w.project, ...w.data}))).map(projectKey), ['dribbble_projects/b','projects/a']);
});
test('empty gallery stays empty and deletion only targets the editing baseline', () => {
  assert.deepEqual(sortPortfolio([]), []);
  assert.deepEqual(planPortfolioSave([], []), { writes: [], deletes: [] });
  const a = project('dribbble_projects', 'a');
  assert.deepEqual(planPortfolioSave([], [a]).deletes, [a]);
});
test('unchanged data produces no writes; new projects write only schema fields', () => {
  const a = project('projects', 'a');
  assert.deepEqual(planPortfolioSave([a], [a]), { writes: [], deletes: [] });
  assert.deepEqual(planPortfolioSave([a], []).writes[0].data, {title:'Project a',category:'Branding',image:'/assets/cover.jpg',link:'https://example.com/project',order:0});
});
test('invalid drafts fail before any database writes', () => {
  const a = project('projects', 'a');
  for (const changes of [{title:''},{category:''},{image:''},{link:'#'},{link:'javascript:alert(1)'},{id:'nested/path'}]) {
    assert.throws(() => planPortfolioSave([{...a,...changes}], []));
  }
  assert.throws(() => planPortfolioSave([a,a], []));
});
test('signature detects edits, removals, additions and order across both sources', () => {
  const a = project('projects','a'); const b=project('dribbble_projects','b',1);
  assert.equal(portfolioSignature([a,b]), portfolioSignature([b,a]));
  assert.notEqual(portfolioSignature([a,b]), portfolioSignature([a,{...b,order:2}]));
  assert.notEqual(portfolioSignature([a,b]), portfolioSignature([a,{...b,title:'Changed'}]));
  assert.notEqual(portfolioSignature([a,b]), portfolioSignature([a]));
});

test('gallery, description and homepage visibility survive saving without touching old documents', () => {
  const original = project('projects', 'gallery');
  const edited = { ...original, link: '', description: 'A visual identity', featured: false, gallery: ['/assets/portrait.jpg', 'https://example.com/landscape.png'] };
  assert.deepEqual(planPortfolioSave([edited], [original]).writes[0].data.gallery, edited.gallery);
  assert.equal(planPortfolioSave([edited], [original]).writes[0].data.featured, false);
  assert.notEqual(portfolioSignature([edited]), portfolioSignature([original]));
  assert.deepEqual(projectMedia(edited), edited.gallery);
  assert.deepEqual(projectMedia(original), [original.image]);
  assert.deepEqual(planPortfolioSave([edited], [edited]).writes, []);
});

test('new gallery fields reject unsafe media and excessive payloads before writing', () => {
  const original = project('projects', 'gallery');
  for (const changes of [
    { gallery: ['javascript:alert(1)'] }, { gallery: ['data:image/svg+xml;base64,AAAA'] },
    { gallery: ['//evil.example/image.png'] }, { gallery: ['/\\evil.example/image.png'] },
    { gallery: Array.from({ length: 13 }, () => '/assets/cover.jpg') },
    { gallery: ['/assets/' + 'a'.repeat(900000)] }, { description: 'a'.repeat(4001) },
  ]) assert.throws(() => planPortfolioSave([{ ...original, ...changes }], [original]));
});

test('share URLs use the current domain and stable collection/document IDs', () => {
  const work = project('dribbble_projects', 'same id');
  const url = new URL(portfolioShareUrl('https://marsel.example', work));
  assert.equal(url.pathname, '/portfolio');
  assert.equal(url.searchParams.get('project'), projectKey(work));
  assert.equal(portfolioShareUrl('https://other.example'), 'https://other.example/portfolio');
});
