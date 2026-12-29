import { type MdBlock, type MdDocument, mdSlug, plainOf } from './md-parse.js';
import {
  type MdHeading,
  type MdOutlineEntry,
  type MdRenderOptions,
} from './md-render-types.js';

/** Hands out unique heading ids: -1, -2 suffixes in document order, skipping ids the document already uses. */
export class MdHeadingIds {
  readonly enabled: boolean;
  readonly #used = new Set<string>();
  readonly #opts: MdRenderOptions;
  constructor(doc: MdDocument, opts: MdRenderOptions) {
    this.#opts = opts;
    this.enabled = opts.headingIds ?? doc.dialect.headingIds;
    const walk = (list: MdBlock[]): void => {
      for (const b of list) {
        const raw =
          b.t === 'html'
            ? b.v
            : b.t === 'paragraph' || b.t === 'heading'
              ? b.raw
              : '';
        for (const m of raw.matchAll(
          /<[a-zA-Z][^>]*?\sid\s*=\s*["']?([^\s"'>]+)/g,
        ))
          this.#used.add(m[1]!);
        if (b.t === 'quote' || b.t === 'container' || b.t === 'footdef')
          walk(b.children);
        else if (b.t === 'list') for (const i of b.items) walk(i.children);
        if (b.t === 'footdef') {
          const pre = doc.dialect.options.footnotes.idPrefix;
          this.#used.add(`${pre}fn-${b.id}`).add(`${pre}fnref-${b.id}`);
        }
      }
    };
    walk(doc.blocks);
  }
  next(text: string, node: MdHeading): string {
    const custom = this.#opts.slugify?.(text, node);
    const base =
      (typeof custom === 'string'
        ? custom.trim().replace(/\s+/g, '-')
        : mdSlug(text)) || 'section';
    const prefix = this.#opts.headingIdPrefix ?? '';
    let id = `${prefix}${base}`;
    for (let n = 1; this.#used.has(id); n++) id = `${prefix}${base}-${n}`;
    this.#used.add(id);
    return id;
  }
}

/** The headings of a document as a nested outline, using the same ids the render produces. */
export function getMarkdownOutline(
  doc: MdDocument,
  opts: MdRenderOptions = {},
): MdOutlineEntry[] {
  const ids = new MdHeadingIds(doc, opts);
  const flat: MdOutlineEntry[] = [];
  const walk = (list: MdBlock[]): void => {
    for (const b of list) {
      if (b.t === 'heading') {
        const text = plainOf(b.c);
        // Numbered even without ids, so repeated titles stay apart.
        const slug = ids.next(text, b);
        flat.push({
          level: b.level,
          text,
          id: ids.enabled ? slug : '',
          line: b.line + 1,
          slug,
          offset: 0,
          children: [],
        });
      } else if (b.t === 'quote' || b.t === 'container') walk(b.children);
      else if (b.t === 'list') for (const i of b.items) walk(i.children);
    }
  };
  walk(doc.blocks);
  const root: MdOutlineEntry[] = [];
  const stack: MdOutlineEntry[] = [];
  for (const e of flat) {
    while (stack.length && stack[stack.length - 1]!.level >= e.level)
      stack.pop();
    (stack.length ? stack[stack.length - 1]!.children : root).push(e);
    stack.push(e);
  }
  return root;
}

export { getMarkdownOutline as mdOutline };
