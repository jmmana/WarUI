import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F09',
  'High contrast and forced colours',
  'Toggle the high-contrast theme preview. Select a suggestion to see its text marker. Enable forced colours in your browser to preview system colours.',
  check('preview', 'High-contrast theme preview', true),
  { type: 'no-results', theme: 'high-contrast', appearance: 'outlined' },
  '',
  (element, value) => {
    if (!value) element.removeAttribute('theme');
    element.suggestions = ['All results', 'Published results'];
  },
);
