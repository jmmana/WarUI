import { describe, expect, it, vi } from 'vitest';
import {
  auditPackage,
  bananaBinding,
  changedKeys,
  createComputed,
  createControllable,
  createDataList,
  createFormField,
  createHeadlessList,
  createHistoryAdapter,
  createListApi,
  createSignal,
  createStoreBinding,
  createTwoWayBinding,
  defineOnce,
  itemContext,
  normalizeEvent,
  parseListState,
  renderListToString,
  restoreSnapshot,
  runMatrix,
  serializeSnapshot,
  serializeListState,
  themeCss,
  validateSelection,
} from './framework.js';

const rows = [
  { id: 1, name: 'Ada' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Cy' },
];

describe('A13 core and element', () => {
  it('F01 mounts, notifies, merges and destroys', () => {
    const warn = vi.fn();
    const core = createDataList({
      items: [...rows, { id: 1, name: 'Dup' }],
      warn,
    });
    expect(warn).toHaveBeenCalledOnce();
    const host = document.createElement('div');
    core.mount(host);
    core.mount(host);
    expect(host.children).toHaveLength(1);
    const seen = vi.fn();
    const off = core.subscribe(seen);
    core.setState({ filter: 'a' });
    core.setState({ filter: 'a' });
    expect(seen).toHaveBeenCalledOnce();
    expect(core.getState().page).toBe(1);
    off();
    core.setState({ page: 2 });
    expect(seen).toHaveBeenCalledOnce();
    core.destroy();
    expect(host.children).toHaveLength(0);
    core.setState({ page: 5 });
    expect(core.getState().page).toBe(2);
  });
  it('F02 guards double definition', () => {
    const define = vi.fn();
    const registry = {
      get: vi
        .fn()
        .mockReturnValueOnce(undefined)
        .mockReturnValue(class {}),
      define,
    };
    expect(defineOnce(registry, 'x-a', class extends HTMLElement {})).toBe(
      true,
    );
    expect(defineOnce(registry, 'x-a', class extends HTMLElement {})).toBe(
      false,
    );
    expect(define).toHaveBeenCalledOnce();
  });
  it('F03 controlled rejects, uncontrolled accepts', () => {
    const onChange = vi.fn();
    const free = createControllable({ defaultValue: 1, onChange });
    free.set(2);
    expect(free.get()).toBe(2);
    const fixed = createControllable({ value: 1, defaultValue: 0, onChange });
    fixed.set(5);
    expect(fixed.get()).toBe(1);
    expect(fixed.controlled).toBe(true);
    fixed.sync(5);
    expect(fixed.get()).toBe(5);
  });
  it('F04 headless prop getters merge handlers', () => {
    const list = createHeadlessList({ items: rows, selectionMode: 'multiple' });
    const user = vi.fn();
    list.getItemProps(0, { onClick: user }).onClick({});
    expect(user).toHaveBeenCalled();
    expect(list.state.selection).toEqual([1]);
    list.getListProps().onKeyDown({ key: 'ArrowDown' });
    expect(list.state.active).toBe(1);
    list.actions.setFilter('b');
    expect(list.visible()).toHaveLength(1);
    list.actions.sortBy('name');
    expect(list.getListProps()['aria-multiselectable']).toBe('true');
  });
  it('F05 two-way binding does not loop', () => {
    const binding = createTwoWayBinding<number[]>(
      [],
      (a, b) => a.join() === b.join(),
    );
    const seen = vi.fn();
    binding.onUpdate(seen);
    expect(binding.setExternal([1])).toBe(true);
    expect(binding.setFromList([1])).toBe(false);
    expect(binding.setFromList([2])).toBe(true);
    expect(seen).toHaveBeenCalledTimes(1);
  });
  it('F06 banana-box names', () => {
    expect(bananaBinding('selection')).toEqual({
      input: 'selection',
      output: 'selectionChange',
    });
  });
  it('F07 signals and computed', () => {
    const selection = createSignal<number[]>([]);
    const total = createComputed([selection], () => selection().length * 10);
    selection.set([1, 2]);
    expect(total()).toBe(20);
  });
  it('F09 changed keys only', () => {
    const next = rows.map((r) => (r.id === 2 ? { ...r, name: 'Bo' } : r));
    expect(changedKeys(rows, next)).toEqual([2]);
  });
  it('F10 same context everywhere', () => {
    expect(itemContext(rows[0]!, 0, [1], 0, (r) => r.id)).toEqual({
      item: rows[0],
      index: 0,
      selected: true,
      active: true,
    });
  });
  it('F11 api scrolls then focuses', () => {
    const calls: string[] = [];
    const api = createListApi({
      scrollToKey: (k, a) => calls.push(`scroll:${String(k)}:${a}`),
      focusKey: (k) => calls.push(`focus:${String(k)}`),
      selectAll: () => calls.push('all'),
      clearSelection: () => calls.push('clear'),
      refresh: () => calls.push('refresh'),
      getState: () => ({}),
    });
    api.scrollToItem(3, 'center');
    expect(calls).toEqual(['scroll:3:center', 'focus:3']);
  });
  it('F12 normalized events', () => {
    const e = normalizeEvent(
      'vue',
      'selectionChange',
      { value: [1], previousValue: [] },
      true,
    );
    expect(e.name).toBe('update:selection');
    e.preventDefault();
    expect(e.defaultPrevented).toBe(true);
    expect(
      normalizeEvent('react', 'sortChange', { value: 1, previousValue: 0 })
        .name,
    ).toBe('onSortChange');
  });
  it('F13 form validity', () => {
    expect(validateSelection(0, { required: true }).flags.valueMissing).toBe(
      true,
    );
    expect(validateSelection(1, { minSelected: 2 }).flags.rangeUnderflow).toBe(
      true,
    );
    expect(validateSelection(3, { maxSelected: 2 }).message).toMatch(
      /at most 2/,
    );
    const field = createFormField({ minSelected: 1 });
    field.setValue([1, 2]);
    field.blur();
    expect(field.snapshot()).toMatchObject({
      valid: true,
      dirty: true,
      touched: true,
    });
    field.setDisabled(true);
    field.setValue([9]);
    expect(field.formValue()).toBe('1,2');
    field.reset();
    expect(field.snapshot().touched).toBe(false);
  });
  it('F14 url state and debounce', () => {
    const q = serializeListState(
      { page: 2, filter: 'a b', selection: ['1', '2'] },
      { prefix: 'l_' },
    );
    expect(parseListState(q, { prefix: 'l_' })).toEqual({
      page: 2,
      filter: 'a b',
      selection: ['1', '2'],
    });
    expect(parseListState('page=0')).toEqual({});
    const history = { push: vi.fn(), replace: vi.fn() };
    const pending: (() => void)[] = [];
    const adapter = createHistoryAdapter(history, {
      debounceMs: 100,
      schedule: (run) => pending.push(run) - 1,
      cancel: (h) => {
        pending[h as number] = () => undefined;
      },
    });
    adapter.update({ filter: 'a' }, false);
    adapter.update({ filter: 'ab' }, false);
    pending.forEach((run) => run());
    expect(history.push).toHaveBeenCalledTimes(1);
    expect(history.push).toHaveBeenCalledWith('filter=ab');
    const replace = createHistoryAdapter(history, { mode: 'replace' });
    replace.update({ page: 3 });
    expect(history.replace).toHaveBeenCalledWith('page=3');
  });
  it('F15 SSR markup is escaped and ARIA complete', () => {
    const html = renderListToString([{ id: 1, name: '<b>' }], {
      selectable: true,
      idPrefix: 'p',
    });
    expect(html).toContain('role="listbox"');
    expect(html).toContain('role="option"');
    expect(html).not.toContain('<b>');
    expect(html).toContain('id="p-1"');
  });
  it('F16 snapshot round trip and staleness', () => {
    const json = serializeSnapshot(rows, { page: 2 }, 1000);
    expect(restoreSnapshot(json, 500, 1200)?.stale).toBe(false);
    expect(restoreSnapshot(json, 500, 2000)?.stale).toBe(true);
    expect(restoreSnapshot(json)?.state.page).toBe(2);
    expect(restoreSnapshot('nope')).toBeUndefined();
  });
  it('F17 store undo and redo', () => {
    const store = createStoreBinding(0, (s, a) => s + Number(a.payload));
    store.dispatch({ type: 'add', payload: 2 });
    store.dispatch({ type: 'add', payload: 3 });
    expect(store.undo()).toBe(true);
    expect(store.getState()).toBe(2);
    expect(store.redo()).toBe(true);
    expect(store.getState()).toBe(5);
    expect(store.redo()).toBe(false);
    expect(store.log).toHaveLength(2);
  });
  it('F18 theme css', () => {
    expect(themeCss({ '--war-list-gap': '4px' })).toContain(
      '--war-list-gap: 4px;',
    );
    expect(themeCss({}, true)).toContain('::part(item)');
  });
  it('F19 audit flags problems', () => {
    expect(auditPackage({ sideEffects: false, exports: { '.': {} } }).ok).toBe(
      true,
    );
    const bad = auditPackage({
      dependencies: { 'sentry-sdk': '1', a: '1', b: '1' },
    });
    expect(bad.ok).toBe(false);
    expect(bad.findings.length).toBe(4);
  });
  it('F20 conformance matrix with fault injection', () => {
    const make = (broken: boolean) => () => {
      let selection: unknown[] = [];
      return {
        name: broken ? 'broken' : 'ok',
        select: (k: unknown) => {
          selection = broken ? [] : [k];
        },
        sortBy: () => undefined,
        setFilter: () => undefined,
        snapshot: () => ({ selection }),
      };
    };
    const results = runMatrix(
      [make(false), make(true)],
      [
        {
          name: 'select',
          run: (a) => a.select(1),
          expected: { selection: [1] },
        },
      ],
    );
    expect(results.map((r) => r.passed)).toEqual([true, false]);
    expect(results[1]!.diff[0]!.key).toBe('selection');
  });
});
