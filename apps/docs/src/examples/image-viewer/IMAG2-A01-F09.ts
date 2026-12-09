import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F09',
  'Image smoothing and rendering',
  'rendering keeps hard pixel edges or smooths them.',
  {
    attributes: [['rendering', 'pixelated']],
    setup: ({ s, button }) => {
      s.items = [
        {
          src:
            'data:image/svg+xml,' +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><path d="M0 0h4v4H0zM4 4h4v4H4z"/></svg>',
            ),
          alt: 'Tiny',
        },
      ];
      button('pixelated', () => {
        s.rendering = 'pixelated';
      });
      button('auto', () => {
        s.rendering = 'auto';
      });
    },
    code: "s.items = [{ src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"8\" height=\"8\"><path d=\"M0 0h4v4H0zM4 4h4v4H4z\"/></svg>'), alt: 'Tiny' }];\nbutton('pixelated', () => { s.rendering = 'pixelated'; });\nbutton('auto', () => { s.rendering = 'auto'; });",
  },
);
