import {
  cellFlashCss,
  createCellFlasher,
  createFlashStyler,
  paintFlashElement,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

const source = `const flasher = createCellFlasher({
  enableCellChangeFlash: true,
  style: createFlashStyler({
    flashDirection: true,
    showChangeIndicator: true,
    flashClassRules: ({ direction }) => (direction === 'up' ? 'my-rise' : undefined),
  }),
  paint: (paint, cell) => paintFlashElement(cellElement(cell), paint),
});
// Tokens: --war-flash-up and --war-flash-down on any ancestor.`;

export default {
  featureId: 'GRID-A03-F24',
  title: 'Directional and custom flash styling',
  description:
    'Rises and falls flash in different styles, with an arrow and hidden text so colour is not the only cue.',
  expectedBehavior:
    'Rising prices flash in the up style with an up arrow, falling prices in the down style with a down arrow. Custom class rules replace the default styles.',
  controls: [
    {
      name: 'directional',
      label: 'Directional mode',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'indicator',
      label: 'Show arrow indicator',
      type: 'checkbox',
      default: true,
    },
    { name: 'up', label: 'Up colour', type: 'text', default: '#b7ebc6' },
    { name: 'down', label: 'Down colour', type: 'text', default: '#f7c1c1' },
    {
      name: 'custom',
      label: 'Custom class rule',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'flashDirection',
      description: 'Computes up, down or neutral from numeric values.',
    },
    {
      kind: 'Property',
      name: 'flashClassRules',
      description: 'Returns custom classes that replace the default highlight.',
    },
    {
      kind: 'Property',
      name: 'showChangeIndicator',
      description: 'Adds an arrow glyph with visually hidden text.',
    },
    {
      kind: 'Property',
      name: '--war-flash-up, --war-flash-down',
      description: 'Theme tokens for the highlight colours.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent =
      cellFlashCss +
      '.demo-rise { background-color: #cfe8ff; outline: 2px solid #0b3d91; }';
    const prices = [100, 50, 'n/a', null] as (number | string | null)[];
    const table = make(doc, 'table', '', 'Prices');
    table.style.setProperty('--war-flash-up', String(values['up']));
    table.style.setProperty('--war-flash-down', String(values['down']));
    const cells = new Map<string, HTMLElement>();
    const body = table.createTBody();
    prices.forEach((p, i) => {
      const tr = body.insertRow();
      tr.insertCell().textContent = `Item ${i + 1}`;
      const td = tr.insertCell();
      const value = doc.createElement('span');
      value.textContent = String(p);
      td.append(value);
      td.setAttribute('data-cell', `p${i + 1}`);
      cells.set(`p${i + 1}`, td);
    });
    const flasher = createCellFlasher({
      enableCellChangeFlash: true,
      flashDuration: 3000,
      style: createFlashStyler({
        flashDirection: values['directional'] === true,
        showChangeIndicator: values['indicator'] === true,
        flashClassRules:
          values['custom'] === true
            ? ({ direction }) => (direction === 'up' ? 'demo-rise' : undefined)
            : undefined,
      }),
      paint: (paint, cell) => {
        const el = cells.get(cell.rowId);
        if (el) paintFlashElement(el, paint);
      },
    });
    const set = (id: string, index: number, value: number | string | null) => {
      const previousValue = prices[index];
      prices[index] = value;
      const td = cells.get(id);
      const span = td?.firstElementChild;
      if (span) span.textContent = String(value);
      flasher.cellChanged({
        rowId: id,
        columnId: 'price',
        previousValue,
        value,
      });
    };
    target.append(
      style,
      table,
      btn(doc, 'Raise item 1', () => set('p1', 0, Number(prices[0]) + 5)),
      btn(doc, 'Lower item 2', () => set('p2', 1, Number(prices[1]) - 5)),
      btn(doc, 'Change item 3 (text)', () => set('p3', 2, 'closed')),
      btn(doc, 'Set item 4 (null to number)', () => set('p4', 3, 10)),
    );
  },
} satisfies Example;
