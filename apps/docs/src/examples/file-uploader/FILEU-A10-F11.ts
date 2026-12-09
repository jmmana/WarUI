import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F11',
  title: 'Lazy loading and bundlers',
  expectedBehavior:
    'The component module is imported on demand and then upgrades the markup.',
});
