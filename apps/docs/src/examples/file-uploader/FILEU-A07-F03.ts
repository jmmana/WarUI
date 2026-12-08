import { fileUploaderExample } from '../../lib/file-uploader-example.js';

export default fileUploaderExample({
  featureId: 'FILEU-A07-F03',
  title: 'Live status announcements',
  expectedBehavior: 'Each event adds a message and bursts are grouped.',
});
