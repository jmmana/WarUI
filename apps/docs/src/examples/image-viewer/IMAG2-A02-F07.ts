import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F07',
  'Minimap and overview',
  'A minimap shows which part of the zoomed image is visible.',
  {
    attributes: [['minimap', true]],
    setup: ({ s, button }) => {
      s.setView({ zoom: 3 });
      button('Pan', () => s.setView({ x: s.getView().x - 80 }));
      button('Fit', () => s.reset());
    },
    code: "s.setView({ zoom: 3 });\nbutton('Pan', () => s.setView({ x: s.getView().x - 80 }));\nbutton('Fit', () => s.reset());",
  },
);
