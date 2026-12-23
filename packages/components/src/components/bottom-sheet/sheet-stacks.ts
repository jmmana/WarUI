import type { BottomSheetHost } from './sheet-host.js';

/** Open bottom sheets per document, ordered bottom to top. */
export const stacks = new WeakMap<Document, BottomSheetHost[]>();
