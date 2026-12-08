import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F01',
  title: 'Large queues',
  expectedBehavior: 'Thousands of files render only a window of rows.',
});
