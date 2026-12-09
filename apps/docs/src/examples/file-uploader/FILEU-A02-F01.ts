import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F01',
  title: 'Accepted types',
  expectedBehavior: 'Only PDF files and images are added.',
  props: { accept: '.pdf,image/*', hint: 'PDF or images' },
});
