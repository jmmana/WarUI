import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F13',
  title: 'Computed defaults',
  description:
    'A default can be a function of other properties and of `defaultContext`.',
  expectedBehavior:
    'Choosing another preset marks padding as changed, and resetting it writes the new default. refreshDefaults() reads outside data again.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'preset',
      type: 'select',
      default: 'compact',
      options: [
        { value: 'compact', label: 'compact' },
        { value: 'comfortable', label: 'comfortable' },
      ],
    },
    {
      name: 'computed',
      label: 'computed defaults',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "descriptors.padding = {\n  dependsOn: ['preset'],\n  defaultValue: (box) => (box.preset === 'compact' ? 4 : 12),\n};\ngrid.refreshDefaults();",
  ),
  async render(target, values) {
    const computed = (box: object) =>
      (box as { preset: string }).preset === 'compact' ? 4 : 12;
    const grid = await renderPropertyGrid(target, {
      highlightNonDefault: true,
      showResetButton: 'always',
      value: { preset: values['preset'], padding: 4 },
      descriptors: {
        preset: { type: 'string', defaultValue: 'compact' },
        padding: {
          type: 'number',
          dependsOn: ['preset'],
          defaultValue: values['computed'] ? computed : 4,
        },
      },
    });
    addButton(target, 'refreshDefaults()', () => grid.refreshDefaults());
  },
};

export default example;
