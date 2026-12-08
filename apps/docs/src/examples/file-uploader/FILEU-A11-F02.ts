import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F02',
  title: 'Huge files and memory',
  expectedBehavior:
    'Big files are sliced and never read whole above maxReadSize.',
});
