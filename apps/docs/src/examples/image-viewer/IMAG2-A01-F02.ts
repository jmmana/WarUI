import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F02',
  'Background and letterboxing',
  'background colours the space around the image.',
  {
    setup: ({ s, button }) => {
      button('#111827', () => {
        s.background = '#111827';
      });
      button('#f1f5f9', () => {
        s.background = '#f1f5f9';
      });
      button(
        'repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 20px 20px',
        () => {
          s.background =
            'repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 20px 20px';
        },
      );
      button('none', () => {
        s.background = '';
      });
    },
    code: "button('#111827', () => { s.background = '#111827'; });\nbutton('#f1f5f9', () => { s.background = '#f1f5f9'; });\nbutton('repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 20px 20px', () => { s.background = 'repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 20px 20px'; });\nbutton('none', () => { s.background = ''; });",
  },
);
