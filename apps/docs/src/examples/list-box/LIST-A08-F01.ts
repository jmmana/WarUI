import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F01',
  'Design tokens',
  'Component custom properties restyle the list live.',
  {
    attributes: [
      ['label', 'Tokens'],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      button('Round', () =>
        s.style.setProperty('--war-list-box-radius', '1rem'),
      );
      button('Wide', () =>
        s.style.setProperty('--war-list-box-width', '26rem'),
      );
      button('Accent', () =>
        s.style.setProperty(
          '--war-list-box-accent',
          'var(--war-color-success, seagreen)',
        ),
      );
    },
    code: "button('Round', () => s.style.setProperty('--war-list-box-radius', '1rem'));\nbutton('Wide', () => s.style.setProperty('--war-list-box-width', '26rem'));\nbutton('Accent', () => s.style.setProperty('--war-list-box-accent', 'var(--war-color-success, seagreen)'));",
  },
);
