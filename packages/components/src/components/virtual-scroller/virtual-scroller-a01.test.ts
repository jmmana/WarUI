import { afterEach, describe, expect, it } from 'vitest';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { runVirtualScrollerSpec } from '../../../../../apps/docs/src/lib/virtual-scroller-harness.js';
import { virtualScrollerSpecsA01 } from '../../../../../apps/docs/src/lib/virtual-scroller-specs-a01.js';

afterEach(() => document.body.replaceChildren());

describe('A01 Core Virtualization Engine', () => {
  for (const spec of virtualScrollerSpecsA01) {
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
