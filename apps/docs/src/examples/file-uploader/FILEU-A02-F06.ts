import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F06',
  title: 'Image dimension and ratio rules',
  expectedBehavior: 'Images outside the rules are rejected or offered a fix.',
});
