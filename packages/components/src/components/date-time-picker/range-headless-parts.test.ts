import { describe, expect, it } from 'vitest';
import {
  applyPreset,
  cellState,
  coordinateRanges,
  createDraftModel,
  createInspector,
  createIntlAdapter,
  createPopoverState,
  createRangeContext,
  inputProps,
  mergeHandlers,
  mergeIntoChild,
  monthModel,
  resolveSlots,
  rovingTarget,
  visibleMonths,
} from './exports.js';

describe('range prop getters', () => {
  it('describes inputs and the popover trigger', () => {
    const context = createRangeContext({
      defaultValue: { start: '2026-01-02' },
    });
    expect(inputProps(context, 'start').value).toBe('2026-01-02');
    expect(inputProps(context, 'end')['aria-label']).toBe('End date');
    const popover = createPopoverState(context);
    expect(popover.triggerProps()['aria-expanded']).toBe(false);
    popover.toggle();
    expect(popover.open).toBe(true);
    popover.close();
    expect(popover.open).toBe(false);
  });

  it('marks cells inside, at the edges and during hover', () => {
    const state = { value: { start: '2026-01-10' }, hover: '2026-01-14' };
    expect(cellState('2026-01-10', state)['data-range-start']).toBe(true);
    expect(cellState('2026-01-12', state)['data-in-range']).toBe(true);
    expect(cellState('2026-01-14', state)['data-range-end']).toBe(true);
    expect(cellState('2026-01-20', state)['data-in-range']).toBeUndefined();
  });

  it('moves the roving focus with the keys', () => {
    expect(rovingTarget('2026-01-10', 'ArrowRight')).toBe('2026-01-11');
    expect(rovingTarget('2026-01-10', 'ArrowDown')).toBe('2026-01-17');
    expect(rovingTarget('2026-01-10', 'PageDown')).toBe('2026-02-10');
    expect(rovingTarget('2026-01-10', 'PageUp')).toBe('2025-12-10');
    expect(rovingTarget('2026-01-10', 'x')).toBe('2026-01-10');
  });

  it('lists months, month grids and Intl formatting', () => {
    expect(visibleMonths('2026-01-01', 3)).toEqual([
      '2026-01-01',
      '2026-02-01',
      '2026-03-01',
    ]);
    const weeks = monthModel('2026-02-01');
    expect(weeks.flat().filter(Boolean)).toHaveLength(28);
    const adapter = createIntlAdapter('en-US');
    expect(adapter.format('2026-02-01')).toContain('2026');
    expect(adapter.isValid('2026-02-30')).toBe(false);
  });

  it('applies presets and draft models', () => {
    const presets = {
      week: () => ({ start: '2026-01-01', end: '2026-01-07' }),
    };
    expect(applyPreset(presets, 'week')?.end).toBe('2026-01-07');
    expect(applyPreset(presets, 'none')).toBeUndefined();
    const draft = createDraftModel({ start: '2026-01-01' });
    draft.setDraft({ start: '2026-02-01' });
    expect(draft.dirty).toBe(true);
    draft.cancel();
    expect(draft.dirty).toBe(false);
    draft.setDraft({ start: '2026-03-01' });
    draft.apply();
    expect(draft.committed.start).toBe('2026-03-01');
  });

  it('merges handlers, slots and child props', () => {
    const calls: string[] = [];
    const handler = mergeHandlers<{ defaultPrevented?: boolean }>(
      (event) => {
        calls.push('user');
        event.defaultPrevented = true;
      },
      () => calls.push('own'),
    );
    handler({});
    expect(calls).toEqual(['user']);
    expect(resolveSlots({ a: 'x', b: 'y' }, { b: 'z' })).toEqual({
      a: 'x',
      b: 'z',
    });
    expect(
      mergeIntoChild(
        { class: 'a', id: 'own' },
        { tag: 'button', props: { class: 'b' } },
      ),
    ).toEqual({ tag: 'button', props: { class: 'a b', id: 'own' } });
  });

  it('keeps coordinated ranges apart and records events only when on', () => {
    const next = { start: '2026-01-05', end: '2026-01-10' };
    const result = coordinateRanges(
      [
        { start: '2026-01-01', end: '2026-01-06' },
        { start: '2026-02-01', end: '2026-02-03' },
      ],
      next,
    );
    expect(result.map((range) => range.start)).toEqual([
      '2026-01-05',
      '2026-02-01',
    ]);
    const inspector = createInspector(2);
    inspector.record('a', 1);
    expect(inspector.events).toHaveLength(0);
    inspector.enable();
    inspector.record('a', 1, 1);
    inspector.record('b', 2, 2);
    inspector.record('c', 3, 3);
    expect(inspector.events.map((event) => event.type)).toEqual(['b', 'c']);
  });
});
