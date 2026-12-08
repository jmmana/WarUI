import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A06-F11',
  title: 'Storage adapters and multi-target',
  expectedBehavior: 'Files go to the target chosen by the rule.',
});
