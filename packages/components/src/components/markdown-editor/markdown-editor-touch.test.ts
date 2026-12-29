// MARK-A27: what the editor does under a finger.
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import { mdMake, mdPart, mdRecord, mdTextarea } from './md-test-kit.js';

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

describe('a divider drag that ends normally (MARK-A27-F02)', () => {
  it('reports the ratio once for pointerup and the capture it loses', async () => {
    const el = await mdMake({ defaultValue: 'a', mode: 'split' });
    const divider = mdPart(el, '.divider')!;
    divider.setPointerCapture = () => {};
    const changes = mdRecord(el, 'war-splitratiochange');
    const saves = mdRecord(el, 'war-viewstatechange');
    for (const type of ['pointerdown', 'pointerup', 'lostpointercapture'])
      divider.dispatchEvent(
        new PointerEvent(type, { pointerId: 1, bubbles: true }),
      );
    expect(changes).toHaveLength(1);
    expect(saves).toHaveLength(1);
  });
});

describe('the phone keyboard (MARK-A27-F07)', () => {
  const TEXT = 'Some prose\n\n```js\nconst a = 1;\n```\n';
  const hints = (area: HTMLTextAreaElement) =>
    ['autocapitalize', 'autocorrect'].map((name) => area.getAttribute(name));

  function moveTo(el: Awaited<ReturnType<typeof mdMake>>, at: number) {
    const area = mdTextarea(el);
    area.setSelectionRange(at, at);
    area.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    return area;
  }

  it('turns both off inside a code fence and back on after it', async () => {
    const el = await mdMake({ defaultValue: TEXT });
    expect(hints(moveTo(el, TEXT.indexOf('const')))).toEqual(['off', 'off']);
    expect(hints(moveTo(el, 2))).toEqual(['sentences', 'on']);
  });

  it('takes the prose values from the host attributes', async () => {
    const el = await mdMake({ defaultValue: TEXT });
    el.setAttribute('autocapitalize', 'words');
    el.setAttribute('autocorrect', 'off');
    await Promise.resolve();
    expect(hints(mdTextarea(el))).toEqual(['words', 'off']);
  });
});
