import {
  cellFlashCss,
  createCellFlasher,
  createFlashStyler,
  createGrid,
  paintFlashElement,
  type CellFlasher,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Quote {
  id: string;
  item: string;
  price: number | string | null;
}

const tint = (token: string) =>
  `color-mix(in srgb, var(${token}) 28%, var(--war-color-surface))`;
const tints: readonly (readonly [string, string])[] = [
  ['--war-color-success', 'success'],
  ['--war-color-danger', 'danger'],
  ['--war-color-primary', 'primary'],
];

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent =
      cellFlashCss +
      '.demo-rise { background-color: var(--war-color-primary-container); color: var(--war-color-on-primary-container); outline: 2px solid var(--war-color-primary); }';
    target.append(style);
    const initial: (number | string | null)[] = [100, 50, 'n/a', null];
    const grid = createGrid<Quote>({
      batching: 'sync',
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
      rows: Array.from({ length: 40 }, (_, i) => ({
        id: `p${i + 1}`,
        item: `Item ${i + 1}`,
        price: i < initial.length ? initial[i]! : 20 + ((i * 7) % 90),
      })),
      columns: [
        { id: 'item', field: 'item', header: 'Item', width: 200 },
        { id: 'price', field: 'price', header: 'Price', width: 200 },
      ],
    });
    // One persistent element per price cell, so a flash survives redraws.
    const cells = new Map<string, HTMLElement>();
    const cellOf = (id: string) => {
      let el = cells.get(id);
      if (!el) {
        el = doc.createElement('span');
        el.dataset['cell'] = id;
        el.append(doc.createElement('span'));
        cells.set(id, el);
      }
      return el;
    };
    const demo = mountGridDemo(target, {
      grid,
      label: 'Prices',
      renderCell: (host: HTMLElement, row: Quote, columnId: string) => {
        if (columnId !== 'price') return false;
        const el = cellOf(row.id);
        el.firstElementChild!.textContent = String(row.price);
        host.append(el);
        return true;
      },
    });
    demo.root.style.setProperty(
      '--war-flash-fg',
      'var(--war-color-on-surface)',
    );
    demo.root.style.setProperty('--war-flash-up', tint('--war-color-success'));
    demo.root.style.setProperty('--war-flash-down', tint('--war-color-danger'));

    let directional = true;
    let indicator = true;
    let custom = false;
    let flasher: CellFlasher | undefined;
    const rebuild = () => {
      flasher?.dispose();
      flasher = createCellFlasher({
        enableCellChangeFlash: true,
        flashDuration: 3000,
        style: createFlashStyler({
          flashDirection: directional,
          showChangeIndicator: indicator,
          flashClassRules: custom
            ? ({ direction }) => (direction === 'up' ? 'demo-rise' : undefined)
            : undefined,
        }),
        paint: (paint, cell) => paintFlashElement(cellOf(cell.rowId), paint),
      });
    };
    rebuild();
    demo.toggle('Directional mode', directional, (on) => {
      directional = on;
      rebuild();
    });
    demo.toggle('Show arrow indicator', indicator, (on) => {
      indicator = on;
      rebuild();
    });
    demo.toggle('Custom class rule', custom, (on) => {
      custom = on;
      rebuild();
    });
    const choices = tints.map(([token, name]) => [token, name] as const);
    demo.select(
      'Up colour',
      choices,
      (token) => demo.root.style.setProperty('--war-flash-up', tint(token)),
      '--war-color-success',
    );
    demo.select(
      'Down colour',
      choices,
      (token) => demo.root.style.setProperty('--war-flash-down', tint(token)),
      '--war-color-danger',
    );
    const set = (id: string, value: number | string | null) => {
      const previousValue = grid.getRowNode(id)?.data.price;
      grid.setRows(
        grid
          .getState()
          .rows.map((r) => (r.id === id ? { ...r, price: value } : r)),
      );
      demo.refresh();
      flasher?.cellChanged({
        rowId: id,
        columnId: 'price',
        previousValue,
        value,
      });
    };
    const price = (id: string) => Number(grid.getRowNode(id)?.data.price);
    demo.button('Raise item 1', () => set('p1', price('p1') + 5));
    demo.button('Lower item 2', () => set('p2', price('p2') - 5));
    demo.button('Change item 3 (text)', () => set('p3', 'closed'));
    demo.button('Set item 4 (null to number)', () => set('p4', 10));
  },
} satisfies Example;
