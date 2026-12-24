import { afterEach, describe, expect, it } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = ['a', 'b', 'c', 'd', 'e'].map((id, at) => ({
  id,
  name: id.toUpperCase(),
  start: `2027-03-0${at + 1}`,
  duration: 1,
}));
// a → b → c → d, and e → c
const LINKS = [
  { id: 'ab', from: 'a', to: 'b', lag: 2 },
  { id: 'bc', from: 'b', to: 'c' },
  { id: 'cd', from: 'c', to: 'd' },
  { id: 'ec', from: 'e', to: 'c' },
];

afterEach(() => document.body.replaceChildren());

async function createChart(
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  const element = document.createElement('war-gantt-chart');
  Object.assign(element, { tasks: TASKS, dependencies: LINKS }, properties);
  const ready = new Promise((done) =>
    element.addEventListener('war-ready', done, { once: true }),
  );
  document.body.append(element);
  await ready;
  await element.updateComplete;
  return element;
}

const find = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;

const getEnds = (element: WarGanttChart, selector: string) =>
  [...element.shadowRoot!.querySelectorAll<SVGGElement>(selector)]
    .map((line) => `${line.dataset['from']}${line.dataset['to']}`)
    .sort();

const point = (target: Element, name = 'pointerover') =>
  target.dispatchEvent(new MouseEvent(name, { bubbles: true, composed: true }));

describe('war-gantt-chart highlight under the pointer', () => {
  it('marks a link, its ends and its words, and lets go', async () => {
    const hovered: (string | undefined)[] = [];
    const element = await createChart({
      linkHoverHighlight: true,
      dimUnrelatedLinks: true,
      onLinkHover: (link) => hovered.push(link?.id),
    });
    point(find(element, '.hit[data-link="ab"]'));
    expect(getEnds(element, 'g.hl')).toEqual(['ab']);
    expect(find(element, '.bar[data-id="a"]').classList).toContain('link-end');
    expect(find(element, '.links').classList).toContain('dim');
    expect(find(element, '.link-hover-tip').textContent).toBe('A → B, FS +2d');
    point(find(element, '.hit[data-link="ab"]'), 'pointerout');
    expect(getEnds(element, 'g.hl')).toEqual([]);
    expect(find(element, '.links').classList).not.toContain('dim');
    expect(element.shadowRoot!.querySelector('.link-hover-tip')).toBeNull();
    expect(hovered).toEqual(['ab', undefined]);
  });

  it('tells incoming from outgoing on a task, and takes your own words', async () => {
    const element = await createChart({
      linkHoverHighlight: true,
      linkTooltip: (link) => `to ${link.target}`,
    });
    point(find(element, '.bar[data-id="c"]'));
    expect(getEnds(element, 'g.hl-in')).toEqual(['bc', 'ec']);
    expect(getEnds(element, 'g.hl-out')).toEqual(['cd']);
    point(find(element, '.hit[data-link="bc"]'));
    expect(find(element, '.link-hover-tip').textContent).toBe('to c');
  });

  it('does nothing without `linkHoverHighlight`', async () => {
    const element = await createChart();
    point(find(element, '.hit[data-link="ab"]'));
    expect(getEnds(element, 'g.hl')).toEqual([]);
    expect(element.shadowRoot!.querySelector('.link-hover-tip')).toBeNull();
  });
});

describe('war-gantt-chart dependency chain', () => {
  it('walks to the depth asked, nearest first, also round a loop', async () => {
    const element = await createChart();
    expect(element.getDependencyChain('c', 'upstream')).toEqual({
      tasks: ['b', 'e', 'a'],
      links: ['bc', 'ec', 'ab'],
    });
    element.chainDepth = 1;
    expect(element.getDependencyChain('b', 'downstream').tasks).toEqual(['c']);
    element.chainDepth = 0;
    expect(element.getDependencyChain('b').tasks).toEqual([]);
    element.chainDepth = undefined;
    element.allowCycles = true;
    element.dependencies = [...LINKS, { id: 'da', from: 'd', to: 'a' }];
    expect(element.getDependencyChain('c', 'upstream').tasks).toHaveLength(4);
  });

  it('lights the chain of the selected task until it is let go', async () => {
    const element = await createChart({
      highlightChain: 'upstream',
      dimUnrelatedLinks: true,
    });
    element.selectedId = 'c';
    await element.updateComplete;
    expect(getEnds(element, 'g.chain')).toEqual(['ab', 'bc', 'ec']);
    expect(find(element, '.frame').classList).toContain('dim');
    expect(find(element, '.bar[data-id="d"]').classList).not.toContain(
      'chain-end',
    );
    element.selectedId = '';
    await element.updateComplete;
    expect(getEnds(element, 'g.chain')).toEqual([]);
    expect(find(element, '.frame').classList).not.toContain('dim');
  });
});
