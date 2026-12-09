import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F05',
  title: 'Error boundaries and recovery',
  expectedBehavior:
    'A throwing validator only rejects its file and is reported.',
});
