import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A07-F02',
  title: 'Accessible names and descriptions',
  expectedBehavior: 'The zone is named by the label and described by the hint.',
  props: { hint: 'Up to five files' },
});
