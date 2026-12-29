import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  amount,
  check,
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
  featureId: 'PROP-A12-F18',
  title: 'async validators',
  description: 'Checks that ask a server, with a pending state.',
  expectedBehavior:
    '"Checking…" shows while it waits; a taken name shows an error.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    amount('latency', 'latency (ms)', 800),
    amount('failure', 'failure rate %', 0),
    check('sync', 'only when sync rules pass', true),
  ],
  sources: validationSources(
    '{ validation: { asyncRunsAfterSync: true } } // { bucket: { validation: { asyncValidators: [check] } } }',
  ),
  async render(target, values) {
    const { api, log } = await renderValidationGrid(target, {
      value: { bucket: 'logs-prod', region: 'eu' },
      descriptors: {
        bucket: {
          validation: {
            required: true,
            asyncValidators: [
              handleLookup(
                Number(values['latency']),
                Number(values['failure']),
              ),
            ],
          },
        },
      },
      options: { validation: { asyncRunsAfterSync: Boolean(values['sync']) } },
    });
    api.on('asyncValidationStart', ({ path }) => log(`start ${path}`));
    api.on('asyncValidationEnd', ({ path, durationMs }) =>
      log(`end ${path} ${durationMs} ms`),
    );
  },
};

export default example;
