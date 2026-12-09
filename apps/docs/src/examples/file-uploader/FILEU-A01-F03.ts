import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F03',
  title: 'Whole-page drop overlay',
  expectedBehavior:
    'An overlay appears for file drags and the drop is accepted.',
});
