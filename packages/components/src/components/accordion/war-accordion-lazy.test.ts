import { afterEach, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarFeature } from '../../base/features.js';
import { WarAccordion } from './war-accordion.js';
import type { WarAccordionItem } from './war-accordion-item.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

/** Makes the next load of a feature fail, then wait for `release` on retry. */
function holdFeature(name: 'reorder' | 'sticky') {
  const feature: WarFeature = WarAccordion.features[name];
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const spy = vi
    .spyOn(feature, 'load')
    .mockRejectedValueOnce(new Error('blocked'))
    .mockImplementation(() => gate.then(real));
  return { spy, release };
}

async function mount(
  props: Partial<WarAccordion>,
): Promise<{ el: WarAccordion; item: WarAccordionItem }> {
  const el = document.createElement('war-accordion-list') as WarAccordion;
  el.items = [
    { value: 'a', header: 'A' },
    { value: 'b', header: 'B' },
  ];
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  const item = el.getItems()[0]!;
  await item.updateComplete;
  return { el, item };
}

const press = (item: WarAccordionItem, key: string) =>
  item.dispatchEvent(
    new CustomEvent('war-accordion-handle-key', {
      detail: { key },
      bubbles: true,
      composed: true,
    }),
  );

it('keeps a grab key pressed before the reorder chunk arrives, and retries a failed load', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const { spy, release } = holdFeature('reorder');
  const { item } = await mount({ reorderable: true, keyboardReorder: true });
  await vi.waitFor(() =>
    expect(warn.mock.calls.join()).toContain('failed to load'),
  );
  expect(item.grabbed).toBe(false);
  press(item, ' ');
  expect(spy).toHaveBeenCalledTimes(2);
  expect(item.grabbed).toBe(false);
  release();
  await vi.waitFor(() => expect(item.grabbed).toBe(true));
});

it('pins headings once a delayed sticky chunk arrives after a failed load', async () => {
  const { spy, release } = holdFeature('sticky');
  const { el, item } = await mount({ stickyHeaders: true });
  await el.updateComplete;
  expect(item.sticky).toBe(true);
  el.stickyOffset = 8;
  await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(2));
  expect(el.style.getPropertyValue('--war-accordion-top')).toBe('');
  release();
  await vi.waitFor(() =>
    expect(el.style.getPropertyValue('--war-accordion-top')).toBe('8px'),
  );
});
