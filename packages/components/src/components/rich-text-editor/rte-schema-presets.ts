import { SAFE_PROTOCOLS } from './rte-schema-class.js';
import { isSafeCssValue } from './rte-marks.js';
import type { RichTextSchemaSpec } from './rte-content-match.js';
import { createSchema } from './rte-schema-class.js';

/** Executes isSafeUrl. */
export function isSafeUrl(
  value: unknown,
  protocols: readonly string[] = SAFE_PROTOCOLS,
): boolean {
  if (typeof value !== 'string') return false;
  const v = value.replace(/[\u0000- ]+/g, '').toLowerCase();
  const m = /^([a-z][a-z0-9+.-]*:)/.exec(v);
  return !m || protocols.includes(m[1]!);
}

const clamp = (v: unknown, lo: number, hi: number): number => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};

export const richTextFullSpec: RichTextSchemaSpec = {
  nodes: {
    doc: { content: 'block+' },
    paragraph: { content: 'inline*', group: 'block' },
    heading: {
      content: 'inline*',
      group: 'block',
      defining: true,
      next: 'paragraph',
      attrs: {
        level: {
          default: 1,
          validate: (v) =>
            Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 6,
          coerce: (v) => clamp(v, 1, 6),
        },
      },
    },
    blockquote: { content: 'block+', group: 'block', defining: true },
    code_block: {
      content: 'text*',
      group: 'block',
      marks: '',
      code: true,
      defining: true,
      attrs: { language: { default: '' } },
    },
    horizontal_rule: { group: 'block' },
    bullet_list: { content: 'list_item+', group: 'block' },
    ordered_list: {
      content: 'list_item+',
      group: 'block',
      attrs: { start: { default: 1, coerce: (v) => clamp(v, 1, 1e9) } },
    },
    list_item: { content: 'paragraph block*', defining: true },
    hard_break: { group: 'inline', inline: true },
    image: {
      group: 'inline',
      inline: true,
      draggable: true,
      attrs: {
        src: { required: true, validate: (v) => isSafeUrl(v) },
        alt: { default: '' },
        title: { default: '' },
      },
    },
    mention: {
      group: 'inline',
      inline: true,
      atom: true,
      attrs: { id: { required: true }, label: { default: '' } },
    },
  },
  marks: {
    bold: { group: 'format' },
    italic: { group: 'format' },
    underline: { group: 'format' },
    strike: { group: 'format' },
    textColor: {
      attrs: { color: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    backgroundColor: {
      attrs: { color: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    fontFamily: {
      attrs: { family: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    fontSize: {
      attrs: { size: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    highlight: {
      attrs: {
        color: { default: '', validate: (v) => isSafeCssValue(v) },
      },
    },
    subscript: { excludes: 'superscript' },
    superscript: { excludes: 'subscript' },
    code: { excludes: '_' },
    link: {
      inclusive: false,
      attrs: {
        href: { required: true, validate: (v) => isSafeUrl(v) },
        title: { default: '' },
      },
    },
  },
};
export const richTextMinimalSpec: RichTextSchemaSpec = {
  nodes: { doc: { content: 'paragraph+' }, paragraph: { content: 'inline*' } },
  marks: { bold: {}, italic: {} },
};
export const richTextHeadlineSpec: RichTextSchemaSpec = {
  nodes: {
    doc: { content: 'heading' },
    heading: { content: 'inline*', attrs: { level: { default: 1 } } },
    hard_break: { inline: true, group: 'inline' },
  },
  marks: { bold: {} },
};
export const richTextSchema = createSchema(richTextFullSpec);

/** Stringify an attribute value without the `[object Object]` trap. */
export function attrStr(v: unknown): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint')
    return String(v);
  return '';
}
