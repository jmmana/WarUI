import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F05',
  title: 'Folder and directory upload',
  expectedBehavior: 'A folder adds its files with relative paths.',
});
