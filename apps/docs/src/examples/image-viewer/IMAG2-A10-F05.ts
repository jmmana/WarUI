import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { blazorSampleExample } from '../../lib/blazor-sample-example.js';

export default blazorSampleExample({
  featureId: 'IMAG2-A10-F05',
  component: 'WarImageViewer',
  section: 'Image viewer',
  element: 'war-image-viewer',
  binding: 'Items and OnChange',
});
