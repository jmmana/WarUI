import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F03',
  title: 'Main-thread budget',
  expectedBehavior: 'Files are added in slices so the page keeps painting.',
});
