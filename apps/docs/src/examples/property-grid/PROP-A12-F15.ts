import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F15',
  title: 'object rules',
  description:
    'Invariants of the whole object, in a banner. A rule of one field should give its path.',
  expectedBehavior: 'The banner says the total until it is 100.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('placement', 'banner', 'top', ['top', 'bottom', 'summary-only']),
    check('related', 'highlight related', true),
    choice('severity', 'severity', 'error', ['error', 'warning']),
  ],
  sources: validationSources(
    '{ validation: { objectValidators: [(object) => ({ message, relatedPaths })] } }',
  ),
  async render(target, values) {
    await renderValidationGrid(target, {
      value: { blue: 50, green: 30, canary: 30 },
      descriptors: {},
      options: {
        validation: {
          objectMessagePlacement: values['placement'] as 'top',
          highlightRelated: Boolean(values['related']),
          summary: { enabled: values['placement'] === 'summary-only' },
          objectValidators: [
            (object: { blue: number; green: number; canary: number }) => {
              const total = object.blue + object.green + object.canary;
              if (total === 100) return null;
              return {
                message: `Weights must total 100% (currently ${total}%).`,
                severity: values['severity'] as 'error',
                relatedPaths: ['blue', 'green', 'canary'],
              };
            },
          ],
        },
      },
    });
  },
};

export default example;
