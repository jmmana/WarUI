import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F06',
  title: 'Failure simulation and network lab',
  expectedBehavior: 'A fake server with latency and failures shows retries.',
});
