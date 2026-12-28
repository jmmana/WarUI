import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F05',
  title: 'Reset a property to its default',
  description:
    'A button, the row menu, Control+Shift+Backspace or resetToDefault puts the declared default back.',
  expectedBehavior:
    'Only rows away from their default offer the reset. It logs the value change and then war-property-reset.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'showResetButton',
      label: 'showResetButton',
      type: 'select',
      default: 'hover',
      options: [
        { value: 'hover', label: 'hover' },
        { value: 'always', label: 'always' },
        { value: 'never', label: 'never' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.showResetButton = 'hover';\nawait grid.resetToDefault('shadowBlur');",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        value: { shadowBlur: 12, lineWidth: 3, showLegend: false, title: 'A' },
        descriptors: {
          shadowBlur: { type: 'number', defaultValue: 4 },
          lineWidth: { type: 'number', defaultValue: 1 },
          showLegend: { type: 'boolean', defaultValue: true },
          title: { type: 'string' },
        },
        showResetButton: values['showResetButton'] as 'hover',
      },
      {
        'war-value-change': () => show('war-value-change'),
        'war-property-reset': () => show('war-property-reset'),
      },
    );
    addButton(target, 'resetToDefault("shadowBlur")', async () =>
      show(`answered ${await grid.resetToDefault('shadowBlur')}`),
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
