import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';
import type { WarGanttLink } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const TASKS = [
  { id: 'a', name: 'Design', start: '2027-03-01', duration: 5 },
  { id: 'b', name: 'Build', start: '2027-03-11', duration: 5 },
  { id: 'c', name: 'Ship', start: '2027-03-18', duration: 3 },
];
const LINKS = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'bc', from: 'b', to: 'c' },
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

const press = (target: Element, type = 'pointerdown') =>
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, composed: true, button: 0 }),
  );

const type = (element: WarGanttChart, key: string) =>
  find(element, '.root')!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

const getIds = (element: WarGanttChart) =>
  element.dependencies.map((link) => link.id);

describe('war-gantt-chart link selection and removal', () => {
  it('selects one link at a time and tells both ends of it', async () => {
    const seen: string[] = [];
    const element = await createChart({
      onLinkSelect: (link: WarGanttLink) => seen.push(`+${link.id}`),
      onLinkDeselect: (link: WarGanttLink) => seen.push(`-${link.id}`),
    });
    press(find(element, '[data-link="ab"]')!);
    expect(element.selectedLinkId).toBe('ab');
    press(find(element, '[data-link="bc"]')!);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelectorAll('.link.selected')).toHaveLength(
      1,
    );
    press(find(element, '.row')!);
    expect(element.selectedLinkId).toBe('');
    expect(seen).toEqual(['+ab', '-ab', '+bc', '-bc']);
  });

  it('selects by id from code and scrolls to the link', async () => {
    const element = await createChart();
    const scroll = vi.spyOn(element, 'scrollToTask');
    expect(element.selectLink('bc')).toBe(true);
    expect(element.selectedLinkId).toBe('bc');
    expect(scroll).toHaveBeenCalledWith('c');
    expect(element.selectLink('nope')).toBe(false);
    element.linkSelection = false;
    await element.updateComplete;
    expect(find(element, '[data-link]')).toBeNull();
  });

  it('removes the selected link with Delete and Backspace', async () => {
    const removed: string[] = [];
    const element = await createChart({
      onLinkRemove: (link: WarGanttLink) => removed.push(link.source),
    });
    for (const [id, key] of [
      ['ab', 'Delete'],
      ['bc', 'Backspace'],
    ] as const) {
      await element.updateComplete;
      press(find(element, `[data-link="${id}"]`)!);
      type(element, key);
    }
    await vi.waitFor(() => expect(getIds(element)).toEqual([]));
    expect(removed).toEqual(['a', 'b']);
  });

  it('keeps a link the application or a read-only chart protects', async () => {
    const element = await createChart({
      onBeforeLinkRemove: (link: WarGanttLink) => link.id !== 'ab',
    });
    expect(element.removeLink('ab')).toBe(false);
    expect(element.removeLink('unknown')).toBe(false);
    element.readonly = true;
    await element.updateComplete;
    expect(element.removeLink('bc')).toBe(false);
    element.readonly = false;
    expect(element.removeLink('bc')).toBe(true);
    expect(getIds(element)).toEqual(['ab']);
  });

  it('asks first with `confirmLinkDelete`', async () => {
    const ask = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    const element = await createChart({ confirmLinkDelete: ask });
    press(find(element, '[data-link="ab"]')!);
    type(element, 'Delete');
    await vi.waitFor(() => expect(ask).toHaveBeenCalledTimes(1));
    expect(getIds(element)).toEqual(['ab', 'bc']);
    type(element, 'Delete');
    await vi.waitFor(() => expect(getIds(element)).toEqual(['bc']));
  });

  it('deletes from the menu of a link when `linkContextMenu`', async () => {
    const element = await createChart({ linkContextMenu: true });
    press(find(element, '[data-link="ab"]')!, 'contextmenu');
    const item = find(element, '[role="menuitem"]')!;
    expect(item.textContent).toBe('Delete link');
    item.click();
    await vi.waitFor(() => expect(getIds(element)).toEqual(['bc']));
    expect(find(element, '[role="menu"]')).toBeNull();
  });

  it('gives the focus back and closes the menu from outside', async () => {
    const element = await createChart({ linkContextMenu: true });
    const root = () => element.shadowRoot!.activeElement?.className;
    const open = () => press(find(element, '[data-link="ab"]')!, 'contextmenu');
    open();
    find(element, '[role="menu"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(find(element, '[role="menu"]')).toBeNull();
    expect(root()).toBe('root');
    open();
    press(document.body);
    expect(find(element, '[role="menu"]')).toBeNull();
    open();
    const other = document.body.appendChild(document.createElement('button'));
    other.focus();
    expect(find(element, '[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(other);
    open();
    find(element, '[role="menuitem"]')!.click();
    expect(root()).toBe('root');
  });

  it('forgets a selected link the application removes', async () => {
    const gone: string[] = [];
    const element = await createChart({
      selectedLinkId: 'later',
      onLinkDeselect: (link: WarGanttLink) => gone.push(link.id!),
    });
    expect(element.selectedLinkId).toBe('later');
    element.selectLink('ab');
    await element.updateComplete;
    element.dependencies = [LINKS[1]!];
    await element.updateComplete;
    expect(element.selectedLinkId).toBe('');
    expect(gone).toEqual(['ab']);
  });

  it('draws connectors only with `linkDrawing`, in sight with `always`', async () => {
    const element = await createChart({ showConnectorHandles: 'always' });
    expect(find(element, '.dot.always')).toBeTruthy();
    element.linkDrawing = false;
    await element.updateComplete;
    expect(find(element, '.dot')).toBeNull();
  });

  it('draws a link by dragging: the type comes from the two ends', async () => {
    const made: WarGanttLink[] = [];
    const element = await createChart({
      onLinkCreate: (link: WarGanttLink) => made.push(link),
    });
    await element.loadPart('edit');
    await element.updateComplete;
    // Row 0 is `a`, row 2 is `c`; the test DOM has no layout of its own.
    const bar = find(element, '.bar[data-id="c"]')!;
    bar.getBoundingClientRect = () => new DOMRect(200, 72, 100, 18);
    const drag = (x: number, y: number, end = 'pointerup') => {
      press(find(element, '.bar[data-id="a"] .dot.end')!);
      for (const type of ['pointermove', end])
        window.dispatchEvent(
          type === 'keydown'
            ? new KeyboardEvent(type, { key: 'Escape' })
            : new PointerEvent(type, { clientX: x, clientY: y }),
        );
    };
    drag(600, 90);
    drag(210, 90, 'keydown');
    expect(made).toEqual([]);
    expect(find(element, '.link-band')).toBeNull();
    drag(210, 90);
    expect(made).toEqual([
      { from: 'a', to: 'c', type: 'FS', source: 'a', target: 'c' },
    ]);
    element.dependencies = LINKS;
    await element.updateComplete;
    drag(290, 90);
    expect(made[1]).toMatchObject({ source: 'a', target: 'c', type: 'FF' });
  });

  it('shows a line after the pointer while a link is drawn', async () => {
    const element = await createChart();
    await element.loadPart('edit');
    press(find(element, '.bar[data-id="a"] .dot.start')!);
    window.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 40, clientY: 40 }),
    );
    expect(find(element, '.link-band')).toBeTruthy();
    window.dispatchEvent(new PointerEvent('pointercancel'));
    expect(find(element, '.link-band')).toBeNull();
  });
});
