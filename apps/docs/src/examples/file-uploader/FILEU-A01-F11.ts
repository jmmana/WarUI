import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F11',
  title: 'Duplicate detection',
  expectedBehavior: 'The same file is skipped, renamed or confirmed.',
});
