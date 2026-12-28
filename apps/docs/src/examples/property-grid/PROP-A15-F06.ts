import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F06',
  title: 'Revert a property to its original value',
  description:
    'revertToOriginal and showRevertButton undo the edits of this session, not the values that were loaded.',
  expectedBehavior:
    'Edit a value: the revert button appears. It puts the loaded value back and logs war-property-revert.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'showRevertButton',
      label: 'showRevertButton',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'showResetButton',
      label: 'showResetButton',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.showRevertButton = true;\nawait grid.revertToOriginal('margin');",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    await renderPropertyGrid(
      target,
      {
        value: { margin: 20, padding: 8, header: 'Quarterly' },
        descriptors: {
          margin: { type: 'number', defaultValue: 10 },
          padding: { type: 'number', defaultValue: 8 },
          header: { type: 'string' },
        },
        showRevertButton: Boolean(values['showRevertButton']),
        showResetButton: values['showResetButton'] ? 'always' : 'never',
      },
      {
        'war-property-revert': (event) =>
          show(JSON.stringify((event as CustomEvent).detail)),
      },
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
