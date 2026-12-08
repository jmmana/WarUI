import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A10-F04',
  title: 'Vue integration',
  expectedBehavior:
    'The generated Vue component runs live and emits files-add.',
});
