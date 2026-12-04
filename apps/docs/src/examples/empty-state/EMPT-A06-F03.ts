import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F03',
  'High-contrast theme',
  'Compare high-contrast and light rendering. Tab to examine the focus outline.',
  choice('theme', 'Theme', 'high-contrast', ['high-contrast', 'light']),
  { type: 'first-use' },
);
