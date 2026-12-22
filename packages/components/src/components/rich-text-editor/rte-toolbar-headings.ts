/** Pressed state of the heading buttons of the toolbar. */
import { isBlockType } from './rte-commands-blocks.js';
import type { RichTextState } from './rte-state.js';

/** 'true' or 'false' for a `headingN` toolbar name, or null for any other name. */
export function getHeadingPressed(state: RichTextState, name: string): 'true' | 'false' | null {
  const level = /^heading([1-6])$/.exec(name)?.[1];
  if (!level) return null;
  return isBlockType(state, 'heading', { level: Number(level) }) ? 'true' : 'false';
}
