import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F12',
  'Disabled and loading trigger',
  'The trigger shows why it cannot open.',
  {
    attributes: [['disabled-reason', 'You need edit rights']],
    setup: ({ drop, button }) => {
      button('Toggle disabled', () => {
        drop.disabled = !drop.disabled;
      });
      button('Toggle busy', () => {
        drop.busy = !drop.busy;
      });
    },
    code: "button('Toggle disabled', () => { drop.disabled = !drop.disabled; });\nbutton('Toggle busy', () => { drop.busy = !drop.busy; });",
  },
);
