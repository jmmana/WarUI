import { afterEach, expect, test } from 'vitest';
import { WarDataPager } from './war-data-pager.js';
import {
  runDataPagerMountCycles,
  windowDataPages,
  WAR_DATA_PAGER_REFERENCE_STATES,
} from './data-pager-perf.js';

async function make(
  attrs: Record<string, string> = {},
  props: Record<string, unknown> = {},
): Promise<WarDataPager> {
  const el = new WarDataPager();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const find = (el: WarDataPager, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
afterEach(() => {
  document.body.replaceChildren();
});

test('DATAP-A09-F01 reports render cost', async () => {
  let now = 0;
  const el = await make({ total: '95' }, { clock: () => (now += 1) });
  expect(el.diagnostics().withinBudget).toBe(true);
});

test('DATAP-A09-F02 windows very large page counts', async () => {
  const { pages, omitted } = windowDataPages(100000, 500, 20);
  expect(pages).toHaveLength(20);
  expect(pages).toContain(500);
  expect(omitted).toBe(99980);
  const el = await make({
    total: '1000000',
    variant: 'select',
    'max-options': '20',
  });
  expect(el.shadowRoot!.querySelectorAll('option').length).toBeLessThan(40);
});

test('DATAP-A09-F03 pauses and resumes repainting', async () => {
  const el = await make({ total: '95' });
  el.pause();
  await el.patch({ page: 3 });
  expect(find(el, '[part="current"]')!.textContent).toBe('1');
  el.resume();
  await el.updateComplete;
  expect(find(el, '[part="current"]')!.textContent).toBe('3');
});

test('DATAP-A09-F04 leaves nothing behind', async () => {
  const box = document.createElement('div');
  document.body.append(box);
  const result = runDataPagerMountCycles(box, 20);
  expect(result.leftoverNodes).toBe(0);
  expect(result.leftoverObservers).toBe(0);
  const el = await make();
  el.destroy();
  expect(el.isConnected).toBe(false);
});

test('DATAP-A09-F05 skips off-screen work', async () => {
  const el = await make({ 'lazy-parts': '' });
  expect(el.lazyParts).toBe(true);
});

test('DATAP-A09-F06 renders optional features only when used', async () => {
  const el = await make({ total: '95' });
  expect(find(el, '[part="tooltip"], [part="export"]')).toBeNull();
});

test('DATAP-A09-F07 shows an error and recovers', async () => {
  const el = await make({ total: '95', error: 'boom' });
  expect(el.errorState?.message).toBe('boom');
  el.retry();
  expect(el.errorState).toBeUndefined();
});

test('DATAP-A09-F08 shows empty, loading and invalid states', async () => {
  const el = await make({ total: '-5' });
  expect(el.invalid).toBe(true);
  expect(find(el, '[part="invalid"]')).not.toBeNull();
});

test('DATAP-A09-F09 keeps a minimum size', async () => {
  const el = await make({ 'min-size': '240', 'resize-mode': 'none' });
  expect(el.style.getPropertyValue('min-inline-size')).toBe('240px');
});

test('DATAP-A09-F10 offers stable selectors', async () => {
  const el = await make({ total: '95', 'data-testid': 'orders' });
  expect(find(el, '[data-testid="orders-next"]')).not.toBeNull();
  expect(el.getState().page).toBe(1);
});

test('DATAP-A09-F11 uses a fake clock', async () => {
  const el = await make(
    { total: '95', 'updated-at': 'now', 'time-zone': 'UTC', locale: 'en' },
    { clock: () => 0 },
  );
  expect(find(el, '[part="updated"]')!.textContent).toContain('1970');
});

test('DATAP-A09-F12 lists reference states', async () => {
  for (const attrs of Object.values(WAR_DATA_PAGER_REFERENCE_STATES))
    expect(
      (await make({ ...attrs })).shadowRoot!.querySelector('nav'),
    ).not.toBe(null);
});
