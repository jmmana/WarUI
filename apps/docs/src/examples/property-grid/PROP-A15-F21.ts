import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F21',
  title: 'Unset, default and null',
  description:
    'A missing key inherits its default. resetMode decides whether a reset writes the default or takes the key away.',
  expectedBehavior:
    'In unset mode a reset removes the key from the JSON; in assignDefault mode it writes the default.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'resetMode',
      label: 'resetMode',
      type: 'select',
      default: 'unset',
      options: [
        { value: 'unset', label: 'unset' },
        { value: 'assignDefault', label: 'assignDefault' },
      ],
    },
    {
      name: 'nulls',
      label: 'nullMeansDefault',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'explicit',
      label: 'mark values set to their default',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.resetMode = 'unset';\ngrid.isExplicitlySet('radius');",
  ),
  async render(target, values) {
    const theme = { accent: null, radius: 8 };
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(target, {
      resetMode: values['resetMode'] as 'unset',
      nullMeansDefault: Boolean(values['nulls']),
      showExplicitDefaults: Boolean(values['explicit']),
      highlightNonDefault: true,
      showResetButton: 'always',
      value: theme,
      descriptors: {
        accent: { type: 'string', defaultValue: 'teal' },
        radius: { type: 'number', defaultValue: 4 },
        size: { type: 'number', defaultValue: 14 },
      },
    });
    const update = () => show(JSON.stringify(grid.value, null, 2));
    grid.addEventListener('war-value-change', () => queueMicrotask(update));
    show = addPanel(target, 'JSON');
    update();
  },
};

export default example;
