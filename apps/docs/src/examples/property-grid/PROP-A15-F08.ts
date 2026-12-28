import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F08',
  title: 'Reset the whole grid',
  description:
    'resetAll and the toolbar button put every property back, as one step, after a confirmation when asked.',
  expectedBehavior:
    'With confirmReset, a dialog says how many properties change. Cancel changes nothing; accepting logs war-grid-reset.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'confirmReset',
      label: 'confirmReset',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'target',
      label: 'target',
      type: 'select',
      default: 'default',
      options: [
        { value: 'default', label: 'default' },
        { value: 'original', label: 'original' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.confirmReset = true;\nawait grid.resetAll({ target: 'default' });",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        confirmReset: Boolean(values['confirmReset']),
        value: { retries: 5, timeout: 90, compress: false, label: 'Export' },
        descriptors: {
          retries: { type: 'number', defaultValue: 3 },
          timeout: { type: 'number', defaultValue: 30 },
          compress: { type: 'boolean', defaultValue: true },
          label: { type: 'string' },
        },
      },
      {
        'war-grid-reset': (event) =>
          show(JSON.stringify((event as CustomEvent).detail)),
      },
    );
    addButton(target, 'Restore', () =>
      grid.resetAll({ target: values['target'] as 'default' }),
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
