import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F06',
  'Zoom and fine detail drawing',
  'zoom enlarges the surface for fine strokes; scroll to pan and reset.',
  {
    setup: ({ s, button }) => {
      for (const zoom of [1, 2, 4])
        button(`${zoom}x`, () => {
          s.zoom = zoom;
        });
    },
    code: 'for (const zoom of [1, 2, 4]) button(`${zoom}x`, () => { s.zoom = zoom; });',
  },
);
