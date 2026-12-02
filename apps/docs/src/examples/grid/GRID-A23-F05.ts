import { createAriaCounts, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const counts = createAriaCounts(grid, { totalRowCount: 10000, headerRowLevels: 1 });
counts.applyTo(gridRoot);`;

export default {
  featureId: 'GRID-A23-F05',
  title: 'Full-dataset aria-rowcount and aria-colcount',
  description:
    'aria-rowcount and aria-colcount describe the full logical dataset, not the rendered rows.',
  expectedBehavior:
    'aria-rowcount equals data rows plus header rows, or -1 when unknown. aria-colcount drops when columns are hidden.',
  controls: [
    {
      name: 'size',
      label: 'Dataset size',
      type: 'select',
      default: '10000',
      options: [
        { value: '50', label: '50' },
        { value: '10000', label: '10,000' },
        { value: 'unknown', label: 'Unknown' },
      ],
    },
    {
      name: 'headers',
      label: 'Header levels',
      type: 'select',
      default: '1',
      options: [
        { value: '1', label: '1' },
        { value: '2', label: '2' },
      ],
    },
    {
      name: 'hide',
      label: 'Hide 3 columns',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const hide = values.hide === true;
    const grid = createGrid({
      batching: 'sync',
      rows: [{ id: 1 }],
      columns: Array.from({ length: 25 }, (_, i) => ({
        id: `c${i}`,
        header: `Column ${i + 1}`,
        hidden: hide && i < 3,
        valueGetter: () => i,
      })),
    });
    const size = String(values.size);
    const counts = createAriaCounts(grid, {
      headerRowLevels: Number(values.headers),
      ...(size === 'unknown'
        ? { rowCountUnknown: true }
        : { totalRowCount: Number(size) }),
    });
    const root = doc.createElement('div');
    root.setAttribute('role', 'grid');
    root.setAttribute('aria-label', 'Server grid');
    counts.applyTo(root);
    const inspector = doc.createElement('p');
    inspector.setAttribute('role', 'status');
    inspector.setAttribute('aria-label', 'Attribute inspector');
    const show = () => {
      inspector.textContent = `aria-rowcount: ${root.getAttribute('aria-rowcount')}, aria-colcount: ${root.getAttribute('aria-colcount')}`;
    };
    show();
    target.append(root, inspector);
  },
} satisfies Example;
