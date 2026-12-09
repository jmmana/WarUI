import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A03-F02',
  title: 'Chunked upload',
  expectedBehavior: 'A file is sent in parts and progress follows the parts.',
});
