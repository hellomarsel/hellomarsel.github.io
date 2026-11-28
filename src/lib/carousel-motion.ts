export const wrapCarouselIndex = (value: number, count: number) => ((value % count) + count) % count;

// Rebase both coordinates together so a long uninterrupted session never builds
// up large indices. Their difference (and therefore the easing) stays unchanged.
export function rebaseCarousel(position: number, target: number, count: number) {
  const shift = Math.trunc(position / count) * count;
  return { position: position - shift, target: target - shift };
}

export function visibleCarouselSlots(position: number, count: number, loop: boolean) {
  const slots: { index: number; offset: number }[] = [];
  const seen = new Set<number>();
  if (count < 1) return slots;
  for (let logical = Math.ceil(position - 4); logical <= Math.floor(position + 4); logical++) {
    const index = loop ? wrapCarouselIndex(logical, count) : logical;
    if (index < 0 || index >= count || seen.has(index)) continue;
    seen.add(index);
    let offset = index - position;
    if (loop) {
      offset = wrapCarouselIndex(offset, count);
      if (offset > count / 2) offset -= count;
    }
    // Keep the existing geometry and hide the exact wrap seam.
    if (Math.abs(offset) <= 4 && (!loop || Math.abs(offset) < count / 2)) slots.push({ index, offset });
  }
  return slots;
}
