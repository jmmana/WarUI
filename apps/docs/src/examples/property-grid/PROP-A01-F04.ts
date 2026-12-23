import type { WarPropertyBindingMode } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F04',
  title: 'Binding mode',
  description:
    'bindingMode is twoWay, oneWay (read only) or oneWayToSource (writes without reading back); a property can override it.',
  expectedBehavior:
    'With oneWay the counter updates and cannot be edited, while label stays editable if it overrides the mode.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Grid bindingMode',
      type: 'select',
      default: 'oneWay',
      options: [
        { value: 'oneWay', label: 'oneWay' },
        { value: 'twoWay', label: 'twoWay' },
        { value: 'oneWayToSource', label: 'oneWayToSource' },
      ],
    },
    {
      name: 'label',
      label: 'Label bindingMode',
      type: 'select',
      default: 'twoWay',
      options: [
        { value: 'twoWay', label: 'twoWay' },
        { value: 'oneWay', label: 'oneWay' },
        { value: 'oneWayToSource', label: 'oneWayToSource' },
      ],
    },
    {
      name: 'ticker',
      label: 'Run source ticker',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.bindingMode = 'oneWay';\ngrid.descriptors = { label: { bindingMode: 'twoWay' } };\nsetInterval(() => (grid.value = { ...grid.value, counter: grid.value.counter + 1 }), 1000);",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      value: { counter: 0, label: 'Sensor' },
      bindingMode: values['mode'] as WarPropertyBindingMode,
      descriptors: {
        label: { bindingMode: values['label'] as WarPropertyBindingMode },
      },
    });
    if (!values['ticker']) return;
    const timer = setInterval(() => {
      if (!grid.isConnected) return clearInterval(timer);
      const value = grid.value as { counter: number };
      grid.value = { ...value, counter: value.counter + 1 };
    }, 1000);
  },
};

export default example;
