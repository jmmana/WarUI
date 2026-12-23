import { type WordInput, type WordPlacement, type WordLayoutOptions } from './word-layout-types.js';
import { random } from './word-rotation.js';
import { createPlacementContext, placeWord } from './word-placement.js';

/** Spiral placement of words, biggest first, without overlaps. */
export function placeWords(
  words: WordInput[],
  o: WordLayoutOptions,
): WordPlacement[] {
  const rand = random(o.seed);
  const ctx = createPlacementContext(words, o);
  const order = [...words].sort(
    (a, b) =>
      (b.key === o.anchor ? 1 : 0) - (a.key === o.anchor ? 1 : 0) ||
      b.value - a.value,
  );
  const out = new Map<string, WordPlacement>();
  for (const word of order) out.set(word.key, placeWord(word, ctx, rand));
  return words.map((w) => out.get(w.key)!);
}

export { type WarWordCloudShape, type WarWordCloudSpiral, type WarWordCloudScale, type WarWordCloudRotation, type WarWordCloudOverflow, type WordInput, type WordPlacement, type WordLayoutOptions } from './word-layout-types.js';
export { random, anglesFor } from './word-rotation.js';
export { WordIndex } from './word-index.js';
