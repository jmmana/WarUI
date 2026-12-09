import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F06',
  'Drag-and-drop reorder',
  'Users can drag items to new positions; the component updates the underlying order and re-packs. Supports both free drag within the masonry and drop indicators.',
  {
    attributes: [['reorderable', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Move card 1 to the end (reorder)', () => {
        s.reorder(0, 11);
      });
      button('Move card 12 to the start', () => {
        s.reorder(11, 0);
      });
      log(
        'Drag a card onto another one, or focus it, press Space and use the arrow keys.',
      );
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Move card 1 to the end (reorder)', () => { s.reorder(0, 11); });\nbutton('Move card 12 to the start', () => { s.reorder(11, 0); });\nlog('Drag a card onto another one, or focus it, press Space and use the arrow keys.');",
  },
);
