import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F07',
  title: 'Server-side rendering and hydration',
  expectedBehavior:
    'Server markup and early property values survive the upgrade.',
});
