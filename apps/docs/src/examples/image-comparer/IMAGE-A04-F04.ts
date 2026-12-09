import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F04',
  'Minimap',
  'A minimap shows the visible part while zoomed.',
  {
    attributes: [['minimap', true]],
    setup: ({ s, button }) => {
      s.setView({ zoom: 3 });
      button('Pan', () => s.setView({ x: s.getView().x - 80 }));
    },
    code: "s.setView({ zoom: 3 });\nbutton('Pan', () => s.setView({ x: s.getView().x - 80 }));",
  },
);
