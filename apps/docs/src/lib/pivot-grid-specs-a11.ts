import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA11: Record<string, PivotSpec> = {
  'PIVO-A11-F01': [
    'Grid vs. Treegrid Role and Structural ARIA',
    'With ariaRole auto the table is a treegrid when two or more row fields exist and a grid otherwise. The snapshot shows the root role, label, aria-rowcount, aria-colcount and the rendered row window. Rows carry 1-based aria-rowindex and cells carry aria-colindex.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Role: grid': (el: any) => {
          el.a11y = { ...el.a11y, ariaRole: 'grid' };
        },
        'Role: treegrid': (el: any) => {
          el.a11y = { ...el.a11y, ariaRole: 'treegrid' };
        },
        'Role: auto': (el: any) => {
          el.a11y = { ...el.a11y, ariaRole: 'auto' };
        },
        'One row field': (el: any) => {
          el.rows = ['region'];
        },
        'Two row fields': (el: any) => {
          el.rows = ['region', 'category'];
        },
      },
      state: (el: any) => JSON.stringify(el.getAriaSnapshot()),
    },
  ],
  'PIVO-A11-F02': [
    'Row and Column Header Associations',
    'Column headers are columnheader cells with aria-colspan equal to their span; row members are rowheader cells. Pick a data cell to see the resolved row and column header list that a screen reader announces.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Headers of cell (3,3)': (el: any) => { (window as any).__h = el.getCellHeaders(3, 3); },
        'Compact layout': (el: any) => { el.layoutForm = 'compact'; },
        'Tabular layout': (el: any) => { el.layoutForm = 'tabular'; },
      },
      state: (el: any) => JSON.stringify(el.getCellHeaders(3, 3)),
    },
  ],
};
