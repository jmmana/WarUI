// MARK-A10-F03 and F05: blocks are kept by content; the split follows its ratio.
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import {
  mdMake,
  mdPart,
  mdPreview,
  mdRecord,
  mdType,
} from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

const make = (value: string) =>
  mdMake({ defaultValue: value, mode: 'split' });
const blocks = (el: Element) => [...mdPreview(el).children];

describe('incremental preview', () => {
  it('keeps the blocks around an insertion, a removal and an edit', async () => {
    const el = await make('a\n\nb\n\nc');
    const [a, b, c] = blocks(el);
    const renders = mdRecord(el, 'war-previewrender');
    await mdType(el, 'new\n\na\n\nb\n\nc');
    expect(blocks(el).slice(1)).toEqual([a, b, c]);
    expect(renders.at(-1)!.detail).toMatchObject({
      reused: 3,
      rendered: 1,
      changedBlocks: [{ startLine: 1, endLine: 1 }],
    });
    expect(c!.getAttribute('data-line')).toBe('6');
    await mdType(el, 'a\n\nB\n\nc');
    expect(blocks(el)[0]).toBe(a);
    expect(blocks(el)[2]).toBe(c);
    expect(blocks(el)[1]).not.toBe(b);
    await mdType(el, 'c');
    expect(blocks(el)).toEqual([c]);
  });

  it('gives the same markup as a full render', async () => {
    const texts = [
      '# T\n\n- [ ] one\n- two\n\n> quote\n\n```js\nx\n```\n\n[r]\n\n[r]: /a',
      'intro\n\n# T\n\n- [ ] one\n- two\n\n> quote\n\n```js\nx\n\n[r]\n\n[r]: /b',
      '> quote\n\n# T\n\nsame\n\nsame\n\nsame',
      'same\n\n# T\n\nsame',
      '',
    ];
    const el = await make(texts[0]!);
    const full = await mdMake({ mode: 'split', incrementalPreview: false });
    for (const text of texts) {
      await mdType(el, text);
      await mdType(full, text);
      expect(mdPreview(el).innerHTML).toBe(mdPreview(full).innerHTML);
    }
  });

  it('keeps the focus on a link of a block that stays', async () => {
    const el = await make('[link](/x)\n\nb');
    const link = mdPreview(el).querySelector('a')!;
    link.focus();
    await mdType(el, 'new\n\n[link](/x)\n\nb');
    expect(el.shadowRoot!.activeElement).toBe(link);
  });
});

describe('split ratio', () => {
  const grow = (el: Element, name: string) =>
    mdPart<HTMLElement>(el, '.panes')!.style.getPropertyValue(`--_${name}-grow`);

  it('shares the room by the ratio, from the start pane', async () => {
    const el = await make('x');
    el.splitRatio = 0.3;
    await el.updateComplete;
    expect([grow(el, 'source'), grow(el, 'preview')]).toEqual(['0.6', '1.4']);
    el.previewPosition = 'start';
    await el.updateComplete;
    expect([grow(el, 'source'), grow(el, 'preview')]).toEqual(['1.4', '0.6']);
    el.mode = 'preview';
    await el.updateComplete;
    expect(grow(el, 'preview')).toBe('');
  });
});
