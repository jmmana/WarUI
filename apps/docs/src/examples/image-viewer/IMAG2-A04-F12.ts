import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F12',
  'Modes: inline, lightbox and page',
  'The same viewer works inline, as a lightbox or filling a page.',
  {
    attributes: [['tools', 'previous next close']],
    setup: ({ s, button }) => {
      button('Inline', () => {
        s.mode = 'inline';
      });
      button('Lightbox', () => {
        s.mode = 'lightbox';
        s.open = true;
      });
      button('Page', () => {
        s.mode = 'page';
      });
    },
    code: "button('Inline', () => { s.mode = 'inline'; });\nbutton('Lightbox', () => { s.mode = 'lightbox'; s.open = true; });\nbutton('Page', () => { s.mode = 'page'; });",
  },
);
