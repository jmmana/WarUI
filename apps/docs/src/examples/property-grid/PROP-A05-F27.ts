import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F27',
  title: 'Right to left and locales',
  description:
    'Headings and rows collate by the locale of the grid; dir="rtl" mirrors the toolbar and the arrows.',
  expectedBehavior:
    'Right to left mirrors the controls; the rows keep the same order from top to bottom.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'dir',
      label: 'dir',
      type: 'select',
      default: 'ltr',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
      ],
    },
    {
      name: 'lang',
      label: 'lang',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'de', label: 'de' },
        { value: 'sv', label: 'sv' },
        { value: 'ar', label: 'ar' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.dir = 'rtl';\ngrid.lang = 'ar';\ngrid.sortMode = 'alphabetical';",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      dir: String(values['dir']),
      lang: String(values['lang']),
      toolbar: true,
      sortMode: 'alphabetical',
      descriptors: [
        { key: 'z', label: 'Zon', category: 'Zon' },
        { key: 'o', label: 'Öga', category: 'Öga' },
        { key: 'a', label: 'Arm', category: 'Arm' },
      ],
      value: { z: 1, o: 2, a: 3 },
      groupByCategory: true,
      sorting: { categoryMode: 'alphabetical' },
    });
  },
};

export default example;
