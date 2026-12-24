import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F10',
  title: 'Collation by locale',
  description:
    'sorting.locale and sorting.collator are those of Intl.Collator; numbers inside labels sort by value unless numeric is false.',
  expectedBehavior:
    'German puts the accented letter next to its base letter and Swedish puts it after z. With numeric on, Item 2 goes before Item 10.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'locale',
      label: 'sorting.locale',
      type: 'select',
      default: 'de',
      options: [
        { value: 'de', label: 'de' },
        { value: 'sv', label: 'sv' },
        { value: 'en', label: 'en' },
        { value: 'tr', label: 'tr' },
        { value: 'ja', label: 'ja' },
      ],
    },
    { name: 'numeric', label: 'numeric', type: 'checkbox', default: true },
    {
      name: 'sensitivity',
      label: 'sensitivity',
      type: 'select',
      default: 'variant',
      options: [
        { value: 'variant', label: 'variant' },
        { value: 'base', label: 'base' },
        { value: 'accent', label: 'accent' },
        { value: 'case', label: 'case' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'alphabetical';\ngrid.sorting = { locale: 'de', collator: { numeric: true } };",
  ),
  async render(target, values) {
    const labels = ['Item 10', 'Zebra', 'Item 2', 'Ärger', 'Anker', 'item 2'];
    await renderPropertyGrid(target, {
      sortMode: 'alphabetical',
      sorting: {
        locale: String(values['locale']),
        collator: {
          numeric: Boolean(values['numeric']),
          sensitivity: values[
            'sensitivity'
          ] as Intl.CollatorOptions['sensitivity'] & string,
        },
      },
      descriptors: labels.map((label, i) => ({ key: `k${i}`, label })),
      value: Object.fromEntries(labels.map((_, i) => [`k${i}`, i])),
    });
  },
};

export default example;
