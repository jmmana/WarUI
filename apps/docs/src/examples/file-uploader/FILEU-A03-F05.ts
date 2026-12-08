import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F05',
  title: 'Parallel uploads and concurrency',
  expectedBehavior: 'That many uploads run at once.',
});
