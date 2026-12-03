import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F12',
  'Descriptions of change over time',
  'Activate Clear filters to update the message, then activate Read changes to request the latest summary.',
  check('automatic', 'Announce changes automatically', true),
  { type: 'no-results' },
  '<div slot="actions"><button type="button">Clear filters</button> <button type="button">Read changes</button></div>',
  (element, value, result) => {
    element.announceLevel = value ? 'detailed' : 'off';
    const [update, read] = element.querySelectorAll('button');
    update?.addEventListener('click', () => {
      element.description = 'All items are now visible.';
      element.title = 'Filters cleared';
      void element.updateComplete.then(() => {
        result.textContent = element.changeSummary;
      });
    });
    read?.addEventListener('click', () => {
      result.textContent = element.describeChanges();
      element.announceLevel = 'detailed';
      element.announce(result.textContent);
    });
  },
);
