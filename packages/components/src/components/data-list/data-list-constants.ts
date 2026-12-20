import type { Placeholder } from './data-list-types.js';

export const ITEM_SELECTOR =
  '[role="listitem"],[role="treeitem"],[role="option"],[role="row"],[role="article"]';

export const isPlaceholder = (item: unknown): item is Placeholder =>
  typeof item === 'object' &&
  item !== null &&
  typeof (item as Placeholder).__placeholder === 'number';
