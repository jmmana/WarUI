import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F07',
  title: 'Constraints',
  description:
    'constraints require a value and limit its range, step, length or pattern; the editor follows them.',
  expectedBehavior:
    'A value out of range shows a message. With block it is not written; with allowAndFlag it is written and stays flagged. Changing the limits checks the values again.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'invalidCommitPolicy',
      type: 'select',
      default: 'block',
      options: ['block', 'allowAndFlag'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'max', label: 'max of retries', type: 'number', default: 5 },
    {
      name: 'required',
      label: 'Host required',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = {\n  port: { constraints: { required: true, min: 1, max: 65535, step: 1 } },\n  host: { constraints: { pattern: '[a-z0-9.-]+', message: '{label}: letters, digits, dots and dashes' } },\n};\ngrid.invalidCommitPolicy = 'block';",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      invalidCommitPolicy: values['policy'] as 'block' | 'allowAndFlag',
      descriptors: {
        port: { constraints: { required: true, min: 1, max: 65535, step: 1 } },
        host: {
          constraints: {
            required: Boolean(values['required']),
            pattern: '[a-z0-9.-]+',
            message: '{label}: letters, digits, dots and dashes',
          },
        },
        retries: { constraints: { min: 0, max: Number(values['max']) } },
        timeout: { constraints: { min: 0.1, step: 0.1 } },
      },
      value: { port: 8080, host: 'db.local', retries: 3, timeout: 0.5 },
    });
    const show = addPanel(target, 'Checks', true);
    grid.addEventListener('war-validation-change', (event) => {
      const { key, valid, messages } = (event as CustomEvent).detail;
      show(`${key}: ${valid ? 'valid' : messages.join(' ')}`);
    });
  },
};

export default example;
