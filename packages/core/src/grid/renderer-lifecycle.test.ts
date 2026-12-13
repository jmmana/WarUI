import { describe, expect, it } from 'vitest';
import { GridRendererLifecycle } from './renderer-lifecycle.js';

describe('renderer lifecycle', () => {
  it('updates recycled cells with previous row id', () => {
    const seen: (string | undefined)[] = [];
    const l = new GridRendererLifecycle<number>({
      mount: () => undefined,
      update: (_h, _r, _i, p) => {
        seen.push(p);
      },
    });
    l.render('c', 'a', 1, 0);
    l.render('c', 'b', 2, 1);
    expect(seen).toEqual(['a']);
    expect(l.mounts).toBe(1);
  });
  it('non recyclable remounts', () => {
    const l = new GridRendererLifecycle<number>({
      mount: () => undefined,
      update: () => undefined,
      recyclable: false,
    });
    l.render('c', 'a', 1, 0);
    l.render('c', 'b', 2, 1);
    expect(l.mounts).toBe(2);
    expect(l.unmounts).toBe(1);
  });
  it('unmounts once per mount on destroy and isolates errors', () => {
    const errs: string[] = [];
    const l = new GridRendererLifecycle<number>(
      {
        mount: () => {
          throw new Error('x');
        },
      },
      (k) => errs.push(k),
    );
    l.render('c1', 'a', 1, 0);
    l.render('c2', 'b', 1, 1);
    l.destroy();
    l.destroy();
    expect(l.mounts).toBe(l.unmounts);
    expect(errs).toEqual(['c1', 'c2']);
  });
});
