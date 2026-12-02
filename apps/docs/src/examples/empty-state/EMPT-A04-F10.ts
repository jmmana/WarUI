import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A04-F10',
  'Print behaviour',
  'Select the print mode, then use browser print preview.',
  choice('print-mode', 'Print mode', 'message', ['full', 'message', 'hide']),
  { type: 'first-use' },
);
