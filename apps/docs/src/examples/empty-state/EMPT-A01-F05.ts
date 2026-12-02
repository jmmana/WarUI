import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F05',
  'Primary and secondary actions',
  'Activate either slotted action and see the action event.',
  { name: 'locked', label: 'Disable create', type: 'checkbox', default: false },
  { title: 'No items' },
  '<button slot="actions" type="button">Create item</button><a slot="actions" href="#learn-more">Learn more</a>',
  (element, value) => {
    element
      .querySelector('button')
      ?.toggleAttribute('disabled', value === true);
  },
);
