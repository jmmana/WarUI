import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

/** `#FFF` and `#ffffff` are one colour. */
const asColor = (value: unknown) => {
  const text = String(value).toLowerCase();
  return text.length === 4 ? text.replace(/[0-9a-f]/g, '$&$&') : text;
};

const example: Example = {
  featureId: 'PROP-A15-F12',
  title: 'Comparers for the changed marks',
  description:
    'equals, typeComparers, defaultComparer and floatTolerance decide when two values count as the same.',
  expectedBehavior:
    'Under strict comparison several rows look changed. Deep comparison, a tolerance or the colour normaliser clears them.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'defaultComparer',
      label: 'defaultComparer',
      type: 'select',
      default: 'strict',
      options: [
        { value: 'strict', label: 'strict' },
        { value: 'deep', label: 'deep' },
      ],
    },
    {
      name: 'tolerance',
      label: 'floatTolerance',
      type: 'number',
      default: 0,
      min: 0,
      max: 0.1,
    },
    {
      name: 'colors',
      label: 'colour normaliser',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.defaultComparer = 'deep';\ngrid.floatTolerance = 0.001;",
  ),
  async render(target, values) {
    const equals = values['colors']
      ? (a: unknown, b: unknown) => asColor(a) === asColor(b)
      : undefined;
    await renderPropertyGrid(target, {
      highlightNonDefault: true,
      defaultComparer: values['defaultComparer'] as 'strict',
      floatTolerance: Number(values['tolerance']),
      value: {
        ink: '#fff',
        ratio: 0.30000000000000004,
        tags: ['a'],
        box: { w: 1 },
      },
      descriptors: {
        ink: {
          type: 'string',
          defaultValue: '#FFFFFF',
          ...(equals ? { equals } : {}),
        },
        ratio: { type: 'number', defaultValue: 0.3 },
        tags: { defaultValue: ['a'] },
        box: { defaultValue: { w: 1 }, properties: { w: {} } },
      },
    });
  },
};

export default example;
