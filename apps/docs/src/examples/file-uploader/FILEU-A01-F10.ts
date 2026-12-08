import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A01-F10',
  title: 'Single and multiple modes',
  expectedBehavior:
    'With multiple, files accumulate; without it, a new file replaces the previous one.',
  props: { multiple: true },
});
