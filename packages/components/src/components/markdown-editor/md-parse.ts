/**
 * In-house markdown parser for WarMarkdownEditor. Pure functions, no DOM.
 * Every block carries its source line range so previews can map back to the source.
 */

import { mdReadFrontMatter } from './md-frontmatter.js';
import { mdPresets, type MdDialect } from './md-dialect.js';
import {
  type MdAlign,
  type MdInline,
  type MdListItem,
  type MdBlock,
  type MdDocument,
} from './md-parse-types.js';
import { formatTabs } from './md-parse-lines.js';
import { getDefinitions, parseFrontMatter } from './md-parse-definitions.js';
import { parseBlocks } from './md-parse-blocks.js';
import { mdDecodeEntities, mdEmoji, plainOf } from './md-parse-text.js';
export { parseInline } from './md-parse-inline-run.js';
export {
  splitRow,
  mdDecodeEntities,
  mdEmoji,
  plainOf,
  mdSlug,
} from './md-parse-text.js';
export type {
  MdAlign,
  MdSpan,
  MdInline,
  MdListItem,
  MdBlock,
  MdDocument,
  MdDiagnostic,
} from './md-parse-types.js';
export {
  mdDefaultOptions,
  mdPresets,
  mdPresetName,
  mdExtensionNames,
  mdExtensionRequires,
  mdResolveDialect,
} from './md-dialect.js';
export type {
  MdExtOptionMap,
  MdExtensionConfig,
  MdDialect,
  MdPreset,
  MdExtensionName,
} from './md-dialect.js';

/** Normalises every line ending to LF. */
export function formatMarkdownEol(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

/** Parses markdown source into a document of blocks, definitions and diagnostics. */
export function parseMarkdown(
  source: string,
  dialect: MdDialect = mdPresets.gfm,
): MdDocument {
  const text = formatMarkdownEol(source).replace(/^\uFEFF/, '');
  const lines = text.split('\n').map(formatTabs);
  const doc: MdDocument = {
    blocks: [],
    refs: new Map(),
    abbrs: new Map(
      dialect.abbreviations
        ? Object.entries(dialect.options.abbreviations.globals)
        : [],
    ),
    footnotes: [],
    diagnostics: [],
    autolinks: [],
    frontMatter: null,
    dialect,
    lineCount: lines.length,
  };
  let start = 0;
  if (dialect.frontMatter) {
    const fm = parseFrontMatter(lines, dialect.options.frontMatter.formats);
    if (fm) {
      doc.blocks.push(fm.block);
      const b = fm.block as Extract<MdBlock, { t: 'frontmatter' }>;
      doc.frontMatter = mdReadFrontMatter(
        b.v,
        b.format,
        dialect.options.frontMatter.parser,
      );
      start = fm.next;
    }
  }
  getDefinitions(lines, start, doc);
  const raw = lines.slice(start);
  doc.blocks.push(...parseBlocks(raw, start, doc));
  return doc;
}

export { parseMarkdown as mdParse };

export { formatMarkdownEol as mdNormalizeEol };
