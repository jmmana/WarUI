import type { SharedDrag } from './transfer-data-types.js';

/** The drag shared between lists of one drag group. */
export const dragHolder: { current: SharedDrag | undefined } = { current: undefined };
