/** Framework-free helpers of `war-image-viewer`: metadata, similarity, editing, slides and tiles. */
import { computeSimilarity as similarity } from '../image-comparer/image-similarity.js';

// Shared with `war-image-comparer`: one copy of the metadata, hash and tile code.
export type {
  WarImageMetadata,
  WarTile,
  WarTileSource,
} from '../image-comparer/image-tools.js';
export {
  averageHash,
  levelFor,
  pickMetadata,
  pixelText,
  privateFields,
  readExif,
  similarity,
  sniffFormat,
  TileCache,
  tileLevels,
  visibleTiles,
} from '../image-comparer/image-tools.js';

/** Groups indexes whose hashes are at least `threshold` alike (0 to 1). Singletons are left out. */
export function groupSimilar(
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
export function cropRect(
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

/** Escapes text for the markup that the public `print()` method writes. @exception sync-public-contract */
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export type WarSlideLayout = 'one-per-page' | 'two-up' | 'contact-sheet';

/** A self-contained HTML page with the pictures and captions, built locally. @exception sync-public-contract */
export function slidesHtml(
  items: readonly { src: string; alt?: string; caption?: string }[],
  layout: WarSlideLayout = 'one-per-page',
  title = 'Slides',
): string {
  const columns = layout === 'one-per-page' ? 1 : layout === 'two-up' ? 2 : 4;
  const figures = items
    .map(
      (item) =>
        `<figure><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt ?? '')}"><figcaption>${escapeHtml(item.caption ?? item.alt ?? '')}</figcaption></figure>`,
    )
    .join('\n');
  const page = layout === 'one-per-page' ? 'figure{break-after:page}' : '';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{margin:1rem;display:grid;grid-template-columns:repeat(${columns},1fr);gap:1rem}img{max-inline-size:100%}figcaption{font:0.9rem sans-serif}${page}</style><body>${figures}</body></html>`;
}
