import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F11',
  title: 'Error reporting per file',
  expectedBehavior: 'Each refused file gets its own message.',
  props: { accept: '.pdf', multiple: true },
});
