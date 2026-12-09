import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F10',
  'Compare two images',
  'Two viewers share one view to compare details.',
  {
    setup: ({ s, button, make }) => {
      const other = make();
      other.label = 'Compare with';
      other.go(1);
      s.addEventListener('war-zoom', (event) =>
        other.setView((event as CustomEvent<Record<string, number>>).detail),
      );
      button('Zoom both', () => s.zoomBy(1));
      button('Fit both', () => s.setView({ zoom: 1 }));
    },
    code: "const other = make();\nother.label = 'Compare with';\nother.go(1);\ns.addEventListener('war-zoom', (event) => other.setView((event as CustomEvent<Record<string, number>>).detail));\nbutton('Zoom both', () => s.zoomBy(1));\nbutton('Fit both', () => s.setView({ zoom: 1 }));",
  },
);
