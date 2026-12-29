import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  amount,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const handleLookup =
  (latency: number, failure: number) =>
  async (name: string, _: unknown, signal: AbortSignal) => {
    await new Promise((done) => setTimeout(done, latency));
    if (signal.aborted) return null;
    if (Math.random() * 100 < failure) throw new Error('offline');
    return ['logs', 'data', 'backup'].includes(name)
      ? 'Name already in use.'
      : null;
  };

const example: Example = {
  featureId: 'PROP-A12-F19',
  title: 'debounce and pending commit',
  description:
    'Late answers are dropped; a commit during a check waits, is refused or goes on.',
  expectedBehavior:
    'Fast typing sends one request and old ones are marked aborted.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    amount('debounce', 'debounce (ms)', 300),
    check('random', 'random latency', true),
    choice('policy', 'pending commit', 'wait', ['wait', 'block', 'allow']),
  ],
  sources: validationSources(
    "{ validation: { validationTrigger: 'change', pendingCommitPolicy: 'wait' } }",
  ),
  async render(target, values) {
    const lookup = handleLookup(0, 0);
    const slow = async (
      name: string,
      context: unknown,
      signal: AbortSignal,
    ) => {
      await new Promise((done) =>
        setTimeout(done, values['random'] ? Math.random() * 2000 : 800),
      );
      return lookup(name, context, signal);
    };
    const { api, log } = await renderValidationGrid(target, {
      value: { bucket: 'logs-prod', region: 'eu' },
      descriptors: {
        bucket: {
          validation: {
            asyncDebounceMs: Number(values['debounce']),
            asyncValidators: [slow],
          },
        },
      },
      options: {
        validation: {
          validationTrigger: 'change',
          pendingCommitPolicy: values['policy'] as 'wait',
        },
      },
    });
    api.on('asyncValidationStart', (event) =>
      log(`sent ${String(event.value)}`),
    );
    api.on('asyncValidationAborted', ({ path }) => log(`aborted ${path}`));
    api.on('asyncValidationEnd', (event) =>
      log(`applied ${String(event.value)}`),
    );
  },
};

export default example;
