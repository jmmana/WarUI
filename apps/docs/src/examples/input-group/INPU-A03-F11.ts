import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F11',
  'Confirmation and destructive actions',
  'A destructive action asks first.',
  {
    attributes: [
      ['label', 'Project name'],
      ['clearable', true],
      ['confirm-message', 'Delete this name?'],
    ],
    setup: ({ g }) => {
      g.value = 'Apollo';
      g.confirmActions = ['clear'];
    },
    code: "g.value = 'Apollo';\ng.confirmActions = ['clear'];",
  },
);
