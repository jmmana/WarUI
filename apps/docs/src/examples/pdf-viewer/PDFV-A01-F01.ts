import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A01-F01',
  title: 'Load a PDF from a URL',
  description:
    'Give the viewer a PDF engine and an address. The adapter for pdf.js is one small file you own.',
  expectedBehavior:
    'The pages appear with a toolbar, and the event line reports the page count.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [],
  sources: pdfViewerSources(),
  async render(target) {
    await renderPdfViewer(target, {}, ['war-load', 'war-error']);
  },
};

export default example;
