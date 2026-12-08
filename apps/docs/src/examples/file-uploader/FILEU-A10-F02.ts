import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F02',
  title: 'React integration',
  expectedBehavior:
    'In React, pass items and listen to onFilesAdd; the app performs the upload.',
  props: { multiple: true },
});
