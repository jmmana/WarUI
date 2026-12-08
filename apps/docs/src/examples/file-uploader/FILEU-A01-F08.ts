import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F08',
  title: 'Cloud and URL sources',
  expectedBehavior: 'A file from the address joins the queue.',
});
