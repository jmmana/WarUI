import type { Example } from '../../lib/examples.js';
import { pdfViewerSources, renderPdfViewer } from '../../lib/pdf-viewer-example.js';

const example: Example = {
  featureId: 'PDFV-A04-F02',
  title: 'Zoom and fit',
  description:
    'Fit width, fit page or a percentage, from the toolbar, the keyboard (Ctrl plus, minus, 0) or the zoom property.',
  expectedBehavior:
    'Pages resize and stay sharp; the current page stays in view.',
  element: 'war-pdf-viewer',
  status: 'stable',
  controls: [
    {
      name: 'zoom',
      label: 'Zoom',
      type: 'select',
      default: 'fit-page',
      options: [
        { value: 'fit-width', label: 'Fit width' },
        { value: 'fit-page', label: 'Fit page' },
        { value: '100', label: '100%' },
        { value: '200', label: '200%' },
      ],
    },
  ],
  sources: pdfViewerSources(' zoom="fit-page"'),
  async render(target, values) {
    const zoom = String(values.zoom);
    await renderPdfViewer(
      target,
      {
        zoom:
          zoom === 'fit-width' || zoom === 'fit-page' ? zoom : Number(zoom),
      },
      ['war-zoom-change'],
    );
  },
};

export default example;
