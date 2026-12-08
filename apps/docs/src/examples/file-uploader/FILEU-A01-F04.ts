import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F04',
  title: 'Paste from clipboard',
  expectedBehavior: 'A pasted screenshot becomes a queued file with a name.',
});
