import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F04',
  title: 'Minimum size and empty files',
  expectedBehavior: 'Tiny files are rejected.',
});
