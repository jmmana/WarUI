import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F01',
  'Design tokens',
  'Design tokens restyle the group live.',
  {
    attributes: [
      ['label', 'Tokens'],
      ['prefix', '@'],
      ['action-label', 'Save'],
    ],
    setup: ({ g, button }) => {
      button('Restyle', () => {
        for (const [name, value] of Object.entries({
          '--war-input-group-radius': '1rem',
          '--war-input-group-addon-surface': 'gold',
          '--war-input-group-height': '3rem',
          '--war-input-group-border': 'purple',
        }))
          g.style.setProperty(name, value);
      });
      button('Reset', () => g.removeAttribute('style'));
    },
    code: "button('Restyle', () => { for (const [name, value] of Object.entries({ '--war-input-group-radius': '1rem', '--war-input-group-addon-surface': 'gold', '--war-input-group-height': '3rem', '--war-input-group-border': 'purple' })) g.style.setProperty(name, value); });\nbutton('Reset', () => g.removeAttribute('style'));",
  },
);
