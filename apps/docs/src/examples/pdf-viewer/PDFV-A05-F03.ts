import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A05-F03',
  title: 'Page navigation',
  description:
    'Previous and next buttons, a page box, arrow, Home and End keys, links and goToPage().',
  expectedBehavior:
    'The page box follows the page in view and clamps what you type.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [
    { name: 'page', label: 'Page', type: 'number', default: 2, min: 1, max: 6 },
  ],
  sources: pdfViewerSources(' page="2"', 'viewer.goToPage(2);'),
  async render(target, values) {
    await renderPdfViewer(target, { page: Number(values.page) }, [
      'war-page-change',
    ]);
  },
};

export default example;
