import { similarity } from '../image-comparer/image-tools.js';

/** Groups indexes whose hashes are at least `threshold` alike (0 to 1). Singletons are left out. */
export function getSimilarGroups(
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
