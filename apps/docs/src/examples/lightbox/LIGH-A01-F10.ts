import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F10',
  'Backdrop video and ambient mode',
  'A blurred copy of the picture colours the surroundings.',
  {
    attributes: [
      ['mode', 'dock'],
      ['ambient', true],
      ['padding', '1rem'],
    ],
    setup: ({ s, button }) => {
      button('Open', () => s.open());
      button('Next picture', () => s.next());
      button('More blur', () => {
        s.ambientBlur = 80;
      });
    },
    code: "button('Open', () => s.open());\nbutton('Next picture', () => s.next());\nbutton('More blur', () => { s.ambientBlur = 80; });",
  },
);
