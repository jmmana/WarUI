import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll,
  transferListButton as button,
  transferListCheck as check,
  transferListClick as click,
  transferListKey as press,
  transferListLabels as labels,
  transferListMake as make,
  transferListMove as move,
  transferListPart as part,
  transferListRecord as record,
  transferListRow as row,
  transferListWords as words,
} from './transfer-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('TRAN-A02-F01 checkboxes select and deselect and report the side and keys', async () => {
  const el = await make({}, words);
  const log = record(el, 'war-selectionchange');
  await check(el, 'source', 'read', 'write');
  expect(log.at(-1)!.side).toBe('source');
  expect(log.at(-1)!.keys).toEqual(['read', 'write']);
  await check(el, 'source', 'read');
  expect(el.getSelection('source')).toEqual(['write']);
  const hidden = await make({ showCheckboxes: false }, words);
  expect(transferListAll(hidden, '.item input')).toHaveLength(0);
});

test('TRAN-A02-F02 row clicks toggle and single mode keeps one key per side', async () => {
  const el = await make({}, words);
  await click(el, row(el, 'source', 'read'));
  await click(el, row(el, 'source', 'write'));
  expect(el.getSelection('source')).toEqual(['read', 'write']);
  const off = await make({ selectOnRowClick: false }, words);
  await click(off, row(off, 'source', 'read'));
  expect(off.getSelection('source')).toEqual([]);
  const single = await make({ selectionMode: 'single' }, words);
  await click(single, row(single, 'source', 'read'));
  await click(single, row(single, 'source', 'write'));
  expect(single.getSelection('source')).toEqual(['write']);
  expect(
    part(single, '[role=listbox]')?.getAttribute('aria-multiselectable'),
  ).toBe('false');
});

test('TRAN-A02-F03 replace mode selects one item and ctrl or meta toggles', async () => {
  const el = await make({ rowClickBehavior: 'replace' }, words);
  await click(el, row(el, 'source', 'read'));
  await click(el, row(el, 'source', 'write'));
  expect(el.getSelection('source')).toEqual(['write']);
  await click(el, row(el, 'source', 'share'), { ctrlKey: true });
  await click(el, row(el, 'source', 'audit'), { metaKey: true });
  expect(el.getSelection('source')).toEqual(['write', 'share', 'audit']);
  await click(el, row(el, 'source', 'share'), { ctrlKey: true });
  expect(el.getSelection('source')).toEqual(['write', 'audit']);
});

test('TRAN-A02-F04 shift-click selects the range in display order and skips disabled items', async () => {
  const items = [
    { key: 1, label: 'One' },
    { key: 2, label: 'Two', disabled: true },
    { key: 3, label: 'Three' },
    { key: 4, label: 'Four' },
  ];
  const el = await make({}, items);
  await click(el, row(el, 'source', 'One'));
  await click(el, row(el, 'source', 'Four'), { shiftKey: true });
  expect(el.getSelection('source')).toEqual([1, 3, 4]);
  await click(el, row(el, 'source', 'Three'), { shiftKey: true });
  expect(el.getSelection('source')).toEqual([1, 3]);
  const off = await make({ rangeSelection: false }, items);
  await click(off, row(off, 'source', 'One'));
  await click(off, row(off, 'source', 'Four'), { shiftKey: true });
  expect(off.getSelection('source')).toEqual([1, 4]);
});

test('TRAN-A02-F05 the header checkbox is checked, unchecked or indeterminate', async () => {
  const items = [
    { key: 1, label: 'One' },
    { key: 2, label: 'Two', disabled: true },
    { key: 3, label: 'Three' },
  ];
  const el = await make({}, items);
  const all = () => part(el, '[data-side="source"] .all') as HTMLInputElement;
  expect([all().checked, all().indeterminate]).toEqual([false, false]);
  await check(el, 'source', 'One');
  expect([all().checked, all().indeterminate]).toEqual([false, true]);
  await click(el, all());
  expect(el.getSelection('source')).toEqual([1, 3]);
  expect(all().checked).toBe(true);
  await click(el, all());
  expect(el.getSelection('source')).toEqual([]);
  expect(part(el, '[data-side="source"] .count')?.textContent).toBe('0/3');
  const none = await make({ showSelectAll: false }, items);
  expect(part(none, '.all')).toBeNull();
});

test('TRAN-A02-F06 moveSelected moves in both directions and the buttons follow the selection', async () => {
  const el = await make({}, words);
  const right = () => button(el, 'moveToTarget')!;
  const left = () => button(el, 'moveToSource')!;
  expect([right().disabled, left().disabled]).toEqual([true, true]);
  await check(el, 'source', 'read', 'share');
  expect(right().disabled).toBe(false);
  await move(el);
  expect(labels(el, 'target')).toEqual(['read', 'share']);
  expect(labels(el, 'source')).not.toContain('read');
  expect(el.getSelection('source')).toEqual([]);
  await check(el, 'target', 'share');
  expect(left().disabled).toBe(false);
  await move(el, 'moveToSource');
  expect(labels(el, 'target')).toEqual(['read']);
  const keep = await make({ clearSelectionAfterMove: false }, words);
  await check(keep, 'source', 'read');
  await move(keep);
  expect(keep.getSelection('source')).toEqual(['read']);
  const first = await make(
    { insertPosition: 'start', defaultValue: ['audit'] },
    words,
  );
  await first.moveKeys(['read'], 'toTarget');
  expect(first.getValue()).toEqual(['read', 'audit']);
});

test('TRAN-A02-F07 moveAll skips disabled and locked items and reports them', async () => {
  const items = [
    { key: 1, label: 'One' },
    { key: 2, label: 'Two', disabled: true },
    { key: 3, label: 'Three', locked: true },
  ];
  const el = await make({ showMoveAll: true }, items);
  const log = record(el, 'war-change');
  await move(el, 'moveAllToTarget');
  expect(el.getValue()).toEqual([1]);
  expect(log[0]!.movedKeys).toEqual([1]);
  expect(log[0]!.skippedKeys).toEqual([]);
  const result = await el.moveKeys([2, 3], 'toTarget');
  expect(result.skippedKeys).toEqual([
    { key: 2, reason: 'disabled' },
    { key: 3, reason: 'locked' },
  ]);
  expect(button(el, 'moveAllToTarget')!.disabled).toBe(true);
  await move(el, 'moveAllToSource');
  expect(el.getValue()).toEqual([]);
});

test('TRAN-A02-F08 moveFiltered moves only the matching, movable items', async () => {
  const items = [
    { key: 1, label: 'Tall oak' },
    { key: 2, label: 'Tall pine', locked: true },
    { key: 3, label: 'Short pine' },
  ];
  const el = await make({ showMoveFiltered: true }, items);
  expect(button(el, 'moveFilteredToTarget')!.disabled).toBe(true);
  el.filterText = { source: 'tall' };
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Tall oak', 'Tall pine']);
  await move(el, 'moveFilteredToTarget');
  expect(el.getValue()).toEqual([1]);
  expect(labels(el, 'source')).toEqual(['Tall pine']);
});

test('TRAN-A02-F09 double-click moves the item or the whole selection', async () => {
  const el = await make({}, words);
  const seen = vi.fn();
  el.onItemDoubleClick = seen;
  row(el, 'source', 'read')!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(el.getValue()).toEqual(['read']);
  expect(seen).toHaveBeenCalledWith('read', 'source');
  await el.updateComplete;
  row(el, 'target', 'read')!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(el.getValue()).toEqual([]);
  const scoped = await make({ doubleClickScope: 'selection' }, words);
  await check(scoped, 'source', 'write', 'share');
  row(scoped, 'source', 'share')!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(scoped.getValue()).toEqual(['write', 'share']);
  row(scoped, 'source', 'audit')!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(scoped.getValue()).toEqual(['write', 'share', 'audit']);
  const off = await make({ transferOnDoubleClick: false }, words);
  row(off, 'source', 'read')!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(off.getValue()).toEqual([]);
});

test('TRAN-A02-F10 the keyboard moves focus, selects ranges, selects all and transfers', async () => {
  const el = await make({ transferOnEnter: true }, words);
  const rows = () => transferListAll(el, '[data-side="source"] .item');
  await press(el, rows()[0], 'ArrowDown');
  expect(el.shadowRoot?.activeElement).toBe(rows()[1]);
  await press(el, rows()[1], 'End');
  expect(el.shadowRoot?.activeElement).toBe(rows().at(-1));
  await press(el, rows()[0], ' ');
  expect(el.getSelection('source')).toEqual(['read']);
  await press(el, rows()[0], 'ArrowDown', { shiftKey: true });
  expect(el.getSelection('source')).toEqual(['read', 'write']);
  await press(el, rows()[0], 'a', { ctrlKey: true });
  expect(el.getSelection('source')).toHaveLength(words.length);
  const typed = vi.fn();
  el.onKeyboardTransfer = typed;
  await press(el, rows()[0], 'Enter');
  expect(el.getValue()).toEqual(words);
  expect(typed).toHaveBeenCalled();
  const look = await make({}, words);
  await press(
    look,
    transferListAll(look, '[data-side="source"] .item')[0],
    's',
  );
  expect(look.shadowRoot?.activeElement?.textContent).toContain('share');
});

test('TRAN-A02-F11 one-way mode blocks the other direction on every path', async () => {
  const warn = vi.spyOn(console, 'warn');
  const el = await make(
    {
      transferDirection: 'toTarget',
      defaultValue: ['read'],
      showItemRemove: true,
    },
    words,
  );
  expect(button(el, 'moveToSource')).toBeNull();
  const back = await el.moveKeys(['read'], 'toSource');
  expect(back.cancelled).toBe(true);
  expect(el.getValue()).toEqual(['read']);
  row(el, 'target', 'read')!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(el.getValue()).toEqual(['read']);
  const removed = vi.fn();
  el.onItemRemove = removed;
  await click(el, part(el, '[data-side="target"] [part=remove]'));
  expect(removed).toHaveBeenCalledWith('read');
  expect(el.getValue()).toEqual([]);
  warn.mockRestore();
});

test('TRAN-A02-F12 buttons can be reordered, relabelled and extended with custom actions', async () => {
  const run = vi.fn();
  const el = await make(
    {
      buttons: [
        'moveToSource',
        'moveToTarget',
        { id: 'extra', label: 'Extra', icon: '+', onClick: run },
      ],
      buttonLabels: { moveToTarget: 'Add them' },
    },
    words,
  );
  expect(
    transferListAll(el, '.buttons .button').map((b) => b.dataset['button']),
  ).toEqual(['moveToSource', 'moveToTarget', 'extra']);
  expect(button(el, 'moveToTarget')?.getAttribute('aria-label')).toBe(
    'Add them',
  );
  expect(button(el, 'moveToTarget')?.title).toBe('Add them');
  await click(el, button(el, 'extra'));
  expect(run).toHaveBeenCalledWith(el);
  const quiet = await make({ showButtonTooltips: false }, words);
  expect(button(quiet, 'moveToTarget')?.hasAttribute('title')).toBe(false);
});

test('TRAN-A02-F13 button position and orientation keep the same actions and flip arrows', async () => {
  const ids = (e: Element) =>
    transferListAll(e, '.buttons .button').map((b) => b.dataset['button']);
  const center = await make({}, words);
  const top = await make({ buttonPosition: 'top' }, words);
  const vertical = await make({ orientation: 'vertical' }, words);
  expect(ids(top)).toEqual(ids(center));
  expect(top.shadowRoot?.querySelector('.root > .buttons')).toBe(
    top.shadowRoot?.querySelector('.root')?.firstElementChild,
  );
  expect(button(vertical, 'moveToTarget')?.textContent?.trim()).toBe('↓');
  const rtl = await make({}, words);
  rtl.setAttribute('dir', 'rtl');
  rtl.requestUpdate();
  await rtl.updateComplete;
  expect(button(rtl, 'moveToTarget')?.textContent?.trim()).toBe(
    button(center, 'moveToTarget')?.textContent?.trim() === '›' ? '‹' : '›',
  );
});

test('TRAN-A02-F14 disabled items never select or move and leave the selection when disabled later', async () => {
  const items = [
    { key: 1, label: 'One' },
    { key: 2, label: 'Two', disabled: true, disabledReason: 'Archived' },
  ];
  const el = await make({}, items);
  const hit = vi.fn();
  el.onDisabledItemClick = hit;
  await click(el, row(el, 'source', 'Two'));
  expect(hit).toHaveBeenCalledWith(2, 'Archived');
  expect(el.getSelection('source')).toEqual([]);
  expect(row(el, 'source', 'Two')?.getAttribute('aria-disabled')).toBe('true');
  await click(el, row(el, 'source', 'One'));
  el.items = [{ key: 1, label: 'One', disabled: true }, items[1]];
  await el.updateComplete;
  expect(el.getSelection('source')).toEqual([]);
  const rule = await make(
    { isItemDisabled: (i: { key: number }) => i.key === 1 },
    items,
  );
  expect((await rule.moveAll('toTarget')).movedKeys).toEqual([2]);
});

test('TRAN-A02-F15 locked items stay put and can be selected only when asked', async () => {
  const items = [
    { key: 1, label: 'One', locked: true },
    { key: 2, label: 'Two' },
  ];
  const el = await make({}, items);
  await click(el, row(el, 'source', 'One'));
  expect(el.getSelection('source')).toEqual([]);
  const sel = await make({ lockedSelectable: true }, items);
  await click(sel, row(sel, 'source', 'One'));
  await check(sel, 'source', 'Two');
  const r = await sel.moveSelected('toTarget');
  expect(r.movedKeys).toEqual([2]);
  const all = await sel.moveKeys([1], 'toTarget');
  expect(all.skippedKeys).toEqual([{ key: 1, reason: 'locked' }]);
  const rule = await make(
    { isItemLocked: (i: { key: number }) => i.key === 2 },
    items,
  );
  expect((await rule.moveAll('toTarget')).movedKeys).toEqual([1]);
});

test('TRAN-A02-F16 maxTargetItems caps the target and reports the rejected keys', async () => {
  const el = await make({ maxTargetItems: 2, showCapacity: true }, words);
  const log = record(el, 'war-limitreached');
  const r = await el.moveKeys(['read', 'write', 'share'], 'toTarget');
  expect(r.movedKeys).toEqual(['read', 'write']);
  expect(log[0]).toMatchObject({
    attemptedKeys: ['read', 'write', 'share'],
    acceptedKeys: ['read', 'write'],
    rejectedKeys: ['share'],
    limit: 2,
  });
  expect(part(el, '[data-side="target"] .capacity')?.textContent).toBe('2 / 2');
  await el.moveKeys(['audit'], 'toTarget');
  expect(el.getValue()).toEqual(['read', 'write']);
  const strict = await make(
    { maxTargetItems: 1, overflowPolicy: 'reject' },
    words,
  );
  await strict.moveKeys(['read', 'write'], 'toTarget');
  expect(strict.getValue()).toEqual([]);
});

test('TRAN-A02-F17 minTargetItems blocks removals below the minimum and drives isValid', async () => {
  const el = await make(
    { minTargetItems: 1, defaultValue: ['read', 'write'] },
    words,
  );
  const valid = vi.fn();
  el.onValidityChange = valid;
  expect(el.isValid).toBe(true);
  const r = await el.moveKeys(['read', 'write'], 'toSource');
  expect(r.movedKeys).toEqual(['read']);
  expect(el.getValue()).toEqual(['write']);
  expect((await el.moveKeys(['write'], 'toSource')).movedKeys).toEqual([]);
  const empty = await make({ minTargetItems: 2 }, words);
  expect(empty.isValid).toBe(false);
  const over = await make(
    { maxTargetItems: 1, value: ['read', 'write'] },
    words,
  );
  expect(over.isValid).toBe(false);
});

test('TRAN-A02-F18 onBeforeTransfer receives the source and action and can veto', async () => {
  const el = await make({}, words);
  const seen: unknown[] = [];
  const rejected = vi.fn();
  el.onTransferRejected = rejected;
  el.onBeforeTransfer = (d) => {
    seen.push([d.direction, d.keys, d.source, d.action]);
    return false;
  };
  await check(el, 'source', 'read');
  await move(el);
  expect(seen).toEqual([['toTarget', ['read'], 'button', 'moveSelected']]);
  expect(el.getValue()).toEqual([]);
  expect(rejected).toHaveBeenCalled();
  el.onBeforeTransfer = () => Promise.resolve(false);
  await el.moveAll('toTarget');
  expect(el.getValue()).toEqual([]);
  el.addEventListener('war-beforetransfer', (e) => e.preventDefault());
  el.onBeforeTransfer = undefined;
  expect((await el.moveKeys(['write'], 'toTarget')).cancelled).toBe(true);
});

test('TRAN-A02-F19 onAfterTransfer fires once per committed transfer only', async () => {
  const el = await make({}, words);
  const after = vi.fn();
  const change = vi.fn();
  el.onAfterTransfer = after;
  el.onValueChange = change;
  await el.moveKeys(['read', 'nope'], 'toTarget', 'keyboard');
  expect(after).toHaveBeenCalledTimes(1);
  expect(after.mock.calls[0]![0]).toMatchObject({
    direction: 'toTarget',
    movedKeys: ['read'],
    skippedKeys: [{ key: 'nope', reason: 'unknown' }],
    targetKeys: ['read'],
    trigger: 'keyboard',
  });
  el.onBeforeTransfer = () => false;
  await el.moveKeys(['write'], 'toTarget');
  expect(after).toHaveBeenCalledTimes(1);
  expect(change).toHaveBeenCalledTimes(1);
});

test('TRAN-A02-F20 the programmatic API resolves transfer results and reports ignored keys', async () => {
  const el = await make({}, [
    ...words.map((w) => ({ key: w, label: w })),
    { key: 'off', label: 'off', disabled: true },
  ]);
  const r = el.setSelection('source', ['read', 'off', 'ghost']);
  expect(r.ignored).toEqual([
    { key: 'off', reason: 'disabled' },
    { key: 'ghost', reason: 'unknown' },
  ]);
  expect(el.getSelection('source')).toEqual(['read']);
  el.selectAll('source');
  expect(el.getSelection('source')).toHaveLength(words.length);
  el.clearSelection('source');
  expect(el.getSelection('source')).toEqual([]);
  el.setSelection('source', ['read']);
  const result = await el.moveSelected('toTarget');
  expect(result.movedKeys).toEqual(['read']);
  expect(result.targetKeys).toEqual(['read']);
  const all = await el.moveAll('toTarget');
  expect(all.movedKeys).toHaveLength(words.length - 1);
});

test('TRAN-A02-F21 selection survives filtering when preserved and hidden picks are counted', async () => {
  const el = await make({ showHiddenSelectionHint: true }, words);
  await check(el, 'source', 'read', 'write');
  el.filterText = { source: 'au' };
  await el.updateComplete;
  expect(el.getSelection('source')).toEqual(['read', 'write']);
  expect(part(el, '[data-side="source"] .hint')?.textContent).toContain(
    '2 selected hidden',
  );
  expect((await el.moveSelected('toTarget')).movedKeys).toEqual([]);
  await click(el, part(el, '.show-hidden'));
  expect(labels(el, 'source')).toHaveLength(words.length);
  const hiddenMoves = await make(
    { moveHiddenSelected: true, filterText: 'au' },
    words,
  );
  hiddenMoves.setSelection('source', ['read']);
  hiddenMoves.filterText = 'au';
  expect((await hiddenMoves.moveSelected('toTarget')).movedKeys).toEqual([
    'read',
  ]);
  const prune = await make({ preserveSelectionOnFilter: false }, words);
  await check(prune, 'source', 'read');
  prune.filterText = 'au';
  await prune.updateComplete;
  expect(prune.getSelection('source')).toEqual([]);
});
