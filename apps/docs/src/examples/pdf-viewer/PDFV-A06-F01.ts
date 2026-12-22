import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A06-F01',
  title: 'Thumbnails',
  description:
    'A side panel with a small picture of each page, drawn only when it scrolls into view.',
  expectedBehavior:
    'Choosing a thumbnail shows that page; the current page is marked.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [],
  sources: pdfViewerSources(' sidebar="thumbnails"'),
  async render(target) {
    await renderPdfViewer(target, { sidebar: 'thumbnails' });
  },
};

export default example;
