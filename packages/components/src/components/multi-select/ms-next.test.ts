import { afterEach, describe, expect, it } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

async function make(
  setup: (el: WarMultiSelect) => void,
): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

describe('MULT-A06-F03 group header template', () => {
  it('replaces the header label and sets the class', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.options = rows;
      e.value = ['de'];
      e.groupHeaderTemplate = (c) => `${c.label}:${c.selected}/${c.total}`;
      e.groupHeaderClass = (k) => `h-${k}`;
    });
    el.show();
    await el.updateComplete;
    const heads = [
      ...(el.shadowRoot?.querySelectorAll('[part=group-label]') ?? []),
    ];
    expect(heads.map((h) => h.textContent?.trim())).toEqual([
      'Europe:1/2',
      'Asia:0/1',
    ]);
    expect(heads[0]?.classList.contains('h-Europe')).toBe(true);
  });
});
