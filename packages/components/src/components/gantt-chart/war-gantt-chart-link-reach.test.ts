import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttLinkValidation } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'back', name: 'Backend' },
  { id: 'a', parentId: 'back', name: 'Model', start: '2027-03-01' },
  { id: 'b', parentId: 'back', name: 'Service', start: '2027-03-03' },
  { id: 'c', name: 'Screens', start: '2027-03-10' },
  { id: 'd', name: 'Release', start: '2027-03-17' },
  { id: 'e', name: 'Notes', start: '2027-03-17' },
];
const LINKS = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'ac', from: 'a', to: 'c' },
  { id: 'bc', from: 'b', to: 'c', type: 'SS' as const },
  { id: 'cd', from: 'c', to: 'd' },
];

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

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
  await vi.waitFor(() => expect(find(element, 'path.link')).toBeTruthy());
  return element;
}

const find = (element: WarGanttChart, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

const getPaths = (element: WarGanttChart) => [
  ...element.shadowRoot!.querySelectorAll<SVGPathElement>('path.link'),
];

const getDrawn = (element: WarGanttChart) =>
  getPaths(element).map((path) => path.dataset['id'] ?? 'merged');

const getSpoken = () =>
  document
    .querySelector('[data-war-live-region="polite"]')!
    .textContent!.trim();

const getLane = (element: WarGanttChart, id: string) =>
  find(element, `.timeline-pane .row[data-id="${id}"] [data-col]`)!;

function press(target: Element, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

async function focusTask(element: WarGanttChart, id: string) {
  getLane(element, id).focus();
  await element.updateComplete;
}

describe('war-gantt-chart links of a closed summary', () => {
  it('draws them to the summary and hides those inside it', async () => {
    const element = await createChart();
    element.collapse('back');
    await element.updateComplete;
    expect(getDrawn(element)).toEqual(['ac', 'bc', 'cd']);
    expect(element.dependencies).toEqual(LINKS);
    expect(getLane(element, 'back').getAttribute('aria-description')).toContain(
      '2 dependencies on collapsed tasks',
    );
    element.expand('back');
    await element.updateComplete;
    expect(getDrawn(element)).toEqual(['ab', 'ac', 'bc', 'cd']);
    expect(
      getLane(element, 'back').getAttribute('aria-description'),
    ).toBeNull();
  });

  it('merges them into one connector with a count and a list', async () => {
    const element = await createChart({ collapsedLinkMode: 'merge' });
    element.collapse('back');
    await element.updateComplete;
    expect(getDrawn(element)).toEqual(['merged', 'cd']);
    expect(find(element, '.badge')!.textContent!.trim()).toBe('2');
    const list = find(element, '.hit title')!.textContent!;
    expect(list).toBe('Model → Screens (FS)\nService → Screens (SS)');
    element.showMergedLinkCount = false;
    await element.updateComplete;
    expect(find(element, '.badge')).toBeNull();
  });

  it('can leave them out, and lets go of a selected link that goes', async () => {
    const element = await createChart({ collapsedLinkMode: 'hide' });
    element.selectLink('ac');
    await element.updateComplete;
    element.collapse('back');
    await element.updateComplete;
    expect(getDrawn(element)).toEqual(['cd']);
    expect(element.selectedLinkId).toBe('');
    // Choosing it again opens what hides it.
    expect(element.selectLink('ac')).toBe(true);
    await element.updateComplete;
    expect(element.selectedLinkId).toBe('ac');
    expect(getDrawn(element)).toContain('ac');
  });
});

describe('war-gantt-chart link rules of the application', () => {
  it('refuses with the reason of validateLink and never creates', async () => {
    const seen: WarGanttLinkValidation[] = [];
    const created = vi.fn();
    const element = await createChart({
      validateLink: (_source, target) => target.id !== 'd' || 'Frozen',
      onLinkValidate: (detail) => seen.push(detail),
      onLinkCreate: created,
    });
    expect(element.addLink({ source: 'a', target: 'd' })).toBe(false);
    await vi.waitFor(() => expect(getSpoken()).toBe('Frozen'));
    expect(seen).toMatchObject([{ valid: false, reason: 'Frozen' }]);
    expect(element.addLink({ source: 'a', target: 'd' }, { force: true })).toBe(
      true,
    );
    expect(created).not.toHaveBeenCalled();
  });

  it('words refusals, and a rule that throws refuses', async () => {
    const report = vi.fn();
    vi.stubGlobal('reportError', report);
    const element = await createChart({
      linkValidationMessage: (reason) => `No: ${reason}`,
    });
    expect(element.addLink({ source: 'c', target: 'd' })).toBe(false);
    await vi.waitFor(() =>
      expect(getSpoken()).toBe('No: That link already exists'),
    );
    element.validateLink = () => {
      throw new Error('broken rule');
    };
    expect(element.addLink({ source: 'a', target: 'd' })).toBe(false);
    expect(report).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});

describe('war-gantt-chart links with keys', () => {
  it('walks the links of the focused task and removes the one reached', async () => {
    const element = await createChart();
    await focusTask(element, 'c');
    const walk = (key: string) =>
      press(getLane(element, 'c'), key, { altKey: true });
    await vi.waitFor(() => {
      walk('ArrowDown');
      expect(element.selectedLinkId).not.toBe('');
    });
    element.selectedLinkId = '';
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      walk('ArrowDown');
      seen.push(element.selectedLinkId);
    }
    expect(seen).toEqual(['ac', 'bc', 'cd', 'ac']);
    walk('ArrowUp');
    expect(element.selectedLinkId).toBe('cd');
    press(getLane(element, 'c'), 'Delete');
    await element.updateComplete;
    expect(element.dependencies.map((link) => link.id)).toEqual([
      'ab',
      'ac',
      'bc',
    ]);
    expect(element.tasks).toHaveLength(TASKS.length);
  });

  it('takes other keys, and none with keyboardLinking off', async () => {
    const element = await createChart({
      linkKeyBindings: { link: 'k', next: 'n' },
    });
    await focusTask(element, 'c');
    await vi.waitFor(() => {
      press(getLane(element, 'c'), 'n');
      expect(element.selectedLinkId).toBe('ac');
    });
    element.selectedLinkId = '';
    element.keyboardLinking = false;
    press(getLane(element, 'c'), 'n');
    expect(element.selectedLinkId).toBe('');
  });

  it('chooses the ends with S and F and tells when the target is refused', async () => {
    const element = await createChart({
      validateLink: (_source, target) => target.id !== 'd' || 'Frozen',
    });
    await focusTask(element, 'b');
    const send = async (id: string, key: string) => {
      press(getLane(element, id), key);
      await element.updateComplete;
    };
    await vi.waitFor(async () => {
      await send('b', 'l');
      expect(getSpoken()).toContain('Linking from Service');
    });
    await send('b', 's');
    await send('b', 's');
    await vi.waitFor(() => expect(getSpoken()).toBe('start to start'));
    await focusTask(element, 'd');
    expect(find(element, '.bar[data-id="d"]')!.classList).toContain(
      'link-invalid',
    );
    expect(find(element, '.link-tip')!.textContent).toBe('Frozen');
    await focusTask(element, 'e');
    expect(find(element, '.bar[data-id="e"]')!.classList).toContain(
      'link-valid',
    );
    expect(find(element, '.link-tip')).toBeNull();
    await send('e', 'Enter');
    expect(element.dependencies.at(-1)).toMatchObject({
      from: 'b',
      to: 'e',
      type: 'SS',
    });
    expect(find(element, '.link-valid')).toBeNull();
  });

  it('focusLink() selects a link and focuses the chart', async () => {
    const element = await createChart();
    expect(element.focusLink('nope')).toBe(false);
    expect(element.focusLink('cd')).toBe(true);
    await vi.waitFor(() =>
      expect(element.shadowRoot!.activeElement?.classList).toContain('root'),
    );
    expect(element.selectedLinkId).toBe('cd');
  });
});

describe('war-gantt-chart connector shapes', () => {
  const getShape = (element: WarGanttChart) =>
    getPaths(element)[0]!.getAttribute('d')!;

  it('draws elbows, straight lines and curves, with the sizes asked', async () => {
    const element = await createChart();
    expect(getShape(element)).toContain('Q');
    element.linkCornerRadius = 0;
    await element.updateComplete;
    expect(getShape(element)).not.toContain('Q');
    element.linkRouting = 'curved';
    await element.updateComplete;
    expect(getShape(element)).toContain('C');
    element.linkRouting = 'straight';
    element.linkArrowSize = 12;
    await element.updateComplete;
    expect(getShape(element).split('L')).toHaveLength(4);
    const [b, up] = find(element, '.arrow')!
      .getAttribute('points')!
      .split(' ')
      .map((pair) => pair.split(',').map(Number));
    expect(Math.abs(b![0]! - up![0]!)).toBe(12);
  });

  it('takes a link that goes back between the rows, with its stubs', async () => {
    const element = await createChart({
      dependencies: [{ id: 'db', from: 'd', to: 'c' }],
      linkCornerRadius: 0,
      linkStubLength: 20,
    });
    const points = getShape(element)
      .slice(1)
      .split('L')
      .map((pair) => pair.split(' ').map(Number) as [number, number]);
    expect(points).toHaveLength(6);
    const [start, out, down, back, into, end] = points;
    expect(out![0] - start![0]).toBe(20);
    expect(end![0] - into![0]).toBe(20);
    // The level run is on the edge of the row, half a row from the source.
    expect(down![1]).toBe(back![1]);
    expect(Math.abs(down![1] - start![1])).toBe(element.rowHeight / 2);
  });
});
