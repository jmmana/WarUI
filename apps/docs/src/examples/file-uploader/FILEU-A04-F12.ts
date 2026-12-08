import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A04-F12',
  title: 'Persisted queue across reloads',
  expectedBehavior: 'The queue returns after a reload.',
});
