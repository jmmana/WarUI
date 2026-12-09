import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F03',
  title: 'Angular integration',
  expectedBehavior:
    'The Angular component works in a reactive form (formControl) and outputs (filesAdd), without zones.',
  props: { multiple: true },
});
