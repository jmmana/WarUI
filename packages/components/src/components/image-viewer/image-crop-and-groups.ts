/** Crop rectangle and similar-picture groups of `war-image-viewer`: used by its metadata feature. */
import { computeSimilarity as similarity } from '../image-comparer/image-similarity.js';

/** Groups indexes whose hashes are at least `threshold` alike (0 to 1). Singletons are left out. */
export function computeSimilarGroups(
  hashes: readonly string[],
  threshold: number,
): number[][] {
  const parent = hashes.map((_, i) => i);
  const find = (i: number): number =>
    parent[i] === i ? i : (parent[i] = find(parent[i]!));
  for (let i = 0; i < hashes.length; i++)
    for (let j = i + 1; j < hashes.length; j++)
      if (similarity(hashes[i]!, hashes[j]!) >= threshold)
        parent[find(j)] = find(i);
  const groups = new Map<number, number[]>();
  hashes.forEach((_, i) =>
    groups.set(find(i), [...(groups.get(find(i)) ?? []), i]),
  );
  return [...groups.values()].filter((g) => g.length > 1);
}

/** The largest centred rectangle of a ratio such as `16/9` or `1` inside a picture. */
export function computeCropRect(
  width: number,
  height: number,
  ratio: string | number,
): { x: number; y: number; width: number; height: number } {
  const [a, b = '1'] = String(ratio).split('/');
  const wanted = Number(a) / Number(b);
  if (!Number.isFinite(wanted) || wanted <= 0)
    return { x: 0, y: 0, width, height };
  let w = width;
  let h = w / wanted;
  if (h > height) {
    h = height;
    w = h * wanted;
  }
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  return {
    x: Math.round((width - w) / 2),
    y: Math.round((height - h) / 2),
    width: w,
    height: h,
  };
}
