import { afterEach, describe, expect, it } from 'vitest';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { runVirtualScrollerSpec } from '../../../../../apps/docs/src/lib/virtual-scroller-harness.js';
import { virtualScrollerSpecsA14 } from '../../../../../apps/docs/src/lib/virtual-scroller-specs-a14.js';

afterEach(() => document.body.replaceChildren());

describe('A14 Developer experience', () => {
  for (const spec of virtualScrollerSpecsA14) {
    it(`${spec.id} ${spec.title}`, async () => {
      expect(WarVirtualScroller.suffix).toBe('virtual-scroller');
      const s = document.body.appendChild(
        document.createElement('war-virtual-scroller'),
      );
      await s.updateComplete;
      expect(await runVirtualScrollerSpec(spec, s as never)).toBeNull();
    });
  }
});
