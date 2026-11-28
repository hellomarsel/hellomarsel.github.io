// Display formatting only: callers retain URLs, form values and source data unchanged.
const shortWords = [
  'а', 'без', 'в', 'во', 'для', 'до', 'за', 'и', 'из', 'из-за', 'из-под', 'к', 'ко',
  'между', 'на', 'над', 'о', 'об', 'обо', 'от', 'перед', 'по', 'под', 'при', 'про',
  'с', 'со', 'у', 'через', 'после', 'около', 'среди', 'сквозь', 'вокруг', 'вместо',
  'вдоль', 'внутри', 'возле', 'вне', 'мимо', 'сверх', 'согласно', 'благодаря',
  'не', 'ни', 'но', 'бы', 'же', 'ли', 'я',
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'by', 'of', 'for', 'from', 'with', 'as',
  'and', 'or', 'but', 'about', 'into', 'onto', 'over', 'under', 'before', 'after',
  'between', 'through', 'without', 'within', 'above', 'below', 'across', 'against',
  'along', 'among', 'around', 'behind', 'beside', 'besides', 'beyond', 'during',
  'except', 'inside', 'outside', 'near', 'past', 'per', 'since', 'throughout',
  'toward', 'towards', 'until', 'upon', 'via', 'off', 'out', 'up', 'while',
  'is', 'it', 'my', 'our', 'your', 'i', '&',
];
const shortWordSpace = new RegExp(`(?<![\\p{L}\\p{N}_-])(${shortWords.join('|')})[ \\t]+(?=\\S)`, 'giu');

export function fixDanglingPrepositions(text: string): string {
  if (!text || typeof text !== 'string') return text;
  return text
    .replace(shortWordSpace, '$1\u00a0')
    // Keep punctuation attached to the preceding word, without consuming newlines.
    .replace(/(\S)[ \t]+([—–])(?=[ \t])/gu, '$1\u00a0$2');
}

const displayFields = new Set([
  'title', 'subtitle', 'intro', 'text', 'description', 'quote', 'question', 'name',
  'role', 'category', 'label', 'details', 'desc', 'price', 'time', 'cta', 'rights',
  'viewProjects', 'contact', 'requestProject', 'contactBtn', 'send', 'sending',
  'success', 'error', 'close', 'stackTitle', 'toolsTitle', 'loadMore', 'buyNow',
  'viewAll', 'features', 'items', 'stack', 'tools', 'about', 'experience',
]);

/** A display copy: never rewrite link/image paths, IDs, FAQ link matching or select values. */
export function formatDisplayCopy<T>(value: T): T {
  const format = (node: unknown, field = ''): unknown => {
    if (typeof node === 'string') return displayFields.has(field) ? fixDanglingPrepositions(node) : node;
    if (Array.isArray(node)) return node.map(item => format(item, field));
    if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([key, item]) => [key, format(item, key)]));
    return node;
  };
  return format(value) as T;
}
