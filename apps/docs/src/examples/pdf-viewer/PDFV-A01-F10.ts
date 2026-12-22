import type { Example } from '../../lib/examples.js';
import {
  PDF_SAMPLE,
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A01-F10',
  title: 'Password-protected documents',
  description:
    'The viewer asks for the password itself. The sample password is warui.',
  expectedBehavior:
    'A wrong password shows a message; warui opens the document.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [],
  sources: pdfViewerSources('', `viewer.src = 'locked.pdf';`),
  async render(target) {
    await renderPdfViewer(target, { src: PDF_SAMPLE.locked }, [
      'war-password-required',
      'war-load',
    ]);
  },
};

export default example;
