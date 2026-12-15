import { afterEach, expect, it } from 'vitest';
import { defineWarGrid } from '@warlockcode/warui-core/grid/element';
import { WarGrid } from './war-grid.js';

afterEach(() => document.body.replaceChildren());

it('registers <war-grid> with the class from the core', () => {
  expect(customElements.get('war-grid')).toBe(WarGrid);
  // The core helper finds the tag taken and leaves it alone.
  expect(defineWarGrid()).toBe('war-grid');
  expect(customElements.get('war-grid')).toBe(WarGrid);
});

it('draws a real grid with paging and filter boxes', async () => {
  const el = document.createElement('war-grid');
  el.columns = [
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'qty', field: 'qty', header: 'Quantity' },
  ];
  el.rowData = Array.from({ length: 12 }, (_, i) => ({
    name: `Item ${i}`,
    qty: i,
  }));
  el.pageSize = 5;
  el.filterable = true;
  el.label = 'Stock';
  document.body.append(el);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(el.shadowRoot).toBeNull();
  expect(el.querySelector('[role=grid]')?.getAttribute('aria-label')).toBe(
    'Stock',
  );
  expect(el.querySelectorAll('.wg-body [role=row]')).toHaveLength(5);
  expect(el.querySelector('input[aria-label="Filter Name"]')).not.toBeNull();
  expect(el.querySelector('nav')?.textContent).toContain('Page 1 of 3');
  expect(el.api?.getRowCount()).toBe(12);
});
