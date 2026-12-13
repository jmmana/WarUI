/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import {
  applyClick,
  applyLimits,
  diffKeys,
  rangeBetween,
  triState,
  typeaheadMatch,
} from './selection.js';

const data = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));
const create = (n = 10) => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.items = data(n);
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
const root = (list: WarDataList) => list.shadowRoot!;
const rows = (list: WarDataList) => [
  ...root(list).querySelectorAll<HTMLElement>('[role="listitem"]'),
];
const click = (el: Element, init: MouseEventInit = {}) =>
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));
const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }),
  );
const changes = (list: WarDataList) => {
  const fn = vi.fn();
  list.addEventListener('selectionChange', fn);
  return fn;
};
const detail = (fn: ReturnType<typeof vi.fn>, n = 0) =>
  fn.mock.calls[n]![0].detail;
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('WarDataList A03 selection', () => {
  it('F01 single selection with deselect and focus-follows', async () => {
    const list = create();
    const ev = changes(list);
    await settle(list);
    click(rows(list)[2]!);
    expect(list.selectedKeys).toEqual([3]);
    click(rows(list)[4]!);
    expect(list.selectedKeys).toEqual([5]);
    click(rows(list)[4]!);
    expect(list.selectedKeys).toEqual([5]);
    list.allowDeselect = true;
    click(rows(list)[4]!);
    expect(list.selectedKeys).toEqual([]);
    expect(detail(ev, 0)).toMatchObject({ added: [3], source: 'user' });
    list.selectionFollowsFocus = true;
    key(rows(list)[0]!, 'ArrowDown');
    await settle(list);
    expect(list.selectedKeys).toEqual([2]);
    list.defaultSelectedKeys = [7];
    await settle(list);
    expect(list.selectedKeys).toEqual([7]);
  });

  it('F02 additive clicks in multiple mode', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    await settle(list);
    click(rows(list)[0]!);
    click(rows(list)[2]!, { ctrlKey: true });
    expect(list.selectedKeys).toEqual([1, 3]);
    click(rows(list)[2]!, { metaKey: true });
    expect(list.selectedKeys).toEqual([1]);
    list.additiveModifier = 'meta';
    click(rows(list)[4]!, { ctrlKey: true });
    expect(list.selectedKeys).toEqual([5]);
    click(rows(list)[0]!);
    expect(list.selectedKeys).toEqual([1]);
  });

  it('F03 shift range from anchor', async () => {
    const order = [1, 2, 3, 4, 5];
    expect(rangeBetween(order, 4, 2)).toEqual([2, 3, 4]);
    const list = create();
    list.selectionMode = 'multiple';
    await settle(list);
    click(rows(list)[2]!);
    click(rows(list)[5]!, { shiftKey: true });
    expect(list.selectedKeys).toEqual([3, 4, 5, 6]);
    click(rows(list)[3]!, { shiftKey: true });
    expect(list.selectedKeys).toEqual([3, 4]);
    click(rows(list)[8]!, { shiftKey: true, ctrlKey: true });
    expect(list.selectedKeys).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(list.getSelectionAnchor()).toBe(3);
    list.rangeSelection = false;
    click(rows(list)[1]!, { shiftKey: true });
    expect(list.selectedKeys).toEqual([2]);
  });

  it('F04 checkbox selection ignores body clicks when disabled', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.bodyClickSelects = false;
    await settle(list);
    click(rows(list)[0]!);
    expect(list.selectedKeys).toEqual([]);
    click(rows(list)[0]!.querySelector('.select')!);
    click(rows(list)[2]!.querySelector('.select')!);
    expect(list.selectedKeys).toEqual([1, 3]);
    list.bodyClickSelects = true;
    click(rows(list)[4]!);
    expect(list.selectedKeys).toEqual([5]);
    list.checkboxPosition = 'end';
    await settle(list);
    expect(rows(list)[0]!.lastElementChild!.className).toContain('select');
  });

  it('F05 toggle behavior and touch', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    list.selectionBehavior = 'toggle';
    await settle(list);
    click(rows(list)[0]!);
    click(rows(list)[1]!);
    expect(list.selectedKeys).toEqual([1, 2]);
    click(rows(list)[0]!);
    expect(list.selectedKeys).toEqual([2]);
    expect(
      applyClick({
        key: 1,
        order: [1],
        selected: [2],
        mode: 'multiple',
        behavior: 'replace',
        modifiers: { shift: false, additive: false },
        allowDeselect: false,
        rangeSelection: true,
        selectable: () => true,
      }).keys,
    ).toEqual([1]);
    list.selectionBehavior = 'replace';
    rows(list)[3]!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    click(rows(list)[3]!);
    expect(list.selectedKeys).toEqual([4]);
  });

  it('F06 keyboard selection model', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    await settle(list);
    const focus = vi.fn();
    list.addEventListener('focusChange', focus);
    rows(list)[0]!.focus();
    expect(focus).toHaveBeenCalled();
    key(rows(list)[0]!, ' ');
    expect(list.selectedKeys).toEqual([1]);
    key(rows(list)[0]!, 'ArrowDown', { shiftKey: true });
    await settle(list);
    expect(list.selectedKeys).toEqual([1, 2]);
    key(rows(list)[0]!, 'a', { ctrlKey: true });
    expect(list.selectedKeys).toHaveLength(10);
    key(rows(list)[0]!, 'Escape');
    expect(list.selectedKeys).toEqual([]);
    key(rows(list)[0]!, 'I');
    await settle(list);
    expect(typeaheadMatch(['a', 'bb', 'bc'], 'b', 0)).toBe(1);
    expect(list.focusedKey).toBeDefined();
    list.keyboardSelectAll = false;
    key(rows(list)[0]!, 'a', { ctrlKey: true });
    expect(list.selectedKeys).toEqual([]);
  });

  it('F07 disabled items are skipped', async () => {
    const list = create(6);
    list.selectionMode = 'multiple';
    list.disabledKeys = [2];
    list.isItemDisabled = (item) => (item as { id: number }).id === 4;
    list.selectAllScope = 'loaded';
    await settle(list);
    click(rows(list)[1]!);
    expect(list.selectedKeys).toEqual([]);
    list.selectAll();
    expect(list.selectedKeys).toEqual([1, 3, 5, 6]);
    expect(rows(list)[1]!.getAttribute('aria-disabled')).toBe('true');
    expect(rows(list)[1]!.tabIndex).toBe(-1);
    key(rows(list)[0]!, 'ArrowDown');
    await settle(list);
    expect(root(list).activeElement).toBe(rows(list)[2]);
    list.disabledFocusable = true;
    await settle(list);
    expect(rows(list)[1]!.tabIndex).toBe(0);
  });

  it('F08 non-selectable items stay interactive', async () => {
    const list = create(4);
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.isItemSelectable = (item) => (item as { id: number }).id !== 1;
    const activate = vi.fn();
    list.addEventListener('itemActivate', activate);
    list.activationMode = 'single-click';
    await settle(list);
    expect(rows(list)[0]!.querySelector('.select')).toBeNull();
    click(rows(list)[0]!);
    expect(activate).toHaveBeenCalledTimes(1);
    expect(list.selectedKeys).toEqual([]);
    list.checkboxPlaceholder = true;
    await settle(list);
    expect(rows(list)[0]!.querySelector('.select[disabled]')).not.toBeNull();
  });

  it('F09 controlled versus uncontrolled', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    list.selectionControlled = true;
    list.selectedKeys = [2];
    const ev = changes(list);
    await settle(list);
    click(rows(list)[0]!);
    expect(list.selectedKeys).toEqual([2]);
    expect(detail(ev).keys).toEqual([1]);
    list.selectedKeys = [1];
    await settle(list);
    expect(rows(list)[0]!.dataset.selected).toBe('true');
  });

  it('F10 programmatic API with reason and source', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    const ev = changes(list);
    await settle(list);
    list.selectKeys([1, 2]);
    list.selectKeys([4], { additive: true });
    list.toggleKey(2);
    list.selectRange(6, 8);
    list.deselectKeys([6]);
    expect(list.getSelectedKeys()).toEqual([1, 4, 7, 8]);
    expect(list.isSelected(4)).toBe(true);
    expect(list.getSelectedItems()).toHaveLength(4);
    expect(detail(ev, 0)).toMatchObject({ source: 'api', added: [1, 2] });
    list.clearSelection();
    expect(list.selectedCount).toBe(0);
    expect(diffKeys([1, 2], [2, 3])).toEqual({ added: [3], removed: [1] });
  });

  it('F11 selection persists and prunes by policy', async () => {
    const list = create(10);
    list.selectionMode = 'multiple';
    list.selectedKeys = [2, 9];
    await settle(list);
    list.items = data(10).filter((i) => i.id !== 9 && i.id < 6);
    await settle(list);
    expect(list.selectedKeys).toEqual([2, 9]);
    expect(list.getHiddenSelectedCount()).toBe(1);
    const ev = changes(list);
    list.pruneMissingKeys = 'immediate';
    list.items = data(5);
    await settle(list);
    expect(list.selectedKeys).toEqual([2]);
    expect(detail(ev).reason).toBe('data-removed');
  });

  it('F12 tri-state select all per page', async () => {
    expect(triState([1, 2], [])).toBe('none');
    expect(triState([1, 2], [1])).toBe('some');
    expect(triState([1, 2], [1, 2, 3])).toBe('all');
    const list = create(20);
    list.selectionMode = 'multiple';
    list.showSelectAllCheckbox = true;
    list.pageSize = 5;
    list.page = 1;
    await settle(list);
    const box = root(list).querySelector<HTMLInputElement>('.select-all')!;
    box.checked = true;
    box.dispatchEvent(new Event('change'));
    expect(list.selectedKeys).toEqual([6, 7, 8, 9, 10]);
    list.selectedKeys = [6];
    await settle(list);
    expect(
      root(list).querySelector<HTMLInputElement>('.select-all')!.indeterminate,
    ).toBe(true);
  });

  it('F13 dataset-wide select all with exclusions', async () => {
    const list = create(5);
    list.selectionMode = 'multiple';
    list.selectAllScope = 'dataset';
    list.selectionModel = 'exclude';
    list.showSelectAllCheckbox = true;
    list.totalCount = 48000;
    const dataset = vi.fn();
    list.addEventListener('selectAllDataset', dataset);
    await settle(list);
    list.selectAll();
    expect(dataset).toHaveBeenCalled();
    expect(list.selectedCount).toBe(48000);
    click(rows(list)[0]!, { ctrlKey: true });
    expect(list.selectedCount).toBe(47999);
    const descriptor = list.getSelectionDescriptor();
    expect(descriptor).toMatchObject({
      all: true,
      exceptions: [1],
      count: 47999,
    });
  });

  it('F14 limits and veto', async () => {
    expect(applyLimits([1, 2, 3], [1, 2], 0, 2)).toEqual({
      keys: [1, 2],
      limited: 'max',
    });
    expect(applyLimits([], [1], 1, 0).limited).toBe('min');
    const list = create();
    list.selectionMode = 'multiple';
    list.maxSelection = 2;
    const limit = vi.fn();
    list.addEventListener('selectionLimit', limit);
    await settle(list);
    click(rows(list)[0]!);
    click(rows(list)[1]!, { ctrlKey: true });
    click(rows(list)[2]!, { ctrlKey: true });
    expect(list.selectedKeys).toEqual([1, 2]);
    expect(limit).toHaveBeenCalled();
    list.maxSelection = 0;
    list.beforeSelectionChange = ({ proposed }) => proposed.length < 3;
    click(rows(list)[2]!, { ctrlKey: true });
    expect(list.selectedKeys).toEqual([1, 2]);
    list.beforeSelectionChange = () => [9];
    click(rows(list)[2]!, { ctrlKey: true });
    expect(list.selectedKeys).toEqual([9]);
  });

  it('F15 click, double click and target filter', async () => {
    const list = create();
    const c = vi.fn();
    const d = vi.fn();
    list.addEventListener('itemClick', c);
    list.addEventListener('itemDoubleClick', d);
    list.clickTargetFilter = (t) => !(t as HTMLElement).closest('button');
    list.itemTemplate = () => html`<button>star</button>`;
    await settle(list);
    click(rows(list)[0]!.querySelector('button')!);
    expect(c).not.toHaveBeenCalled();
    click(rows(list)[0]!);
    expect(c).toHaveBeenCalledTimes(1);
    rows(list)[1]!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(d).toHaveBeenCalledTimes(1);
    list.doubleClickSelects = true;
    list.selectionMode = 'multiple';
    rows(list)[2]!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(list.selectedKeys).toEqual([3]);
  });

  it('F16 activation versus selection', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    list.activationMode = 'double-click';
    list.itemHref = (item) => `/m/${(item as { id: number }).id}`;
    const act = vi.fn();
    list.addEventListener('itemActivate', act);
    const open = vi.spyOn(globalThis, 'open').mockReturnValue(null);
    await settle(list);
    click(rows(list)[0]!);
    expect(list.selectedKeys).toEqual([1]);
    expect(act).not.toHaveBeenCalled();
    rows(list)[0]!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(act.mock.calls[0]![0].detail.trigger).toBe('double-click');
    key(rows(list)[0]!, 'Enter');
    expect(act.mock.calls[1]![0].detail.trigger).toBe('enter');
    click(rows(list)[2]!, { ctrlKey: true });
    expect(open).toHaveBeenCalledWith('/m/3', '_blank', 'noopener');
    list.selectionMode = 'none';
    list.activationMode = 'single-click';
    click(rows(list)[1]!);
    expect(act.mock.calls[2]![0].detail.trigger).toBe('single-click');
    open.mockRestore();
  });

  it('F17 long press enters touch selection', async () => {
    vi.useFakeTimers();
    const list = create();
    list.selectionMode = 'multiple';
    list.longPressDelay = 300;
    const press = vi.fn();
    const mode = vi.fn();
    list.addEventListener('itemLongPress', press);
    list.addEventListener('touchSelectionModeChange', mode);
    await settle(list);
    const down = () =>
      Object.assign(new Event('pointerdown', { bubbles: true }), {
        pointerType: 'touch',
        clientX: 0,
        clientY: 0,
      });
    rows(list)[0]!.dispatchEvent(down());
    await vi.advanceTimersByTimeAsync(310);
    expect(press).toHaveBeenCalledTimes(1);
    expect(list.touchSelection).toBe(true);
    expect(list.selectedKeys).toEqual([1]);
    click(rows(list)[0]!);
    click(rows(list)[1]!);
    expect(list.selectedKeys).toEqual([1, 2]);
    click(rows(list)[1]!);
    click(rows(list)[0]!);
    expect(list.touchSelection).toBe(false);
    rows(list)[3]!.dispatchEvent(down());
    rows(list)[3]!.dispatchEvent(
      Object.assign(new Event('pointermove', { bubbles: true }), {
        clientX: 50,
        clientY: 0,
      }),
    );
    await vi.advanceTimersByTimeAsync(400);
    expect(press).toHaveBeenCalledTimes(1);
    expect(mode).toHaveBeenCalledTimes(2);
  });

  it('F18 context menu targets the selection', async () => {
    const list = create();
    list.selectionMode = 'multiple';
    list.renderContextMenu = ({ targetKeys }) =>
      html`menu ${targetKeys.length}`;
    const ev = vi.fn();
    list.addEventListener('itemContextMenu', ev);
    await settle(list);
    click(rows(list)[0]!);
    click(rows(list)[1]!, { ctrlKey: true });
    rows(list)[0]!.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await settle(list);
    expect(ev.mock.calls[0]![0].detail.targetKeys).toEqual([1, 2]);
    expect(root(list).querySelector('.context-menu')!.textContent).toContain(
      '2',
    );
    key(root(list).querySelector('.context-menu')!, 'Escape');
    await settle(list);
    expect(root(list).querySelector('.context-menu')).toBeNull();
    rows(list)[5]!.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    expect(list.selectedKeys).toEqual([6]);
  });

  it('F19 swipe actions open past threshold', async () => {
    const list = create();
    list.trailingSwipeActions = [{ id: 'archive', label: 'Archive' }];
    list.swipeThreshold = 40;
    const action = vi.fn();
    list.addEventListener('swipeAction', action);
    await settle(list);
    const ptr = (type: string, x: number, y = 0) =>
      Object.assign(new Event(type, { bubbles: true }), {
        pointerType: 'touch',
        clientX: x,
        clientY: y,
      });
    const row = rows(list)[0]!;
    row.dispatchEvent(ptr('pointerdown', 100));
    row.dispatchEvent(ptr('pointermove', 30));
    row.dispatchEvent(ptr('pointerup', 30));
    await settle(list);
    const button =
      root(list).querySelector<HTMLButtonElement>('.swipe button')!;
    button.click();
    expect(action.mock.calls[0]![0].detail.action).toBe('archive');
    await settle(list);
    expect(root(list).querySelector('.swipe')).toBeNull();
  });

  it('F20 range selection across unrendered rows', async () => {
    const list = create(100000);
    list.selectionMode = 'multiple';
    list.virtualize = true;
    list.viewportCount = 20;
    await settle(list);
    const t = performance.now();
    list.selectRange(10, 90000);
    list.selectAll();
    expect(list.selectedCount).toBeGreaterThan(80000);
    expect(performance.now() - t).toBeLessThan(2000);
    expect(list.scrollToKey(50000)).toBe(true);
    expect(list.scrollToKey(-5)).toBe(false);
  });

  it('F21 selection bar and announcements', async () => {
    const list = create(10);
    list.selectionMode = 'multiple';
    list.announceSelectionChanges = true;
    list.selectionBarPosition = 'sticky';
    await settle(list);
    expect(root(list).querySelector('.selection-bar')).toBeNull();
    click(rows(list)[0]!);
    await settle(list);
    expect(root(list).querySelector('.selection-bar.sticky')).not.toBeNull();
    expect(root(list).textContent).toContain('1 of 10 selected');
    list.selectionAnnouncementFormatter = ({ count, total }) =>
      `${count}/${total}!`;
    click(rows(list)[1]!, { ctrlKey: true });
    await settle(list);
    expect(root(list).textContent).toContain('2/10!');
    root(list)
      .querySelector<HTMLButtonElement>('.selection-bar button')!
      .click();
    expect(list.selectedKeys).toEqual([]);
  });
});
