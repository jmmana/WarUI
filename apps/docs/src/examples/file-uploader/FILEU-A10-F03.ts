import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F03',
  title: 'Angular integration',
  expectedBehavior:
    'A real zoneless Angular app receives (filesAdd) from the wrapper.',
  props: { multiple: true },
});
