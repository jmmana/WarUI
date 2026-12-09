import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F09',
  'Fullscreen and large signing mode',
  'Large signing covers the screen, hints to rotate and has a Done button.',
  {
    attributes: [['expandable', true]],
    setup: ({ s, button }) => {
      button('Open large', () => {
        s.expanded = true;
      });
    },
    code: "button('Open large', () => { s.expanded = true; });",
  },
);
