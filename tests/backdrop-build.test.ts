import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { optimize } from '@tailwindcss/node';

// Exercise the same optimizer used by the Tailwind Vite production build.
// A working dev stylesheet previously lost its standard blur declarations here.
for (const [file, selectors] of [
  ['design-system.css', ['.site-button', '.site-button--glass', '.modal-toolbar>div']],
  ['navigation.css', ['.desktop-navigation', '.navigation-language-notice', '.mobile-navigation']],
] as const) {
  test(`production optimization preserves cross-browser blur in ${file}`, () => {
    const source = readFileSync(new URL(`../src/styles/${file}`, import.meta.url), 'utf8');
    const css = optimize(source, { minify: true }).code;
    for (const selector of selectors) {
      const declarations = css.split('}').find(rule => rule.startsWith(`${selector}{`));
      assert.ok(declarations, `${selector} is present`);
      assert.match(declarations, /[;{]backdrop-filter:[^;{}]+/, `${selector} retains standard blur`);
      assert.match(declarations, /[;{]-webkit-backdrop-filter:[^;{}]+/, `${selector} retains Safari blur`);
    }
  });
}
