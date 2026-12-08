import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A05-F10',
  title: 'Compression of files',
  expectedBehavior:
    'Text files are gzipped and images re-encoded; the sizes are logged.',
});
