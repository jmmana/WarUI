import { expect, it, vi } from 'vitest';
import { syncMeasure } from './virtualmeasure.js';

it('a drawn row is measured into the offsets when the list asks for it, and only with dynamic sizes', async () => {
  const host = document.createElement('div');
  host.attachShadow({ mode: 'open' }).innerHTML =
    '<div class="items"><div data-war-row data-key="2"></div></div>';
  const row = host.shadowRoot!.querySelector('[data-war-row]')!;
  row.getBoundingClientRect = () => ({ height: 90 }) as DOMRect;
  const published = vi.fn<(key: string | number) => number>(() => 1);
  const events: unknown[] = [];
  const view = Object.assign(host, {
    virtualization: { itemSize: 'dynamic' as const },
    visibleKeys: () => [1, 2, 3],
    getItemByKey: () => undefined,
    emit: (_: string, detail: unknown) => events.push(detail),
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(),
    measureItem: published,
  });
  syncMeasure(view);
  await view.updateComplete;
  expect(view.measureItem(2)).toBe(90);
  expect(events).toEqual([{ key: 2, height: 90, previous: 40 }]);
  expect(published).not.toHaveBeenCalled();
  Object.assign(view, { virtualization: { itemSize: 40 } });
  expect(view.measureItem(2)).toBe(1);
});
