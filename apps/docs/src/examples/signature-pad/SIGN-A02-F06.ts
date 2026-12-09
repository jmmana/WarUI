import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F06',
  'Borders, shadows and focus',
  'Border, radius and focus ring follow tokens; drawing and invalid states are styled.',
  {
    setup: ({ s, button }) => {
      button('Round tokens', () => {
        s.style.setProperty('--war-radius-md', '1.2rem');
        s.style.setProperty('--war-color-primary', '#be123c');
      });
      button('Focus', () => s.shadowRoot!.querySelector('svg')!.focus());
    },
    code: "button('Round tokens', () => { s.style.setProperty('--war-radius-md', '1.2rem'); s.style.setProperty('--war-color-primary', '#be123c'); });\nbutton('Focus', () => s.shadowRoot!.querySelector('svg')!.focus());",
  },
);
