import type { Example } from '../../lib/examples.js';
import {
  addButton,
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
  featureId: 'PROP-A15-F02',
  title: 'Bold labels away from the default',
  description:
    'With highlightNonDefault, the label of a value that is not its declared default is bold.',
  expectedBehavior:
    'lineWidth is 3, so it is bold. Set it back to 1 and the bold goes. With the toggle off nothing is bold, and isNonDefault still answers.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'highlight',
      label: 'highlightNonDefault',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.highlightNonDefault = true;\ngrid.addEventListener('war-non-default-change', (e) => console.log(e.detail));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        value: { ...createSettings(), lineWidth: 3 },
        descriptors: DESCRIPTORS,
        highlightNonDefault: Boolean(values['highlight']),
      },
      {
        'war-non-default-change': (event) => {
          const { path, nonDefault } = (event as CustomEvent).detail;
          show(`${path}: ${nonDefault ? 'modified' : 'default'}`);
        },
      },
    );
    show = addPanel(target, 'Events', true);
    addButton(target, 'Ask isNonDefault', () =>
      show(`lineWidth isNonDefault: ${grid.isNonDefault('lineWidth')}`),
    );
  },
};

export default example;
