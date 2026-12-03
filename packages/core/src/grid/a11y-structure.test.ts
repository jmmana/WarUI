import { expect, it, vi } from 'vitest';
import { createAccessibleGrid } from './a11y-structure.js';
import { createGrid, GridConfigError } from './create-grid.js';

type Row = { id: number; name: string };
const make = (rows: Row[] = [{ id: 1, name: 'Pen' }]) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name', header: 'Product' },
    ],
    getRowId: (r) => r.id,
  });

it('renders a valid role chain and validates it', () => {
  const onValidated = vi.fn();
  const g = createAccessibleGrid(make(), {
    label: 'Items',
    a11yStructureValidated: onValidated,
  });
  const root = g.render(document.createElement('div'));
  expect(root.getAttribute('role')).toBe('grid');
  expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(2);
  expect(root.querySelectorAll('[role="gridcell"]')).toHaveLength(2);
  expect(onValidated).toHaveBeenCalledWith({ valid: true, errors: [] });
});

it('assigns rowheader cells and exposes the tree', () => {
  const g = createAccessibleGrid(make(), { label: 'Items', rowHeaderField: 'name' });
  const root = g.render(document.createElement('div'));
  expect(root.querySelectorAll('[role="rowheader"]')).toHaveLength(1);
  g.setRowHeaderField(undefined);
  expect(g.render(document.createElement('div')).querySelector('[role="rowheader"]')).toBeNull();
  const tree = g.getAccessibilityTree();
  expect(tree.role).toBe('grid');
  expect(tree.children?.[0]?.role).toBe('rowgroup');
  expect(() => g.setRowHeaderField('zz')).toThrow(GridConfigError);
});

it('keeps the header for zero rows and when visually hidden', () => {
  const g = createAccessibleGrid(make([]), { label: 'Items', headerVisible: false });
  const root = g.render(document.createElement('div'));
  expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(2);
  expect(root.querySelectorAll('[role="row"]')).toHaveLength(1);
});

it('reports broken structure', () => {
  const g = createAccessibleGrid(make(), { label: 'Items' });
  const bad = document.createElement('div');
  bad.setAttribute('role', 'grid');
  bad.append(document.createElement('div'));
  expect(g.validate(bad).valid).toBe(false);
});
