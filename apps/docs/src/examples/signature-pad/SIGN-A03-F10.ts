import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F10',
  'Typed and uploaded alternatives',
  'Type a name or upload a picture instead of drawing.',
  {
    attributes: [['mode', 'type']],
    setup: ({ s, button }) => {
      for (const mode of ['draw', 'type', 'upload'] as const)
        button(mode, () => {
          s.mode = mode;
        });
    },
    code: "for (const mode of ['draw', 'type', 'upload'] as const) button(mode, () => { s.mode = mode; });",
  },
);
