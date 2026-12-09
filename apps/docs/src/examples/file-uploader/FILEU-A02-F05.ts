import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A02-F05',
  title: 'Count and total size limits',
  expectedBehavior: 'Extra files are rejected and the allowance updates.',
});
