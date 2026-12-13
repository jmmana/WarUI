import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll as all,
  transferListCheck as check,
  transferListClick as click,
  transferListDrag as drag,
  transferListKey as press,
  transferListLabels as labels,
  transferListMake as make,
  transferListPart as part,
  transferListPointer as pointer,
  transferListRecord as record,
  transferListRow as row,
} from './transfer-test-kit.js';
import {
  transferAutoScrollSpeed,
  transferReorder,
  transferShift,
} from './transfer-dnd.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  sharedLeak();
});
const sharedLeak = () => undefined;
const names = ['a', 'b', 'c', 'd', 'e'];
const pane = (el: Element, side: string) =>
  part(el, `[data-side="${side}"] .list`);

test('TRAN-A04-F01 dragging a row to the other list moves it, or copies it in copy mode', async () => {
  const el = await make({}, names);
  const log = record(el, 'war-drop');
  await drag(el, row(el, 'source', 'b'), pane(el, 'target'));
  expect(el.getValue()).toEqual(['b']);
  expect(labels(el, 'source')).not.toContain('b');
  expect(log[0]).toMatchObject({ from: 'source', to: 'target', items: ['b'] });
  const copy = await make({ transferMode: 'copy' }, names);
  await drag(copy, row(copy, 'source', 'b'), pane(copy, 'target'));
  expect(copy.getValue()).toEqual(['b']);
  expect(labels(copy, 'source')).toContain('b');
  expect(row(copy, 'source', 'b')?.getAttribute('aria-disabled')).toBe('true');
  const off = await make({ dragDrop: { enabled: false } }, names);
  await drag(off, row(off, 'source', 'b'), pane(off, 'target'));
  expect(off.getValue()).toEqual([]);
});

test('TRAN-A04-F02 reordering the target reports the move and honours the pointer position', async () => {
  const el = await make({ defaultValue: ['a', 'b', 'c'] }, names);
  const log = record(el, 'war-reorder');
  await drag(el, row(el, 'target', 'a'), row(el, 'target', 'c'), 1);
  expect(el.getValue()).toEqual(['b', 'c', 'a']);
  expect(log[0]).toMatchObject({
    itemIds: ['a'],
    fromIndex: 0,
    toIndex: 2,
    list: 'target',
  });
  await drag(el, row(el, 'source', 'e'), row(el, 'target', 'b'), -1);
  expect(el.getValue()).toEqual(['e', 'b', 'c', 'a']);
  const end = await make(
    { defaultValue: ['a', 'b'], dropPosition: 'end' },
    names,
  );
  await drag(end, row(end, 'source', 'e'), row(end, 'target', 'a'), -1);
  expect(end.getValue()).toEqual(['a', 'b', 'e']);
});

test('TRAN-A04-F03 reorder scope allows target, source, both or none', async () => {
  const run = async (reorderable: unknown) => {
    const el = await make({ reorderable, defaultValue: ['a', 'b'] }, names);
    await drag(el, row(el, 'target', 'a'), row(el, 'target', 'b'), 1);
    await drag(el, row(el, 'source', 'c'), row(el, 'source', 'e'), 1);
    return [el.getValue(), labels(el, 'source')];
  };
  expect(await run('none')).toEqual([
    ['a', 'b'],
    ['c', 'd', 'e'],
  ]);
  expect(await run('target')).toEqual([
    ['b', 'a'],
    ['c', 'd', 'e'],
  ]);
  expect(await run('both')).toEqual([
    ['b', 'a'],
    ['d', 'e', 'c'],
  ]);
  expect(await run({ source: true, target: false })).toEqual([
    ['a', 'b'],
    ['d', 'e', 'c'],
  ]);
  const none = await make({ reorderable: 'none' }, names);
  await drag(none, row(none, 'source', 'a'), pane(none, 'target'));
  expect(none.getValue()).toEqual(['a']);
});

test('TRAN-A04-F04 move up and down shift the checked items and disable at the edges', async () => {
  const el = await make(
    { showMoveButtons: true, defaultValue: ['a', 'b', 'c', 'd'] },
    names,
  );
  const btn = (s: string) =>
    part(el, `[data-side="target"] [data-order="${s}"]`)!;
  expect(btn('up').getAttribute('aria-disabled')).toBe('true');
  await check(el, 'target', 'b', 'c');
  await click(el, btn('up'));
  expect(el.getValue()).toEqual(['b', 'c', 'a', 'd']);
  expect(btn('up').getAttribute('aria-disabled')).toBe('true');
  await click(el, btn('down'));
  expect(el.getValue()).toEqual(['a', 'b', 'c', 'd']);
  await click(el, btn('down'));
  await click(el, btn('down'));
  expect(btn('down').getAttribute('aria-disabled')).toBe('true');
  expect(el.getValue()).toEqual(['a', 'd', 'b', 'c']);
  expect(transferShift(['x', 'y', 'z'], ['x', 'y'], 'up', (k) => k)).toEqual([
    'x',
    'y',
    'z',
  ]);
});

test('TRAN-A04-F05 move to top and bottom keep the relative order', async () => {
  const el = await make(
    {
      showMoveButtons: true,
      moveButtons: { showEdge: true },
      defaultValue: ['a', 'b', 'c', 'd'],
    },
    names,
  );
  const btn = (s: string) =>
    part(el, `[data-side="target"] [data-order="${s}"]`)!;
  await check(el, 'target', 'c', 'a');
  await click(el, btn('bottom'));
  expect(el.getValue()).toEqual(['b', 'd', 'a', 'c']);
  await click(el, btn('top'));
  expect(el.getValue()).toEqual(['a', 'c', 'b', 'd']);
  expect(el.moveToTop('target')).toBe(false);
  expect(el.moveToBottom('target')).toBe(true);
});

test('TRAN-A04-F06 the drop indicator matches the drop index, styles and invalid state', async () => {
  const el = await make(
    {
      defaultValue: ['a', 'b', 'c'],
      dropIndicator: 'placeholder',
      canDrop: (c: { index: number }) => c.index !== 3,
    },
    names,
  );
  pointer('pointerdown', row(el, 'target', 'a'));
  pointer('pointermove', row(el, 'target', 'a'), { x: 20, y: 20 });
  pointer('pointermove', row(el, 'target', 'b'), { x: 20, y: -1 });
  await el.updateComplete;
  const marked = all(el, '[data-drop]');
  expect(marked).toHaveLength(1);
  expect(marked[0]?.getAttribute('data-drop')).toBe('before');
  expect(marked[0]?.getAttribute('data-drop-style')).toBe('placeholder');
  pointer('pointermove', row(el, 'target', 'c'), { x: 20, y: 1 });
  await el.updateComplete;
  expect(all(el, '[data-invalid]')).toHaveLength(1);
  pointer('pointerup', row(el, 'target', 'c'), { x: 20, y: 1 });
  await Promise.resolve();
  expect(el.getValue()).toEqual(['a', 'b', 'c']);
});

test('TRAN-A04-F07 a selected row drags the whole selection with a count badge', async () => {
  const el = await make({}, names);
  await check(el, 'source', 'a', 'c');
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 20, y: 20 });
  await el.updateComplete;
  expect(part(el, '.badge')?.textContent).toBe('2');
  pointer('pointerup', pane(el, 'target'), { x: 20, y: 20 });
  await Promise.resolve();
  await Promise.resolve();
  await el.updateComplete;
  expect(el.getValue()).toEqual(['a', 'c']);
  await drag(el, row(el, 'source', 'b'), pane(el, 'target'));
  expect(el.getValue()).toEqual(['a', 'c', 'b']);
  const single = await make({ multiDrag: false }, names);
  await check(single, 'source', 'a', 'c');
  await drag(single, row(single, 'source', 'a'), pane(single, 'target'));
  expect(single.getValue()).toEqual(['a']);
});

test('TRAN-A04-F08 drag handles gate the drag and interactive children never start one', async () => {
  const el = await make({ dragHandle: true }, names);
  await drag(el, row(el, 'source', 'a'), pane(el, 'target'));
  expect(el.getValue()).toEqual([]);
  const handle = document.createElement('span');
  handle.className = 'handle';
  row(el, 'source', 'a')!.append(handle);
  await drag(el, handle, pane(el, 'target'));
  expect(el.getValue()).toEqual(['a']);
  const plain = await make({}, names);
  await drag(
    plain,
    row(plain, 'source', 'a')!.querySelector('input'),
    pane(plain, 'target'),
  );
  expect(plain.getValue()).toEqual([]);
  const ghost = await make(
    { renderDragPreview: (c: { label: string }) => `Moving ${c.label}` },
    names,
  );
  pointer('pointerdown', row(ghost, 'source', 'a'));
  pointer('pointermove', row(ghost, 'source', 'a'), { x: 20, y: 20 });
  await ghost.updateComplete;
  expect(part(ghost, '.ghost')?.textContent).toContain('Moving a');
});

test('TRAN-A04-F09 auto-scroll grows with proximity and stays within the maximum', async () => {
  expect(transferAutoScrollSpeed(-1, 40, 20)).toBe(0);
  expect(transferAutoScrollSpeed(40, 40, 20)).toBe(0);
  const speeds = [30, 20, 10, 1].map((d) => transferAutoScrollSpeed(d, 40, 20));
  expect(speeds).toEqual([...speeds].sort((a, b) => a - b));
  expect(Math.max(...speeds)).toBeLessThanOrEqual(20);
  const el = await make({ autoScroll: { edgeSize: 40, maxSpeed: 10 } }, names);
  const list = pane(el, 'source')!;
  list.getBoundingClientRect = () => ({
    top: 0,
    bottom: 200,
    left: 0,
    right: 100,
    width: 100,
    height: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 0, y: 100 });
  expect(list.scrollTop).toBe(0);
  pointer('pointermove', row(el, 'source', 'a'), { x: 0, y: 199 });
  expect(list.scrollTop).toBeGreaterThan(0);
  el.cancelDrag();
  const off = await make({ autoScroll: false }, names);
  const l2 = pane(off, 'source')!;
  l2.getBoundingClientRect = () => ({
    top: 0,
    bottom: 200,
    left: 0,
    right: 100,
    width: 100,
    height: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  pointer('pointerdown', row(off, 'source', 'a'));
  pointer('pointermove', row(off, 'source', 'a'), { x: 0, y: 199 });
  expect(l2.scrollTop).toBe(0);
});

test('TRAN-A04-F10 thresholds, Escape and cancelDrag cancel with a reason', async () => {
  const el = await make({ dragThreshold: 10 }, names);
  const start = record(el, 'war-dragstart');
  const cancel = record(el, 'war-dragcancel');
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 5, y: 0 });
  expect(start).toHaveLength(0);
  pointer('pointermove', row(el, 'source', 'a'), { x: 20, y: 0 });
  expect(start).toHaveLength(1);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(cancel[0]).toMatchObject({ reason: 'escape' });
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 20, y: 0 });
  el.cancelDrag();
  expect(cancel[1]).toMatchObject({ reason: 'programmatic' });
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 20, y: 0 });
  pointer('pointercancel', row(el, 'source', 'a'));
  expect(cancel[2]).toMatchObject({ reason: 'pointer-lost' });
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 20, y: 0 });
  pointer('pointerup', document.body, {});
  expect(cancel[3]).toMatchObject({ reason: 'outside' });
  expect(el.getValue()).toEqual([]);
});

test('TRAN-A04-F11 every drag outcome has a keyboard path with grab state and announcements', async () => {
  const el = await make({ defaultValue: ['a', 'b', 'c'] }, names);
  const rows = () => all(el, '[data-side="target"] .item');
  await press(el, rows()[0], ' ', { altKey: true });
  expect(rows()[0]?.getAttribute('aria-grabbed')).toBe('true');
  expect(part(el, '.live')?.textContent).toContain('Picked up a');
  await press(el, rows()[0], 'ArrowDown');
  expect(el.getValue()).toEqual(['b', 'a', 'c']);
  expect(part(el, '.live')?.textContent).toContain('position 2');
  await press(el, rows()[1], 'ArrowLeft');
  await Promise.resolve();
  await el.updateComplete;
  expect(el.getValue()).toEqual(['b', 'c']);
  expect(labels(el, 'source')).toContain('a');
  await press(el, row(el, 'source', 'a'), 'Enter');
  expect(row(el, 'source', 'a')?.hasAttribute('aria-grabbed')).toBe(false);
  await press(el, row(el, 'target', 'b'), ' ', { altKey: true });
  await press(el, row(el, 'target', 'b'), 'ArrowDown');
  await press(el, row(el, 'target', 'c'), 'Escape');
  expect(el.getValue()).toEqual(['b', 'c']);
  const to = await make({}, names);
  await press(to, row(to, 'source', 'a'), ' ', { altKey: true });
  await press(to, row(to, 'source', 'a'), 'ArrowRight');
  await Promise.resolve();
  expect(to.getValue()).toEqual(['a']);
  const off = await make({ keyboardDrag: { enabled: false } }, names);
  await press(off, row(off, 'source', 'a'), ' ', { altKey: true });
  expect(row(off, 'source', 'a')?.hasAttribute('aria-grabbed')).toBe(false);
});

test('TRAN-A04-F12 announcements use one live region and throttle dragOver', async () => {
  vi.useFakeTimers();
  const el = await make(
    { announcements: { dragStart: 'Lifted {label}', cancel: () => 'Nope' } },
    names,
  );
  const live = () => part(el, '.live')?.textContent?.trim();
  expect(all(el, '[aria-live]')).toHaveLength(1);
  pointer('pointerdown', row(el, 'source', 'a'));
  pointer('pointermove', row(el, 'source', 'a'), { x: 20, y: 20 });
  await el.updateComplete;
  expect(live()).toBe('Lifted a');
  vi.setSystemTime(Date.now() + 100);
  pointer('pointermove', row(el, 'source', 'b'), { x: 20, y: 1 });
  await el.updateComplete;
  const first = live();
  vi.setSystemTime(Date.now() + 100);
  pointer('pointermove', row(el, 'source', 'c'), { x: 20, y: 1 });
  await el.updateComplete;
  expect(live()).toBe(first);
  vi.setSystemTime(Date.now() + 600);
  pointer('pointermove', row(el, 'source', 'd'), { x: 20, y: 1 });
  await el.updateComplete;
  expect(live()).not.toBe(first);
  el.cancelDrag();
  await el.updateComplete;
  expect(live()).toBe('Nope');
});

test('TRAN-A04-F13 a touch drag needs the long-press and cancels when the finger moves first', async () => {
  vi.useFakeTimers();
  const el = await make(
    { touch: { activationDelay: 300, tolerance: 8 } },
    names,
  );
  const start = record(el, 'war-dragstart');
  pointer('pointerdown', row(el, 'source', 'a'), { pointerType: 'touch' });
  pointer('pointermove', row(el, 'source', 'a'), {
    x: 30,
    y: 0,
    pointerType: 'touch',
  });
  vi.advanceTimersByTime(400);
  expect(start).toHaveLength(0);
  pointer('pointerdown', row(el, 'source', 'a'), { pointerType: 'touch' });
  vi.advanceTimersByTime(299);
  expect(start).toHaveLength(0);
  vi.advanceTimersByTime(2);
  expect(start).toHaveLength(1);
  expect(start[0]).toMatchObject({ pointerType: 'touch' });
  el.cancelDrag();
});

test('TRAN-A04-F14 pointer types are reported and can be disabled', async () => {
  const el = await make({ pointerTypes: { pen: false } }, names);
  const start = record(el, 'war-dragstart');
  await drag(el, row(el, 'source', 'a'), pane(el, 'target'), 1, 'pen');
  expect(start).toHaveLength(0);
  expect(el.getValue()).toEqual([]);
  await drag(el, row(el, 'source', 'a'), pane(el, 'target'), 1, 'mouse');
  expect(start[0]).toMatchObject({ pointerType: 'mouse' });
  expect(el.getValue()).toEqual(['a']);
});

test('TRAN-A04-F15 drop rules run on over and drop, return reasons and report rejections', async () => {
  const seen: unknown[] = [];
  const el = await make(
    {
      canDrop: (c: {
        items: string[];
        from: string;
        to: string;
        index: number;
      }) => {
        seen.push([c.items, c.from, c.to]);
        return c.items[0] === 'a' ? { allowed: false, reason: 'no-a' } : true;
      },
    },
    names,
  );
  const rejected = record(el, 'war-droprejected');
  await drag(el, row(el, 'source', 'a'), pane(el, 'target'));
  expect(el.getValue()).toEqual([]);
  expect(rejected[0]).toMatchObject({
    reason: 'no-a',
    from: 'source',
    to: 'target',
  });
  expect(seen.length).toBeGreaterThanOrEqual(2);
  await drag(el, row(el, 'source', 'b'), pane(el, 'target'));
  expect(el.getValue()).toEqual(['b']);
  const lists = await make({}, [
    { key: 'x', label: 'X', allowedLists: ['source'] },
    { key: 'y', label: 'Y' },
  ]);
  await drag(lists, row(lists, 'source', 'X'), pane(lists, 'target'));
  expect(lists.getValue()).toEqual([]);
  const cap = await make({ maxTargetItems: 1, defaultValue: ['a'] }, names);
  await drag(cap, row(cap, 'source', 'b'), pane(cap, 'target'));
  expect(cap.getValue()).toEqual(['a']);
  const rules = await make({ dropRules: [() => false] }, names);
  await drag(rules, row(rules, 'source', 'b'), pane(rules, 'target'));
  expect(rules.getValue()).toEqual([]);
});

test('TRAN-A04-F16 locked rows never drag and pinned rows keep their index', async () => {
  const items = [
    { key: 'a', label: 'A', locked: true },
    { key: 'b', label: 'B', pinned: true },
    { key: 'c', label: 'C' },
    { key: 'd', label: 'D' },
  ];
  const el = await make({ defaultValue: ['b', 'c', 'd'] }, items);
  await drag(el, row(el, 'source', 'A'), pane(el, 'target'));
  expect(el.getValue()).toEqual(['b', 'c', 'd']);
  await drag(el, row(el, 'target', 'D'), row(el, 'target', 'B'), -1);
  expect(el.getValue()).toEqual(['b', 'd', 'c']);
  expect(
    transferReorder(
      ['p', 'x', 'y'],
      ['y'],
      0,
      (k) => k,
      (k) => k === 'p',
    ),
  ).toEqual(['p', 'y', 'x']);
  const rule = await make(
    { isItemDraggable: (i: { key: string }) => i.key !== 'c' },
    items,
  );
  await drag(rule, row(rule, 'source', 'C'), pane(rule, 'target'));
  expect(rule.getValue()).toEqual([]);
});

test('TRAN-A04-F17 the drop lifecycle is ordered and a veto or rejection cancels', async () => {
  const el = await make({ onBeforeDrop: () => Promise.resolve(true) }, names);
  const order: string[] = [];
  for (const n of [
    'dragstart',
    'dragover',
    'beforedrop',
    'drop',
    'droprejected',
    'dragend',
  ])
    el.addEventListener(`war-${n}`, () => order.push(n));
  await drag(el, row(el, 'source', 'a'), pane(el, 'target'));
  expect(order[0]).toBe('dragstart');
  expect(order.slice(-3)).toEqual(['beforedrop', 'drop', 'dragend']);
  expect(el.getValue()).toEqual(['a']);
  order.length = 0;
  el.onBeforeDrop = () => false;
  await drag(el, row(el, 'source', 'b'), pane(el, 'target'));
  expect(order.slice(-3)).toEqual(['beforedrop', 'droprejected', 'dragend']);
  el.onBeforeDrop = () => Promise.reject(new Error('x'));
  await drag(el, row(el, 'source', 'b'), pane(el, 'target'));
  expect(el.getValue()).toEqual(['a']);
  el.onBeforeDrop = () => Promise.resolve(false);
  el.dropValidation = { mode: 'optimistic' };
  await drag(el, row(el, 'source', 'c'), pane(el, 'target'));
  await Promise.resolve();
  expect(el.getValue()).toEqual(['a']);
});

test('TRAN-A04-F18 lists in the same drag group accept each other and respect types', async () => {
  const a = await make({ dragGroup: 'g', defaultValue: [] }, names);
  const b = await make({ dragGroup: { name: 'g' } }, ['x', 'y']);
  const other = await make({ dragGroup: 'h' }, ['z']);
  const ext = vi.fn();
  b.onExternalDrop = ext;
  await drag(a, row(a, 'source', 'a'), pane(b, 'target'));
  expect(b.getValue()).toEqual(['a']);
  expect(ext).toHaveBeenCalled();
  expect(labels(a, 'source')).not.toContain('a');
  await drag(a, row(a, 'source', 'b'), pane(other, 'target'));
  expect(other.getValue()).toEqual([]);
  const typed = await make({ dragGroup: 'g', acceptsTypes: ['photo'] }, ['p']);
  const src = await make({ dragGroup: 'g', itemType: 'kind' }, [
    { key: 'm', label: 'M', kind: 'doc' },
    { key: 'n', label: 'N', kind: 'photo' },
  ]);
  await drag(src, row(src, 'source', 'M'), pane(typed, 'target'));
  expect(typed.getValue()).toEqual([]);
  await drag(src, row(src, 'source', 'N'), pane(typed, 'target'));
  expect(typed.getValue()).toEqual(['n']);
});

test('TRAN-A04-F19 moveItems applies rules unless validate is false and reports the result', async () => {
  const el = await make(
    {
      defaultValue: ['a', 'b'],
      canDrop: (c: { to: string }) => c.to !== 'blocked',
    },
    names,
  );
  const order = vi.fn();
  el.onOrderChange = order;
  expect(
    await el.moveItems({ ids: ['b'], to: 'target', index: 0 }),
  ).toMatchObject({ applied: ['b'] });
  expect(el.getValue()).toEqual(['b', 'a']);
  expect(order).toHaveBeenCalled();
  const r = await el.moveItems({ ids: ['c'], to: 'target', index: 1 });
  expect(r.applied).toEqual(['c']);
  el.canDrop = () => ({ allowed: false, reason: 'closed' });
  expect(await el.moveItems({ ids: ['d'], to: 'target' })).toMatchObject({
    applied: [],
    reason: 'closed',
  });
  expect(
    (await el.moveItems({ ids: ['d'], to: 'target' }, { validate: false }))
      .applied,
  ).toEqual(['d']);
  const ctl = await make({ controlled: true, defaultValue: ['a', 'b'] }, names);
  ctl.moveUp();
  await ctl.moveItems({ ids: ['b'], to: 'target', index: 0 });
  expect(ctl.getValue()).toEqual(['a', 'b']);
});

test('TRAN-A04-F20 the drop index comes from the data model, not the DOM', async () => {
  const many = Array.from({ length: 200 }, (_, i) => `n${i}`);
  const el = await make({ defaultValue: ['n1', 'n2', 'n3'] }, many);
  await drag(el, row(el, 'target', 'n1'), row(el, 'target', 'n3'), 1);
  expect(el.getValue()).toEqual(['n2', 'n3', 'n1']);
  const log = record(el, 'war-dragover');
  pointer('pointerdown', row(el, 'target', 'n2'));
  pointer('pointermove', row(el, 'target', 'n2'), { x: 20, y: 20 });
  pointer('pointermove', row(el, 'target', 'n1'), { x: 20, y: -1 });
  expect(log.at(-1)).toMatchObject({ list: 'target', index: 2 });
  el.cancelDrag();
});

test('TRAN-A04-F21 the whole layer switches off: no listeners, no grab, no handle affordances', async () => {
  const el = await make(
    { dragDrop: { enabled: false }, showMoveButtons: true },
    names,
  );
  const add = vi.spyOn(window, 'addEventListener');
  pointer('pointerdown', row(el, 'source', 'a'));
  expect(add).not.toHaveBeenCalled();
  await press(el, row(el, 'source', 'a'), ' ', { altKey: true });
  expect(row(el, 'source', 'a')?.hasAttribute('aria-grabbed')).toBe(false);
  expect(typeof el.moveItems).toBe('function');
  const kb = await make({ dragDrop: { keyboardGrab: false } }, names);
  await press(kb, row(kb, 'source', 'a'), ' ', { altKey: true });
  expect(row(kb, 'source', 'a')?.hasAttribute('aria-grabbed')).toBe(false);
  add.mockRestore();
});
