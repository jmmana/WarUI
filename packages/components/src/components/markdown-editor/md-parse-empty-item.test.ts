// An empty list item once made the parser loop until the tab ran out of memory.
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import { mdMake, mdPreview, mdTextarea, mdType } from './md-test-kit.js';
import { mdToAst } from './md-ast.js';
import { toggleBlock, toggleFence, getLink } from './md-command-blocks.js';
import { parseMarkdown } from './md-parse.js';
import { mdPresets } from './md-dialect.js';
import { mdRenderDoc } from './md-render.js';
import type { MdBlock } from './md-parse-types.js';

afterEach(() => {
  document.body.replaceChildren();
});

/** The blocks as short text: `ul[li[paragraph],li[]]`. */
const shape = (blocks: readonly MdBlock[]): string =>
  blocks
    .map((block) => {
      if (block.t === 'list') {
        const items = block.items.map((item) => `li[${shape(item.children)}]`);
        return `${block.ordered ? 'ol' : 'ul'}[${items.join(',')}]`;
      }
      return block.t === 'quote' ? `quote[${shape(block.children)}]` : block.t;
    })
    .join(',');

const P = 'li[paragraph]';

describe('an empty list item', () => {
  it.each([
    ['-', 'ul[li[]]'],
    ['- foo\n-', `ul[${P},li[]]`],
    ['- foo\n-\n', `ul[${P},li[]]`],
    ['- foo\n- \n- b', `ul[${P},li[],${P}]`],
    ['* a\n*\n* b', `ul[${P},li[],${P}]`],
    ['1. a\n2.\n3. b', `ol[${P},li[],${P}]`],
    ['-\n\ntext', 'ul[li[]],paragraph'],
    ['> - a\n> -\n> - b', `quote[ul[${P},li[],${P}]]`],
    ['-\n# h', 'ul[li[]],heading'],
    // Unchanged by the fix: the next line still continues the item.
    ['-\ntext', 'ul[li[paragraph]]'],
    ['- [ ]\n- b', `ul[li[],${P}]`],
  ])('parses %j', (source, expected) => {
    expect(shape(parseMarkdown(source).blocks)).toBe(expected);
  });

  it('parses one nested inside another item', () => {
    const [list] = parseMarkdown('- a\n  -\n  - b').blocks;
    expect(list?.t === 'list' && list.items).toHaveLength(1);
  });

  it.each(['source', 'split', 'preview', 'wysiwyg'])(
    'shows the value "-" in %s mode',
    async (mode) => {
      const el = await mdMake({ defaultValue: '-', mode });
      expect(el.getHtml()).toContain('<li></li>');
    },
  );

  it('keeps working while "-" is typed after an item', async () => {
    const el = await mdMake({ defaultValue: '- a', mode: 'split' });
    await mdType(el, '- a\n-');
    await el.updateComplete;
    expect(mdTextarea(el).value).toBe('- a\n-');
    await expect
      .poll(() => mdPreview(el).querySelectorAll('li').length)
      .toBe(2);
  });
});

describe('random documents', () => {
  const MARKS = [
    '-', '*', '+', '1', '2', '.', ')', '>', '#', '`', '~', '|', '[', ']', '^',
    ':', ' ', ' ', ' ', ' ', '\t', '\n', '\n', '\n', 'a', 'x', '$', '<', '!',
    '(', '=', '_', '\\',
  ];
  let seed = 20261228;
  /** A small linear congruential generator, so every run has the same documents. */
  const random = (below: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % below;
  };
  const make = () =>
    Array.from({ length: 1 + random(40) }, () => MARKS[random(MARKS.length)])
      .join('');

  it('all parse, render and take the line commands in time', () => {
    const started = performance.now();
    for (let n = 0; n < 4000; n++) {
      const text = make();
      for (const dialect of [mdPresets.commonmark, mdPresets.gfm, mdPresets.extended]) {
        const doc = parseMarkdown(text, dialect);
        mdRenderDoc(doc, { html: 'escape', lines: true });
        mdToAst(doc, text);
      }
      const at = random(text.length + 1);
      const state = { text, start: at, end: at };
      toggleBlock(state, 'bulletList');
      toggleFence(state);
      getLink(state);
    }
    expect(performance.now() - started).toBeLessThan(20_000);
  }, 30_000);
});
