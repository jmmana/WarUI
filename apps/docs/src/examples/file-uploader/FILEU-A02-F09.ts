import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F09',
  title: 'File name rules',
  expectedBehavior: 'Names are rejected or cleaned and shown.',
});
