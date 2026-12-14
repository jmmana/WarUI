import { describe, expect, it } from 'vitest';
import {
  createGridSliceStore,
  gridSubscribe,
} from './react-compiler-subscribe.js';

describe('grid subscribe', () => {
  it('shows the new order immediately after sorting', () => {
    const s = createGridSliceStore({ order: ['b', 'a'], other: 0 });
    let seen: string[] = [];
    gridSubscribe(
      s,
      (x) => x.order,
      (v) => (seen = v),
    );
    s.setState({ order: ['a', 'b'] });
    expect(seen).toEqual(['a', 'b']);
  });
  it('unrelated slices do not re-render', () => {
    const s = createGridSliceStore({ order: ['a'], other: 0 });
    const sub = gridSubscribe(
      s,
      (x) => x.order,
      () => undefined,
    );
    s.setState({ other: 1 });
    s.setState({ other: 2 });
    expect(sub.renders()).toBe(1);
  });
  it('unsubscribe stops notifications', () => {
    const s = createGridSliceStore({ order: ['a'] });
    const sub = gridSubscribe(
      s,
      (x) => x.order,
      () => undefined,
    );
    sub.unsubscribe();
    s.setState({ order: ['z'] });
    expect(sub.renders()).toBe(1);
    expect(s.listenerCount).toBe(0);
  });
});
