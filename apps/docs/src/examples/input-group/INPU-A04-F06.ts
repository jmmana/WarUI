import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F06',
  'Width control',
  'Width can be fixed, full or limited by a minimum.',
  {
    attributes: [
      ['label', 'Search'],
      ['prefix', '\ud83d\udd0d'],
    ],
    setup: ({ g, button }) => {
      button('24rem', () => (g.width = '24rem'));
      button('Block', () => {
        g.width = '100%';
        g.block = true;
      });
      button('Minimum 20rem', () =>
        g.style.setProperty('--war-input-group-min-width', '20rem'),
      );
    },
    code: "button('24rem', () => (g.width = '24rem'));\nbutton('Block', () => { g.width = '100%'; g.block = true; });\nbutton('Minimum 20rem', () => g.style.setProperty('--war-input-group-min-width', '20rem'));",
  },
);
