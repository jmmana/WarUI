import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F12',
  'Group-level disabled and read-only',
  'Disabled and read-only apply to every part, with a reason shown.',
  {
    attributes: [
      ['label', 'Account'],
      ['prefix', 'ID'],
      ['clearable', true],
      ['action-label', 'Save'],
      ['disabled-reason', 'Your plan does not allow edits'],
    ],
    setup: ({ g, button }) => {
      g.value = 'A-100';
      button('Toggle disabled', () => (g.disabled = !g.disabled));
      button('Toggle read-only', () => (g.readOnly = !g.readOnly));
    },
    code: "g.value = 'A-100';\nbutton('Toggle disabled', () => (g.disabled = !g.disabled));\nbutton('Toggle read-only', () => (g.readOnly = !g.readOnly));",
  },
);
