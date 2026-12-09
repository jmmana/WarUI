import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F09',
  'Keyboard shortcuts overlay',
  'The shortcuts button lists every key.',
  {
    attributes: [['tools', 'previous next keys']],
    setup: ({ s, button }) => {
      button('Show shortcuts', () => {
        s.showKeymap = !s.showKeymap;
      });
    },
    code: "button('Show shortcuts', () => { s.showKeymap = !s.showKeymap; });",
  },
);
