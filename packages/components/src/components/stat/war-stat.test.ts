import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import { es } from '@warlockcode/warui-core/i18n/messages/stat';
import './full.js';
import type { WarStat } from './war-stat.js';

async function mount(props: Partial<WarStat> = {}, html = '<war-stat></war-stat>') {
  document.body.innerHTML = html;
  const element = document.body.querySelector('war-stat')!;
  Object.assign(element, props);
  await element.updateComplete;
  return element;
}
const text = (element: WarStat, part: string) =>
  element
    .shadowRoot!.querySelector(`[part~="${part}"]`)
    ?.textContent?.replace(/\s+/g, ' ')
    .trim();
const delta = (element: WarStat) =>
  element.shadowRoot!.querySelector<HTMLElement>('[part~="delta"]');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-stat', () => {
  it('shows the label and a locale-formatted value, numeric text included', async () => {
    const element = await mount({ label: 'Sales', value: '1234567.5' });
    expect(text(element, 'label')).toBe('Sales');
    expect(text(element, 'value')).toBe('1,234,567.5');
    element.setAttribute('lang', 'de');
    await vi.waitFor(() =>
      expect(text(element, 'value')).toBe('1.234.567,5'),
    );
    expect(delta(element)).toBeNull();
  });

  it('keeps other text and shows a dash without a value', async () => {
    const element = await mount({ value: 'n/a' });
    expect(text(element, 'value')).toBe('n/a');
    element.value = null;
    await element.updateComplete;
    expect(text(element, 'value')).toBe('—');
  });

  it('computes the change from the previous value with icon and text', async () => {
    const element = await mount({ value: 112, previous: 100 });
    expect(text(element, 'delta')).toBe('Up 12% vs previous period');
    expect(delta(element)!.dataset.tone).toBe('good');
    expect(delta(element)!.querySelector('svg')).not.toBeNull();
  });

  it('lets a lower number be the good news', async () => {
    const element = await mount(
      {},
      '<war-stat value="90" delta="-0.1" positive-direction="down"></war-stat>',
    );
    expect(text(element, 'delta')).toBe('Down 10% vs previous period');
    expect(delta(element)!.dataset.tone).toBe('good');
  });

  it('says no change, and omits the percentage from a zero base', async () => {
    const element = await mount({ value: 5, previous: 5 });
    expect(text(element, 'delta')).toBe('No change vs previous period');
    expect(delta(element)!.dataset.tone).toBe('neutral');
    element.previous = 0;
    await element.updateComplete;
    expect(text(element, 'delta')).toBe('Up vs previous period');
  });

  it('writes Spanish with accents', async () => {
    registerMessages('stat', 'es', es);
    const element = await mount(
      { value: 80, previous: 100 },
      '<div lang="es"><war-stat></war-stat></div>',
    );
    expect(text(element, 'delta')).toMatch(
      /^Bajó 20\s?% frente al período anterior$/,
    );
  });

  it('uses the formatter for the value and the change', async () => {
    const element = await mount({
      value: 2,
      previous: 1,
      formatter: (value, kind) => `${kind}:${value}`,
    });
    expect(text(element, 'value')).toBe('value:2');
    expect(text(element, 'delta')).toBe('Up delta:1 vs previous period');
  });

  it('announces loading instead of the value', async () => {
    const element = await mount({ value: 3, delta: 0.1, loading: true });
    expect(element.shadowRoot!.querySelector('[role="status"]')).not.toBeNull();
    expect(text(element, 'loading')).toBe('Loading');
    expect(text(element, 'value')).toBeUndefined();
    expect(delta(element)).toBeNull();
    element.loading = false;
    await element.updateComplete;
    expect(text(element, 'value')).toBe('3');
  });

  it('names the card after its label and offers icon and footer slots', async () => {
    const element = await mount({ label: 'Orders' });
    const root = element.shadowRoot!;
    const base = root.querySelector('[part="base"]')!;
    expect(base.getAttribute('aria-labelledby')).toBe('label');
    expect(root.querySelector('slot[name="icon"]')).not.toBeNull();
    expect(root.querySelector('slot[name="footer"]')).not.toBeNull();
  });
});
