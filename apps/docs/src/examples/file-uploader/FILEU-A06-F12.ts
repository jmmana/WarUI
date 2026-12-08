import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A06-F12',
  title: 'Quota and usage display',
  expectedBehavior: 'The meter updates and over-quota files are blocked.',
});
