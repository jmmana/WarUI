import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const DESCRIPTORS = {
  lineWidth: { type: 'number', defaultValue: 1 },
  showLegend: { type: 'boolean', defaultValue: true },
  showGrid: { type: 'boolean', defaultValue: false },
  opacity: { type: 'number', defaultValue: 100 },
  theme: { defaultValue: 'light' },
  decimals: { type: 'number', defaultValue: 2 },
} as const;

const createSettings = () => ({
  lineWidth: 1,
  showLegend: true,
  showGrid: false,
  opacity: 100,
  theme: 'light',
  decimals: 2,
  title: 'Sales',
  dataSourceId: 'ds-1',
});

const example: Example = {
  featureId: 'PROP-A15-F01',
  title: 'Declared defaults',
  description:
    'A descriptor may declare a defaultValue. hasDefault and getDefaultValue tell what the factory state is.',
  expectedBehavior:
    'Pick a property: the panel shows its default, or no default for title and dataSourceId. Nothing is marked as modified.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'property',
      label: 'property',
      type: 'select',
      default: 'lineWidth',
      options: [
        { value: 'lineWidth', label: 'lineWidth' },
        { value: 'showLegend', label: 'showLegend' },
        { value: 'showGrid', label: 'showGrid' },
        { value: 'opacity', label: 'opacity' },
        { value: 'theme', label: 'theme' },
        { value: 'decimals', label: 'decimals' },
        { value: 'title', label: 'title' },
        { value: 'dataSourceId', label: 'dataSourceId' },
      ],
    },
    {
      name: 'json',
      label: 'show descriptors',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = { lineWidth: { defaultValue: 1 } };\ngrid.hasDefault('lineWidth');\ngrid.getDefaultValue('lineWidth');",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      value: createSettings(),
      descriptors: DESCRIPTORS,
    });
    const show = addPanel(target, 'Declared default', true);
    const name = String(values['property']);
    show(
      grid.hasDefault(name)
        ? `${name}: default ${JSON.stringify(grid.getDefaultValue(name))}`
        : `${name}: no default`,
    );
    if (values['json'])
      addPanel(target, 'Descriptors')(JSON.stringify(DESCRIPTORS, null, 2));
  },
};

export default example;
