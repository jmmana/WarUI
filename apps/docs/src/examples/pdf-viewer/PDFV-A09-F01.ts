import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A09-F01',
  title: 'Search in the document',
  description:
    'Ctrl+F or the search button. Accents and case are ignored unless you ask to match case.',
  expectedBehavior:
    'Every match is highlighted, the current one stands out, and Enter moves to the next.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [
    { name: 'query', label: 'Query', type: 'text', default: 'viewer' },
  ],
  sources: pdfViewerSources('', `await viewer.search('viewer');`),
  async render(target, values) {
    const viewer = await renderPdfViewer(target, {}, ['war-search-change']);
    const search = async () => {
      await viewer.openSearch();
      await viewer.search(String(values.query));
    };
    viewer.addEventListener('war-load', () => void search(), { once: true });
  },
};

export default example;
