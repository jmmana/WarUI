import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A01-F03',
  title: 'Open a local file',
  description:
    'The src property takes a File, Blob, ArrayBuffer or Uint8Array. The file never leaves the browser.',
  expectedBehavior: 'Choosing a PDF shows it in the viewer.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [],
  sources: pdfViewerSources(
    '',
    'input.onchange = () => (viewer.src = input.files[0]);',
  ),
  async render(target) {
    const viewer = await renderPdfViewer(target, { src: null }, ['war-load']);
    const input = target.ownerDocument.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf';
    input.setAttribute('aria-label', 'Choose a PDF file');
    input.addEventListener('change', () => {
      viewer.src = input.files?.[0] ?? null;
    });
    target.prepend(input);
  },
};

export default example;
