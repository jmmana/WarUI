import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F11',
  'Scoped theming and inheritance',
  'The list follows the theme of its region.',
  {
    setup: ({ drop, stage, el }) => {
      const region = el('div', '', {
        'data-war-theme': 'dark',
        style: 'padding:1rem',
      });
      region.append(drop);
      stage.append(region);
    },
    code: "const region = el('div', '', { 'data-war-theme': 'dark', style: 'padding:1rem' });\nregion.append(drop);\nstage.append(region);",
  },
);
