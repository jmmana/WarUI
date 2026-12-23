import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F08',
  title: 'Allowed values',
  description:
    'options offer labels and store values, as a drop-down, radio buttons or segmented buttons.',
  expectedBehavior:
    'The editor shows labels and writes values. A value that is not offered shows as unknown unless custom values are allowed. A disabled option cannot be chosen.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'editor',
      label: 'Editor of align',
      type: 'select',
      default: 'select',
      options: ['select', 'radio', 'segmented'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'custom', label: 'Custom tags', type: 'checkbox', default: true },
    { name: 'off', label: 'Disable justify', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.descriptors = {\n  align: {\n    editor: 'segmented',\n    options: [{ value: 'start', label: 'Left' }, { value: 'justify', label: 'Justify', disabled: true }],\n  },\n  tag: { options: ['news', 'sport'], allowCustomValue: true },\n};",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      descriptors: {
        align: {
          editor: String(values['editor']),
          options: [
            { value: 'start', label: 'Left' },
            { value: 'center', label: 'Center' },
            { value: 'end', label: 'Right' },
            {
              value: 'justify',
              label: 'Justify',
              disabled: Boolean(values['off']),
            },
          ],
        },
        size: {
          options: [
            { value: 1, label: 'Small', icon: '▫' },
            { value: 2, label: 'Large', icon: '◻' },
            { value: 3, label: 'Huge', disabled: true },
          ],
        },
        tag: {
          options: ['news', 'sport'],
          allowCustomValue: Boolean(values['custom']),
        },
      },
      value: { align: 'start', size: 9, tag: 'travel' },
    });
    const show = addPanel(target, 'Stored values');
    const write = () => show(JSON.stringify(grid.value));
    grid.addEventListener('war-value-change', write);
    write();
  },
};

export default example;
