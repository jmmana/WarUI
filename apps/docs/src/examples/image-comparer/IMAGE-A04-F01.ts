import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F01',
  'Linked zoom and pan',
  'Zoom and pan move both images together.',
  {
    setup: ({ s, button }) => {
      button('Zoom', () => s.setView({ zoom: 3 }));
      button('Pan', () => s.setView({ x: s.getView().x - 60 }));
      button('Reset', () => s.reset());
    },
    code: "button('Zoom', () => s.setView({ zoom: 3 }));\nbutton('Pan', () => s.setView({ x: s.getView().x - 60 }));\nbutton('Reset', () => s.reset());",
  },
);
