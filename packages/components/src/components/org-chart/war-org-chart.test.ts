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

  it('moves along the tree with the keys', async () => {
    const element = await mount({ treeKeys: true });
    const press = (key: string, from: string) =>
      element
        .shadowRoot!.querySelector(`.mark[data-key="${from}"]`)!
        .dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
        );
    const focused = () =>
      (element.shadowRoot!.activeElement as SVGGElement | null)?.dataset['key'];
    press('ArrowDown', 'ceo');
    await element.updateComplete;
    expect(focused()).toBe('cto');
    press('ArrowRight', 'cto');
    await element.updateComplete;
    expect(focused()).toBe('cfo');
    press('ArrowUp', 'cfo');
    await element.updateComplete;
    expect(focused()).toBe('ceo');
    press('+', 'cto');
    await element.updateComplete;
    expect(keys(element)).toEqual(['ceo', 'cto', 'cfo']);
  });

  it('keeps assistants out of the reporting row', async () => {
    const element = await mount({
      assistantField: 'assistant',
      data: [
        ...data,
        { id: 'pa', name: 'Pat', parent: 'ceo', assistant: true },
      ],
    });
    expect(keys(element)).toEqual(['ceo', 'cto', 'dev', 'cfo']);
    expect(element.getAssistants('ceo')).toEqual(['pa']);
    expect(element.shadowRoot!.textContent).toContain('Assistant: Pat');
  });

  it('draws a region per group and a summary strip', async () => {
    const element = await mount({
      groupField: 'dept',
      summary: true,
      data: data.map((d) => ({ ...d, dept: d.id === 'cfo' ? 'Fin' : 'Tech' })),
    });
    expect(element.shadowRoot!.querySelectorAll('[part=group]')).toHaveLength(
      2,
    );
    expect(element.getSummary()).toMatchObject({ people: 4, levels: 3 });
    expect(element.shadowRoot!.querySelector('[part=summary]')).not.toBeNull();
  });

  it('flags managers without a successor', async () => {
    const element = await mount({ successors: { ceo: ['cto'] } });
    expect(element.getSuccessionGaps()).toEqual(['cto']);
  });

  it('shows details of the selection and walks a tour', async () => {
    const element = await mount({
      detailPanel: true,
      selectionMode: 'single',
    });
    element.select('cto');
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part=detail]')?.textContent,
    ).toContain('Reports to Ada Lovelace');
    element.startTour([{ key: 'ceo' }, { key: 'dev', text: 'Last' }]);
    await element.updateComplete;
    expect(element.tourPosition).toEqual({ index: 0, total: 2 });
    element.stepTour(1);
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part=tour]')?.textContent,
    ).toContain('2 of 2: Last');
    element.stepTour(1);
    expect(element.tourPosition).toBeUndefined();
  });

  it('edits a name in place', async () => {
    const element = await mount({ inlineEdit: true });
    element.startEdit('cto');
    await element.updateComplete;
    const input =
      element.shadowRoot!.querySelector<HTMLInputElement>('.inline-edit')!;
    input.value = 'Grace H';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await element.updateComplete;
    expect(element.getRecords().find((r) => r['id'] === 'cto')!['name']).toBe(
      'Grace H',
    );
    expect(element.shadowRoot!.querySelector('.inline-edit')).toBeNull();
  });

  it('exports the tokens it draws with', async () => {
    const element = await mount();
    expect(Object.keys(element.exportChartTokens() as object)).toContain(
      '--war-color-primary',
    );
    expect(element.exportChartTokens('css')).toMatch(/^:root \{/);
  });
});
