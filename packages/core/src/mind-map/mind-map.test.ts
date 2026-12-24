import { describe, expect, test } from 'vitest';
import { getSafeColor } from './colors.js';
import { layoutMindMap } from './layout.js';
import { readOutline, writeOutline } from './outline.js';
import { writeMindMapSvg } from './svg.js';
import {
  deleteTopic,
  findTopic,
  getSafeLink,
  insertTopic,
  keepCollapsed,
  listTopics,
  patchTopic,
  readMindMap,
  relocateTopic,
} from './tree.js';

const map = readMindMap({
  id: 'r',
  text: 'Root',
  children: [
    { id: 'a', text: 'A', children: [{ id: 'a1', text: 'A1' }] },
    { id: 'b', text: 'B' },
    { id: 'c', text: 'C' },
  ],
});
const ids = (tree = map) => listTopics(tree).map((topic) => topic.id);
const size = () => ({ width: 100, height: 30 });

describe('tree', () => {
  test('reads untrusted data and gives unique ids', () => {
    const tree = readMindMap(
      '{"text":"x","children":[{"id":"d"},{"id":"d"},5]}',
    );
    expect(new Set(ids(tree)).size).toBe(3);
    expect(readMindMap('{broken').text).toBe('');
  });

  test('cuts very deep input', () => {
    let deep: object = { text: 'leaf' };
    for (let i = 0; i < 500; i++) deep = { text: 'x', children: [deep] };
    expect(listTopics(readMindMap(deep)).length).toBe(101);
  });

  test('changes are immutable and share untouched branches', () => {
    const next = patchTopic(map, 'b', { text: 'B2' });
    expect(findTopic(map, 'b')!.topic.text).toBe('B');
    expect(next.children![0]).toBe(map.children![0]);
    expect(patchTopic(map, 'b', { text: 'B' })).toBe(map);
  });

  test('inserts, deletes and moves', () => {
    const added = insertTopic(map, 'b', { id: 'n', text: 'N' });
    expect(findTopic(added, 'n')!.parent!.id).toBe('b');
    expect(ids(deleteTopic(map, 'a'))).toEqual(['r', 'b', 'c']);
    expect(deleteTopic(map, 'r')).toBe(map);
    expect(ids(relocateTopic(map, 'c', 'r', 0))).toEqual([
      'r',
      'c',
      'a',
      'a1',
      'b',
    ]);
    expect(relocateTopic(map, 'a', 'a1')).toBe(map);
    expect(relocateTopic(map, 'b', 'r', 1)).toBe(map);
  });

  test('keeps the folded state across an undo', () => {
    const folded = patchTopic(map, 'a', { collapsed: true });
    expect(findTopic(keepCollapsed(map, folded), 'a')!.topic.collapsed).toBe(
      true,
    );
  });

  test('accepts only web and mail links and plain colours', () => {
    expect(getSafeLink(' https://example.com ')).toBe('https://example.com');
    expect(getSafeLink('mailto:a@b.co')).toBe('mailto:a@b.co');
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', '/path', ''])
      expect(getSafeLink(bad)).toBeUndefined();
    expect(getSafeColor('oklch(50% 0.1 200)')).toBeDefined();
    expect(getSafeColor('url(https://x.test/a.svg#p)')).toBeUndefined();
  });
});

describe('layout', () => {
  test('grows to the sides, mirrors for right-to-left and hides folded topics', () => {
    const both = layoutMindMap(map, { layout: 'both', getSize: size });
    expect(both.boxes.get('a')!.side).toBe('right');
    expect(both.boxes.get('c')!.side).toBe('left');
    expect(both.boxes.get('c')!.x).toBeLessThan(both.boxes.get('r')!.x);
    const rtl = layoutMindMap(map, {
      layout: 'right',
      isRtl: true,
      getSize: size,
    });
    expect(rtl.boxes.get('a')!.side).toBe('left');
    expect(rtl.boxes.get('a')!.x).toBeLessThan(rtl.boxes.get('r')!.x);
    const folded = patchTopic(map, 'a', { collapsed: true });
    expect(
      layoutMindMap(folded, { layout: 'right', getSize: size }).boxes.has('a1'),
    ).toBe(false);
  });

  test('never overlaps siblings, sideways or downwards', () => {
    for (const layout of ['right', 'left', 'down'] as const) {
      const boxes = [
        ...layoutMindMap(map, { layout, getSize: size }).boxes.values(),
      ];
      for (const [i, a] of boxes.entries())
        for (const b of boxes.slice(i + 1))
          expect(
            a.x + a.width <= b.x ||
              b.x + b.width <= a.x ||
              a.y + a.height <= b.y ||
              b.y + b.height <= a.y,
          ).toBe(true);
    }
  });
});

describe('outline and picture', () => {
  test('round-trips Markdown with links and notes', () => {
    const source = patchTopic(
      patchTopic(map, 'b', { link: 'https://x.test' }),
      'a',
      { note: 'one\ntwo' },
    );
    const text = writeOutline(source);
    expect(text).toContain('- [B](https://x.test)');
    expect(writeOutline(readOutline(text))).toBe(text);
  });

  test('reads plain indented text, several roots and headings', () => {
    expect(writeOutline(readOutline('A\n  B\n    C\n  D'), 'text')).toBe(
      'A\n  B\n    C\n  D\n',
    );
    expect(readOutline('A\nB').children!.map((topic) => topic.text)).toEqual([
      'A',
      'B',
    ]);
    const headed = readOutline('# T\n## S\n- leaf');
    expect(headed.children![0]!.children![0]!.text).toBe('leaf');
  });

  test('does not keep an unsafe link', () => {
    expect(readOutline('[x](javascript:alert)').link).toBeUndefined();
  });

  test('escapes text in the SVG', () => {
    const placement = layoutMindMap(map, { layout: 'right', getSize: size });
    const source = writeMindMapSvg(placement, {
      resolveColor: (color) => color,
      font: '16px sans-serif',
      surface: 'white',
      text: 'black',
      accent: 'blue',
      onAccent: 'white',
      getText: () => '<script>&',
      getLines: () => undefined,
      getMarks: () => ({ note: '<b>', link: 'https://x.test' }),
    });
    expect(source).not.toContain('<script');
    expect(source).not.toContain('<b>');
  });
});
