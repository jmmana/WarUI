// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Row extends Record<string, unknown> {
  id: number;
  country: string;
  city: string;
}

const mount = () => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    {
      id: 'country',
      field: 'country',
      header: 'Country',
      headerClass: (rows) => (rows.length > 1 ? 'many rows' : undefined),
    },
    {
      id: 'city',
      field: 'city',
      header: 'City',
      editable: true,
      editor: 'select',
      editorOptions: (row) =>
        row.country === 'Peru' ? ['Lima'] : ['Cali', 'Bogota'],
    },
  ];
  grid.rowData = [
    { id: 1, country: 'Peru', city: 'Lima' },
    { id: 2, country: 'Colombia', city: 'Cali' },
  ];
  document.body.append(grid);
  return grid;
};

afterEach(() => document.body.replaceChildren());

it('classes a header by rule and reads editor choices from the row', () => {
  const grid = mount();
  expect(grid.querySelector('.wg-hcell')?.classList.contains('many')).toBe(
    true,
  );
  grid.startEditing('2', 'city');
  expect(
    [...grid.querySelectorAll('select.wg-editor option')].map(
      (option) => option.textContent,
    ),
  ).toEqual(['Cali', 'Bogota']);
});

it('reflects autoHeight and reads the attribute', () => {
  const grid = mount();
  grid.autoHeight = true;
  expect(grid.hasAttribute('auto-height')).toBe(true);
  grid.removeAttribute('auto-height');
  expect(grid.autoHeight).toBe(false);
});

it('reflects emptyRows', () => {
  const grid = mount();
  grid.emptyRows = true;
  expect(grid.hasAttribute('empty-rows')).toBe(true);
  grid.emptyRows = false;
  expect(grid.emptyRows).toBe(false);
});

it('exports the rows loadRows returns', async () => {
  const grid = mount();
  const onBeforeExport = vi.fn(() => false as const);
  await grid.exportData('csv', {
    loadRows: () =>
      Promise.resolve([{ id: 9, country: 'Chile', city: 'Arica' }]),
    onBeforeExport,
  });
  expect(onBeforeExport).toHaveBeenCalledWith(
    expect.objectContaining({ rows: [['Chile', 'Arica']] }),
  );
});
