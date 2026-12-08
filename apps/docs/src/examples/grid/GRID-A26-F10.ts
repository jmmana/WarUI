import {
  applyCellTypes,
  createCellTypeRegistry,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const page = createCellTypeRegistry();
page.registerCellType("money", { formatter: (v) => "$" + v });
const columns = applyCellTypes([{ id: "balance", cellType: "money" }], createCellTypeRegistry(page));`;

export default {
  featureId: 'GRID-A26-F10',
  title: 'Custom cell types registry',
  description:
    'A page-level registry shares types; a grid can override a type locally; unknown types fall back to text with a warning.',
  expectedBehavior:
    'The money type formats with a dollar sign everywhere until the first grid overrides it with euros.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCellTypeRegistry',
      description:
        'Registry with a parent page-level registry and text fallback.',
    },
    {
      kind: 'Function',
      name: 'applyCellTypes',
      description: 'Adds formatter and comparator from the cell type.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      label: 'First grid',
      height: 260,
    });
    const second = createPeopleGrid(500);
    mountGridView(demo.box('Second grid'), second, {
      label: 'Second grid',
      height: 220,
    });
    void second;
    const warnings = demo.log('Registry warnings');
    const page = createCellTypeRegistry(undefined, (m) => warnings.add(m));
    page.registerCellType('money', {
      formatter: (v) => `$${String(v as number)}`,
    });
    const first = createCellTypeRegistry(page, (m) => warnings.add(m));
    const other = createCellTypeRegistry(page, (m) => warnings.add(m));
    const a = demo.output('First grid formats 1234', '', 'Cell types');
    const b = demo.output('Second grid formats 1234', '', 'Cell types');
    const show = () => {
      a.value = first.resolve('money').formatter?.(1234) ?? '';
      b.value = other.resolve('money').formatter?.(1234) ?? '';
    };
    demo.button('Override money in first grid', () => {
      first.registerCellType('money', {
        formatter: (v) => `EUR ${String(v as number)}`,
      });
      show();
    });
    demo.button('Use unknown type', () => {
      first.resolve('fancy');
    });
    demo.button('Preview typed column', () => {
      warnings.add(
        JSON.stringify(
          applyCellTypes([{ id: 'balance', cellType: 'money' }], other).map(
            (c) => typeof (c as { valueFormatter?: unknown }).valueFormatter,
          ),
        ),
      );
    });
    show();
  },
} satisfies Example;
