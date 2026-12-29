import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F13',
  title: 'Bulk getValues and setValues',
  description: 'Apply a preset in one call, all or nothing if you want.',
  expectedBehavior:
    'In atomic mode an invalid preset changes nothing and lists its errors.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'preset',
      type: 'select',
      default: 'invalid',
      options: ['small', 'large', 'invalid'],
    },
    { name: 'atomic', label: 'atomic', type: 'checkbox', default: true },
  ],
  sources: apiSources(
    "api.on('changeBatch', ({ changes }) => console.log(changes));\nconst result = await api.setValues(\n  { width: 200, 'font.size': 18 },\n  { atomic: true },\n);\napi.getValues();",
  ),
  async render(target, values) {
    const presets: Record<string, Record<string, unknown>> = {
      small: { width: 80, 'font.size': 11 },
      large: { width: 320, 'font.size': 22 },
      invalid: { width: -1, 'font.size': 18 },
    };
    const { api, log } = await renderApiGrid(
      target,
      {},
      {
        descriptors: {
          width: {
            validate: (value) => (Number(value) < 0 ? 'Not negative' : ''),
          },
        },
      },
    );
    addButton(target, 'Apply preset', async () => {
      const result = await api.setValues(presets[String(values['preset'])]!, {
        atomic: values['atomic'] !== false,
      });
      log(JSON.stringify(result));
    });
  },
};

export default example;
