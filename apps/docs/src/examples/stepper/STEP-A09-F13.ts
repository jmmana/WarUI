import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F13',
  'Directional Icon Mirroring Policy',
  'Direction glyphs are yours: choose them from the direction.',
  {
    setup: ({ s, button, el }) => {
      s.dir = 'rtl';

      button('Arrow connectors', () => {
        s.connectorTemplate = () => el('span', s.dir === 'rtl' ? '←' : '→');
      });
      button('LTR', () => {
        s.dir = 'ltr';
        s.connectorTemplate = () => el('span', '→');
      });
    },
    code: "s.dir = 'rtl';\n\nbutton('Arrow connectors', () => { s.connectorTemplate = () => el('span', s.dir === 'rtl' ? '←' : '→'); });\nbutton('LTR', () => { s.dir = 'ltr'; s.connectorTemplate = () => el('span', '→'); });",
  },
);
