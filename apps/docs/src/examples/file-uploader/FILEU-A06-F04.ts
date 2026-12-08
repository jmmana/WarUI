import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A06-F04',
  title: 'Delete and server synchronisation',
  expectedBehavior: 'A removed item can be restored before the server call.',
});
