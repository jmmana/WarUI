import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addButton,
} from '../../lib/property-grid-example.js';

type Comparator = NonNullable<
  import('@warlockcode/warui/components/property-grid/war-property-grid').WarPropertySorting['comparator']
>;

const example: Example = {
  featureId: 'PROP-A05-F11',
  title: 'Order from a comparator',
  description:
    'With sortMode custom the rows follow sorting.comparator; refreshSort() applies it again.',
  expectedBehavior:
    'Rows follow the chosen rule and ties keep the declared order. Pinning a row and pressing the button moves it to the top.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'rule',
      label: 'comparator',
      type: 'select',
      default: 'requiredFirst',
      options: [
        { value: 'requiredFirst', label: 'requiredFirst' },
        { value: 'byType', label: 'byType' },
        { value: 'reverse', label: 'reverse' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'custom';\ngrid.sorting = { comparator: (a, b) => a.label.length - b.label.length };\ngrid.refreshSort();",
  ),
  async render(target, values) {
    let pinned = '';
    const rules: Record<string, Comparator> = {
      requiredFirst: (a, b) =>
        Number(b.descriptor.required ?? false) -
        Number(a.descriptor.required ?? false),
      byType: (a, b, { collator }) =>
        collator.compare(a.descriptor.type ?? '', b.descriptor.type ?? ''),
      reverse: (a, b) => b.declarationIndex - a.declarationIndex,
    };
    const rule = rules[String(values['rule'])]!;
    const grid = await renderPropertyGrid(target, {
      sortMode: 'custom',
      sorting: {
        comparator: (a, b, context) =>
          Number(b.key === pinned) - Number(a.key === pinned) ||
          rule(a, b, context),
      },
      descriptors: [
        { key: 'title', type: 'string' },
        { key: 'port', type: 'number', required: true },
        { key: 'secure', type: 'boolean' },
        { key: 'host', type: 'string', required: true },
      ],
      value: { title: 'api', port: 443, secure: true, host: 'localhost' },
    });
    addButton(target, 'Pin secure and refreshSort()', () => {
      pinned = 'secure';
      grid.refreshSort();
    });
  },
};

export default example;
