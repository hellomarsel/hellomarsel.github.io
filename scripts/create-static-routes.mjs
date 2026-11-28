import { copyFile, mkdir } from 'node:fs/promises';

// A real entry point also supports direct URLs on static hosts (including Pages).
for (const route of ['price', 'portfolio']) {
  await mkdir(new URL(`../dist/${route}/`, import.meta.url), { recursive: true });
  await copyFile(new URL('../dist/index.html', import.meta.url), new URL(`../dist/${route}/index.html`, import.meta.url));
  console.log(`Created /${route} entry point.`);
}
