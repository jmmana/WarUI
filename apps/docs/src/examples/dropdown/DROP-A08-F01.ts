import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F01',
  'Design tokens',
  'Variables restyle the list.',
  {
    setup: ({ drop }) => {
      drop.style.setProperty(
        '--war-dropdown-highlight',
        'var(--war-color-primary)',
      );
      drop.style.setProperty('--war-dropdown-radius', '1rem');
    },
    code: "drop.style.setProperty('--war-dropdown-highlight', 'var(--war-color-primary)');\ndrop.style.setProperty('--war-dropdown-radius', '1rem');",
  },
);
