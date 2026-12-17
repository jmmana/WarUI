import { isBlank } from './md-parse-lines.js';
import type { BlockCursor } from './md-parse-block-cursor.js';
import { parseFencedCodeBlock, parseMathBlock, parseIndentedCode } from './md-parse-block-code.js';
import { parseAtxHeading, parseTable, parseHtmlBlock } from './md-parse-block-leaves.js';
import { parseBlockQuote, parseAdmonition, parseListBlock } from './md-parse-block-containers.js';
import { parseFootnoteDefinition, parseReferenceDefinition } from './md-parse-block-references.js';
import { parseParagraph } from './md-parse-block-paragraph.js';
import { type MdBlock, type MdDocument } from './md-parse-types.js';

const BLOCK_PARSERS: Array<(cursor: BlockCursor) => number | null> = [
  parseFencedCodeBlock,
  parseMathBlock,
  parseAtxHeading,
  parseBlockQuote,
  parseAdmonition,
  parseListBlock,
  parseFootnoteDefinition,
  parseReferenceDefinition,
  parseIndentedCode,
  parseTable,
  parseHtmlBlock,
  parseParagraph,
];

/** Parses the lines of a document (or container) into block nodes. */
export function parseBlocks(
  lines: string[],
  base: number,
  doc: MdDocument,
): MdBlock[] {
  const out: MdBlock[] = [];
  let i = 0;
  const n = lines.length;
  while (i < n) {
    const line = lines[i]!;
    if (isBlank(line)) {
      i++;
      continue;
    }
    const cursor: BlockCursor = { lines, base, doc, out, i, n, line };
    for (const parse of BLOCK_PARSERS) {
      const next = parse(cursor);
      if (next !== null) {
        i = next;
        break;
      }
    }
  }
  return out;
}
