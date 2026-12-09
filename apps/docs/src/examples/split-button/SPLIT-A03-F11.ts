import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F11',
  'Badge / counter pill on primary button or menu items (badge)',
  'Count pills on the primary button and on entries.',
  {
    setup: ({ split, button }) => {
      let count = 3;
      split.primaryBadge = String(count);
      split.items = [
        { id: 'inbox', label: 'Review queue', badge: '12' },
        { id: 'sent', label: 'Sent', badge: '99+' },
      ];
      button('Add one', () => (split.primaryBadge = String(++count)));
    },
    code: "let count = 3;\nsplit.primaryBadge = String(count);\nsplit.items = [{ id: 'inbox', label: 'Review queue', badge: '12' }, { id: 'sent', label: 'Sent', badge: '99+' }];\nbutton('Add one', () => (split.primaryBadge = String(++count)));",
  },
);
