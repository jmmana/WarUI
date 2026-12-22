/** The `heading1` to `heading6` commands, also used as toolbar names. */
import { toggleBlockType } from './rte-commands-blocks.js';
import type { RichTextCommandMap } from './rte-commands.js';

/** Heading levels with a command of their own. */
export const HEADING_LEVELS = [1, 2, 3, 4, 5, 6] as const;

/** Each command turns the selected blocks into that heading, or back into paragraphs. */
export const headingCommands: RichTextCommandMap = Object.fromEntries(
  HEADING_LEVELS.map((level) => [
    `heading${String(level)}`,
    (state) => toggleBlockType(state, 'heading', { level }),
  ]),
);
