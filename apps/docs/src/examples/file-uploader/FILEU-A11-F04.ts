import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F04',
  title: 'Memory and cleanup',
  expectedBehavior:
    'Removing the element aborts uploads and frees object URLs.',
});
