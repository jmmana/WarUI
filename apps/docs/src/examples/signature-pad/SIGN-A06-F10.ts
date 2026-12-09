import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F10',
  'High contrast and low vision help',
  'low-vision thickens ink and borders and enlarges controls.',
  {
    attributes: [['low-vision', true]],
    setup: ({ s, button }) => {
      button('Toggle', () => {
        s.lowVision = !s.lowVision;
      });
    },
    code: "button('Toggle', () => { s.lowVision = !s.lowVision; });",
  },
);
