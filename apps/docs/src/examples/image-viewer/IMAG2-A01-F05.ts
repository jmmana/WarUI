import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F05',
  'Error and fallback display',
  'A broken image uses its fallback, or says it could not be shown.',
  {
    setup: ({ s, button }) => {
      button('Broken with fallback', () => {
        s.items = [
          { src: 'missing-one.png', alt: 'Missing', fallback: s.items[0]!.src },
        ];
      });
      button('Broken', () => {
        s.items = [{ src: 'missing-two.png', alt: 'Missing' }];
      });
    },
    code: "button('Broken with fallback', () => { s.items = [{ src: 'missing-one.png', alt: 'Missing', fallback: s.items[0]!.src }]; });\nbutton('Broken', () => { s.items = [{ src: 'missing-two.png', alt: 'Missing' }]; });",
  },
);
