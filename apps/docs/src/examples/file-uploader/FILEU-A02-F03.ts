import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F03',
  title: 'Maximum file size',
  expectedBehavior: 'Too-large files are rejected with sizes shown.',
});
