import { describe, expect, it } from 'vitest';
import { createDiagramViewport, createDiagramViewportHistory, DiagramViewportHistory } from './index.js';

describe('DiagramViewportHistory', () => {
  it('records copies, deduplicates identical views, and navigates back and forward', () => {
    const history = createDiagramViewportHistory();
    expect(history).toBeInstanceOf(DiagramViewportHistory);
    const first = createDiagramViewport(800, 600);
    const second = { ...first, x: 20 };
    expect(history.canGoBack).toBe(false);
    expect(history.back()).toBeUndefined();
    history.record(first);
    history.record(first);
    history.record(second);
    expect(history.canGoBack).toBe(true);
    const back = history.back();
    expect(back).toEqual(first);
    back!.x = 999;
    expect(history.forward()).toEqual(second);
  });

  it('truncates forward entries, enforces history limits, and clears', () => {
    const history = new DiagramViewportHistory(2);
    const first = createDiagramViewport(100, 100);
    history.record(first);
    history.record({ ...first, x: 10 });
    history.record({ ...first, x: 20 });
    expect(history.back()?.x).toBe(10);
    history.record({ ...first, x: 30 });
    expect(history.canGoForward).toBe(false);
    expect(history.back()?.x).toBe(10);
    expect(history.back()).toBeUndefined();
    history.clear();
    expect(history.canGoBack).toBe(false);
    expect(history.canGoForward).toBe(false);
    expect(() => createDiagramViewportHistory(0)).toThrow(RangeError);
  });
});
