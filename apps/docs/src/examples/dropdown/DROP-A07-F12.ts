import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F12',
  'Touch and pointer accessibility',
  'Large targets; nothing needs hover.',
  {
    setup: ({ drop }) => {
      drop.style.setProperty('--war-dropdown-item-height', '44px');
    },
    code: "drop.style.setProperty('--war-dropdown-item-height', '44px');",
  },
);
