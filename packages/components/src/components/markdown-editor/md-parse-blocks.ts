import { isBlank } from './md-parse-lines.js';
import { parseFencedCodeBlock, parseMathBlock, parseIndentedCode } from './md-parse-block-code.js';
import { parseAtxHeading, parseTable, parseHtmlBlock } from './md-parse-block-leaves.js';
import { parseBlockQuote, parseAdmonition, parseListBlock } from './md-parse-block-containers.js';
import { parseFootnoteDefinition, parseReferenceDefinition } from './md-parse-block-references.js';
import { parseParagraph } from './md-parse-block-paragraph.js';
import { type MdBlock, type MdDocument } from './md-parse-types.js';

type BlockParser = (
  lines: string[],
  base: number,
  doc: MdDocument,
  out: MdBlock[],
  i: number,
  n: number,
  line: string,
) => number | null;

const BLOCK_PARSERS: BlockParser[] = [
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
    for (const parse of BLOCK_PARSERS) {
      const next = parse(lines, base, doc, out, i, n, line);
      if (next !== null) {
        // No block may leave the cursor where it was: that would never end.
        i = Math.max(next, i + 1);
        break;
      }
    }
  }
  return out;
}
