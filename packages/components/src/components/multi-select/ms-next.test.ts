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

describe('MULT-A06-F16 nested groups', () => {
  it('indents levels and cuts at maxDepth', async () => {
    const el = await make((e) => {
      e.treeData = [
        {
          id: 'a',
          children: [
            { id: 'b', children: [{ id: 'c', children: [{ id: 'd' }] }] },
          ],
        },
      ];
      e.indentSize = 10;
      e.maxDepth = 2;
    });
    const rows = el.treeRows();
    expect(rows.map((r) => [r.id, r.indent])).toEqual([
      ['a', 0],
      ['b', 10],
      ['c', 20],
    ]);
    expect(rows[2]?.truncated).toBe(true);
    expect(rows[0]?.hasChildren).toBe(true);
  });
});
