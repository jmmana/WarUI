import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F11',
  'Scoped theming and inheritance',
  'A themed ancestor themes only the controls inside it.',
  {
    setup: ({ d, stage, el, make }) => {
      const dark = el('div', '', {
        'data-war-theme': 'dark',
        style: 'padding:1rem;background:var(--war-color-surface)',
      });
      stage.append(dark);
      dark.append(
        make({ label: 'Inside a dark panel', appearance: 'outline' }),
      );
      d.appearance = 'outline';
    },
    code: "const dark = el('div', '', { 'data-war-theme': 'dark', style: 'padding:1rem;background:var(--war-color-surface)' });\nstage.append(dark);\ndark.append(make({ label: 'Inside a dark panel', appearance: 'outline' }));\nd.appearance = 'outline';",
  },
);
