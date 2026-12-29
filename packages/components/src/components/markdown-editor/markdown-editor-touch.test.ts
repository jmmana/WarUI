// MARK-A27: what the editor does under a finger.
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import { mdMake, mdPart, mdRecord } from './md-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('the split divider under a finger (MARK-A27-F02)', () => {
  it.each(['pointercancel', 'lostpointercapture'])(
    'keeps the ratio and ends the drag on %s',
    async (end) => {
      const el = await mdMake({ defaultValue: 'a', mode: 'split' });
      const divider = mdPart(el, '.divider')!;
      divider.setPointerCapture = () => {};
      const changes = mdRecord(el, 'war-splitratiochange');
      const send = (type: string, init: PointerEventInit = {}) =>
        divider.dispatchEvent(
          new PointerEvent(type, { pointerId: 1, bubbles: true, ...init }),
        );
      send('pointerdown');
      send(end);
      send('pointermove', { clientX: 1, clientY: 1 });
      expect(el.currentSplitRatio).toBe(0.5);
      expect(changes).toHaveLength(1);
    },
  );
});
