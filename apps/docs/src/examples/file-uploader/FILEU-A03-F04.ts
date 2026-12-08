import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F04',
  title: 'Automatic retries with backoff',
  expectedBehavior: 'Failed parts retry and finally succeed or stop.',
});
