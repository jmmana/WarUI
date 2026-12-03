import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A01-F08',
  'Completed state',
  'Change the semantic colour of the completion message.',
  choice('tone', 'Tone', 'success', ['success', 'neutral', 'info']),
  { type: 'completed', appearance: 'soft', icon: 'check' },
);
