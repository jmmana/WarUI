import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f20.js';
import code from './_element/a15-f20.ts?raw';

export default {
  featureId: 'GRID-A15-F20',
  title: 'Retry with backoff and error recovery',
  description: 'Transient errors are retried; persistent ones offer a banner.',
  expectedBehavior:
    '503 is retried with growing delays. 422 is not retried and marks the cell. Going offline pauses retries.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'changes.sync.retry',
      description: 'maxAttempts, backoff and retryOn.',
    },
    {
      kind: 'Method',
      name: 'changesApi.retryFailed / discardFailed',
      description: 'Also in the banner.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
