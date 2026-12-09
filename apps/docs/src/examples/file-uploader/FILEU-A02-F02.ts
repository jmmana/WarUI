import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F02',
  title: 'Content-based type detection',
  expectedBehavior: 'A renamed file is rejected as a mismatch.',
});
