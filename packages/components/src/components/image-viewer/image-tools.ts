/** Framework-free helpers of `war-image-viewer`: metadata, similarity, editing, slides and tiles. */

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

export { getSimilarGroups as groupSimilar } from './similar-groups.js';
export { getCropRect as cropRect } from './crop-rect.js';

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
