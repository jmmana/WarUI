import {
  createAriaCounts,
  createGrid,
  type AriaCounts,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const counts = createAriaCounts(grid, { totalRowCount: 10000, headerRowLevels: 1 });
counts.applyTo(gridRoot);`;

export default {
  featureId: 'GRID-A23-F05',
  title: 'Full-dataset aria-rowcount and aria-colcount',
  description:
    'aria-rowcount and aria-colcount describe the full logical dataset, not the rendered rows.',
  expectedBehavior:
    'aria-rowcount equals data rows plus header rows, or -1 when unknown. aria-colcount drops when columns are hidden.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createAriaCounts',
      description: 'Derives aria-rowcount and aria-colcount.',
    },
    {
      kind: 'Property',
      name: 'totalRowCount',
      description: 'Full logical row count.',
    },
    {
      kind: 'Property',
      name: 'rowCountUnknown',
      description: 'Reports -1 as aria-rowcount.',
    },
    {
      kind: 'Property',
      name: 'ariaRowCountIncludesHeaders',
      description: 'Adds header levels to the count.',
    },
    {
      kind: 'Event',
      name: 'rowCountChange',
      description: 'Fires when a count changes.',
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
    let size = '10000';
    let headers = 1;
    let hide = false;
    const build = () =>
      createGrid<{ id: number }>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        rows: Array.from({ length: 50 }, (_, i) => ({ id: i + 1 })),
        columns: Array.from({ length: 25 }, (_, i) => ({
          id: `c${i}`,
          header: `Column ${i + 1}`,
          hidden: hide && i < 3,
          valueGetter: (row: { id: number }) => `R${row.id} C${i + 1}`,
        })),
      });
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Server grid',
      height: 300,
    });
    const root = demo.view.gridElement;

    demo.select(
      'Dataset size',
      [
        ['50', '50'],
        ['10000', '10,000'],
        ['unknown', 'Unknown'],
      ],
      (value) => {
        size = value;
        apply();
      },
      size,
    );
    demo.select(
      'Header levels',
      [
        ['1', '1'],
        ['2', '2'],
      ],
      (value) => {
        headers = Number(value);
        apply();
      },
      '1',
    );
    demo.toggle('Hide 3 columns', false, (on) => {
      hide = on;
      demo.setGrid(build());
      apply();
    });
    const inspector = demo.output(
      'Attribute inspector',
      '',
      'Grid root attributes',
    );

    let counts: AriaCounts | undefined;
    function apply() {
      counts?.dispose();
      counts = createAriaCounts(demo.grid, {
        headerRowLevels: headers,
        ...(size === 'unknown'
          ? { rowCountUnknown: true }
          : { totalRowCount: Number(size) }),
      });
      counts.applyTo(root);
      show();
    }
    function show() {
      inspector.value = `aria-rowcount: ${root.getAttribute('aria-rowcount')}, aria-colcount: ${root.getAttribute('aria-colcount')}`;
    }
    // The demo view writes its own counts when it redraws: restore the logical ones.
    new MutationObserver(() => {
      if (
        counts &&
        (root.getAttribute('aria-rowcount') !==
          String(counts.getAriaRowCount()) ||
          root.getAttribute('aria-colcount') !==
            String(counts.getAriaColCount()))
      ) {
        counts.refresh();
        show();
      }
    }).observe(root, {
      attributeFilter: ['aria-rowcount', 'aria-colcount'],
    });
    apply();
  },
} satisfies Example;
