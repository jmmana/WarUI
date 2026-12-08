import { describe, expect, it } from 'vitest';
import { createDiagramCommandStack, DiagramCommandStack } from './index.js';
import type { DiagramCommand } from './index.js';

function increment(value: { current: number }, amount: number, label: string): DiagramCommand {
  return {
    label,
    execute: () => { value.current += amount; },
    undo: () => { value.current -= amount; },
  };
}

describe('DiagramCommandStack', () => {
  it('executes, undoes, redoes, and exposes command state', () => {
    const value = { current: 0 };
    const stack = createDiagramCommandStack();
    expect(stack).toBeInstanceOf(DiagramCommandStack);
    expect(stack.canUndo).toBe(false);
    expect(stack.canRedo).toBe(false);
    stack.execute(increment(value, 2, 'Add two'));
    expect(value.current).toBe(2);
    expect(stack.undoLabel).toBe('Add two');
    expect(stack.undo()).toBe(true);
    expect(value.current).toBe(0);
    expect(stack.canRedo).toBe(true);
    expect(stack.redo()).toBe(true);
    expect(value.current).toBe(2);
    expect(stack.redo()).toBe(false);
  });

  it('drops the redo branch after a new command and enforces the history limit', () => {
    const value = { current: 0 };
    const stack = new DiagramCommandStack({ limit: 2 });
    stack.execute(increment(value, 1, 'one'));
    stack.execute(increment(value, 1, 'two'));
    stack.undo();
    stack.execute(increment(value, 4, 'four'));
    expect(stack.canRedo).toBe(false);
    stack.execute(increment(value, 8, 'eight'));
    stack.execute(increment(value, 16, 'sixteen'));
    stack.undo();
    stack.undo();
    expect(value.current).toBe(5);
    expect(stack.undo()).toBe(false);
  });

  it('clears history and rejects invalid limits', () => {
    const stack = new DiagramCommandStack();
    expect(() => createDiagramCommandStack({ limit: 0 })).toThrow(RangeError);
    expect(() => new DiagramCommandStack({ limit: 1.5 })).toThrow(RangeError);
    stack.execute(increment({ current: 0 }, 1, 'one'));
    stack.clear();
    expect(stack.canUndo).toBe(false);
    expect(stack.canRedo).toBe(false);
  });
});
