import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F07',
  title: 'Media duration and format rules',
  expectedBehavior: 'Long videos are rejected with the duration shown.',
});
