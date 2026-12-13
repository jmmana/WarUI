import { describe, expect, it } from 'vitest';
import { createSvelteGrid, gridWritable } from './svelte-adapter.js';

describe('svelte adapter', () => {
  it('reactive rows update once per change', () => {
    const s = gridWritable([1]);
    const g = createSvelteGrid(s, { hasDom: true });
    g.mount();
    s.set([1, 2]);
    expect(g.rows).toEqual([1, 2]);
    expect(g.applies).toBe(2);
  });
  it('ssr never touches the DOM and hydration mounts one grid', () => {
    const s = gridWritable([1]);
    const ssr = createSvelteGrid(s, { hasDom: false });
    ssr.mount();
    expect(ssr.mounted).toBe(0);
    const g = createSvelteGrid(s, { hasDom: true });
    g.mount();
    g.mount();
    expect(g.mounted).toBe(1);
  });
  it('recycled editors release state', () => {
    let destroyed = 0;
    const g = createSvelteGrid(gridWritable([1]), { hasDom: true });
    g.openEditor(3, { destroy: () => destroyed++ });
    g.recycle(3);
    expect(destroyed).toBe(1);
    expect(g.editorCount).toBe(0);
  });
});
