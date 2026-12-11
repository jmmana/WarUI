import { describe, expect, it } from 'vitest';
import {
  selectAsyncSource,
  selectCollection,
  selectCreateController,
  selectDecorate,
  selectDedupe,
  selectDefaultKeymap,
  selectDefinePlugin,
  selectFilterStrategies,
  selectGridMove,
  selectLimit,
  selectMergeProps,
  selectOwnPositioning,
  selectPartProps,
  selectPinFirst,
  selectPipeline,
  selectRenderOptions,
  selectRenderValue,
  selectResolveKey,
  selectResolveSlots,
  selectSortBy,
  selectUseSelector,
  selectValidateComposition,
} from './select-headless.js';

const fruit = ['Apple', 'Banana', 'Cherry'];

describe('WarSelect headless', () => {
  it('manages state, controlled slices and change events', () => {
    const changes: unknown[] = [];
    const c = selectCreateController({
      items: fruit,
      onStateChange: (x) => changes.push(x),
    });
    c.open();
    c.move(1);
    c.selectItem(1);
    expect(c.getSnapshot()).toMatchObject({
      selectedItem: 'Banana',
      isOpen: false,
    });
    expect(changes[0]).toEqual({
      type: 'open',
      changes: { isOpen: true, highlightedIndex: 0 },
    });
    const ctrl = selectCreateController({
      items: fruit,
      controlled: { isOpen: true },
    });
    ctrl.close();
    expect(ctrl.getSnapshot().isOpen).toBe(true);
  });

  it('intercepts with a state reducer and filters by input', () => {
    const c = selectCreateController({
      items: fruit,
      stateReducer: (s, p) =>
        p.type === 'select'
          ? { ...s, ...p.changes, isOpen: true }
          : { ...s, ...p.changes },
    });
    c.selectItem(0);
    expect(c.getSnapshot().isOpen).toBe(true);
    c.setInputValue('an');
    expect(c.visible().map((v) => v.item)).toEqual(['Banana']);
    expect(selectFilterStrategies.diacritic?.('Árbol', 'arb')).toEqual([
      [0, 3],
    ]);
    expect(selectFilterStrategies.startsWith?.('Banana', 'an')).toBeNull();
    expect(selectFilterStrategies.wordPrefix?.('New York', 'yo')).toEqual([
      [4, 6],
    ]);
  });

  it('runs plugins in order and pipelines data', () => {
    const log: string[] = [];
    const a = selectDefinePlugin<string>({
      name: 'a',
      order: 2,
      open: () => log.push('a'),
    });
    const b = selectDefinePlugin<string>({
      name: 'b',
      order: 1,
      init: () => log.push('init-b'),
      open: () => log.push('b'),
    });
    const c = selectCreateController({ items: fruit, plugins: [a, b] });
    c.open();
    c.destroy();
    expect(log).toEqual(['init-b', 'b', 'a']);
    const run = selectPipeline<string>(
      selectDedupe((x) => x),
      selectSortBy((x) => x),
      selectPinFirst((x) => x === 'c'),
      selectLimit(3),
    );
    expect(run(['b', 'a', 'b', 'c', 'd'])).toEqual(['c', 'a', 'b']);
  });

  it('merges props and resolves slots', () => {
    const calls: string[] = [];
    const merged = selectMergeProps(
      { onClick: () => calls.push('internal'), id: 'i' },
      {
        onClick: (e: { preventInternal?: boolean }) => {
          calls.push('user');
          e.preventInternal = true;
        },
        id: 'u',
      },
    );
    (merged.onClick as (e: object) => void)({});
    expect(calls).toEqual(['user']);
    expect(merged.id).toBe('u');
    const both = selectMergeProps(
      { onClick: () => calls.push('i2') },
      { onClick: () => calls.push('u2') },
    );
    (both.onClick as (e: object) => void)({});
    expect(calls.slice(1)).toEqual(['u2', 'i2']);
    expect(
      selectResolveSlots(
        { option: 'li' },
        { option: 'my-option' },
        { option: { class: 'x' } },
      ).option,
    ).toEqual({ component: 'my-option', props: { class: 'x' } });
  });

  it('renders options and values, collections and async sources', async () => {
    const c = selectCreateController({ items: fruit });
    c.selectItem(2);
    expect(
      selectRenderOptions(c, (i, s) => `${i}${s.selected ? '*' : ''}`),
    ).toEqual(['Apple', 'Banana', 'Cherry*']);
    expect(selectRenderValue([], String)).toBe('Select');
    expect(selectRenderValue(['a', 'b', 'c'], String)).toBe('3 selected');
    expect(
      selectCollection({ children: [{ value: 'a', label: 'A' }] }).size,
    ).toBe(1);
    expect(
      selectCollection({ items: [{ id: 1 }] }, (x) => String(x.id)).at(0)?.key,
    ).toBe('1');
    let release: (v: string[]) => void = () => undefined;
    const src = selectAsyncSource<string>((q) =>
      q === 'slow' ? new Promise((r) => (release = r)) : Promise.resolve([q]),
    );
    const slow = src.search('slow');
    const fast = await src.search('fast');
    release(['late']);
    expect((await slow).stale).toBe(true);
    expect(fast.items).toEqual(['fast']);
    expect((await src.search('fast')).items).toEqual(['fast']);
  });

  it('handles keymaps, grids, positioning and validation', () => {
    expect(
      selectResolveKey(
        selectDefaultKeymap,
        { 'Ctrl+a': 'selectAll' },
        { key: 'a', ctrlKey: true },
      ),
    ).toBe('selectAll');
    expect(
      selectResolveKey(selectDefaultKeymap, {}, { key: 'ArrowDown' }),
    ).toBe('next');
    expect(selectGridMove(1, 'ArrowDown', 3, 9)).toBe(4);
    expect(selectGridMove(0, 'ArrowLeft', 3, 9)).toBe(0);
    const shown: string[] = [];
    const pos = selectOwnPositioning({
      show: (a) => shown.push(a),
      hide: () => shown.push('hide'),
    });
    pos.open('trigger-1');
    expect(pos.outsideClick()).toBe('trigger-1');
    expect(selectDecorate('Ana', [(l) => `${l} (new)`, (l) => `* ${l}`])).toBe(
      '* Ana (new)',
    );
    const c = selectCreateController({ items: fruit });
    let n = 0;
    selectUseSelector(
      c,
      (s) => s.isOpen,
      () => (n += 1),
    );
    c.highlightIndex(1);
    c.open();
    expect(n).toBe(1);
    expect(c.getOptionProps(1)['aria-posinset']).toBe(2);
    expect(selectPartProps('Tag', c)).toMatchObject({ role: 'listitem' });
    expect(
      selectValidateComposition([
        { part: 'Listbox', props: { id: 'x' } },
        { part: 'Option', props: { id: 'x', role: 'button' } },
      ]),
    ).toEqual(['Missing label', 'Duplicate id x', 'Option role overridden']);
  });
});
