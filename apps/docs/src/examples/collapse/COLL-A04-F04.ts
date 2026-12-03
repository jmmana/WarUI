import { collapseExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';
export default collapseExample(
  'COLL-A04-F04',
  'URL hash and history',
  'Choose whether opening the panel adds or replaces its history entry.',
  choice('hash-sync', 'History', 'replace', ['push', 'replace']),
  { id: 'collapse-deep-link', 'open-on-hash': '' },
);
