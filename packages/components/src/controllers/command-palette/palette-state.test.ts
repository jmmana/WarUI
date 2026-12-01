import { describe, expect, it } from 'vitest';
import { clampHighlight, PaletteStateStore } from './palette-state.js';

const state = {
  query: 'open',
  page: ['settings'],
  highlight: 2,
  scrollTop: 40,
};

describe('PaletteStateStore', () => {
  it('resets everything by default', () => {
    const store = new PaletteStateStore();
    store.capture(state);
    expect(store.restore(10)).toEqual({
      query: '',
      page: [],
      highlight: 0,
      scrollTop: 0,
    });
  });

  it('preserves each part independently', () => {
    const store = new PaletteStateStore({ preserveState: { query: true } });
    store.capture(state);
    expect(store.restore(10)).toEqual({
      query: 'open',
      page: [],
      highlight: 0,
      scrollTop: 0,
    });
    store.preserveState = { page: true, highlight: true };
    store.capture(state);
    expect(store.restore(10)).toEqual({
      query: '',
      page: ['settings'],
      highlight: 2,
      scrollTop: 0,
    });
  });

  it('preserves everything with true', () => {
    const store = new PaletteStateStore({ preserveState: true });
    store.capture(state);
    expect(store.restore(10)).toEqual(state);
  });

  it('lets resetOnClose override preserveState', () => {
    const store = new PaletteStateStore({
      preserveState: true,
      resetOnClose: true,
    });
    store.capture(state);
    expect(store.restore(10).query).toBe('');
  });

  it('resets everything when reopened after the timeout', () => {
    let time = 0;
    const store = new PaletteStateStore({
      preserveState: { query: true, highlight: true, timeout: 1000 },
      now: () => time,
    });
    store.capture(state);
    time = 1000;
    expect(store.restore(10).query).toBe('open');
    store.capture(state);
    time = 2001;
    expect(store.restore(10)).toEqual({
      query: '',
      page: [],
      highlight: 0,
      scrollTop: 0,
    });
  });

  it('reset() clears saved state immediately', () => {
    const store = new PaletteStateStore({ preserveState: true });
    store.capture(state);
    store.reset();
    expect(store.restore(10).query).toBe('');
  });

  it('clamps the preserved highlight when the list shrank', () => {
    const store = new PaletteStateStore({ preserveState: true });
    store.capture(state);
    expect(store.restore(2).highlight).toBe(1);
    store.capture(state);
    expect(store.restore(0).highlight).toBe(-1);
  });

  it('computes the result count from the restored state', () => {
    const store = new PaletteStateStore({ preserveState: true });
    store.capture(state);
    const restored = store.restore((s) => (s.query === 'open' ? 1 : 10));
    expect(restored.highlight).toBe(0);
  });
});

describe('clampHighlight', () => {
  it('keeps valid indexes and clamps the rest', () => {
    expect(clampHighlight(1, 5)).toBe(1);
    expect(clampHighlight(9, 5)).toBe(4);
    expect(clampHighlight(-3, 5)).toBe(0);
    expect(clampHighlight(1, 0)).toBe(-1);
  });
});