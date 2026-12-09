import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F11',
  'Keep view between images',
  'keep-view holds zoom and position while moving between images.',
  {
    attributes: [['keep-view', true]],
    setup: ({ s, log, button }) => {
      s.setView({ zoom: 3, x: 60 });
      button('Next', () => {
        s.next();
        log(`zoom ${s.zoom} x ${s.getView().x}`);
      });
      button('Drop the view', () => {
        s.keepView = false;
        s.previous();
        log(`zoom ${s.zoom}`);
      });
    },
    code: "s.setView({ zoom: 3, x: 60 });\nbutton('Next', () => { s.next(); log(`zoom ${s.zoom} x ${s.getView().x}`); });\nbutton('Drop the view', () => { s.keepView = false; s.previous(); log(`zoom ${s.zoom}`); });",
  },
);
