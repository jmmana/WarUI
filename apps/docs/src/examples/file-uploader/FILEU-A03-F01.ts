import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F01',
  title: 'Standard upload request',
  expectedBehavior: 'Files are posted and the log shows the request.',
});
