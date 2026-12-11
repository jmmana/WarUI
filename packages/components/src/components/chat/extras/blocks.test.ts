import { describe, expect, test } from 'vitest';
import { createBlockMemo, splitBlocks } from './blocks.js';
import { blocksToHtml, parseMarkdown } from '../markdown-core.js';

const doc = (n: number) => Array.from({ length: n }, (_, i) => `## Heading ${i}\n\nParagraph **${i}** with text.`).join('\n\n');

describe('block memoization (CHAT-A04-F03)', () => {
  test('splits at blank lines but keeps fences and lists whole', () => {
    expect(splitBlocks('a\n\nb')).toEqual(['a', 'b']);
    expect(splitBlocks('```js\nx\n\ny\n```\n\nz')).toEqual(['```js\nx\n\ny\n```', 'z']);
    expect(splitBlocks('- a\n\n- b\n\npara')).toEqual(['- a\n\n- b', 'para']);
    expect(splitBlocks('Title\n---\n\nbody')).toEqual(['Title\n---', 'body']);
  });

  test('reference definitions keep the document as one block', () => {
    expect(splitBlocks('[a][x]\n\n[x]: https://example.org')).toHaveLength(1);
  });

  test('completed blocks keep their identity while the last one grows', () => {
    const memo = createBlockMemo((src) => ({ src }));
    const full = doc(5);
    let first: readonly unknown[] = [];
    for (let end = 20; end <= full.length; end += 7) {
      const out = memo.update(full.slice(0, end));
      if (!first.length && out.length > 3) first = out.slice(0, 2).map((e) => e.value);
      if (first.length) expect(out.slice(0, 2).map((e) => e.value)).toEqual(first);
      if (first.length) out.slice(0, 2).forEach((e, i) => expect(e.value).toBe(first[i]));
    }
  });

  test('parse effort per update is independent of the document length', () => {
    const run = (blocks: number) => {
      const parsed: number[] = [];
      const memo = createBlockMemo((s) => s);
      const text = doc(blocks);
      let before = 0;
      for (let end = 30; end <= text.length; end += 11) {
        memo.update(text.slice(0, end));
        parsed.push(memo.stats.parsed - before);
        before = memo.stats.parsed;
      }
      return Math.max(...parsed.slice(1));
    };
    expect(run(200)).toBeLessThanOrEqual(run(10) + 1);
    expect(run(200)).toBeLessThanOrEqual(3);
  });

  test('a replace falls back and gives the same output as a full parse', () => {
    const render = (src: string) => blocksToHtml(parseMarkdown(src));
    const memo = createBlockMemo(render);
    memo.update(doc(4));
    const edited = doc(4).replace('Paragraph **2**', 'Edited *two*');
    const out = memo.update(edited).map((e) => e.value);
    expect(out.join('')).toBe(splitBlocks(edited).map(render).join(''));
    const rewritten = '# New\n\ntext';
    expect(
      memo.update(rewritten).map((e) => e.value).join(''),
    ).toBe(splitBlocks(rewritten).map(render).join(''));
  });

  test('a setext underline arriving later re-parses its block', () => {
    const memo = createBlockMemo((s) => s);
    const a = memo.update('Title');
    const b = memo.update('Title\n---');
    expect(a[0]!.source).toBe('Title');
    expect(b[0]!.source).toBe('Title\n---');
  });
});
