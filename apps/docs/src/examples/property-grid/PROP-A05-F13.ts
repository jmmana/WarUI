import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F13',
  title: 'Sort key',
  description:
    'sorting.key chooses what alphabetical order compares: the label or the result of a function.',
  expectedBehavior:
    'With the property name as key, English and French give the same order; with the label they differ.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'key',
      label: 'sorting.key',
      type: 'select',
      default: 'label',
      options: [
        { value: 'label', label: 'label' },
        { value: 'name', label: 'name' },
        { value: 'labelLength', label: 'labelLength' },
      ],
    },
    {
      name: 'language',
      label: 'labels',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'fr', label: 'fr' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'alphabetical';\ngrid.sorting = { key: (descriptor, name) => name };",
  ),
  async render(target, values) {
    const french = values['language'] === 'fr';
    const key = String(values['key']);
    await renderPropertyGrid(target, {
      sortMode: 'alphabetical',
      sorting: {
        key:
          key === 'label'
            ? 'label'
            : (descriptor, name) =>
                key === 'name' ? name : (descriptor.label ?? name).length,
      },
      descriptors: [
        { key: 'height', label: french ? 'Hauteur' : 'Height' },
        { key: 'width', label: french ? 'Largeur' : 'Width' },
        { key: 'color', label: french ? 'Couleur' : 'Colour' },
        { key: 'border', label: french ? 'Bordure' : 'Frame' },
      ],
      value: { height: 1, width: 2, color: 'red', border: 3 },
    });
  },
};

export default example;
