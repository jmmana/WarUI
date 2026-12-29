import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F06',
  title: 'severity levels',
  description: 'Errors block a commit; warnings and info only advise.',
  expectedBehavior:
    'A timeout over 300 warns; as an error it blocks the commit.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('severity', 'timeout rule', 'warning', ['error', 'warning', 'info']),
    check('blockWarnings', 'warnings block too'),
    check('info', 'show info', true),
  ],
  sources: validationSources(
    "{ validation: { blockingSeverities: ['error'] } }",
  ),
  async render(target, values) {
    await renderValidationGrid(target, {
      value: { timeout: 400, name: '', retries: 3 },
      descriptors: {
        timeout: {
          validation: {
            max: 300,
            severity: { max: values['severity'] as 'warning' },
            messages: { max: 'Timeouts above 300s may hide failures.' },
          },
        },
        name: { validation: { required: true } },
        retries: {
          validation: {
            validators: [
              () => ({ message: 'Retries are spaced out.', severity: 'info' }),
            ],
          },
        },
      },
      options: {
        validation: {
          blockingSeverities: values['blockWarnings']
            ? ['error', 'warning']
            : ['error'],
          showInfo: Boolean(values['info']),
        },
      },
    });
  },
};

export default example;
