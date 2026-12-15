// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = { id: number; qty: number };
defineWarGrid();
afterEach(() => document.body.replaceChildren());

it('the core grid shows rows first and gets validation when it arrives', async () => {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  element.columns = [{ id: 'qty', field: 'qty', header: 'Qty' }];
  element.rowData = [{ id: 1, qty: 2 }];
  element.gridOptions = { getRowId: (row) => row.id };
  element.validation = { rules: { qty: [{ rule: 'min', value: 1 }] } };
  document.body.append(element);
  expect(element.querySelector('[role=gridcell]')).not.toBeNull();
  expect(element.validationApi).toBeUndefined();
  await vi.waitFor(() => expect(element.validationApi).toBeDefined());
  expect(element.querySelector('[role=gridcell]')).not.toBeNull();
});
