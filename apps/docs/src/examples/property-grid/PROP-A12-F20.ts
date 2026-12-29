import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  amount,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F20',
  title: 'async object check',
  description:
    'A dry run of the server before saving, with timeout and retries.',
  expectedBehavior: 'Path errors show on their fields; a timeout offers Retry.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    amount('timeout', 'timeout (ms)', 2000),
    choice('mock', 'server', 'paths', [
      'pass',
      'paths',
      'object',
      'timeout',
      'network',
    ]),
    amount('retry', 'retries', 1),
  ],
  sources: validationSources(
    '{ validation: { asyncObjectValidators: [dryRun], asyncTimeoutMs: 2000, asyncRetry: 1 } }',
  ),
  async render(target, values) {
    const mock = String(values['mock']);
    const dryRun = async () => {
      await new Promise((done) =>
        setTimeout(done, mock === 'timeout' ? 60_000 : 400),
      );
      if (mock === 'network') throw new Error('offline');
      if (mock === 'paths')
        return [{ path: 'port', message: 'Conflicts with rule 7.' }];
      return mock === 'object'
        ? 'The policy conflicts with another one.'
        : null;
    };
    const { api, log } = await renderValidationGrid(target, {
      value: { name: 'edge', port: 443 },
      descriptors: {},
      options: {
        validation: {
          asyncObjectValidators: [dryRun],
          asyncTimeoutMs: Number(values['timeout']),
          asyncRetry: Number(values['retry']),
          summary: {
            enabled: true,
            showWhen: 'hasErrors',
            focusOnSubmit: true,
          },
        },
      },
    });
    api.on('objectValidationComplete', ({ valid }) =>
      log(`complete, valid: ${valid}`),
    );
    addButton(target, 'Save', async () => {
      const button = [...target.querySelectorAll('button')].at(-1)!;
      button.setAttribute('aria-disabled', 'true');
      button.textContent = 'Validating…';
      await api.validateAsync();
      button.removeAttribute('aria-disabled');
      button.textContent = 'Save';
    });
  },
};

export default example;
