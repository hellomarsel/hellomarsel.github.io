import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { ASSETS } from '../src/config/assets.ts';
import { mobileImage, startupImages } from '../src/lib/mobile-images.ts';

test('phone startup waits only for brand and the phone hero; desktop startup stays complete', () => {
  assert.deepEqual(startupImages(true), [ASSETS.LOGO_URL, ASSETS.PRELOADER_LOGOTYPE, mobileImage(ASSETS.HERO.BG_MOBILE)]);
  assert.ok(!startupImages(true).includes(ASSETS.HERO.BG_DESKTOP));
  for (const image of [ASSETS.HERO.BG_DESKTOP, ASSETS.ABOUT.AVATAR_PRIMARY, ASSETS.PRICING.HEADER, ...Object.values(ASSETS.EXPERIENCE)]) assert.ok(startupImages(false).includes(image));
});

test('phone images exist, are smaller, and custom image URLs retain their original source', () => {
  for (const image of [ASSETS.HERO.BG_MOBILE, ASSETS.PRICING.HEADER, ASSETS.ABOUT.AVATAR_PRIMARY, ASSETS.CONTACT.LOGO_CHIP, ...Object.values(ASSETS.EXPERIENCE)]) {
    const original = statSync(new URL(`../public${image}`, import.meta.url));
    const optimized = statSync(new URL(`../public${mobileImage(image)}`, import.meta.url));
    assert.ok(optimized.size < original.size);
  }
  assert.equal(mobileImage('https://example.com/custom.png'), 'https://example.com/custom.png');
  assert.equal(mobileImage('__proto__'), '__proto__');
  assert.equal(mobileImage(undefined), undefined);
});
