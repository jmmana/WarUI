import { expect, it } from 'vitest';
import {
  createGridCellTemplate,
  type GridCellTemplate,
} from './cell-template.js';

it('binds text and allowed attributes without changing the structure', () => {
  const template = createGridCellTemplate({
    tag: 'span',
    attrs: { role: 'status', title: { field: 'label' } },
    children: [{ tag: 'strong', bind: { field: 'label' } }],
  });
  const label = '<b>Literal</b>';
  const element = template(document, { label });
  expect(element.getAttribute('title')).toBe(label);
  expect(element.getAttribute('role')).toBe('status');
  expect(element.children).toHaveLength(1);
  expect(element.querySelector('strong')?.textContent).toBe(label);
  expect(element.querySelector('b')).toBeNull();
});

it('rejects string templates and executable or unvalidated attributes', () => {
  expect(() =>
    createGridCellTemplate('<b>Hello</b>' as unknown as GridCellTemplate),
  ).toThrow('String cell templates are unsupported');
  for (const attribute of ['onClick', 'href', 'src', 'style']) {
    expect(() =>
      createGridCellTemplate({
        tag: 'span',
        attrs: { [attribute]: 'ignored' },
      }),
    ).toThrow(`Unsupported cell template attribute: ${attribute}`);
  }
});
