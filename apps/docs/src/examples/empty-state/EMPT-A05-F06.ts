import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F06',
  'Item-level semantics',
  'Choose a suggestion to inspect its label, selected state and position within the available options.',
  check('more-items', 'Include third suggestion', true),
  { type: 'no-results' },
  '',
  (element, value, result) => {
    element.suggestions = value
      ? ['All items', 'Active items', 'Archived items']
      : ['All items', 'Active items'];
    element.addEventListener('war-action', ({ detail }) => {
      if (detail.action !== 'suggestion') return;
      void element.updateComplete.then(() => {
        const selected = element.shadowRoot
          ?.querySelector('[aria-current=true]')
          ?.closest('li');
        result.textContent = `${detail.value}, selected, item ${selected?.getAttribute('aria-posinset')} of ${selected?.getAttribute('aria-setsize')}`;
      });
    });
  },
);
