import type { MdBlock, MdDocument } from './md-parse-types.js';

/** The parse position handed to each block parser: the source lines, the output so far and the current line. */
export interface BlockCursor {
  lines: string[];
  base: number;
  doc: MdDocument;
  out: MdBlock[];
  i: number;
  n: number;
  line: string;
}
