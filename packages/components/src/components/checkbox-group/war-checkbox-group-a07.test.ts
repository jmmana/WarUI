import { afterEach, describe, expect, it } from 'vitest';
import { middleTruncateCheckboxLabel } from './checkbox-group-locale.js';
import { WarCheckboxGroup } from './war-checkbox-group.js';
// Spanish is an explicit import: the checkbox-group texts in `es`.
import './locales/es.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.label = 'Topics';
  group.options = [
    { value: 'z', label: 'Zebra', count: 1234.5 },
    { value: 'a', label: 'Apple', count: 1 },
  ];
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

const all = (group: WarCheckboxGroup, selector: string) => [
  ...group.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const labels = (group: WarCheckboxGroup) =>
  all(group, '[part="label"] bdi').map((node) => node.textContent);

describe('WarCheckboxGroup CHECK-A07 internationalization', () => {
  it('CHECK-A07-F01 mirrors horizontal arrows in right-to-left', async () => {
    const group = await mount({ roving: true, dir: 'rtl' });
    const inputs = all(group, '[data-value-index] input');
    inputs[0]!.focus();
    inputs[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    expect(group.shadowRoot!.activeElement).toBe(inputs[1]);
    expect(all(group, '[part="options"]')[0]!.getAttribute('dir')).toBe('rtl');
  });

  it('CHECK-A07-F02 replaces built-in text', async () => {
    const group = await mount({
      showSelectAll: true,
      messages: { checkboxGroupSelectAll: 'Todo' },
    });
    expect(all(group, '[part="select-all"]')[0]!.textContent).toContain('Todo');
  });

  it('CHECK-A07-F03 formats counts with the number locale', async () => {
    const group = await mount({ counts: true, numberLocale: 'de' });
    expect(all(group, '[part="count"]')[0]!.textContent).toBe('1.234,5');
  });

  it('CHECK-A07-F04 formats dates relative to an injected clock', async () => {
    const group = await mount({
      dateFormat: 'relative',
      clock: () => Date.UTC(2030, 0, 1),
    });
    expect(group.formatOptionValues({ date: '2030-01-02T00:00:00Z' })).toEqual([
      'tomorrow',
    ]);
  });

  it('CHECK-A07-F05 isolates and middle-truncates labels', async () => {
    expect(middleTruncateCheckboxLabel('abcdefghij', 5)).toBe('ab…ij');
    const group = await mount({ truncate: 3 });
    expect(labels(group)).toEqual(['Z…a', 'A…e']);
    expect(all(group, '[part="label"]')[0]!.title).toBe('Zebra');
  });

  it('CHECK-A07-F06 uses a numbering system and keeps raw data', async () => {
    const group = await mount({ counts: true, numberingSystem: 'arab' });
    expect(all(group, '[part="count"]')[1]!.textContent).toBe('١');
    expect((group.options[1] as { count: number }).count).toBe(1);
  });

  it('CHECK-A07-F07 selects plural forms', async () => {
    const group = await mount({ counts: true });
    expect(all(group, '[part="count"]')[1]!.getAttribute('aria-label')).toBe(
      '1 result',
    );
  });

  it('CHECK-A07-F08 switches locale and keeps selection', async () => {
    const group = await mount({ showSelectAll: true, defaultValue: ['a'] });
    group.lang = 'es';
    await new Promise((resolve) => setTimeout(resolve, 30));
    await group.updateComplete;
    expect(all(group, '[part="select-all"]')[0]!.textContent).toContain(
      'Seleccionar',
    );
    expect(group.selectedValues).toEqual(['a']);
  });

  it('CHECK-A07-F09 formats currency and units', async () => {
    const group = await mount({ currency: 'EUR', numberLocale: 'de' });
    expect(group.formatOptionValues({ amount: 5 })[0]).toContain('€');
    group.currency = '';
    group.unit = 'kilometer';
    expect(group.formatOptionValues({ amount: 5 })[0]).toContain('km');
  });

  it('CHECK-A07-F10 sorts labels by locale', async () => {
    const group = await mount({ sort: 'asc' });
    expect(labels(group)).toEqual(['Apple', 'Zebra']);
  });

  it('CHECK-A07-F11 offers a pseudo-locale', async () => {
    const group = await mount({ pseudoLocale: true, showSelectAll: true });
    expect(all(group, '[part="select-all"]')[0]!.textContent).toMatch(/\[.*~/);
  });

  it('CHECK-A07-F12 supports vertical writing', async () => {
    const group = await mount({ writing: 'vertical' });
    expect(group.getAttribute('writing')).toBe('vertical');
  });
});
