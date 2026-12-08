import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f23.js';
import code from './_element/a15-f23.ts?raw';

export default {
  featureId: 'GRID-A15-F23',
  title: 'Transaction log viewer and export',
  description: 'An opt-in local log of edits, saves, retries and rollbacks.',
  expectedBehavior:
    'Each action adds an entry. Prices are redacted. Export downloads JSON with a schema version; nothing is sent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'changes.sync.log',
      description: 'Off by default; maxEntries and redact.',
    },
    {
      kind: 'Method',
      name: 'changesApi.exportTransactionLog',
      description: 'JSON text.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
