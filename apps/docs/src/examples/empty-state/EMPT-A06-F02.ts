import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F02',
  'Light, dark and auto',
  'Choose a local colour scheme or follow the system preference.',
  choice('theme', 'Theme', 'auto', ['light', 'dark', 'auto']),
  { type: 'first-use', illustration: 'no-data' },
);
