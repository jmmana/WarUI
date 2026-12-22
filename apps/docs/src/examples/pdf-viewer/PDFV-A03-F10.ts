import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A03-F10',
  title: 'Rotate the pages',
  description:
    'Turns every page by quarter turns, from the toolbar or the rotation property.',
  expectedBehavior:
    'Pages, text selection, links and thumbnails turn together.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [
    {
      name: 'rotation',
      label: 'Rotation',
      type: 'select',
      default: '90',
      options: ['0', '90', '180', '270'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: pdfViewerSources(' rotation="90"'),
  async render(target, values) {
    await renderPdfViewer(target, { rotation: Number(values.rotation) });
  },
};

export default example;
