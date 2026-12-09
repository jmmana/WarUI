import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A11-F08',
  title: 'Test hooks and stable selectors',
  expectedBehavior:
    'Rows expose data-testid, data-id and data-status; whenIdle resolves.',
});
