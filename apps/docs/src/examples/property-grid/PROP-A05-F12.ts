import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
} from '../../lib/property-grid-example.js';

type Comparator = NonNullable<
  import('@warlockcode/warui/components/property-grid/war-property-grid').WarPropertySorting['categoryComparator']
>;

const example: Example = {
  featureId: 'PROP-A05-F12',
  title: 'Order of categories from a comparator',
  description:
    'sorting.categoryComparator orders the headings from their name, properties and place, apart from the order of the rows.',
  expectedBehavior:
    'Headings follow the chosen rule; ties keep the order in which the categories first appear.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'rule',
      label: 'categoryComparator',
      type: 'select',
      default: 'bySize',
      options: [
        { value: 'bySize', label: 'bySize' },
        { value: 'byNameLength', label: 'byNameLength' },
        { value: 'byName', label: 'byName' },
      ],
    },
  ],
  sources: propertyGridSources(
    'grid.sorting = { categoryComparator: (a, b) => b.properties.length - a.properties.length };',
  ),
  async render(target, values) {
    const rules: Record<string, Comparator> = {
      bySize: (a, b) => b.properties.length - a.properties.length,
      byNameLength: (a, b) => a.name.length - b.name.length,
      byName: (a, b) => a.name.localeCompare(b.name),
    };
    await renderPropertyGrid(target, {
      sorting: { categoryComparator: rules[String(values['rule'])]! },
      descriptors: [
        { key: 'host', category: 'Network' },
        { key: 'color', category: 'Look' },
        { key: 'width', category: 'Size' },
        { key: 'height', category: 'Size' },
        { key: 'depth', category: 'Size' },
        { key: 'port', category: 'Network' },
      ],
      value: {
        host: 'a',
        color: 'red',
        width: 1,
        height: 2,
        depth: 3,
        port: 80,
      },
    });
  },
};

export default example;
