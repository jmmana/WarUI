import { afterEach, describe, expect, it } from 'vitest';
import { layoutSankey } from './sankey-layout.js';
import { WarSankeyDiagram } from './war-sankey-diagram.js';

const rows = [
  ['A', 'B', 6],
  ['A', 'C', 4],
  ['B', 'D', 6],
  ['C', 'D', 2],
];

async function mount(props: Partial<WarSankeyDiagram> = {}) {
  const element = new WarSankeyDiagram();
  Object.assign(element, { data: rows, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('sankey layout', () => {
  const options = {
    length: 400,
    breadth: 200,
    nodeWidth: 10,
    nodePadding: 10,
    align: 'justify' as const,
    iterations: 6,
    compare: undefined,
    positions: {},
  };
  const links = rows.map(([source, target, value], i) => ({
    id: `l${i}`,
    source: source as string,
    target: target as string,
    value: value as number,
  }));

  it('sizes nodes by flow and puts sources before targets', () => {
    const { nodes, links: placed } = layoutSankey(
      ['A', 'B', 'C', 'D'],
      links,
      options,
    );
    const by = Object.fromEntries(nodes.map((n) => [n.key, n]));
    expect(by['A']!.layer).toBeLessThan(by['B']!.layer);
    expect(by['D']!.value).toBe(8);
    expect(placed[0]!.width).toBeGreaterThan(placed[1]!.width);
  });

  it('draws a loop closing link apart', () => {
    const loop = [...links, { id: 'back', source: 'D', target: 'A', value: 1 }];
    const { links: placed } = layoutSankey(['A', 'B', 'C', 'D'], loop, options);
    expect(placed.find((l) => l.id === 'back')!.back).toBe(true);
  });
});

describe('war-sankey-diagram', () => {
  it('draws a node per name and a path per link', async () => {
    const element = await mount();
    const root = element.shadowRoot!;
    expect(root.querySelectorAll('.mark')).toHaveLength(4);
    expect(root.querySelectorAll('[data-testid=link]')).toHaveLength(4);
  });

  it('reports bad links and keeps the good ones', async () => {
    const element = await mount({
      data: [...rows, ['X', 'X', 1], ['X', 'Y', -2], ['Q']],
    });
    expect(element.issues.map((i) => i.kind).sort()).toEqual([
      'invalid-value',
      'missing-end',
      'self-link',
    ]);
    expect(element.getLinks()).toHaveLength(4);
  });

  it('answers flow questions', async () => {
    const element = await mount();
    expect(element.countPaths('A', 'D')).toBe(2);
    expect(element.getMetrics().find((m) => m.key === 'C')).toMatchObject({
      incoming: 4,
      outgoing: 2,
      loss: 2,
    });
    expect(element.getBottleneck()?.key).toBe('C');
    expect(element.trace('C')).toEqual(expect.arrayContaining(['A', 'C', 'D']));
  });

  it('hides links under the minimum value', async () => {
    const element = await mount({ minValue: 5 });
    expect(
      element.shadowRoot!.querySelectorAll('[data-testid=link]'),
    ).toHaveLength(2);
  });
});
