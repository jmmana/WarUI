import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F08',
  'Disabled items with reasons',
  'Arrows skip disabled items; allow focus to read the reason.',
  {
    setup: ({ drop, log, button }) => {
      drop.items = [
        { id: 'a', label: 'View' },
        {
          id: 'b',
          label: 'Edit',
          disabled: true,
          disabledReason: 'Read only file',
        },
        { id: 'c', label: 'Print' },
      ];
      button('Toggle focusable disabled', () => {
        drop.focusableDisabled = !drop.focusableDisabled;
        log(`focusable ${drop.focusableDisabled}`);
      });
    },
    code: "drop.items = [{ id: 'a', label: 'View' }, { id: 'b', label: 'Edit', disabled: true, disabledReason: 'Read only file' }, { id: 'c', label: 'Print' }];\nbutton('Toggle focusable disabled', () => { drop.focusableDisabled = !drop.focusableDisabled; log(`focusable ${drop.focusableDisabled}`); });",
  },
);
