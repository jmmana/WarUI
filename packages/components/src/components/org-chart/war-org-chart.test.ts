import { afterEach, describe, expect, it } from 'vitest';
import { WarOrgChart } from './war-org-chart.js';

const data = [
  { id: 'ceo', name: 'Ada Lovelace', title: 'CEO' },
  { id: 'cto', name: 'Grace Hopper', title: 'CTO', parent: 'ceo' },
  { id: 'cfo', name: 'Alan Turing', title: 'CFO', parent: 'ceo' },
  { id: 'dev', name: 'Linus T', title: 'Dev', parent: 'cto' },
];

async function mount(props: Partial<WarOrgChart> = {}) {
  const element = new WarOrgChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const keys = (e: WarOrgChart) =>
  [...e.shadowRoot!.querySelectorAll<SVGGElement>('.mark')].map(
    (n) => n.dataset['key'],
  );

afterEach(() => document.body.replaceChildren());

describe('war-org-chart', () => {
  it('draws one node per record from flat parent ids', async () => {
    expect(keys(await mount())).toEqual(['ceo', 'cto', 'dev', 'cfo']);
  });

  it('reads nested records', async () => {
    const element = await mount({
      data: [{ id: 'a', name: 'A', children: [{ id: 'b', name: 'B' }] }],
    });
    expect(keys(element)).toEqual(['a', 'b']);
  });

  it('collapses a branch and counts reports', async () => {
    const element = await mount();
    element.toggle('cto');
    await element.updateComplete;
    expect(keys(element)).toEqual(['ceo', 'cto', 'cfo']);
    expect(element.getStats()).toMatchObject({
      nodes: 4,
      leaves: 2,
      levels: 3,
    });
  });

  it('reports cycles, missing managers and duplicates', async () => {
    const element = await mount({
      data: [
        { id: 'a', name: 'A', parent: 'b' },
        { id: 'b', name: 'B', parent: 'a' },
        { id: 'c', name: 'C', parent: 'zzz' },
        { id: 'c', name: 'C2' },
      ],
    });
    expect(
      element
        .validate()
        .map((i) => i.kind)
        .sort(),
    ).toEqual(['cycle', 'cycle', 'duplicate', 'missing-parent']);
  });

  it('edits, undoes and redoes', async () => {
    const element = await mount();
    expect(element.move('dev', 'cfo')).toBe(true);
    await element.updateComplete;
    expect(element.relations('dev').manager).toBe('cfo');
    expect(element.move('ceo', 'dev')).toBe(false);
    element.undo();
    await element.updateComplete;
    expect(element.relations('dev').manager).toBe('cto');
    element.redo();
    await element.updateComplete;
    expect(element.relations('dev').manager).toBe('cfo');
  });

  it('traces paths and searches', async () => {
    const element = await mount();
    expect(element.tracePath('dev', 'cfo')).toEqual([
      'dev',
      'cto',
      'ceo',
      'cfo',
    ]);
    expect(element.search('grace')).toEqual(['cto']);
  });

  it('places reports below their manager and mirrors in rtl', async () => {
    const element = await mount();
    const box = (key: string) =>
      element.shadowRoot!.querySelector<SVGGElement>(
        `.mark[data-key="${key}"] [part=node]`,
      )!.style.transform;
    expect(box('cto')).not.toBe(box('ceo'));
    element.orientation = 'start-end';
    await element.updateComplete;
    expect(box('cto')).not.toBe(box('ceo'));
  });
});
