import { afterEach, describe, expect, it } from 'vitest';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { setVirtualScrollerBuiltInTexts } from './virtual-scroller-a11y.js';
import { texts } from './features/translations.js';
import { runVirtualScrollerSpec } from '../../../../../apps/docs/src/lib/virtual-scroller-harness.js';
import { virtualScrollerSpecsA09 } from '../../../../../apps/docs/src/lib/virtual-scroller-specs-a09.js';

// A09-F09 reads Arabic and Russian texts right after it sets the locale.
setVirtualScrollerBuiltInTexts(texts);

afterEach(() => document.body.replaceChildren());

describe('A09 Internationalization and RTL', () => {
  for (const spec of virtualScrollerSpecsA09) {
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
