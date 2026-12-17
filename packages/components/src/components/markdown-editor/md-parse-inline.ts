import { parseInlineRun } from './md-parse-inline-run.js';
import { type MdDocument, type MdInline } from './md-parse-types.js';

/** Parses inline markdown source into inline nodes. */
export function parseInline(src: string, doc: MdDocument): MdInline[] {
  return parseInlineRun(src, doc, 0, false);
}
