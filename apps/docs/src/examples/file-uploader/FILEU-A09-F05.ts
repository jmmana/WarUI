import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A09-F05',
  title: 'Bidirectional file names',
  expectedBehavior: 'Names keep a stable order.',
});
