import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { isSafeImageUrl, isSafeUrl, planPortfolioSave } from '../src/lib/portfolio.ts';
import { CONTACT_LIMITS, prepareContactSubmission } from '../src/lib/contact-form.ts';

// Compare actual patterns extracted from Rules, without calling production Firebase.
// This is not a Firestore Rules compiler/emulator test.
const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
const stringLiteral = '("(?:[^"\\\\]|\\\\.)*")';
const extract = (pattern: RegExp) => JSON.parse(rules.match(pattern)![1]) as string;
const https = extract(new RegExp('let https = ' + stringLiteral));
const local = extract(new RegExp('let local = ' + stringLiteral));
const characters = extract(new RegExp('&& url.matches\\(' + stringLiteral));
const idn = extract(new RegExp('&& !url.matches\\(' + stringLiteral));
const image = extract(new RegExp('\\|\\| \\(url.matches\\(' + stringLiteral));
const matches = (pattern: string, value: string) => new RegExp(pattern).exec(value)?.[0] === value;
const rulesUrl = (value: string) => matches(characters, value) && !matches(idn, value) && matches(`^(${https}|${local})$`, value);
const rulesImage = (value: string) => rulesUrl(value) || (matches(image, value) && value.split(',')[1].length % 4 === 0);

test('Rules have balanced tokens, one copy of each helper and only portfolio collection matches', () => {
  const tokens = rules.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '').replace(/\/\/[^\n]*/g, '');
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  for (const token of tokens) {
    if ('([{'.includes(token)) stack.push(token);
    if (')]}'.includes(token)) assert.equal(stack.pop(), pairs[token]);
  }
  assert.deepEqual(stack, []);
  for (const name of ['isAdmin', 'isSafeUrl', 'isSafeImageUrl', 'isValidProject']) {
    assert.equal(rules.match(new RegExp('function ' + name + '\\(', 'g'))?.length, 1);
  }
  assert.deepEqual([...rules.matchAll(/^    match \/([a-z_]+)\//gm)].map(match => match[1]), ['projects', 'dribbble_projects']);
});

const accepted = ['/', '/assets/cover.webp', '/a?b=c#d', '/..//local', '/обложка.png',
  'https://example.com', 'https://cdn.example.com/a.png?x=1&y=2', 'https://localhost:3000/',
  'https://127.0.0.1:65535/a', 'https://[::1]/a', 'https://[2001:db8::1]:443/a', 'https://example.com/a\u2028b'];
const rejected = ['', '//evil.example', '/\\evil.example', '/a\\b', 'javascript:alert(1)',
  'http://example.com', 'https:example.com', 'https:///evil.example', 'https://',
  'https://evil.example\\@safe.example', 'https://user:pass@example.com/', 'https://example.com:65536',
  'https://256.1.1.1', 'https://[::1', 'https://[1:2:3:4:5:6:7:8:9]/',
  'https://xn--a', 'https://xn--e1afmkfd.xn--p1ai', 'https://пример.рф',
  'data:text/html,<script>alert(1)</script>', 'data:image/svg+xml;base64,PHN2Zz4=',
  'data:image/png;base64,', 'data:image/png;base64,%%%=', 'data:image/jpeg;base64,A==='];

test('safe URLs and images match the Rules patterns, including normalization bypasses', () => {
  for (const value of accepted) {
    assert.equal(isSafeUrl(value), true, value);
    assert.equal(rulesUrl(value), true, value);
    assert.equal(isSafeImageUrl(value), true, value);
  }
  for (const value of rejected) {
    assert.equal(isSafeUrl(value), false, value);
    assert.equal(rulesUrl(value), false, value);
    assert.equal(isSafeImageUrl(value), false, value);
    assert.equal(rulesImage(value), false, value);
  }
  for (let code = 0; code <= 159; code++) {
    if (code > 31 && code < 127) continue;
    for (const value of [`/a${String.fromCharCode(code)}b`, `https://example.com/a${String.fromCharCode(code)}b`]) {
      assert.equal(isSafeUrl(value), false, JSON.stringify(value));
      assert.equal(rulesUrl(value), false, JSON.stringify(value));
    }
  }
  for (const format of ['png', 'webp', 'jpeg']) {
    for (const base64 of ['AAAA', 'AA==', 'AAA=', 'AAAAAA==']) {
      const value = `data:image/${format};base64,${base64}`;
      assert.equal(isSafeUrl(value), false);
      assert.equal(isSafeImageUrl(value), true);
      assert.equal(rulesImage(value), true);
      for (const suffix of ['\n', '\r', '\u2028']) {
        assert.equal(isSafeImageUrl(value + suffix), false);
        assert.equal(rulesImage(value + suffix), false);
      }
    }
  }
  assert.equal(isSafeImageUrl('data:image/webp;base64,' + 'AAAA'.repeat(240000)), true);
});

test('HTTPS port and IPv6 boundary cases stay aligned with Rules', () => {
  for (const port of [0, 1, 9999, 10000, 59999, 60000, 64999, 65000, 65499, 65500, 65529, 65530, 65535, 65536, 99999]) {
    const value = `https://example.com:${port}/`;
    assert.equal(isSafeUrl(value), port <= 65535, value);
    assert.equal(isSafeUrl(value), rulesUrl(value), value);
  }
  for (const host of ['::', '::1', '1::', '1::2', '1:2::3:4', '1:2:3:4:5:6:7:8', '1:2:3:4:5:6:7', '1::2::3']) {
    const value = `https://[${host}]/`;
    assert.equal(isSafeUrl(value), rulesUrl(value), value);
  }
});

test('project saving rejects dangerous URLs and excessive field sizes before writes', () => {
  const project = { sourceCollection: 'projects' as const, id: 'a', title: 'a', category: 'b', image: '/c.png', link: '/project', order: 0 };
  for (const value of rejected) {
    assert.throws(() => planPortfolioSave([{ ...project, link: value }], []), value);
    assert.throws(() => planPortfolioSave([{ ...project, image: value }], []), value);
  }
  for (const changes of [{ title: 'x'.repeat(201) }, { category: 'x'.repeat(101) }, { link: '/' + 'x'.repeat(2000) }, { image: '/' + 'x'.repeat(1_000_000) }]) {
    assert.throws(() => planPortfolioSave([{ ...project, ...changes }], []));
  }
  assert.throws(() => planPortfolioSave(Array.from({ length: 10002 }, (_, i) => ({ ...project, id: String(i) })), []));
});

test('contact submission trims text, excludes arbitrary fields and rejects blank/oversized values', () => {
  const form = new FormData();
  form.set('name', '  Marsel  '); form.set('email', '  a@example.com  '); form.set('message', '  Hello\nworld  ');
  form.set('projectType', '  Web  '); form.set('budget', '  1000  '); form.set('admin', 'true');
  const prepared = prepareContactSubmission(form);
  assert.deepEqual(prepared.errors, {});
  assert.equal(prepared.data.get('name'), 'Marsel');
  assert.equal(prepared.data.get('email'), 'a@example.com');
  assert.equal(prepared.data.get('message'), 'Hello\nworld');
  assert.equal(prepared.data.get('projectType'), 'Web');
  assert.equal(prepared.data.has('admin'), false);
  const clone = () => { const data = new FormData(); for (const [key, value] of form) data.set(key, value); return data; };
  for (const [name, max] of Object.entries(CONTACT_LIMITS)) {
    const boundary = clone(); boundary.set(name, 'x'.repeat(max));
    assert.equal(prepareContactSubmission(boundary).errors[name], undefined);
    boundary.set(name, 'x'.repeat(max + 1));
    assert.equal(prepareContactSubmission(boundary).errors[name], 'tooLong');
  }
  for (const name of ['name', 'email', 'message']) {
    const blank = clone(); blank.set(name, ' \n\t ');
    assert.equal(prepareContactSubmission(blank).errors[name], 'required');
  }
  form.set('message', new Blob(['file']));
  assert.equal(prepareContactSubmission(form).errors.message, 'invalid');
});

test('early error handlers do not suppress generic script, cross-origin or authentication errors', () => {
  const script = readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<script>([\s\S]*?)<\/script>/)![1];
  const listeners: Record<string, (event: unknown) => void> = {};
  const window = { onerror: undefined as undefined | ((...args: unknown[]) => boolean), addEventListener: (name: string, listener: (event: unknown) => void) => { listeners[name] = listener; } };
  vm.runInNewContext(script, { window, console, Error });
  for (const message of ['Script error.', 'cross-origin access denied', 'auth/unauthorized-domain', 'Unexpected failure']) {
    const event = { message, reason: new Error(message), preventDefault: () => assert.fail(message), stopPropagation: () => assert.fail(message) };
    listeners.error(event); listeners.unhandledrejection(event);
    assert.equal(window.onerror!(message), false);
  }
});
