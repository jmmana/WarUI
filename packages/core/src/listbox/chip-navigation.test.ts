import { describe, expect, it } from 'vitest';
import { chipNavigate, focusAfterRemoval } from './chip-navigation.js';

describe('chipNavigate from the input', () => {
  it('ArrowLeft at caret 0 focuses the last chip', () => {
    expect(
      chipNavigate({ focus: 'input', count: 2, caretAtStart: true }, 'ArrowLeft'),
    ).toEqual({ type: 'focus', focus: 1 });
  });

  it('does nothing when the caret is not at 0 or there are no chips', () => {
    expect(
      chipNavigate({ focus: 'input', count: 2, caretAtStart: false }, 'ArrowLeft'),
    ).toBeNull();
    expect(
      chipNavigate({ focus: 'input', count: 0, caretAtStart: true }, 'ArrowLeft'),
    ).toBeNull();
    expect(
      chipNavigate({ focus: 'input', count: 2, caretAtStart: true }, 'ArrowRight'),
    ).toBeNull();
  });

  it('Backspace on an empty term removes the last chip only when enabled', () => {
    const state = {
      focus: 'input' as const,
      count: 2,
      caretAtStart: true,
      termEmpty: true,
    };
    expect(chipNavigate(state, 'Backspace')).toBeNull();
    expect(chipNavigate(state, 'Backspace', { backspaceRemovesLast: true })).toEqual({
      type: 'remove',
      index: 1,
      focus: 'input',
    });
    expect(
      chipNavigate({ ...state, termEmpty: false }, 'Backspace', {
        backspaceRemovesLast: true,
      }),
    ).toBeNull();
  });
});

describe('chipNavigate on a chip', () => {
  it('moves between chips without wrapping and returns to the input', () => {
    expect(chipNavigate({ focus: 1, count: 3 }, 'ArrowLeft')).toEqual({
      type: 'focus',
      focus: 0,
    });
    expect(chipNavigate({ focus: 0, count: 3 }, 'ArrowLeft')).toEqual({
      type: 'focus',
      focus: 0,
    });
    expect(chipNavigate({ focus: 1, count: 3 }, 'ArrowRight')).toEqual({
      type: 'focus',
      focus: 2,
    });
    expect(chipNavigate({ focus: 2, count: 3 }, 'ArrowRight')).toEqual({
      type: 'focus',
      focus: 'input',
    });
  });

  it('removes with Backspace and Delete and reports the next focus', () => {
    expect(chipNavigate({ focus: 1, count: 2 }, 'Delete')).toEqual({
      type: 'remove',
      index: 1,
      focus: 0,
    });
    expect(chipNavigate({ focus: 0, count: 1 }, 'Backspace')).toEqual({
      type: 'remove',
      index: 0,
      focus: 'input',
    });
  });

  it('ignores other keys and stale focus', () => {
    expect(chipNavigate({ focus: 0, count: 2 }, 'a')).toBeNull();
    expect(chipNavigate({ focus: 5, count: 2 }, 'Backspace')).toBeNull();
    expect(chipNavigate({ focus: -1, count: 2 }, 'Backspace')).toBeNull();
  });
});

describe('RTL mirroring', () => {
  const rtl = { rtl: true };
  it('mirrors the arrows from the input', () => {
    const state = { focus: 'input' as const, count: 2, caretAtStart: true };
    expect(chipNavigate(state, 'ArrowRight', rtl)).toEqual({
      type: 'focus',
      focus: 1,
    });
    expect(chipNavigate(state, 'ArrowLeft', rtl)).toBeNull();
  });

  it('mirrors the arrows between chips', () => {
    expect(chipNavigate({ focus: 1, count: 3 }, 'ArrowRight', rtl)).toEqual({
      type: 'focus',
      focus: 0,
    });
    expect(chipNavigate({ focus: 1, count: 3 }, 'ArrowLeft', rtl)).toEqual({
      type: 'focus',
      focus: 2,
    });
    expect(chipNavigate({ focus: 2, count: 3 }, 'ArrowLeft', rtl)).toEqual({
      type: 'focus',
      focus: 'input',
    });
  });
});

describe('focusAfterRemoval', () => {
  it('prefers the previous chip, then the next, then the input', () => {
    expect(focusAfterRemoval(2, 3)).toBe(1);
    expect(focusAfterRemoval(1, 3)).toBe(0);
    expect(focusAfterRemoval(0, 3)).toBe(0);
    expect(focusAfterRemoval(0, 1)).toBe('input');
  });

  it('supports rapid repeated Backspace on chips until the input', () => {
    let count = 3;
    let focus: number | 'input' = 2;
    const visited: (number | 'input')[] = [];
    while (focus !== 'input') {
      const result = chipNavigate({ focus, count }, 'Backspace');
      if (result?.type !== 'remove') throw new Error('expected a removal');
      count--;
      focus = result.focus;
      visited.push(focus);
    }
    expect(visited).toEqual([1, 0, 'input']);
    expect(count).toBe(0);
  });
});