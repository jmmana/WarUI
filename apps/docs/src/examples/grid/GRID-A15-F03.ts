import {
  createCellValidation,
  createErrorIndicators,
  createGrid,
  type ShowErrorOn,
  type ValidationIndicatorStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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

const css = `.w{position:relative;display:inline-block;max-inline-size:20rem}
.w input{--c:var(--war-grid-invalid-color,#b00020)}
.w.war-cell--invalid input{border:1px solid var(--war-grid-invalid-color,#b00020)}
.w.b input{border-width:3px;border-style:solid}
.w.war-cell--invalid:not(.b) input{border-width:1px}
.i{color:var(--war-grid-invalid-color,#b00020);font-weight:700;margin-inline-start:.25rem}
.k{position:absolute;inset-block-start:0;inset-inline-end:0;inline-size:0;block-size:0;border-block-start:.6rem solid var(--war-grid-invalid-color,#b00020);border-inline-start:.6rem solid transparent}
.t{position:absolute;inset-block-start:100%;inset-inline-start:0;z-index:1;max-inline-size:16rem;overflow-wrap:anywhere;background:Canvas;color:CanvasText;border:1px solid CanvasText;padding:.25rem .5rem;margin:0;list-style-position:inside}
.forced .i,.forced .t{color:CanvasText}
.forced .war-cell--invalid input{border-color:Highlight}
.forced .k{border-block-start-color:Highlight}`;

export default {
  featureId: 'GRID-A15-F03',
  title: 'Accessible error indicators and messages',
  description:
    'Tab through a grid that already has three invalid prices. Each invalid cell has a non-color indicator and a tooltip message.',
  expectedBehavior:
    'Each style is distinguishable without color. Focusing an invalid cell shows its tooltip and Escape dismisses it while focus stays. In forced-colors mode system colors are used.',
  controls: [
    {
      name: 'style',
      label: 'Indicator style',
      type: 'select',
      default: 'all',
      options: [
        { value: 'border', label: 'Border' },
        { value: 'icon', label: 'Icon' },
        { value: 'corner', label: 'Corner' },
        { value: 'all', label: 'All' },
      ],
    },
    {
      name: 'showOn',
      label: 'showErrorOn',
      type: 'select',
      default: 'focus',
      options: [
        { value: 'focus', label: 'Focus' },
        { value: 'hover', label: 'Hover' },
        { value: 'always', label: 'Always' },
      ],
    },
    {
      name: 'forced',
      label: 'Forced-colors simulation',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'template',
      label: 'Custom error template',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent = css;
    const grid = createGrid<Order>({
      batching: 'sync',
      rows: prices.map((price, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        price,
      })),
      columns: [
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
      ],
      getRowId: (row) => row.id,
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
    });
    const custom = values.template === true;
    const indicators = createErrorIndicators(validation, {
      validationIndicator: values.style as ValidationIndicatorStyle,
      showErrorOn: values.showOn as ShowErrorOn,
      ...(custom && {
        errorTemplate: (errors) => `Fix this price (${errors[0]?.key ?? ''})`,
      }),
    });
    const root = doc.createElement('div');
    if (values.forced) root.className = 'forced';
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Orders';
    const head = table.createTHead().insertRow();
    for (const label of ['Name', 'Price']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const paints: (() => void)[] = [];
    for (const row of grid.getState().rows) {
      const rowId = String(row.id);
      const tr = body.insertRow();
      tr.insertCell().textContent = row.name;
      const wrap = doc.createElement('span');
      const input = doc.createElement('input');
      input.type = 'text';
      input.value = String(row.price);
      input.setAttribute('aria-label', `Price for ${row.name}`);
      const icon = doc.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.className = 'i';
      icon.textContent = '\u26A0';
      const corner = doc.createElement('span');
      corner.setAttribute('aria-hidden', 'true');
      corner.className = 'k';
      const tip = doc.createElement('div');
      tip.setAttribute('role', 'tooltip');
      tip.className = 't';
      wrap.append(input, icon, corner, tip);
      tr.insertCell().append(wrap);
      const paint = () => {
        const s = indicators.getIndicator(rowId, 'price');
        wrap.className = `w ${s.className} ${s.border ? 'b' : ''}`.trim();
        input.setAttribute('aria-invalid', String(s.invalid));
        if (s.describedBy) {
          input.setAttribute('aria-describedby', s.describedBy);
          tip.id = s.tooltipId;
        } else {
          input.removeAttribute('aria-describedby');
          tip.removeAttribute('id');
        }
        icon.hidden = !s.icon;
        corner.hidden = !s.corner;
        tip.hidden = !s.visible;
        tip.textContent = '';
        if (s.messages.length > 1 && !custom) {
          const list = doc.createElement('ul');
          for (const m of s.messages)
            list.append(doc.createElement('li')).append(m);
          tip.append(list);
        } else tip.textContent = s.message;
      };
      paints.push(paint);
      input.addEventListener('focus', () =>
        indicators.setFocusedCell(rowId, 'price'),
      );
      input.addEventListener('blur', () =>
        indicators.setFocusedCell(undefined),
      );
      wrap.addEventListener('pointerenter', () =>
        indicators.setHoveredCell(rowId, 'price'),
      );
      wrap.addEventListener('pointerleave', () =>
        indicators.setHoveredCell(undefined),
      );
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && indicators.dismiss())
          event.preventDefault();
      });
      input.addEventListener('change', () => {
        validation.commit(rowId, 'price', Number(input.value));
      });
    }
    const repaint = () => {
      for (const paint of paints) paint();
    };
    indicators.onChange(repaint);
    repaint();
    root.append(table);
    target.append(style, root);
  },
} satisfies Example;
