import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, fire, mount, texts, two } from './bar-chart-test-kit.js';
import { editStack } from './bar-chart-edit-rules.js';
import type { WarBarChart } from './war-bar-chart.js';

afterEach(() => document.body.replaceChildren());
const edit = (extra: object = {}, props: Record<string, unknown> = {}) =>
  mount({ editing: { enabled: true, ...extra }, ...props });
const sales = (c: WarBarChart) =>
  (c.data as { sales: number }[]).map((d) => d.sales);
const months = (c: WarBarChart) =>
  (c.data as { month: string }[]).map((d) => d.month);
const events = (target: Element, name: string) => {
  const seen = vi.fn<(detail: unknown) => void>();
  target.addEventListener(name, (e) =>
    seen((e as CustomEvent<unknown>).detail),
  );
  return seen;
};
const key = (
  c: WarBarChart,
  node: Element,
  name: string,
  more: KeyboardEventInit = {},
) =>
  fire(
    c,
    node,
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...more,
    }),
  );
const pointer = async (c: WarBarChart, node: Element, y: number) => {
  await fire(c, node, new MouseEvent('pointerdown', { bubbles: true }));
  window.dispatchEvent(new MouseEvent('pointermove', { clientY: y }));
};
const release = async (c: WarBarChart) => {
  window.dispatchEvent(new MouseEvent('pointerup'));
  await new Promise((r) => setTimeout(r));
  await c.updateComplete;
};
const handle = (c: WarBarChart) => all(c, '.handle')[0]!;

describe('editing bars', () => {
  it('F01/F03 drags a handle, shows the value and commits it', async () => {
    const chart = await edit({ dragTooltipFormatter: () => 'now' });
    const change = events(chart, 'war-data-change');
    await pointer(chart, handle(chart), -999);
    await chart.updateComplete;
    expect(texts(chart, '.drag-value')).toEqual(['now']);
    await release(chart);
    expect(sales(chart)[0]).toBe(80);
    expect(change).toHaveBeenCalledOnce();
  });
  it('F02/F07 shows handles only on editable bars', async () => {
    const chart = await edit(
      {
        handlePath: 'M0 0h4',
        editable: (d: { month: string }) => d.month !== 'Jan',
      },
      { series: [two[0], { ...two[1]!, editable: false }] },
    );
    expect(all(chart, '.handle')).toHaveLength(2);
    expect(all(chart, '.handle path')).toHaveLength(2);
    expect(await chart.setValue('Jan', 'Sales', 1)).toBe(false);
  });
  it('F04 clamps to global and per-bar bounds', async () => {
    const chart = await edit({ min: 0, bounds: () => ({ max: 90 }) });
    const clamped = events(chart, 'war-value-clamped');
    await chart.setValue('Jan', undefined, 500);
    expect(sales(chart)[0]).toBe(90);
    expect(clamped).toHaveBeenCalled();
  });
  it('F05/F06 snaps to steps, targets and gridlines', async () => {
    const chart = await edit({ step: 5, snapTargets: [47], snapThreshold: 4 });
    const snapped = events(chart, 'war-snapped');
    chart.beginEdit('Jan');
    await chart.commitEdit(undefined);
    chart.beginEdit('Jan');
    const editor = (
      chart as unknown as {
        editor: { move(v: number): void; draft: { value: number } };
      }
    ).editor;
    editor.move(22);
    expect(editor.draft.value).toBe(20);
    editor.move(46.5);
    expect(editor.draft.value).toBe(47);
    expect(snapped).toHaveBeenCalled();
  });
  it('F08 edits with arrows, pages, Home and End', async () => {
    const chart = await edit({ step: 2, min: 0, max: 100 });
    chart.focusBar('Jan');
    const bar = () => all(chart, '.bar')[0]!;
    await key(chart, bar(), 'ArrowUp');
    expect(sales(chart)[0]).toBe(42);
    await key(chart, bar(), 'PageDown');
    expect(sales(chart)[0]).toBe(22);
    await key(chart, bar(), 'End');
    expect(sales(chart)[0]).toBe(100);
  });
  it('F09 types an exact value inline', async () => {
    const chart = await edit({ inlineEditor: true });
    await fire(chart, all(chart, '.bar')[0]!, new MouseEvent('dblclick'));
    const input =
      chart.shadowRoot!.querySelector<HTMLInputElement>('.value-editor')!;
    input.value = '55';
    await key(chart, input, 'Enter');
    expect(sales(chart)[0]).toBe(55);
  });
  it('F10 emits the lifecycle and cancels with Escape', async () => {
    const chart = await edit();
    const start = events(chart, 'war-edit-start');
    const cancel = events(chart, 'war-edit-cancel');
    await pointer(chart, handle(chart), -999);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await release(chart);
    expect(start).toHaveBeenCalled();
    expect(cancel).toHaveBeenCalled();
    expect(sales(chart)[0]).toBe(40);
  });
  it('F11 rejects or adjusts through validate', async () => {
    const chart = await edit({
      validate: ({ value }: { value: number }) =>
        value > 50 ? { reject: true, message: 'Too high' } : value + 1,
    });
    expect(await chart.setValue('Jan', undefined, 60)).toBe(false);
    await chart.updateComplete;
    expect(texts(chart, '.validation')).toEqual(['Too high']);
    await chart.setValue('Jan', undefined, 10);
    expect(sales(chart)[0]).toBe(11);
  });
  it('F12 waits for async validation and rolls back on timeout', async () => {
    const chart = await edit({
      validationTimeout: 5,
      validate: () => new Promise(() => {}),
    });
    const done = chart.setValue('Jan', undefined, 60);
    await chart.updateComplete;
    expect(all(chart, '.bar.pending')).toHaveLength(1);
    expect(await done).toBe(false);
    expect(sales(chart)[0]).toBe(40);
  });
  it('F13 only proposes in controlled mode', async () => {
    const chart = await edit({ dataMode: 'controlled' });
    const change = events(chart, 'war-data-change');
    await chart.setValue('Jan', undefined, 60);
    expect(sales(chart)[0]).toBe(40);
    expect(change.mock.calls[0]![0]).toMatchObject({ controlled: true });
    const own = await edit({}, { data: [], defaultData: chart.data });
    expect(sales(own)).toEqual([40, 80, 60]);
  });
  it('F14/F15 undoes, redoes, uses shortcuts and limits history', async () => {
    const chart = await edit({ historyLimit: 1 });
    await chart.setValue('Jan', undefined, 1);
    await chart.setValue('Jan', undefined, 2);
    const svg = chart.shadowRoot!.querySelector('svg')!;
    await key(chart, svg, 'z', { ctrlKey: true });
    expect(sales(chart)[0]).toBe(1);
    expect(chart.canUndo).toBe(false);
    await key(chart, svg, 'y', { ctrlKey: true });
    expect(sales(chart)[0]).toBe(2);
    expect(chart.undo()).toBe(true);
    expect(chart.redo()).toBe(true);
  });
  it('F16 groups a transaction into one step', async () => {
    const chart = await edit();
    await chart.transaction(async () => {
      await chart.setValue('Jan', undefined, 1);
      await chart.setValue('Feb', undefined, 2);
    });
    chart.undo();
    expect(sales(chart)).toEqual([40, 80, 60]);
    expect(chart.canUndo).toBe(false);
  });
  it('F17 drags a label to reorder', async () => {
    const chart = await edit({ reorderable: true });
    const seen = events(chart, 'war-category-reorder');
    await fire(
      chart,
      all(chart, '.category-tick')[0]!,
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 590 }));
    await chart.updateComplete;
    expect(all(chart, '.insertion')).toHaveLength(1);
    await release(chart);
    expect(months(chart)).toEqual(['Feb', 'Mar', 'Jan']);
    expect(seen).toHaveBeenCalled();
  });
  it('F18 reorders with the keyboard and cancels', async () => {
    const chart = await edit({ reorderable: true });
    const tick = () =>
      chart.shadowRoot!.querySelector('.category-tick[data-category="Jan"]')!;
    await key(chart, tick(), ' ');
    await key(chart, tick(), 'ArrowRight');
    expect(months(chart)).toEqual(['Feb', 'Jan', 'Mar']);
    await key(chart, tick(), 'Escape');
    expect(months(chart)).toEqual(['Jan', 'Feb', 'Mar']);
  });
  it('F19 keeps locked categories in place', async () => {
    const chart = await edit({ reorderable: true, locked: ['Mar'] });
    const rejected = events(chart, 'war-reorder-rejected');
    expect(chart.moveCategory('Jan', 2)).toBe(false);
    expect(chart.moveCategory('Jan', 1)).toBe(true);
    expect(rejected).toHaveBeenCalledOnce();
  });
  it('F20 edits stacked segments keeping the total', async () => {
    expect(editStack([40, 20], 0, 50, 'redistribute')).toEqual([50, 10]);
    expect(editStack([10, 10, 10], 0, 15, 'neighbor')).toEqual([15, 5, 10]);
    const chart = await edit(
      { stackTotalLock: true },
      { series: two, stacked: true },
    );
    await chart.setValue('Jan', 'Sales', 50);
    expect(chart.data).toMatchObject([{ sales: 50, costs: 10 }, {}, {}]);
  });
  it('F21 applies the change to every selected bar', async () => {
    const chart = await edit(
      { bulkEditMode: 'percent' },
      { selectionMode: 'multiple' },
    );
    chart.select(['Jan|Value', 'Feb|Value']);
    await chart.updateComplete;
    await chart.setValue('Jan', undefined, 20);
    expect(sales(chart)).toEqual([20, 40, 60]);
  });
  it('F22 edits horizontally and across zero', async () => {
    const chart = await edit({}, { orientation: 'horizontal' });
    expect(all(chart, '.handle.sideways')).toHaveLength(3);
    await chart.setValue('Jan', undefined, -10);
    expect(sales(chart)[0]).toBe(-10);
    chart.editing = { enabled: true, allowNegative: false };
    await chart.setValue('Jan', undefined, -10);
    expect(sales(chart)[0]).toBe(0);
  });
  it('F23 waits for a long press on touch', async () => {
    const chart = await edit({
      touchActivation: 'longPress',
      longPressDelay: 5,
      touchHitSlop: 20,
    });
    const start = events(chart, 'war-edit-start');
    const down = new MouseEvent('pointerdown', { bubbles: true });
    Object.defineProperty(down, 'pointerType', { value: 'touch' });
    await fire(chart, handle(chart), down);
    expect(start).not.toHaveBeenCalled();
    await new Promise((r) => setTimeout(r, 10));
    expect(start).toHaveBeenCalled();
    await release(chart);
  });
  it('F24 expands the axis while dragging when asked', async () => {
    const chart = await edit({ dragAxisMode: 'expandLive' });
    await pointer(chart, handle(chart), -400);
    await release(chart);
    expect(sales(chart)[0]).toBeGreaterThan(80);
  });
  it('F25 announces with templates', async () => {
    const chart = await edit({
      announcementTemplates: { commit: '{category}: {value}' },
    });
    await chart.setValue('Jan', undefined, 5);
    await chart.updateComplete;
    expect(texts(chart, '[role=status]')).toEqual(['Jan: 5']);
  });
  it('F26 drives an edit from outside', async () => {
    const chart = await edit();
    expect(chart.beginEdit('Feb')).toBe(true);
    await chart.commitEdit(12);
    expect(sales(chart)[1]).toBe(12);
    chart.beginEdit('Feb');
    chart.cancelEdit();
    await chart.setValue('Feb', undefined, 13, { recordHistory: false });
    chart.undo();
    expect(sales(chart)[1]).toBe(80);
  });
  it('F27 tracks changes, shows ghosts and reverts', async () => {
    const chart = await edit({ trackChanges: true, showOriginalGhost: true });
    const dirty = events(chart, 'war-dirty-change');
    await chart.setValue('Jan', undefined, 5);
    await chart.updateComplete;
    expect(chart.isDirty).toBe(true);
    expect(all(chart, '.ghost')).toHaveLength(1);
    expect(chart.getChanges()[0]).toMatchObject({ previous: 40, value: 5 });
    chart.revertChanges();
    expect(sales(chart)[0]).toBe(40);
    expect(dirty).toHaveBeenLastCalledWith({ dirty: false });
    chart.acceptChanges();
    expect(chart.getChanges()).toEqual([]);
  });
});
