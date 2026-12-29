import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F16',
  title: 'Validation messages in the panel',
  description:
    'The panel lists what is wrong with the focused value, errors before warnings.',
  expectedBehavior:
    'Type a width over 100 to see an error; a multiple of 8 gets a warning and is still accepted.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'show',
      label: 'descriptionPanel.showValidation',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'placement',
      label: 'descriptionPanel.validationPlacement',
      type: 'select',
      options: ['above', 'below'],
      default: 'above',
    },
    {
      name: 'severity',
      label: 'descriptionPanel.validationSeverity',
      type: 'select',
      options: ['all', 'errors'],
      default: 'all',
    },
  ],
  sources: propertyGridSources(
    "grid.descriptionPanel = { showValidation: true };\ngrid.descriptors = {\n  width: { validate: (value) => value % 8 ? '' : [{ message: 'A round size.', severity: 'warning' }] },\n};",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      descriptionPanel: {
        showValidation: values['show'] !== false,
        validationPlacement:
          values['placement'] === 'below' ? 'below' : 'above',
        validationSeverity: values['severity'] === 'errors' ? 'errors' : 'all',
      },
      descriptors: {
        width: {
          description: 'How wide the panel is, in pixels.',
          validate: (value: unknown) => [
            ...(Number(value) > 100
              ? [{ message: 'At most 100 pixels.' }]
              : []),
            ...(Number(value) % 8
              ? []
              : [
                  {
                    message: 'A multiple of 8 leaves no half pixels.',
                    severity: 'warning' as const,
                  },
                ]),
          ],
        },
      },
      value: { width: 64, height: 48 },
    });
  },
};

export default example;
