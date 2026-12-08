import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F08',
  title: 'Network awareness',
  expectedBehavior: 'Uploads pause offline and resume online.',
});
