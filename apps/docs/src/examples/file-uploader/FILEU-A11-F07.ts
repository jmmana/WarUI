import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F07',
  title: 'Concurrency and race safety',
  expectedBehavior: 'Replacing a file mid-upload ignores the old response.',
});
