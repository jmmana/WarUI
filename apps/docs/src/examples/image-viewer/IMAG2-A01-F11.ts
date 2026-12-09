import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F11',
  'Animated and vector images',
  'Animated and vector images play and stay sharp.',
  {
    setup: ({ s, button }) => {
      s.items = [
        {
          src:
            'data:image/svg+xml,' +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><circle cx="20" cy="30" r="12" fill="tomato"><animate attributeName="cx" values="20;80;20" dur="2s" repeatCount="indefinite"/></circle></svg>',
            ),
          alt: 'Animated vector',
        },
      ];
      button('Zoom 4x', () => s.setView({ zoom: 4 }));
      button('Fit', () => s.reset());
    },
    code: 's.items = [{ src: \'data:image/svg+xml,\' + encodeURIComponent(\'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><circle cx="20" cy="30" r="12" fill="tomato"><animate attributeName="cx" values="20;80;20" dur="2s" repeatCount="indefinite"/></circle></svg>\'), alt: \'Animated vector\' }];\nbutton(\'Zoom 4x\', () => s.setView({ zoom: 4 }));\nbutton(\'Fit\', () => s.reset());',
  },
);
