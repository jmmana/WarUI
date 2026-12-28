import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const OPTIONS = ['bold', 'dot', 'bar', 'none'].map((value) => ({
  value,
  label: value,
}));

const example: Example = {
  featureId: 'PROP-A15-F04',
  title: 'Styles of the modified indicators',
  description:
    'nonDefaultIndicator and dirtyIndicator pick bold, a dot, a bar, none or your own mark; two tokens set the colours.',
  expectedBehavior:
    'Edit a value: a row that is both edited and away from its default shows both marks, side by side.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'nonDefault',
      label: 'nonDefaultIndicator',
      type: 'select',
      default: 'bold',
      options: OPTIONS,
    },
    {
      name: 'dirty',
      label: 'dirtyIndicator',
      type: 'select',
      default: 'bar',
      options: OPTIONS,
    },
    { name: 'own', label: 'custom renderer', type: 'checkbox', default: false },
  ],
  sources: propertyGridSources(
    "grid.nonDefaultIndicator = 'bold';\ngrid.dirtyIndicator = 'bar';\n// Tokens: --war-pg-nondefault-color and --war-pg-dirty-color.",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      nonDefaultIndicator: values['nonDefault'] as 'bold',
      dirtyIndicator: values['dirty'] as 'bar',
      ...(values['own'] ? { indicatorRenderer: () => '*' } : {}),
      value: { title: 'Sales', lineWidth: 3, showLegend: true },
      descriptors: {
        lineWidth: { type: 'number', defaultValue: 1 },
        showLegend: { type: 'boolean', defaultValue: true },
      },
    });
  },
};

export default example;
