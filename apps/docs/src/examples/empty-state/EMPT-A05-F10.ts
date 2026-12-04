import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F10',
  'Reduced motion',
  'Choose the system preference or an override, then activate Create item to transition to the populated view.',
  choice('motion', 'Motion preference', 'auto', ['auto', 'reduce', 'full']),
  { type: 'first-use', transition: '', motion: 'auto' },
  '<p>Project created.</p>',
  (element, value) => {
    element.setAttribute('motion', String(value));
    element.addEventListener('war-action', () => {
      element.filled = true;
    });
  },
);
