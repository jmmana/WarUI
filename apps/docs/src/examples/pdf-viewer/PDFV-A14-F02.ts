import type { Example } from '../../lib/examples.js';
import {
  pdfViewerSources,
  renderPdfViewer,
} from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A14-F02',
  title: 'Download and print',
  description:
    'Download saves the original file; print draws every page and opens the dialog of the browser. Both can be removed.',
  expectedBehavior: 'The toolbar buttons follow the two options.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [
    {
      name: 'disableDownload',
      label: 'No download',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'disablePrint',
      label: 'No print',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: pdfViewerSources(' file-name="warui-guide"'),
  async render(target, values) {
    await renderPdfViewer(target, {
      fileName: 'warui-guide',
      disableDownload: Boolean(values.disableDownload),
      disablePrint: Boolean(values.disablePrint),
    });
  },
};

export default example;
