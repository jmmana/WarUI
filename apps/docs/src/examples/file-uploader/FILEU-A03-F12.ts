import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F12',
  title: 'Timeouts and stall detection',
  expectedBehavior: 'A stalled upload aborts or retries.',
});
