import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A06-F07',
  title: 'Security hardening',
  expectedBehavior: 'Dangerous files are blocked and previews stay inert.',
});
