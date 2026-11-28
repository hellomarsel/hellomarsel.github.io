import { CONTACT_PIECES } from '../data/contact-pieces';

export function createContactLayout(random: () => number = Math.random, options: { mobile?: boolean } = {}) {
  const shuffle = (values: number[]) => {
    for (let i = values.length - 1; i > 0; i--) {
      const next = Math.floor(random() * (i + 1));
      [values[i], values[next]] = [values[next], values[i]];
    }
    return values;
  };
  let sourceIndices = CONTACT_PIECES.map((_, index) => index);
  if (options.mobile) {
    const text = sourceIndices.filter(index => !CONTACT_PIECES[index].kind || CONTACT_PIECES[index].kind === 'file');
    const graphics = sourceIndices.filter(index => CONTACT_PIECES[index].kind === 'artwork');
    const logo = sourceIndices.find(index => CONTACT_PIECES[index].kind === 'logo')!;
    // Always keep the red signature tile and logo, then vary both categories.
    const textCount = 4 + Math.floor(random() * 2);
    const graphicCount = 3 + Math.floor(random() * 2);
    sourceIndices = [text[0], ...shuffle(text.slice(1)).slice(0, textCount - 1), logo, ...shuffle(graphics).slice(0, graphicCount)].sort((a, b) => a - b);
  }
  const selected = sourceIndices.map(index => CONTACT_PIECES[index]);
  // Spread the entrances across the stage rather than clustering every drop in the middle.
  const positions = selected.map((_, index) => .08 + (index + .15 + random() * .7) / selected.length * .84);
  for (let i = positions.length - 1; i > 0; i--) {
    const next = Math.floor(random() * (i + 1));
    [positions[i], positions[next]] = [positions[next], positions[i]];
  }
  const angles: number[] = [];
  const spawnOrder: number[] = [];
  const pieces = selected.map((piece, index) => {
    const graphic = piece.kind === 'artwork';
    spawnOrder.push(index);
    angles.push((random() - .5) * .7);
    // Scale both axes together, keeping the original SVG aspect ratio.
    const factor = graphic ? .85 + random() * 1.05 : 1;
    return { ...piece, width: piece.width * factor, height: piece.height * factor };
  });
  // Mix every object, so text tiles and SVG shapes can land above or below one another.
  for (let i = spawnOrder.length - 1; i > 0; i--) {
    const next = Math.floor(random() * (i + 1));
    [spawnOrder[i], spawnOrder[next]] = [spawnOrder[next], spawnOrder[i]];
  }
  return { pieces, positions, angles, spawnOrder, sourceIndices, mobile: !!options.mobile };
}

export type ContactLayout = ReturnType<typeof createContactLayout>;
