import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A06-F02',
  title: 'Authentication and tokens',
  expectedBehavior: 'An expired token is refreshed and the upload continues.',
});
