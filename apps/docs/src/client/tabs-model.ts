/** The rules of the Example / Demo tabs that need no page. */
export type DocsView = 'example' | 'demo';

/** Where the choice of the reader is kept. */
export const TAB_STORAGE_KEY = 'warui-docs-tab';

const HASHES: Record<string, DocsView> = {
  example: 'example',
  source: 'example',
  demo: 'demo',
  preview: 'demo',
};

/** The id a location hash names; a malformed escape stays as written. */
export function decodeHash(hash: string): string {
  const id = hash.replace(/^#/, '');
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

/** The tab a location hash asks for, old anchors included. */
export function readHashView(hash: string): DocsView | undefined {
  const id = hash.replace(/^#/, '');
  return Object.hasOwn(HASHES, id) ? HASHES[id] : undefined;
}

/** The tab to open: the hash wins over the stored choice, which wins over Demo. */
export function pickInitialView(
  hash: string,
  stored: string | null | undefined,
): DocsView {
  return readHashView(hash) ?? (stored === 'example' ? 'example' : 'demo');
}

/** The index an arrow, Home or End key moves to, mirrored in right-to-left pages. */
export function findNextIndex(
  key: string,
  index: number,
  count: number,
  rtl: boolean,
): number | undefined {
  const step = rtl ? -1 : 1;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowRight') return (index + step + count) % count;
  if (key === 'ArrowLeft') return (index - step + count) % count;
  return undefined;
}
