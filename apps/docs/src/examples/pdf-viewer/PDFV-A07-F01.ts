import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A07-F01',
  title: 'Document outline',
  description:
    'The bookmarks of the file as a list you can expand and collapse.',
  expectedBehavior: 'Choosing an entry goes to its page.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [],
  sources: pdfViewerSources(' sidebar="outline"'),
  async render(target) {
    await renderPdfViewer(target, { sidebar: 'outline' });
  },
};

export default example;
