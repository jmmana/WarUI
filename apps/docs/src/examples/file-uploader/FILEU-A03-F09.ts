import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F09',
  title: 'Bandwidth throttling and priority',
  expectedBehavior: 'Speed stays under the limit and priority files go first.',
});
