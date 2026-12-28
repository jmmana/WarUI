import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F18',
  title: 'Reset policies and veto',
  description:
    'resettable and excludeFromResetAll protect properties, and war-before-reset can veto a reset.',
  expectedBehavior:
    'Reset all keeps deviceName and lists it as skipped. A veto leaves everything as it was.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'veto',
      label: 'veto category resets',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'resettable',
      label: 'deviceName resettable',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.addEventListener('war-before-reset', (event) => {\n  if (event.detail.scope === 'category') event.preventDefault();\n});",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(target, {
      groupByCategory: true,
      showResetButton: 'always',
      value: { deviceName: 'Lab phone', volume: 9, brightness: 80 },
      descriptors: {
        deviceName: {
          category: 'Identity',
          defaultValue: 'Device',
          excludeFromResetAll: true,
          resettable: Boolean(values['resettable']),
        },
        volume: { category: 'Sound', defaultValue: 5 },
        brightness: { category: 'Screen', defaultValue: 50 },
      },
    });
    grid.addEventListener('war-before-reset', (event) => {
      const { scope } = (event as CustomEvent<{ scope: string }>).detail;
      if (values['veto'] && scope === 'category') event.preventDefault();
    });
    grid.addEventListener('war-reset-result', () =>
      show(JSON.stringify(grid.getResetResult())),
    );
    addButton(target, 'Reset deviceName', () => {
      void grid.resetToDefault('deviceName');
    });
    addButton(target, 'Reset Sound', () => void grid.resetCategory('Sound'));
    addButton(target, 'Reset all', () => void grid.resetAll());
    show = addPanel(target, 'Result', true);
  },
};

export default example;
