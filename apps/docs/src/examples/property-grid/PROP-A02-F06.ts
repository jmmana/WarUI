import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const DEFAULTS = ['north', 'south'];

const example: Example = {
  featureId: 'PROP-A02-F06',
  title: 'Default values and reset',
  description:
    'defaultValue marks the rows that differ and lets the user put them back, one or all.',
  expectedBehavior:
    'Two rows start marked. Their button restores the default, removes the mark and fires war-property-reset once; Reset all does it for every row.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mark',
      label: 'Mark differences',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'order',
      label: 'Ignore order of colors',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.showModifiedIndicator = true;\ngrid.descriptors = {\n  width: { defaultValue: 600 },\n  colors: { defaultValue: () => ['north', 'south'] },\n};\nawait grid.resetAll();",
  ),
  async render(target, values) {
    const sameSet = (value: unknown, other: unknown) =>
      String([...(value as string[])].sort()) ===
      String([...(other as string[])].sort());
    const grid = await renderPropertyGrid(target, {
      showModifiedIndicator: Boolean(values['mark']),
      descriptors: {
        width: { defaultValue: 600 },
        legend: { defaultValue: true },
        colors: {
          defaultValue: () => [...DEFAULTS],
          ...(values['order'] && { isDefault: sameSet }),
        },
        title: {},
      },
      value: {
        width: 800,
        legend: true,
        colors: ['south', 'north'],
        title: 'Sales',
      },
    });
    const show = addPanel(target, 'Resets', true);
    grid.addEventListener('war-property-reset', (event) =>
      show(`reset: ${(event as CustomEvent).detail.keys.join(', ')}`),
    );
    addButton(target, 'Reset all', () => grid.resetAll());
  },
};

export default example;
