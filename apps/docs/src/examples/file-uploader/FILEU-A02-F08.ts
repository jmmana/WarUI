import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F08',
  title: 'Document checks',
  expectedBehavior: 'Files that break the rule are flagged.',
});
