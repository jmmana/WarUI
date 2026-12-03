import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A02-F12',
  'State transitions',
  'Select the current content state to preview its transition.',
  choice('state', 'State', 'empty', ['loading', 'empty', 'filled']),
  { type: 'first-use', transition: '' },
  '<p>New item added.</p>',
  (element, value) => {
    element.toggleAttribute('loading', value === 'loading');
    element.toggleAttribute('filled', value === 'filled');
  },
);
