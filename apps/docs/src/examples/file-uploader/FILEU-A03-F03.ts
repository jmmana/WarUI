import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F03',
  title: 'Resumable uploads',
  expectedBehavior: 'The upload continues from the last part.',
});
