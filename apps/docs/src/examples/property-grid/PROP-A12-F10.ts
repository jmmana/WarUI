import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addPanel,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F10',
  title: 'commit blocking',
  description:
    'An invalid value never reaches the object. Escape always leaves the edit.',
  expectedBehavior: 'Typing 70000 and Enter keeps 8080 in the object.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('behavior', 'invalid commit', 'keep-editing', [
      'keep-editing',
      'revert',
      'keep-draft',
    ]),
    check('warnings', 'commit with warnings', true),
    check('escape', 'Escape cancels', true),
  ],
  sources: validationSources(
    "{ validation: { invalidCommitBehavior: 'keep-editing' } }",
  ),
  async render(target, values) {
    const value = { port: 8080, host: 'api' };
    const { api, log } = await renderValidationGrid(target, {
      value,
      descriptors: {
        port: { validation: { min: 1, max: 65535 } },
      },
      options: {
        validation: {
          invalidCommitBehavior: values['behavior'] as 'revert',
          blockingSeverities: values['warnings']
            ? ['error']
            : ['error', 'warning'],
          escapeCancels: Boolean(values['escape']),
        },
      },
    });
    const show = addPanel(target, 'Object');
    show(JSON.stringify(value));
    api.on('change', () => show(JSON.stringify(value)));
    api.on('commitBlocked', (event) =>
      log(`commitBlocked ${event.path} ${String(event.value)}`),
    );
  },
};

export default example;
