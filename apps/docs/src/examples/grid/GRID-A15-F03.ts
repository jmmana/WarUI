import {
  createCellEditing,
  createCellValidation,
  createErrorIndicators,
  createGrid,
  type ShowErrorOn,
  type ValidationIndicatorStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, validatedEditing } from './_demo/index.js';

interface Order {
  id: number;
  name: string;
  price: number;
}

const source = `const indicators = createErrorIndicators(validation, {
  validationIndicator: 'all',
  showErrorOn: 'focus',
});
const cell = indicators.getIndicator('2', 'price');`;

const prices = [12, 0, 8, -2, 5, -5];

export default {
  featureId: 'GRID-A15-F03',
  title: 'Accessible error indicators and messages',
  description:
    'Tab through a grid that already has three invalid prices. Each invalid cell has a non-color indicator and a tooltip message.',
  expectedBehavior:
    'Each style is distinguishable without color. Focusing an invalid cell shows its tooltip and Escape dismisses it while focus stays. In forced-colors mode system colors are used.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'validationIndicator',
      description: 'border, icon, corner or all.',
    },
    {
      kind: 'Property',
      name: 'errorTemplate',
      description: 'Builds the popover text.',
    },
    {
      kind: 'Property',
      name: 'showErrorOn',
      description: 'focus, hover or always.',
    },
    {
      kind: 'Property',
      name: 'cellClassRules.invalid',
      description: 'True for invalid cells.',
    },
    {
      kind: 'CSS variable',
      name: '--war-grid-invalid-color',
      description: 'Indicator color.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let style: ValidationIndicatorStyle = 'all';
    let showOn: ShowErrorOn = 'focus';
    let custom = false;
    let current: { refresh(): void } | undefined;
    const grid = createGrid<Order>({
      batching: 'sync',
      rows: prices.map((price, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        price,
      })),
      columns: [
        { id: 'name', field: 'name', header: 'Name', width: 160 },
        { id: 'price', field: 'price', header: 'Price', width: 380 },
      ],
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
    });
    const validation = createCellValidation(grid, {
      columns: [
        {
          id: 'price',
          validators: (value) =>
            Number(value) > 0
              ? null
              : { key: 'min', message: 'Price must be greater than 0' },
        },
      ],
      getRowId: (row) => row.id,
      onCellValidationChange: () => current?.refresh(),
    });
    let off: (() => void) | undefined;
    let indicators: ReturnType<typeof createErrorIndicators>;
    const makeIndicators = () => {
      off?.();
      indicators = createErrorIndicators(validation, {
        validationIndicator: style,
        showErrorOn: showOn,
        ...(custom && {
          errorTemplate: (errors) => `Fix this price (${errors[0]?.key ?? ''})`,
        }),
      });
      off = indicators.onChange(() => current?.refresh());
    };
    makeIndicators();

    const demo: ReturnType<typeof mountGridDemo<Order>> = mountGridDemo<Order>(
      target,
      {
        grid,
        label: 'Orders',
        height: 300,
        selection: 'none',
        editable: ['price'],
        createEditing: (g) =>
          validatedEditing(
            createCellEditing(g, {
              columns: [{ id: 'price', editable: true }],
            }),
            () => validation,
            { parse: (_column, text) => Number(text) },
          ),
        cellClass: (row, columnId) =>
          columnId === 'price' &&
          indicators.getIndicator(String(row.id), 'price').border
            ? 'invalid'
            : undefined,
        onActiveCellChange: (cell) => {
          if (cell && cell.rowId && cell.columnId === 'price')
            indicators.setFocusedCell(cell.rowId, 'price');
          else indicators.setFocusedCell(undefined);
        },
        renderCell(cell, row, columnId, value) {
          if (columnId !== 'price') return false;
          const rowId = String(row.id);
          const s = indicators.getIndicator(rowId, 'price');
          const owner = cell.parentElement;
          cell.textContent = String(value);
          owner?.setAttribute('aria-invalid', String(s.invalid));
          if (s.describedBy)
            owner?.setAttribute('aria-describedby', s.describedBy);
          else owner?.removeAttribute('aria-describedby');
          if (owner) {
            owner.onpointerenter = () =>
              indicators.setHoveredCell(rowId, 'price');
            owner.onpointerleave = () => indicators.setHoveredCell(undefined);
          }
          if (s.icon) {
            const icon = doc.createElement('span');
            icon.setAttribute('aria-hidden', 'true');
            icon.className = 'is-negative';
            icon.textContent = ' \u26A0';
            cell.append(icon);
          }
          if (s.corner) {
            const corner = doc.createElement('span');
            corner.setAttribute('aria-hidden', 'true');
            corner.style.cssText =
              'position:absolute;inset-block-start:0;inset-inline-end:0;inline-size:0;block-size:0;border-block-start:.6rem solid var(--wgd-danger);border-inline-start:.6rem solid transparent';
            owner?.append(corner);
          }
          if (s.visible) {
            const tip = doc.createElement('small');
            tip.setAttribute('role', 'tooltip');
            tip.id = s.tooltipId;
            tip.textContent = ` ${s.messages.length > 1 && !custom ? s.messages.join('; ') : s.message}`;
            cell.append(tip);
          }
          return true;
        },
      },
    );
    current = demo;
    demo.view.gridElement.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && indicators.dismiss())
        event.preventDefault();
    });
    demo.view.gridElement.addEventListener('focusout', (event) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !demo.view.gridElement.contains(next))
        indicators.setFocusedCell(undefined);
    });

    demo.select(
      'Indicator style',
      [
        ['border', 'Border'],
        ['icon', 'Icon'],
        ['corner', 'Corner'],
        ['all', 'All'],
      ],
      (value) => {
        style = value as ValidationIndicatorStyle;
        makeIndicators();
        demo.refresh();
      },
      style,
    );
    demo.select(
      'showErrorOn',
      [
        ['focus', 'Focus'],
        ['hover', 'Hover'],
        ['always', 'Always'],
      ],
      (value) => {
        showOn = value as ShowErrorOn;
        makeIndicators();
        demo.refresh();
      },
      showOn,
    );
    demo.toggle('Custom error template', custom, (on) => {
      custom = on;
      makeIndicators();
      demo.refresh();
    });
  },
} satisfies Example;
